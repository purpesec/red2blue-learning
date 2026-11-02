import { writeFile } from 'node:fs/promises';

const elements = [];
const ink = '#253047';
let serial = 0;
function element(type, x, y, width, height, options = {}) {
  const n = ++serial;
  const item = { id: `win-${n}`, type, x, y, width, height, angle: 0,
    strokeColor: ink, backgroundColor: 'transparent', fillStyle: 'solid',
    strokeWidth: 2, strokeStyle: 'solid', roughness: 1, opacity: 100,
    groupIds: [], frameId: null, roundness: null, seed: n * 7919,
    version: 1, versionNonce: n * 104729, isDeleted: false, boundElements: null,
    updated: 1, link: null, locked: false, ...options };
  elements.push(item);
  return item;
}
function box(x, y, w, h, fill, stroke = ink, dashed = false) {
  element('rectangle', x, y, w, h, { backgroundColor: fill, strokeColor: stroke,
    strokeStyle: dashed ? 'dashed' : 'solid', roundness: { type: 3 } });
}
function text(x, y, w, value, size = 20, color = ink, align = 'center') {
  element('text', x, y, w, value.split('\n').length * size * 1.3, { text: value,
    originalText: value, fontSize: size, fontFamily: 5, textAlign: align,
    verticalAlign: 'top', containerId: null, autoResize: false, lineHeight: 1.3,
    strokeColor: color, strokeWidth: 1 });
}
function arrow(x, y, dx, dy) {
  element('arrow', x, y, Math.abs(dx), Math.abs(dy), { points: [[0, 0], [dx, dy]],
    startBinding: null, endBinding: null, startArrowhead: null, endArrowhead: 'arrow' });
}

box(278, 126, 545, 300, '#f1f5fa', '#9aacc0', true);
text(300, 138, 500, 'PROCESO EN WINDOWS', 20, '#315c88', 'left');
box(38, 224, 200, 104, '#ffffff', '#527da8');
text(48, 242, 180, 'EJECUTABLE\nArchivo en disco', 19);
arrow(238, 276, 56, 0);
box(320, 196, 190, 100, '#dbeafe', '#527da8');
text(326, 214, 178, 'PROCESO\nPID y token', 19);
box(580, 196, 195, 100, '#fff0bf', '#c49d47');
text(586, 214, 183, 'HILOS\nTID y pila', 19);
arrow(510, 246, 70, 0);
box(432, 344, 275, 58, '#d8f3df', '#70a881');
text(438, 356, 263, 'MEMORIA VIRTUAL', 19);
arrow(414, 296, 0, 48);
arrow(678, 296, 0, 48);
box(860, 224, 205, 104, '#ffffff', '#527da8');
text(868, 242, 189, 'PROCESS MONITOR\nEventos registrados', 18);
arrow(823, 276, 37, 0);
text(828, 335, 270, 'Procesos, hilos, archivos\ny Registro', 16, '#596579');

const diagram = { type: 'excalidraw', version: 2, source: 'https://excalidraw.com', elements,
  appState: { viewBackgroundColor: '#fbfaf7', gridSize: 20 }, files: {} };
await writeFile(new URL('windows-internals-arquitectura.excalidraw', import.meta.url), JSON.stringify(diagram, null, 2) + '\n');
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const parts = elements.map(e => {
  if (e.type === 'rectangle') {
    const { x, y, width: w, height: h } = e;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${e.backgroundColor}" stroke="${e.strokeColor}" stroke-width="2"${e.strokeStyle === 'dashed' ? ' stroke-dasharray="8 6"' : ''}/>`;
  }
  if (e.type === 'arrow') {
    const [dx, dy] = e.points[1];
    return `<path d="M${e.x} ${e.y} l${dx} ${dy}" fill="none" stroke="${e.strokeColor}" stroke-width="2" marker-end="url(#arrow)"/>`;
  }
  const anchor = e.textAlign === 'left' ? 'start' : 'middle';
  const x = e.textAlign === 'left' ? e.x : e.x + e.width / 2;
  return `<text fill="${e.strokeColor}" font-size="${e.fontSize}" text-anchor="${anchor}">${e.text.split('\n').map((line, i) => `<tspan x="${x}" y="${e.y + e.fontSize + i * e.fontSize * e.lineHeight}">${escape(line)}</tspan>`).join('')}</text>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="350" viewBox="0 100 1100 350" role="img" aria-labelledby="win-title win-desc"><title id="win-title">Windows internals: del archivo a la actividad</title><desc id="win-desc">Un ejecutable puede iniciar un proceso con hilos y memoria virtual; Process Monitor registra eventos del sistema. Una operación aislada no demuestra malware.</desc><defs><marker id="arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><path d="M0 0 L8 3 L0 6 Z" fill="${ink}"/></marker><style>text{font-family:'Segoe Print','Comic Sans MS',sans-serif}</style></defs><rect width="1100" height="500" rx="18" fill="#fbfaf7"/>${parts.join('')}</svg>\n`;
await writeFile(new URL('windows-internals-arquitectura.svg', import.meta.url), svg);
