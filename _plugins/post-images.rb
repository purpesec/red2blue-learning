# frozen_string_literal: true

require 'nokogiri'
require 'uri'

module Purpe
  module PostImages
    module_function

    def dimensions(path)
      File.open(path, 'rb') do |file|
        header = file.read(24)
        return unless header

        if header.start_with?("\x89PNG\r\n\x1a\n".b) && header.bytesize >= 24
          return header.byteslice(16, 8).unpack('NN')
        end

        if header.start_with?("\xff\xd8".b)
          file.seek(2)
          # JPEG dimensions live in a start-of-frame segment, not at a fixed offset.
          while (byte = file.read(1))
            next unless byte.getbyte(0) == 0xff

            marker = file.read(1)&.getbyte(0)
            marker = file.read(1)&.getbyte(0) while marker == 0xff
            break if marker.nil? || [0xd9, 0xda].include?(marker)
            next if marker == 0x00 || marker == 0x01 || (0xd0..0xd8).cover?(marker)

            length_bytes = file.read(2)
            break unless length_bytes&.bytesize == 2

            length = length_bytes.unpack1('n')
            break if length < 2

            if [0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].include?(marker)
              frame = file.read(5)
              return unless frame&.bytesize == 5

              height, width = frame.byteslice(1, 4).unpack('nn')
              return [width, height]
            end
            file.seek(length - 2, IO::SEEK_CUR)
          end
        elsif File.extname(path).downcase == '.svg'
          file.rewind
          root = Nokogiri::XML(file) { |config| config.strict.nonet }.root
          return unless root&.name == 'svg'

          values = %w[width height].map do |key|
            value = root[key].to_s
            value.to_f if value.match?(/\A\d+(?:\.\d+)?(?:px)?\z/)
          end
          if values.all? { |value| value && value.positive? }
            return values.map(&:round)
          end

          view_box = root['viewBox'].to_s.split(/[\s,]+/).map(&:to_f)
          return view_box.last(2).map(&:round) if view_box.length == 4 && view_box.last(2).all?(&:positive?)
        end
      end
      nil
    rescue SystemCallError, Nokogiri::XML::SyntaxError
      nil
    end

    def local_path(src, source, baseurl)
      uri = URI.parse(src)
      return if uri.scheme || uri.host || !uri.path.start_with?('/')

      path = uri.path
      unless baseurl.empty?
        return unless path.start_with?(baseurl + '/')

        path = path.delete_prefix(baseurl)
      end
      source = File.realpath(source)
      candidate = File.expand_path(URI::DEFAULT_PARSER.unescape(path).delete_prefix('/'), source)
      return unless File.file?(candidate)

      resolved = File.realpath(candidate)
      resolved if resolved.start_with?(source + File::SEPARATOR)
    rescue URI::InvalidURIError, SystemCallError
      nil
    end

    def optimize(html, source:, baseurl: '')
      document = Nokogiri::HTML.parse(html)
      images = document.css('article .content img')
      return html if images.empty?

      images.each_with_index do |image, index|
        image['loading'] = index.zero? ? 'eager' : 'lazy'
        image['decoding'] ||= 'async'
        image['fetchpriority'] = 'high' if index.zero?

        # LQIP placeholders must retain the dimensions of the actual image.
        src = image['data-src'] || image['src']
        next unless src

        path = local_path(src, source, baseurl)
        size = dimensions(path) if path
        next unless size && size.all?(&:positive?)

        width, height = size
        if image['width'] && !image['height']
          image['height'] = (image['width'].to_f * height / width).round.to_s
        elsif image['height'] && !image['width']
          image['width'] = (image['height'].to_f * width / height).round.to_s
        else
          image['width'] ||= width.to_s
          image['height'] ||= height.to_s
        end
      end
      document.to_html
    end
  end
end

Jekyll::Hooks.register :documents, :post_render do |document|
  next unless document.collection.label == 'posts' && document.output_ext == '.html'

  document.output = Purpe::PostImages.optimize(
    document.output,
    source: document.site.source,
    baseurl: document.site.baseurl.to_s
  )
end
