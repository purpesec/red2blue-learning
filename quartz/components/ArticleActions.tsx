// @ts-ignore
import articleActionsScript from "./scripts/articleActions.inline"
import styles from "./styles/articleActions.scss"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { classNames } from "../util/lang"

export default (() => {
  const ArticleActions: QuartzComponent = ({ fileData, cfg, displayClass }: QuartzComponentProps) => {
    const relPath = fileData.relativePath ? String(fileData.relativePath) : ""
    if (!relPath) return null

    const encodedPath = relPath
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/")

    // Ruta pública servida por GitHub Pages (funciona aunque el repositorio sea privado)
    const cleanBase = (cfg.baseUrl ?? "purpesec.github.io/blog").replace(/^https?:\/\//, "").replace(/\/+$/, "")
    const basePath = cleanBase.includes("/") ? "/" + cleanBase.split("/").slice(1).join("/") : ""
    const rawFetchUrl = `${basePath}/raw/${encodedPath}`
    const publicRawUrl = `https://${cleanBase}/raw/${encodedPath}`
    const title = fileData.frontmatter?.title ?? "este artículo"

    const aiPrompt = `Lee el artículo "${title}" de Red2Blue Learning en ${publicRawUrl} y ayúdame a estudiarlo, resumirlo o resolver dudas sobre su contenido.`
    const chatgptUrl = `https://chatgpt.com/?hints=search&q=${encodeURIComponent(aiPrompt)}`
    const claudeUrl = `https://claude.ai/new?q=${encodeURIComponent(aiPrompt)}`

    return (
      <div class={classNames(displayClass, "article-actions")}>
        <button
          type="button"
          class="aa-btn aa-copy-md"
          data-raw-url={rawFetchUrl}
          aria-label="Copiar Markdown del artículo"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </svg>
          <span class="aa-copy-label">Copiar Markdown</span>
        </button>

        <details class="aa-dropdown">
          <summary class="aa-btn aa-trigger">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            <span>Consultar en IA</span>
            <svg
              class="aa-chevron"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>

          <div class="aa-menu" role="menu">
            <a href={chatgptUrl} target="_blank" rel="noopener noreferrer" role="menuitem">
              <span>Abrir en ChatGPT</span>
              <span class="aa-ext" aria-hidden="true">↗</span>
            </a>
            <a href={claudeUrl} target="_blank" rel="noopener noreferrer" role="menuitem">
              <span>Abrir en Claude</span>
              <span class="aa-ext" aria-hidden="true">↗</span>
            </a>
            <a href={rawFetchUrl} target="_blank" rel="noopener noreferrer" role="menuitem">
              <span>Ver Markdown sin formato</span>
              <span class="aa-ext" aria-hidden="true">↗</span>
            </a>
          </div>
        </details>
      </div>
    )
  }

  ArticleActions.afterDOMLoaded = articleActionsScript
  ArticleActions.css = styles

  return ArticleActions
}) satisfies QuartzComponentConstructor
