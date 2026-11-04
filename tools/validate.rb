# frozen_string_literal: true

# Structural checks that can run with Ruby alone, before installing gems.
require 'yaml'
require 'date'

Dir.chdir(File.expand_path('..', __dir__))

def check(condition, message)
  abort "ERROR: #{message}" unless condition
end

def yaml(text)
  YAML.safe_load(text, permitted_classes: [Date, Time], aliases: true)
end

def front_matter(path)
  text = File.read(path, encoding: 'UTF-8')
  match = text.match(/\A---\s*\n(.*?)\n---\s*\n/m)
  check(match, "Falta front matter: #{path}")
  yaml(match[1]) || {}
end

config = yaml(File.read('_config.yml', encoding: 'UTF-8'))
check(config['theme'] == 'jekyll-theme-chirpy', 'Debe usarse Chirpy oficial')
check(config['url'] == 'https://purpesec.github.io', 'Dominio incorrecto')
check(config['baseurl'] == '/blog', 'baseurl incorrecto')
check(config['lang'] == 'es-ES', 'Idioma incorrecto')
check(config['theme_mode'] == 'dark', 'Modo oscuro no configurado')
check(config['toc'] == true, 'TOC desactivado')
check(config.dig('social', 'name') == 'Purpe', 'Autor incorrecto')
check(config['plugins'].include?('jekyll-redirect-from'), 'Falta soporte de redirecciones')
check(File.exist?(config['avatar'].delete_prefix('/')), 'Avatar inexistente')

Dir['_data/*.yml', '.github/workflows/*.yml'].each do |path|
  yaml(File.read(path, encoding: 'UTF-8'))
end

categories = []
learning_areas = ['Fundamentos', 'Análisis de malware', 'Blue Team Operations', 'Red Team Operations']
learning_second_categories = []
posts = Dir['_posts/*.md']
check(!posts.empty?, 'Debe existir al menos una publicación')
posts.each do |path|
  data = front_matter(path)
  check(data['date'].is_a?(Time), "Fecha inválida: #{path}")
  check(data['title'].is_a?(String) && !data['title'].empty?, "Título inválido: #{path}")
  check(data['categories'].is_a?(Array) && !data['categories'].empty?, "Faltan categorías: #{path}")
  categories.concat(data['categories'])
  next unless data['categories'].include?('Learning')

  check(data['categories'].first == 'Learning', "Learning debe ser la primera categoría: #{path}")
  areas = data['categories'].drop(1)
  check(!areas.empty? && (areas - learning_areas).empty? && areas.uniq == areas,
        "Áreas de Learning incorrectas: #{path}")
  learning_second_categories << areas.first
end
allowed_categories = %w[certificaciones guias laboratorios resenas writeups] + ['Learning'] + learning_areas
check((categories.uniq - allowed_categories).empty?, 'Categorías incorrectas')
check(learning_second_categories.uniq.sort == learning_areas.sort,
      'Cada área de Learning debe aparecer como segunda categoría para el índice de Chirpy')
%w[2026-11-04-fundamentos-linux 2026-11-04-fundamentos-de-redes].each do |slug|
  areas = front_matter("_posts/#{slug}.md")['categories']
  check(areas == ['Learning', 'Fundamentos'],
        "Los fundamentos deben pertenecer solo al área Fundamentos: #{slug}")
end
%w[archives categories tags].each { |tab| front_matter("_tabs/#{tab}.md") }

Dir['legacy/*.html'].each do |path|
  data = front_matter(path)
  check(data['permalink'].start_with?('/'), "Alias inválido: #{path}")
  check(data['redirect_to'].start_with?('/'), "Destino inválido: #{path}")
  check(!data['redirect_to'].start_with?('/blog/'), "No duplicar baseurl: #{path}")
end
%w[atom rss].each do |feed|
  check(front_matter("#{feed}.xml")['permalink'] == "/#{feed}.xml", 'Ruta de feed incorrecta')
  check(File.read("#{feed}.xml").include?('<feed xmlns='), 'El alias debe servir Atom, no HTML')
end
lock = File.read('Gemfile.lock')
check(lock.include?('jekyll-theme-chirpy (7.6.0)'), 'Versión de tema inesperada')
check(lock.include?('x86_64-linux'), 'El lock debe admitir el runner Linux')
puts "OK: YAML, identidad, baseurl, tema, #{posts.size} publicaciones, categorías, pestañas, feeds, alias y lockfile"
