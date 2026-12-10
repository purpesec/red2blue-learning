![Portada ilustrada: dos misiles rojos y azules enfrentados sobre un fondo oscuro](assets/banner.svg)

# Red2Blue Learning

Blog de ciberseguridad en español y ruta de aprendizaje asociada: writeups,
guías técnicas y apuntes sobre fundamentos, red team, blue team y análisis de
malware.

Sitio publicado: <https://purpesec.github.io/red2blue-learning/>

## Acerca de

Red2Blue Learning reúne las publicaciones sobre ciberseguridad y las ordena como
una ruta de aprendizaje: primero redes y Linux, después seguridad ofensiva,
operaciones defensivas o análisis de malware, y finalmente writeups que aplican
esos conceptos a máquinas de práctica.

La portada del sitio (`content/index.md`) es el índice de la ruta. Cada carpeta
numerada de `content/` es una sección con su propia página de entrada.

## Estructura

```text
content/                     Contenido del sitio en Markdown
  01-Fundamentos/
  02-Red-Team-Operations/
  03-Blue-Team-Operations/
  04-Analisis-de-Malware/
  05-Writeups/
  06-Laboratorios/
quartz/                      Motor de Quartz 4 (código de terceros, MIT)
scripts/postbuild.mjs        Copia el Markdown a public/raw/ y arma search.json
quartz.config.ts             Título, idioma, tema y plugins del sitio
quartz.layout.ts             Cabecera, pie y disposición de la página
labs/binaries/               Binarios de práctica para análisis aislado
```

## Desarrollo local

Requiere Node 22 o superior.

```bash
npm ci
npx quartz build --serve
```

El sitio queda en <http://localhost:8080>. Para construir sin servidor:

```bash
npx quartz build && node scripts/postbuild.mjs
```

La salida se escribe en `public/`, que no se versiona.

## Publicación

El flujo `.github/workflows/pages-deploy.yml` compila Quartz y despliega en
GitHub Pages con cada push a `main`. No se publica desde una rama de contenido:
la rama es `main` directamente.

## Contenido para asistentes

`scripts/postbuild.mjs` copia cada archivo Markdown a `public/raw/` y genera
`public/assets/js/data/search.json`. Eso permite que los asistentes y las
acciones de "Copiar Markdown" lean los artículos como texto plano.

## Seguridad

Los artículos sobre análisis de malware describen técnicas y publican binarios
de práctica. Ejecútalos solo dentro de una máquina virtual aislada, sin acceso a
la red productiva. El detalle del reporte de problemas está en
[SECURITY.md](SECURITY.md).

## Licencias

- **Contenido** (textos, imágenes propias y laboratorios): [CC BY 4.0](LICENSE.md).
- **Motor Quartz 4** incluido en `quartz/`: MIT, según
  [quartz/LICENSE.txt](quartz/LICENSE.txt), con copyright de sus autores.

Los criterios editoriales para las referencias de cada artículo están en
[AGENTS.md](AGENTS.md).
