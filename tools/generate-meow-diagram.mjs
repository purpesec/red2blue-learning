import { writeFile } from 'node:fs/promises';

// Both deliverables use the same coordinates and labels. SVG needs no runtime JS.
const output = new URL('../assets/img/posts/2026-11-01-meow/', import.meta.url);
const ink = '#253047';
const elements = [];
let serial = 0;
function base(type, x, y, width, height, extra = {}) {
  const id = `meow-${++serial}`;
  const element = { id, type, x, y, width, height, angle: 0,
    strokeColor: ink, backgroundColor: 'transparent', fillStyle: 'solid',
    strokeWidth: 2, strokeStyle: 'solid', roughness: 1, opacity: 100,
    groupIds: [], frameId: null, roundness: null, seed: serial * 7919,
    version: 1, versionNonce: serial * 104729, isDeleted: false,
    boundElements: null, updated: 1, link: null, locked: false, ...extra };
  elements.push(element);
  return element;
}
function text(x, y, width, content, size = 24, color = ink) {
  return base('text', x, y, width, content.split('\n').length * size * 1.3, {
    text: content, originalText: content, fontSize: size, fontFamily: 5,
    textAlign: 'center', verticalAlign: 'top', containerId: null,
    autoResize: false, lineHeight: 1.3, strokeColor: color, strokeWidth: 1 });
}
text(30, 30, 600, 'MEOW / HACK THE BOX', 30);
text(30, 78, 600, 'Del reconocimiento al acceso root', 20, '#596579');
const steps = [
  ['01 / RECONOCIMIENTO', 'Nmap encuentra 23/tcp abierto', '#dbeafe'],
  ['02 / CONEXIÓN', 'Telnet abre una terminal remota', '#dbeafe'],
  ['03 / AUTENTICACIÓN', 'El servidor acepta root\nsin pedir contraseña', '#ffe0dc'],
  ['04 / ACCESO PRIVILEGIADO', 'Shell como root\nNo hace falta escalar privilegios', '#fff0bf'],
  ['05 / OBJETIVO', 'ls → cat flag.txt\nLectura de la bandera', '#d8f3df']
];
steps.forEach(([label, detail, fill], i) => {
  const y = 140 + i * 178;
  const box = base('rectangle', 70, y, 520, 126, { backgroundColor: fill, roundness: { type: 3 } });
  const t = text(88, y + 19, 484, `${label}\n${detail}`, 22);
  t.groupIds = [box.id + '-group']; box.groupIds = t.groupIds;
  if (i < steps.length - 1) base('arrow', 330, y + 137, 0, 30, {
    points: [[0, 0], [0, 30]], startBinding: null, endBinding: null,
    startArrowhead: null, endArrowhead: 'arrow', elbowed: false });
});
text(30, 1000, 600, 'Laboratorio autorizado · Flag omitida · Purpe', 18, '#596579');
const diagram = { type: 'excalidraw', version: 2, source: 'https://excalidraw.com',
  elements, appState: { viewBackgroundColor: '#fbfaf7', gridSize: 20 }, files: {} };
await writeFile(new URL('meow-flujo.excalidraw', output), JSON.stringify(diagram, null, 2) + '\n');

// Embed all font subsets so Spanish characters render without remote requests.
const packageUrl = 'https://unpkg.com/@excalidraw/excalidraw@0.18.0';
const response = await fetch(packageUrl + '/?meta');
if (!response.ok) throw new Error('Cannot obtain font metadata');
const metadata = await response.json();
const paths = metadata.files.filter(f => /\/prod\/fonts\/Excalifont\/.*\.woff2$/.test(f.path));
if (!paths.length) throw new Error('Excalifont subsets missing');
const fonts = await Promise.all(paths.map(async (f, i) => {
  const r = await fetch(packageUrl + f.path);
  if (!r.ok) throw new Error('Cannot obtain Excalifont');
  const bytes = Buffer.from(await r.arrayBuffer()).toString('base64');
  return `@font-face{font-family:Excalifont${i};src:url(data:font/woff2;base64,${bytes}) format('woff2');}`;
}));
const family = paths.map((_, i) => `Excalifont${i}`).join(',') + ',sans-serif';
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const licenseResponse = await fetch('https://raw.githubusercontent.com/excalidraw/excalidraw/master/LICENSE');
if (!licenseResponse.ok) throw new Error('Cannot obtain Excalidraw license');
const license = await licenseResponse.text();
const parts = elements.map(e => {
  if (e.type === 'rectangle') {
    const { x, y, width: w, height: h } = e;
    // Slightly irregular outline keeps the sketch style in the static version.
    return `<path d="M ${x+14} ${y} Q ${x+w/2} ${y-2} ${x+w-14} ${y+1} Q ${x+w} ${y} ${x+w} ${y+14} L ${x+w-1} ${y+h-14} Q ${x+w} ${y+h} ${x+w-14} ${y+h} L ${x+14} ${y+h+1} Q ${x} ${y+h} ${x} ${y+h-14} L ${x+1} ${y+14} Q ${x} ${y} ${x+14} ${y} Z" fill="${e.backgroundColor}" stroke="${ink}" stroke-width="2"/>`;
  }
  if (e.type === 'arrow') return `<path d="M ${e.x} ${e.y} l 0 ${e.height} m -7 -8 l 7 8 l 7 -8" fill="none" stroke="${ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<text fill="${e.strokeColor}" font-size="${e.fontSize}" text-anchor="middle">${e.text.split('\n').map((line, i) => `<tspan x="${e.x+e.width/2}" y="${e.y+e.fontSize+i*e.fontSize*e.lineHeight}">${escape(line)}</tspan>`).join('')}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="1055" viewBox="0 0 660 1055" role="img" aria-labelledby="title desc"><title id="title">Meow: del reconocimiento a root</title><desc id="desc">Nmap descubre el puerto 23. Telnet conecta al servicio. El servidor acepta root sin pedir contraseña. La sesión ya tiene privilegios administrativos y permite leer flag.txt.</desc><metadata>${escape(license)}</metadata><defs><style>${fonts.join('')}text{font-family:${family};}</style></defs><rect width="660" height="1055" rx="20" fill="#fbfaf7"/>${parts.join('')}</svg>\n`;
await writeFile(new URL('meow-flujo.svg', output), svg);
if (new Set(elements.map(e => e.id)).size !== elements.length) throw new Error('Duplicate IDs');
if (elements.some(e => e.type === 'text' && e.fontFamily !== 5)) throw new Error('Wrong font');
console.log(`Generated editable Excalidraw and static SVG: ${elements.length} elements, ${paths.length} embedded font subsets.`);
