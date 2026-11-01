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
posts = Dir['_posts/*.md']
check(posts.size >= 3, 'Deben conservarse los tres artículos originales')
examples = 0
posts.each do |path|
  data = front_matter(path)
  check(data['date'].is_a?(Time), "Fecha inválida: #{path}")
  if data['title'].start_with?('Ejemplo:')
    examples += 1
    check(File.read(path).include?('no documenta una experiencia personal ni resultados verificados'), "Falta advertencia: #{path}")
    check(data['redirect_from'].is_a?(Array), "Faltan rutas antiguas: #{path}")
  end
  categories.concat(data['categories'])
end
check(examples == 3, 'Deben conservarse los tres artículos de ejemplo identificados')
check(categories.uniq.sort == %w[certificaciones resenas writeups], 'Categorías incorrectas')
%w[about archives categories tags].each { |tab| front_matter("_tabs/#{tab}.md") }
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
puts 'OK: YAML, identidad, baseurl, tema, 3 artículos, categorías, pestañas, feeds, alias y lockfile'
