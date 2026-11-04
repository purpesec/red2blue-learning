# frozen_string_literal: true

require 'nokogiri'
require 'uri'

SITE = ARGV.fetch(0, '_site/blog')
BASEURL = '/blog'
AREAS = ['Fundamentos', 'Análisis de malware', 'Blue Team Operations', 'Red Team Operations'].freeze
POSTS = ['/blog/posts/fundamentos-linux/', '/blog/posts/fundamentos-de-redes/'].freeze

def check(condition, message)
  abort "ERROR: #{message}" unless condition
end

def page(url)
  path = URI::DEFAULT_PARSER.unescape(URI.parse(url).path)
  check(path.start_with?("#{BASEURL}/") && !path.split('/').include?('..'), "URL inesperada: #{url}")
  file = File.join(SITE, path.delete_prefix("#{BASEURL}/"), 'index.html')
  check(File.file?(file), "No existe la página generada: #{file}")
  Nokogiri::HTML(File.read(file, encoding: 'UTF-8'))
end

def category_links(document)
  document.css('#page-category ul.content > li > a').map { |link| link['href'] }
end

index = page('/blog/categories/')
learning_link = index.css('.card.categories .card-header a').find { |link| link.text.strip == 'Learning' }
check(learning_link, 'Falta Learning en el índice de categorías')
learning_card = learning_link.ancestors('.card.categories').first
area_links = learning_card.css('.list-group-item a')
check(area_links.map { |link| link.text.strip }.sort == AREAS.sort,
      'El índice de Learning debe mostrar exactamente las cuatro áreas')
check(index.css('.card.categories .card-header a').any? { |link| link.text.strip == 'writeups' },
      'Falta la categoría writeups en el índice')

learning = page(learning_link['href'])
check(POSTS.all? { |url| category_links(learning).include?(url) },
      'El archivo Learning no contiene ambos fundamentos')

area_urls = area_links.to_h { |link| [link.text.strip, link['href']] }
fundamentos_url = area_urls.fetch('Fundamentos')
fundamentos = page(fundamentos_url)
links = category_links(fundamentos)
check(links.first(2) == POSTS, 'Orden incorrecto en Fundamentos')
check(POSTS.all? { |url| links.count(url) == 1 }, 'Fundamentos duplicados o ausentes en su área')

{
  'Blue Team Operations' => '/blog/posts/introduccion-wazuh/',
  'Red Team Operations' => '/blog/posts/enumeracion-local-escalada-privilegios/'
}.each do |area, expected_post|
  document = page(area_urls.fetch(area))
  links = category_links(document)
  check(links.include?(expected_post), "Falta el post propio de #{area}")
  check(POSTS.none? { |url| links.include?(url) }, "Fundamentos no debe aparecer en la lista de #{area}")
  access = document.css('#page-category > p > a').select { |link| link['href'] == fundamentos_url }
  check(access.size == 1, "Falta el acceso a Fundamentos fuera de la lista de #{area}")
end

[learning, fundamentos, page(area_urls.fetch('Análisis de malware')), page('/blog/categories/writeups/')].each do |document|
  check(document.css('#page-category > p > a').none? { |link| link['href'] == fundamentos_url },
        'El acceso a Fundamentos solo debe aparecer en Blue Team y Red Team')
end

POSTS.each do |url|
  post = page(url)
  links = post.css('.post-tail-wrapper .post-meta a').to_h { |link| [link.text.strip, link['href']] }
  check(links.keys.sort == ['Fundamentos', 'Learning'], "Categorías incorrectas en #{url}")
  check(links['Learning'] == learning_link['href'], "Falta el enlace a Learning en #{url}")
  check(links['Fundamentos'] == fundamentos_url, "Falta el enlace a Fundamentos en #{url}")
end

redirect = page('/blog/categories/redes/')
check(redirect.css('a[href]').any? { |link| URI.parse(link['href']).path == fundamentos_url },
      'La antigua categoría Redes debe redirigir a Fundamentos')

puts 'OK: Learning, cuatro áreas, enlaces a Fundamentos y orden'
