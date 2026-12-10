document.addEventListener("nav", () => {
  const buttons = document.querySelectorAll<HTMLButtonElement>(".aa-copy-md")

  buttons.forEach((btn) => {
    const onCopy = async () => {
      const label = btn.querySelector<HTMLElement>(".aa-copy-label")
      const rawUrl = btn.dataset.rawUrl
      if (!label) return

      const originalText = label.textContent || "Copiar Markdown"
      label.textContent = "Copiando..."

      try {
        let content = ""
        if (rawUrl) {
          const resp = await fetch(rawUrl)
          if (resp.ok) {
            content = await resp.text()
          }
        }
        if (!content) {
          const article = document.querySelector<HTMLElement>("article.popover-hint")
          content = article ? article.innerText : document.title
        }

        await navigator.clipboard.writeText(content)
        label.textContent = "Copiado ✓"
        btn.classList.add("is-copied")
        window.setTimeout(() => {
          label.textContent = originalText
          btn.classList.remove("is-copied")
        }, 1800)
      } catch {
        label.textContent = "Error al copiar"
        window.setTimeout(() => {
          label.textContent = originalText
        }, 1800)
      }
    }

    btn.addEventListener("click", onCopy)
    window.addCleanup(() => btn.removeEventListener("click", onCopy))
  })

  // Cerrar el desplegable "Consultar en IA" al hacer clic fuera o pulsar Escape
  const onDocClick = (e: MouseEvent) => {
    const target = e.target as Node | null
    document.querySelectorAll<HTMLDetailsElement>(".aa-dropdown[open]").forEach((dd) => {
      if (target && !dd.contains(target)) {
        dd.removeAttribute("open")
      }
    })
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      document.querySelectorAll<HTMLDetailsElement>(".aa-dropdown[open]").forEach((dd) => {
        dd.removeAttribute("open")
      })
    }
  }

  document.addEventListener("click", onDocClick)
  document.addEventListener("keydown", onKeyDown)
  window.addCleanup(() => {
    document.removeEventListener("click", onDocClick)
    document.removeEventListener("keydown", onKeyDown)
  })
})
