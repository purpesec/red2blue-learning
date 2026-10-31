import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { parse } from 'node-html-parser'

const root = path.resolve('dist')
const origin = 'https://purpesec.github.io'
const base = '/blog/'
const errors = []
let checked = 0

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(file) : [file]
  })
}

for (const file of walk(root).filter(file => file.endsWith('.html'))) {
  const relative = path.relative(root, file).replaceAll('\\', '/')
  const page = new URL(base + relative.replace(/index\.html$/, ''), origin)
  const doc = parse(fs.readFileSync(file, 'utf8'))
  const refs = doc.querySelectorAll('[href], [src], meta[http-equiv="refresh"]')
  for (const element of refs) {
    const raw = element.getAttribute('href') ?? element.getAttribute('src')
      ?? element.getAttribute('content')?.match(/url=(.*)/i)?.[1]
    if (!raw || /^(?:data:|mailto:|tel:|javascript:)/i.test(raw))
      continue
    const url = new URL(raw, page)
    if (url.origin !== origin)
      continue
    checked++
    if (!url.pathname.startsWith(base)) {
      errors.push(`${relative}: fuera de /blog/: ${raw}`)
      continue
    }
    const target = path.join(root, decodeURIComponent(url.pathname.slice(base.length)))
    if (!fs.existsSync(target) && !fs.existsSync(path.join(target, 'index.html'))) {
      errors.push(`${relative}: destino inexistente: ${raw}`)
    }
  }
}
if (errors.length) {
  console.error(errors.join('\n'))
  process.exitCode = 1
}
else {
  console.log(`${checked} enlaces y recursos internos comprobados en dist; todos bajo /blog/.`)
}
