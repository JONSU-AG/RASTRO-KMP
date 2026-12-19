/* RASTRO · esquemas de procesos dibujados y animados por RASTRO (MIT), sobre el motor de Explora (anatomia.js).
 * Reemplazan a las ilustraciones de referencia: cada paso del proceso es una parte tocable con su explicación,
 * las flechas llevan partículas en movimiento y un resaltado recorre los pasos en orden. Solo SVG + SMIL/CSS. */
(() => {
'use strict';
let uid = 0;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
// texto en una o dos líneas centrado en (x, y)
function label(x, y, text, o = {}) {
  const size = o.size || 11, max = o.max || 16, words = String(text).split(' '), lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  lines.push(cur);
  const y0 = y - (lines.length - 1) * size * .55;
  return lines.map((l, i) => `<text x="${x}" y="${(y0 + i * size * 1.12 + size * .36).toFixed(1)}" text-anchor="middle" font-size="${size}" font-weight="${o.weight || 800}" fill="${o.color || '#1c2b3a'}" font-family="system-ui">${esc(l)}</text>`).join('');
}
const K = {
  label,
  /** Paso del proceso: caja redondeada tocable (data-part) con su nombre. `step` fija el orden del resaltado. */
  node(id, x, y, w, h, text, color, o = {}) {
    return `<g data-part="${id}" class="pk-node" style="--d:${(o.step ?? 0) * 1.4}s"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${o.r ?? 12}" fill="${color}" stroke="${o.stroke || '#2c3e57'}" stroke-width="1.8"/>${o.icon || ''}${label(x, y + (o.dy || 0), text, { size: o.size || 10.5, max: o.max || Math.max(8, Math.round(w / 6.4)), color: o.ink })}</g>`;
  },
  /** Flecha con partículas que avanzan por ella. */
  flow(d, color = '#55667a', o = {}) {
    const id = 'pkp' + (++uid), n = o.dots ?? 3, dur = o.dur || 2.6;
    let s = `<path id="${id}" d="${d}" fill="none" stroke="${color}" stroke-width="${o.width || 2.4}" ${o.dash ? 'stroke-dasharray="6 5"' : ''} marker-end="url(#pk-ar)" opacity=".9"/>`;
    for (let i = 0; i < n; i++) s += `<circle r="${o.r || 3.6}" fill="${o.dot || color}" stroke="#fff" stroke-width=".8"><animateMotion dur="${dur}s" begin="${(-i * dur / n).toFixed(2)}s" repeatCount="indefinite"><mpath href="#${id}"/></animateMotion></circle>`;
    return s;
  },
  svg(body, bg = '#f6f8fc', w = 400, h = 300) {
    return `<style>.pk-node rect{transition:filter .2s}.pk-node{animation:pkpulse ${K.cycle}s infinite;animation-delay:var(--d)}@keyframes pkpulse{0%,6%{filter:drop-shadow(0 0 0 #f2b400)}2%{filter:drop-shadow(0 0 7px #f2b400)}}</style>
    <defs><marker id="pk-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#55667a"/></marker></defs>
    <rect width="${w}" height="${h}" fill="${bg}"/>${body}`;
  },
  cycle: 9,
  /** Arranca la página: P = { id, title, subtitle, intro, viewBox, svg, nodes: [[id, nombre, info, ancla]] }. */
  start(P) {
    K.cycle = Math.max(6, P.nodes.length * 1.4);
    const anchors = {}; P.nodes.forEach(([id, , , a]) => { anchors[id] = a; });
    Rastro3D.start({
      guideLabels: false,
      title: P.title, subtitle: P.subtitle || 'Toca un paso para ver qué ocurre', intro: P.intro,
      guide: { viewBox: P.viewBox || '0 0 400 300', svg: typeof P.svg === 'function' ? P.svg() : P.svg, anchors },
      credits: 'Esquema dibujado y animado por RASTRO (licencia MIT) a partir de los contenidos revisados de la lección. Formas simplificadas; no está a escala.',
      parts: P.nodes.map(([id, name, info]) => ({ id, name, info }))
    });
  }
};
window.ProcessKit = K;
})();
