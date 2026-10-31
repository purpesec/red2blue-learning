# PurpSec

Blog en español sobre ciberseguridad, writeups, reseñas y certificaciones, construido con **Astro y el tema oficial [Retypeset](https://github.com/radishzzz/astro-theme-retypeset)**.

Sitio: **https://purpesec.github.io/blog/**

## Requisitos y desarrollo

- Node.js **24 LTS** recomendado (mínimo 22.12).
- pnpm **10.33.0**, la versión fijada en `package.json`.

```sh
npm install --global pnpm@10.33.0
pnpm install --frozen-lockfile
pnpm dev
```

Abre la URL local que muestre Astro, con el prefijo **`/blog/`**. Ya no hacen falta Hugo, Dart Sass ni submódulos.

```sh
pnpm check        # Comprobación de Astro y TypeScript
pnpm build        # Check, compilación estática y procesamiento LQIP
pnpm check:links  # Comprueba enlaces y recursos HTML del resultado dist
pnpm preview     # Previsualización de producción en /blog/
```

`check:links` requiere una compilación previa. Comprueba destinos locales y redirecciones, no la disponibilidad de sitios externos ni los fragmentos de encabezados.

## Estructura y configuración

- `src/config.ts`: marca, idioma, colores, navegación del pie y opciones del tema.
- `astro.config.ts`: integraciones oficiales, redirecciones y configuración de Astro.
- `src/content/posts/`: artículos Markdown o MDX.
- `src/content/about/about-es.md`: presentación del proyecto.
- `public/`: recursos estáticos, incluidos iconos y fuentes.
- `src/components/`, `src/layouts/`, `src/styles/`: implementación Retypeset.
- `.github/workflows/astro.yml`: compilación y publicación en GitHub Pages.

La configuración separa el origen `https://purpesec.github.io` (`site.url`) del prefijo `/blog` (`site.base`). No añadas `/blog/` al origen: se duplicaría en los enlaces generados. Las utilidades del tema incorporan el prefijo; en enlaces Markdown y rutas públicas escritas a mano utiliza, por ejemplo, `/blog/about/` o `/blog/icons/favicon.svg`.

## Escribir un artículo

Crea `src/content/posts/nombre-del-articulo.md`:

```md
---
title: 'Borrador: título del artículo'
published: 2026-10-31
description: 'Resumen breve y verificable.'
tags: ['Writeups', 'linux']
draft: true
lang: es
---

Contenido pendiente de desarrollar y verificar.
```

`title` y `published` son obligatorios. También se admiten `updated`, `pin`, `toc` y `abbrlink`. Este último fija una ruta independiente del nombre del archivo y solo acepta minúsculas, números y guiones. Sin él, la ruta del ejemplo es `/blog/posts/nombre-del-articulo/`.

Los borradores se muestran en desarrollo y se excluyen de producción. Cambia `draft` a `false` cuando el contenido esté revisado. Las antiguas secciones se representan mediante las etiquetas **Writeups**, **Reseñas** y **Certificaciones**.

Los tres artículos migrados conservan su contenido y fecha originales, pero están identificados explícitamente como **ejemplos editoriales pendientes de revisión**, no como experiencias personales verificadas. Antes de convertirlos en publicaciones reales, revisa afirmaciones, referencias y permisos de divulgación. Publica únicamente material de entornos autorizados.

## Migración desde Hugo

Se sustituyeron LoveIt, su submódulo, la configuración Hugo y el workflow anterior por Retypeset. El historial y el remoto Git se conservan; no es necesario reinicializar el repositorio.

Las rutas antiguas de los tres artículos, `/sobre-mi/` y los índices de secciones tienen redirecciones HTML estáticas bajo `/blog/`. `/blog/index.xml` redirige al RSS nuevo. GitHub Pages no proporciona redirecciones HTTP de servidor para estas páginas.

Los canales nuevos son `/blog/rss.xml` y `/blog/atom.xml`. El sitemap es `/blog/sitemap-index.xml`. `robots.txt` se genera dentro del sitio, pero los rastreadores solo consideran autoritativo el archivo situado en la raíz del dominio; el repositorio de proyecto no controla esa raíz.

## Publicación

En GitHub, configura **Settings → Pages → Build and deployment → Source → GitHub Actions**.

El workflow se ejecuta con cada push a `main` o manualmente desde Actions. Instala con el lockfile, compila, valida enlaces y publica `dist/` mediante el mecanismo oficial de Pages. No se necesita una rama `gh-pages` ni un token personalizado. El despliegue requiere que Pages esté habilitado y que el repositorio permita los permisos del workflow.

La migración local no publica por sí sola: revisa los cambios antes de incorporarlos al repositorio.

## Tema y licencia

Base oficial: [radishzzz/astro-theme-retypeset](https://github.com/radishzzz/astro-theme-retypeset), revisión `a636b6d393be714cab52d3fc4baddd3f3905f701`. Se conserva su licencia MIT íntegra en `LICENSE` y los créditos del pie.

Se mantienen las integraciones oficiales del tema y su lockfile. Comentarios, analítica y servicios de captura externos están desactivados en la configuración de PurpSec. Para actualizar el tema, compara manualmente con upstream y conserva configuración, contenido, prefijo y redirecciones locales; el script upstream que modifica ramas Git no se incluye.
