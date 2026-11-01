# frozen_string_literal: true

require 'jekyll'
require 'tmpdir'
require 'fileutils'
require_relative '../_plugins/post-images'

def check(condition, message)
  abort "FAIL: #{message}" unless condition
end

Dir.mktmpdir('purpe-images') do |source|
  FileUtils.mkdir_p(File.join(source, 'assets'))
  File.binwrite(File.join(source, 'assets/test.png'), "\x89PNG\r\n\x1a\n".b + "\x00".b * 8 + [640, 320].pack('NN'))
  File.binwrite(File.join(source, 'assets/test.jpg'), "\xff\xd8\xff\xc0".b + [17].pack('n') + [8, 240, 480].pack('Cnn') + "\x00".b * 10)
  File.write(File.join(source, 'assets/test.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 604"/>')
  File.binwrite(File.join(source, 'assets/broken.png'), 'broken')

  html = <<~HTML
    <!DOCTYPE html><html><head><title>Test</title></head><body>
    <img id="avatar" src="/blog/assets/test.png">
    <article><div class="content">
      <img id="first" src="/blog/assets/test.png" loading="lazy">
      <img id="second" src="/blog/assets/test.svg">
      <img id="jpeg" src="/blog/assets/test.jpg?version=2" width="240">
      <img id="external" src="https://example.com/image.png">
      <img id="missing" src="/blog/assets/missing.png">
      <img id="explicit" src="/blog/assets/test.png" width="100" height="50">
    </div></article></body></html>
  HTML
  result = Purpe::PostImages.optimize(html, source: source, baseurl: '/blog')
  dom = Nokogiri::HTML(result)
  first = dom.at_css('#first')
  check(first['loading'] == 'eager' && first['fetchpriority'] == 'high', 'First image must load immediately with high priority')
  check(first['width'] == '640' && first['height'] == '320', 'PNG dimensions')
  check(dom.at_css('#second')['loading'] == 'lazy', 'Later images remain lazy')
  check(dom.at_css('#second')['width'] == '1120' && dom.at_css('#second')['height'] == '604', 'SVG viewBox dimensions')
  check(dom.at_css('#jpeg')['width'] == '240' && dom.at_css('#jpeg')['height'] == '120', 'JPEG dimensions preserve authored width and aspect ratio')
  check(dom.at_css('#external')['width'].nil?, 'Remote files are not fetched')
  check(dom.at_css('#missing')['width'].nil?, 'Missing files do not crash the build')
  check(dom.at_css('#explicit')['width'] == '100' && dom.at_css('#explicit')['height'] == '50', 'Explicit dimensions retained')
  check(dom.at_css('#avatar')['loading'].nil?, 'Sidebar images remain untouched')
  check(dom.css('article img').all? { |img| img['decoding'] == 'async' }, 'Async decoding')
  check(Purpe::PostImages.dimensions(File.join(source, 'assets/broken.png')).nil?, 'Invalid files are ignored')
  check(Purpe::PostImages.local_path('/blog/../outside.png', source, '/blog').nil?, 'Paths outside source are rejected')
  check(Purpe::PostImages.optimize('<article>No images</article>', source: source) == '<article>No images</article>', 'Imageless posts remain unchanged')
  plain = Purpe::PostImages.optimize(html.gsub('/blog/assets/', '/assets/'), source: source)
  check(Nokogiri::HTML(plain).at_css('#first')['width'] == '640', 'Root deployment without baseurl')
  puts 'OK: image loading, PNG/JPEG/SVG dimensions, aspect ratios, remote/missing files, scope and baseurl'
end
