/* Guía ilustrada de la célula vegetal madura. Dibujo vectorial de RASTRO (MIT).
 * Se diferencia de la animal por la pared celular, los plasmodesmos, la vacuola central y los cloroplastos,
 * y por no tener centriolos. Cada estructura es un grupo data-part tocable con su punto de anclaje real. */
(() => {
  const N = { x: 70, y: 96 };                         // núcleo desplazado a un lado por la vacuola
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const arc = (r, a0, a1) => {
    const p = a => [N.x + r * Math.cos(a * Math.PI / 180), N.y + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
  };
  const chloro = (x, y, rot, rx = 16, ry = 8.5) => `<g transform="translate(${x} ${y}) rotate(${rot})">
    <ellipse rx="${rx}" ry="${ry}" fill="#4caf50" stroke="#2b6b2f" stroke-width="1.8"/>
    <g fill="#1f5a23">${[-8, -2, 4, 10].map(dx => `<rect x="${dx - 1.6}" y="${-ry * .55}" width="3.2" height="${ry * 1.1}" rx=".8"/>`).join('')}</g></g>`;
  const mito = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">
    <ellipse rx="15" ry="7" fill="#e8604c" stroke="#8f2a1c" stroke-width="1.6"/>
    <path d="M-10,0 l3,-4 l3,8 l3,-8 l3,8 l3,-8 l2,4" fill="none" stroke="#ffd0c4" stroke-width="1.2"/></g>`;
  const chloros = [[180, 33, 0], [300, 33, 0], [369, 118, 90, 15, 7], [369, 212, 90, 15, 7], [300, 267, 0], [180, 267, 0], [42, 250, -30]];
  const inVacuole = (x, y) => x > 122 && x < 366 && y > 38 && y < 262;
  const blocked = [[N.x, N.y, 56], [75, 191, 24], [105, 160, 20], [220, 267, 20], ...chloros.map(c => [c[0], c[1], 20])];
  const ribos = [];
  while (ribos.length < 46) {
    const x = 28 + rnd() * 344, y = 28 + rnd() * 244;
    if (!inVacuole(x, y) && blocked.every(([bx, by, r]) => Math.hypot(x - bx, y - by) > r)) ribos.push([x, y]);
  }
  const rerDots = [];
  for (const r of [39, 46]) for (let a = 22; a <= 108; a += 10) { const t = a * Math.PI / 180; rerDots.push([N.x + (r + 3) * Math.cos(t), N.y + (r + 3) * Math.sin(t)]); }
  const plasmo = [[110, 16, 0], [250, 16, 0], [170, 284, 0], [300, 284, 0], [16, 120, 90], [16, 200, 90], [384, 160, 90]];

  const svg = `
<g data-part="pared"><rect x="8" y="8" width="384" height="284" rx="22" fill="#c5d68a" stroke="#4f6b16" stroke-width="2.4"/></g>
<g data-part="plasmodesmos">${plasmo.map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">
  <rect x="-8" y="-9" width="16" height="18" fill="transparent"/>
  <rect x="-2" y="-8" width="4" height="16" rx="1.5" fill="#fff4cf" stroke="#3d5a10" stroke-width="1.2"/></g>`).join('')}</g>
<g data-part="citoplasma"><rect x="23.5" y="23.5" width="353" height="253" rx="11" fill="#eef5d3"/></g>
<g data-part="ribosomas" fill="#24476b">${ribos.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8"/>`).join('')}</g>
<g data-part="vacuola"><rect x="128" y="44" width="232" height="212" rx="46" fill="#cfe6fb" stroke="#3d85c6" stroke-width="3.2"/></g>
<g data-part="rer" fill="none" stroke="#4aa3df" stroke-width="4.5" stroke-linecap="round">
  <path d="${arc(43, 18, 112)}" stroke="transparent" stroke-width="22"/>
  <path d="${arc(39, 20, 110)}"/><path d="${arc(46, 20, 110)}"/>
  <g fill="#1b4f80" stroke="none">${rerDots.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.5"/>`).join('')}</g></g>
<g data-part="nucleo">
  <circle cx="${N.x}" cy="${N.y}" r="30" fill="#b9a3ff" stroke="#5b3fc0" stroke-width="2.6"/>
  <circle cx="${N.x}" cy="${N.y}" r="26" fill="#cdbdff" stroke="#7b5cd6" stroke-width="1.4"/>
  <g fill="none" stroke="#5a3fb5" stroke-width="1.3" stroke-linecap="round"><path d="M55,90 q6,-8 12,0 t10,4"/><path d="M58,106 q8,6 16,-2"/><path d="M80,102 q4,-8 -2,-14"/></g></g>
<g data-part="nucleolo"><circle cx="${N.x + 6}" cy="${N.y - 5}" r="8.5" fill="#3a1f7a"/></g>
<g data-part="golgi" fill="none" stroke="#e8902f" stroke-width="4.2" stroke-linecap="round">
  <rect x="56" y="176" width="40" height="32" fill="transparent" stroke="none"/>
  <path d="M60,182 Q76,192 92,182"/><path d="M60,191 Q76,201 92,191"/><path d="M62,200 Q76,209 90,200"/></g>
<g data-part="mitocondria">${mito(105, 160, 70)}${mito(220, 267, 0)}</g>
<g data-part="cloroplastos">${chloros.map(c => chloro(...c)).join('')}</g>
<g data-part="membrana" fill="none"><rect x="22" y="22" width="356" height="256" rx="12" stroke="#2f7fc4" stroke-width="2.6"/>
  <rect x="22" y="22" width="356" height="256" rx="12" stroke="transparent" stroke-width="7"/></g>`;

  window.CELULA_VEGETAL_GUIDE = {
    viewBox: '0 0 400 300', svg,
    anchors: {
      pared: [15, 64], plasmodesmos: [110, 16], membrana: [378, 70], citoplasma: [36, 214], vacuola: [300, 128],
      nucleo: [N.x - 26, N.y + 15], nucleolo: [N.x + 6, N.y - 5], cloroplastos: [180, 33], mitocondria: [105, 160],
      rer: [N.x + 46 * Math.cos(1.2), N.y + 46 * Math.sin(1.2)], golgi: [76, 196], ribosomas: ribos[0]
    }
  };
})();
