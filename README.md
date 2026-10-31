# Mi Blog

Blog personal con [Hugo](https://gohugo.io/) y el tema [LoveIt](https://github.com/dillonzq/LoveIt), publicado en GitHub Pages.

Secciones:

- `writeups` — resoluciones de CTFs, máquinas y laboratorios
- `resenas` — libros, plataformas y herramientas
- `certificaciones` — experiencias preparando exámenes
- `sobre-mi` — presentación

## Requisitos

- Hugo **extended** ≥ 0.169
- [Dart Sass](https://sass-lang.com/install/) (el tema LoveIt lo necesita para compilar los estilos)
- El tema está como git submodule, así que tras clonar recuerda `git submodule update --init --recursive`

## Desarrollo local

```bash
hugo server --buildDrafts
```

## Crear una entrada nueva

```bash
hugo new content "writeups/nombre-del-articulo/index.md"
# edita el front matter (title, date, tags, categories) y el contenido
```

## Publicar

El repositorio usa GitHub Actions (`.github/workflows/hugo.yml`): cada push a `main` compila el sitio y lo desplaza a GitHub Pages automáticamente.

Pasos para la primera publicación:

1. Crea un repositorio en GitHub y añade el remoto:
   ```bash
   git remote add origin git@github.com:TU-USUARIO/TU-REPO.git
   git push -u origin main
   ```
2. En el repo: **Settings → Pages → Build and deployment → Source = GitHub Actions**.
3. Antes del primer push, cambia en `hugo.toml` el `baseURL` y los placeholders (`TU-USUARIO`, `Tu Nombre`).
