/* Guía ilustrada: líneas del campo magnético de un imán de barra y brújulas alrededor. RASTRO (MIT). */
(() => {
  const C = [190, 140];
  let lines = '', arrows = '';
  for (const L of [55, 85, 125, 175]) for (const s of [1, -1]) {
    let d = ''; for (let i = 0; i <= 40; i++) { const th = .3 + (Math.PI - .6) * i / 40, r = L * Math.sin(th) ** 2; d += `${i ? 'L' : 'M'}${(C[0] + r * Math.cos(th)).toFixed(1)},${(C[1] - s * r * Math.sin(th)).toFixed(1)} `; }
    lines += `<path d="${d}" fill="none" stroke="#5b8def" stroke-width="1.8"/>`;
    arrows += `<path d="M${C[0] + 6},${C[1] - s * L} l-10,-5 v10 Z" fill="#1d5fa0"/>`;
  }
  const B = (x, y) => { const rx = x - C[0], ry = -(y - C[1]), r = Math.hypot(rx, ry), ux = rx / r, uy = ry / r, d = 3 * ux; return [d * ux - 1, d * uy]; };
  const comp = [...Array(8)].map((_, i) => { const a = i * Math.PI / 4 + .2, x = C[0] + 150 * Math.cos(a), y = C[1] + 105 * Math.sin(a); const [bx, by] = B(x, y), ang = Math.atan2(-by, bx) * 180 / Math.PI; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(1)})"><circle r="11" fill="#fff" stroke="#55667a" stroke-width="1.5"/><path d="M9,0 L0,-3 L0,3 Z" fill="#e5484d"/><path d="M-9,0 L0,-3 L0,3 Z" fill="#3d6ee8"/></g>`; }).join('');
  const svg = `<rect width="380" height="280" fill="#f6f8fc"/>
  <g data-part="lineas_campo">${lines}${arrows}</g>
  <g data-part="polo_norte"><rect x="190" y="124" width="60" height="32" fill="#e5484d" stroke="#8f1f24" stroke-width="2"/><text x="220" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="system-ui">N</text></g>
  <g data-part="polo_sur"><rect x="130" y="124" width="60" height="32" fill="#3d6ee8" stroke="#1d3f8f" stroke-width="2"/><text x="160" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#fff" font-family="system-ui">S</text></g>
  <g data-part="brujulas">${comp}</g>`;
  window.CAMPO_GUIDE = { viewBox: '0 0 380 280', svg, anchors: { lineas_campo: [190, 55], polo_norte: [240, 140], polo_sur: [140, 140], brujulas: [C[0] + 150 * Math.cos(.2), C[1] + 105 * Math.sin(.2)] } };
})();
