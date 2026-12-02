#!/usr/bin/env node
/**
 * Post-build para purpesec/blog (Quartz 4):
 * 1. Copia los archivos Markdown de content/ a public/raw/ para que Copiar Markdown,
 *    ChatGPT y Claude puedan leerlos públicamente aunque el repositorio sea privado.
 * 2. Genera public/assets/js/data/search.json compatible con el validador
 *    purpesec/red2blue-learning/.github/scripts/check-index.js.
 */

import fs from "node:fs"
import path from "node:path"

const ROOT = process.cwd()
const CONTENT_DIR = path.join(ROOT, "content")
const PUBLIC_DIR = path.join(ROOT, "public")
const RAW_DIR = path.join(PUBLIC_DIR, "raw")

function walkMarkdown(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name === "assets" || entry.name.startsWith(".")) continue
      walkMarkdown(full, acc)
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      acc.push(full)
    }
  }
  return acc
}

function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return {}
  const block = m[1]
  const data = {}

  const titleM = block.match(/^title:\s*(.+?)\s*$/m)
  if (titleM) data.title = titleM[1].replace(/^["']|["']$/g, "").trim()

  const dateM = block.match(/^date:\s*(.+?)\s*$/m)
  if (dateM) data.date = dateM[1].replace(/^["']|["']$/g, "").trim()

  const descM = block.match(/^description:\s*(.+?)\s*$/m)
  if (descM) data.description = descM[1].replace(/^["']|["']$/g, "").trim()

  const parseArray = (key) => {
    const inline = block.match(new RegExp(`^${key}:\\s*\\[(.*)\\]\\s*$`, "m"))
    if (inline) {
      return inline[1]
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean)
    }
    const start = block.match(new RegExp(`^${key}:\\s*(?:\\r?\\n|$)`, "m"))
    if (start) {
      const rest = block.slice(start.index + start[0].length)
      const items = []
      for (const line of rest.split(/\r?\n/)) {
        const item = line.match(/^\s*-\s*(.+?)\s*$/)
        if (!item) break
        items.push(item[1].replace(/^["']|["']$/g, "").trim())
      }
      return items
    }
    return []
  }

  data.categories = parseArray("categories")
  data.tags = parseArray("tags")
  data.aliases = parseArray("aliases")
  return data
}

const mdFiles = walkMarkdown(CONTENT_DIR)
const searchEntries = []

for (const file of mdFiles) {
  const rel = path.relative(CONTENT_DIR, file).split(path.sep).join("/")
  const dest = path.join(RAW_DIR, rel)
  fs.mkdirSync(path.dirname(dest), { recursive: true })
  const rawText = fs.readFileSync(file, "utf8")
  fs.writeFileSync(dest, rawText, "utf8")

  // Incluir artículos reales (con alias posts/<slug>) en search.json compatible con check-index.js
  const fm = parseFrontmatter(rawText)
  const postAlias = fm.aliases.find((a) => a.startsWith("posts/"))
  if (postAlias && fm.title) {
    const slug = postAlias.replace(/^posts\//, "").replace(/\/+$/, "")
    searchEntries.push({
      title: fm.title,
      url: `/blog/posts/${slug}/`,
      categories: fm.categories.join(", "),
      tags: fm.tags.join(", "),
      date: fm.date || "",
      snippet: fm.description || "",
    })
  }
}

searchEntries.sort((a, b) => (b.date || "").localeCompare(a.date || ""))

const searchPath = path.join(PUBLIC_DIR, "assets", "js", "data", "search.json")
fs.mkdirSync(path.dirname(searchPath), { recursive: true })
fs.writeFileSync(searchPath, JSON.stringify(searchEntries, null, 2) + "\n", "utf8")

// 3. Duplicar redirecciones /posts/<slug>.html -> /posts/<slug>/index.html para compatibilidad con barra final
const postsAliasDir = path.join(PUBLIC_DIR, "posts")
let trailingRedirects = 0
if (fs.existsSync(postsAliasDir)) {
  for (const entry of fs.readdirSync(postsAliasDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue
    const slug = entry.name.slice(0, -5)
    const html = fs.readFileSync(path.join(postsAliasDir, entry.name), "utf8")
    const nestedHtml = html
      .replace(/href="\.\.\//g, 'href="../../')
      .replace(/url=\.\.\//g, "url=../../")
    const slugDir = path.join(postsAliasDir, slug)
    fs.mkdirSync(slugDir, { recursive: true })
    fs.writeFileSync(path.join(slugDir, "index.html"), nestedHtml, "utf8")
    trailingRedirects++
  }
}

console.log(
  `postbuild: ${mdFiles.length} archivos en public/raw/, ${searchEntries.length} entradas en search.json y ${trailingRedirects} redirecciones /posts/<slug>/`,
)
