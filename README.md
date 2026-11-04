# Purpe — Jekyll + Chirpy

Blog de ciberseguridad en español: **writeups, reseñas y certificaciones**.

**Sitio:** <https://purpesec.github.io/blog/>

Usa el [starter oficial de Chirpy](https://github.com/cotes2020/chirpy-starter)
(commit de referencia `beffc88713242da8bf49325674be38d171071213`) y la gema
[`cotes2020/jekyll-theme-chirpy`](https://github.com/cotes2020/jekyll-theme-chirpy)
7.6.0. No es una imitación de Chirpy sobre Astro: layouts, estilos, sidebar,
buscador, resaltado y copia de código, TOC, archivos y taxonomías los aporta el tema.
No se necesita Node, pnpm ni compilar JavaScript del tema.

## Desarrollo local

Requisitos: Git, **Ruby 3.4**, Bundler 2.6.9 y herramientas de compilación de gemas
nativas. En Windows usa RubyInstaller **con Devkit/MSYS2**, no solo Ruby; ejecuta
`ridk install` si falta el entorno de compilación. En Linux instala también las
cabeceras de Ruby y las herramientas de compilación de tu distribución.

```sh
gem install bundler -v 2.6.9
bundle install
ruby tools/validate.rb
bundle exec jekyll serve --livereload
```

Abre <http://127.0.0.1:4000/blog/>. Se mantiene `/blog` también en local para detectar
enlaces que omitan el prefijo. `Gemfile.lock` está versionado y contempla Linux
(GitHub Actions) y Windows x64; para otra plataforma, usa
`bundle lock --add-platform <plataforma>` y revisa el cambio del lock.

Para reproducir las comprobaciones de CI desde Bash/Git Bash:

```sh
JEKYLL_ENV=production bundle exec jekyll build --baseurl /blog --destination _site/blog --trace
bundle exec ruby tools/test-learning.rb _site/blog
bundle exec htmlproofer _site --disable-external
```

También se conservan los scripts oficiales `bash tools/run.sh` y
`bash tools/test.sh`. Este último limpia `_site`, compila y comprueba enlaces.
El directorio de salida anidado permite que el comprobador resuelva `/blog/...`;
**solo `_site/blog` se publica**, no el directorio padre. La comprobación no
consulta enlaces externos y no sustituye una revisión visual en el navegador.

## Publicación en GitHub Pages

1. En **Settings → Pages → Build and deployment → Source**, selecciona
   **GitHub Actions**.
2. Tras revisar y publicar tus cambios en `main`, el workflow
   [`.github/workflows/pages-deploy.yml`](.github/workflows/pages-deploy.yml)
   instalará las gemas con Ruby 3.4, compilará en producción, comprobará enlaces
   internos y desplegará el artefacto mediante las acciones oficiales de Pages.
   También admite ejecución manual desde Actions.
3. Comprueba el resultado en <https://purpesec.github.io/blog/>.

No uses la compilación Jekyll integrada de Pages ni añadas `github-pages` al
Gemfile: Chirpy requiere el build del workflow. No hace falta un PAT; se utiliza
`GITHUB_TOKEN` con permisos de Pages y OIDC. La configuración fija es:

```yaml
url: "https://purpesec.github.io"
baseurl: "/blog"
```

## Contenido y configuración

- `_config.yml`: identidad Purpe, idioma `es-ES`, zona `Europe/Madrid`, sidebar,
  modo oscuro, TOC y configuración nativa de Chirpy. `theme_mode: dark` fija el
  tema oscuro y oculta el selector nativo; déjalo vacío si prefieres seguir el
  sistema y permitir el selector claro/oscuro.
- `_posts/`: artículos `AAAA-MM-DD-slug.md`, con `date`, `title`, `description`,
  `categories` y `tags`. Las categorías son `writeups`, `resenas`,
  `certificaciones`, `laboratorios`, `guias` y `Learning`. En `Learning`, la
  segunda categoría identifica el área visible en el índice de Chirpy: `Fundamentos`,
  `Análisis de malware`, `Blue Team Operations` o `Red Team Operations`.
- `_tabs/`: Categorías, Etiquetas y Archivo, con textos de navegación
  traducidos por el locale español del tema.
- Laboratorios es una categoría, no una pestaña del menú. Aparecerá en
  Categorías al publicar la primera entrada con `categories: [laboratorios]`.
- `_data/contact.yml`: enlaces GitHub y Atom en la sidebar. No hay cuentas de
  redes, correo, analítica ni comentarios ficticios configurados.
- `assets/img/`: avatar (`avatar.jpg`) e iconos; el SVG de PurpSec se conserva.
- `tools/validate.rb`: revisión estructural que solo requiere Ruby; no compila
  Jekyll ni verifica enlaces generados.

Los tres artículos de ejemplo de la migración fueron retirados. Las publicaciones
se mantienen en `_posts/`; el primer writeup real es Meow de Hack The Box.
Practica únicamente con autorización y respeta las normas de cada plataforma.

Para enlaces internos nuevos usa filtros de Jekyll, por ejemplo
`{{ '/categories/' | relative_url }}` o `{% post_url 2026-11-01-meow-hackthebox %}`; no escribas
`/blog` dentro de cada enlace. El buscador se genera con las entradas públicas.
El TOC depende de los encabezados; los bloques de código Markdown usan Rouge y
las funciones nativas del tema.

## Carga de imágenes en los posts

`_plugins/post-images.rb` aplica estos valores automáticamente al compilar:

- Primera imagen del cuerpo: `loading="eager"` y `fetchpriority="high"`.
- Imágenes posteriores: `loading="lazy"`.
- Decodificación asíncrona y dimensiones de archivos locales PNG, JPEG y SVG,
  para reservar espacio antes de la descarga. Se respetan las dimensiones
  escritas por el autor; si solo hay una, se calcula la otra proporcionalmente.

No hace falta añadir atributos a cada publicación. El plugin no descarga imágenes
externas, no cambia el avatar ni modifica los archivos de imagen. Otros formatos
mantienen sus dimensiones explícitas, si las tienen. Usa archivos optimizados:
esta configuración mejora la prioridad de carga, no reduce su peso ni elimina
la caché del navegador.

Las pruebas se ejecutan en CI antes del build. Para correrlas localmente con las
dependencias instaladas: `bundle exec ruby tools/test-post-images.rb`.

### Guías técnicas

Las publicaciones de aprendizaje usan la categoría `Learning` y una segunda
categoría para el área, por ejemplo `categories: [Learning, "Análisis de malware"]`.
Los posts de Linux y redes pertenecen al área `Fundamentos`, donde el layout local
`_layouts/category.html`, basado en Chirpy 7.6.0, los muestra en ese orden antes
del resto. Los archivos de Blue Team Operations y Red Team Operations enlazan a
Fundamentos sin duplicar los artículos ni incluirlos en sus listas. El índice de
categorías de Chirpy solo descubre áreas que aparecen como segunda categoría en
al menos un post; conserva esa condición para cada una de las cuatro áreas. Al
actualizar Chirpy, compara el layout local con el original del tema. Las etiquetas
identifican tecnologías y temas concretos. La categoría `guias`
queda disponible para guías que no pertenezcan a un área de aprendizaje.
Mantienen el front matter común. Los posts de montaje siguen el recorrido desde
la máquina vacía hasta el entorno comprobado, con encabezados concretos para cada
fase. Los recursos y decisiones se explican donde se usan, y los errores junto
al paso afectado, sin imponer secciones de objetivos, alcance o conclusiones.
Incluyen advertencias donde una acción afecte a la seguridad y distinguen los
resultados esperados de las comprobaciones realmente ejecutadas. Las cifras
recomendadas no se presentan como requisitos oficiales ni se atribuyen al autor
experiencias que no estén documentadas.

## Compatibilidad con rutas anteriores

Se conserva `/posts/<slug>/`; GitHub Pages normaliza las peticiones
sin barra final a esas rutas de directorio. Hay alias de las
antiguas rutas de writeups y de su etiqueta con mayúscula mediante
`jekyll-redirect-from`. La antigua categoría `/categories/redes/` redirige a
`/categories/fundamentos/`. Los alias de reseñas y certificaciones se retiraron
junto con sus publicaciones de ejemplo. Los demás tags mantienen
sus slugs. Los alias son redirecciones HTML del sitio estático, no respuestas
HTTP 301 del servidor.

El feed nativo está en `/feed.xml`; `/atom.xml` y `/rss.xml` siguen sirviendo
**Atom XML válido**, no una página de redirección HTML, para conservar lectores
antiguos. Sus plantillas proceden del feed oficial; al actualizar Chirpy conviene
compararlas con la nueva versión. El sitemap nativo es `/sitemap.xml`.

## Procedencia, licencia y migración

La configuración, Gemfile, scripts, hook de fechas, pestañas y entrada principal
parten del starter oficial. `LICENSE` conserva su licencia MIT y copyright de
Cotes Chung. `LICENSE-Retypeset` conserva el aviso MIT del anterior tema de
radishzz. El historial Git y el remoto original se mantienen: no se ha creado
un repositorio nuevo. Las fuentes, componentes, plugins y dependencias
versionadas de Astro se han retirado al quedar sustituidas por Jekyll.

Los recursos de terceros del tema usan sus CDN predeterminados; el navegador
necesita red y realiza peticiones a esos proveedores. No hay analítica ni
comentarios habilitados. La PWA y la caché son las nativas de Chirpy. Para alojar
las dependencias estáticas localmente, sigue la documentación oficial de
`assets.self_host` y `chirpy-static-assets`.

### Validación de esta migración

Se resolvió `Gemfile.lock` con Ruby portátil 3.4.8 y Bundler 2.6.9. La instalación
local de dependencias se intentó pero se detuvo porque faltaba MSYS2/Devkit para
compilar extensiones nativas. Por tanto, **la compilación Jekyll y html-proofer no
se han podido ejecutar en este equipo**. El script estructural, la sintaxis Ruby
y Bash y la comprobación de whitespace se ejecutan por separado; no equivalen a
un build. El workflow contiene la compilación y prueba completa pendiente de CI.
