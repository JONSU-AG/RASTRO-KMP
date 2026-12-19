/* Guía ilustrada de la célula animal (corte). Dibujo vectorial de RASTRO (MIT): mismas partes que el modelo 3D.
 * Cada estructura es un grupo data-part tocable; anchors marca un punto real de esa estructura para la línea guía. */
(() => {
  const N = { x: 170, y: 150 };                       // centro del núcleo
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(42);
  const insideCell = (x, y) => ((x - 200) / 176) ** 2 + ((y - 151) / 123) ** 2 < 1;
  const far = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) > r;
  const arc = (r, a0, a1) => {                         // arco centrado en el núcleo, ángulos en grados (y hacia abajo)
    const p = a => [N.x + r * Math.cos(a * Math.PI / 180), N.y + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 0 1 ${x1.toFixed(1)},${y1.toFixed(1)}`;
  };
  const mito = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})">
    <ellipse rx="24" ry="11" fill="#e8604c" stroke="#8f2a1c" stroke-width="2"/>
    <path d="M-17,0 l4,-7 l4,13 l4,-13 l4,13 l4,-13 l4,13 l4,-6" fill="none" stroke="#ffd0c4" stroke-width="1.6" stroke-linejoin="round"/></g>`;

  // Ribosomas libres: puntos en el citoplasma, fuera del núcleo y de los demás organelos.
  const ribos = [];
  const avoid = [[N.x, N.y, 92], [300, 100, 34], [92, 108, 28], [300, 205, 28], [148, 232, 28], [80, 178, 32], [235, 243, 30], [252, 60, 18]];
  while (ribos.length < 70) {
    const x = 30 + rnd() * 340, y = 34 + rnd() * 236;
    if (insideCell(x, y) && ((x - 200) / 168) ** 2 + ((y - 151) / 115) ** 2 < 1 && avoid.every(a => far(x, y, ...a))) ribos.push([x, y]);
  }
  // Ribosomas adheridos al RER (forman parte del RER).
  const rerDots = [];
  for (const r of [62, 72, 82]) for (let a = -58; a <= 58; a += 9) {
    const t = a * Math.PI / 180; rerDots.push([N.x + (r + 3.6) * Math.cos(t), N.y + (r + 3.6) * Math.sin(t)]);
  }
  const chroma = [];
  for (let i = 0; i < 6; i++) {
    let d = ''; let x = N.x - 30 + rnd() * 50, y = N.y - 25 + rnd() * 50; d += `M${x.toFixed(1)},${y.toFixed(1)}`;
    for (let k = 0; k < 4; k++) { x = Math.min(N.x + 32, Math.max(N.x - 32, x + (rnd() - .5) * 26)); y = Math.min(N.y + 32, Math.max(N.y - 32, y + (rnd() - .5) * 26)); d += ` Q${(x + 6).toFixed(1)},${(y - 6).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`; }
    chroma.push(d);
  }
  const pores = [];
  for (let a = 0; a < 360; a += 36) { const t = (a + 12) * Math.PI / 180; pores.push([N.x + 50 * Math.cos(t), N.y + 50 * Math.sin(t)]); }

  const svg = `
<g data-part="citoplasma"><ellipse cx="200" cy="151" rx="178" ry="125" fill="#f6ead0"/></g>
<g data-part="citoesqueleto" fill="none" stroke="#9aa9bf" stroke-width="1.4" stroke-linecap="round" opacity=".85">
  <g stroke="transparent" stroke-width="11"><path d="M40,120 C90,90 120,60 175,42"/><path d="M340,90 C320,70 290,52 255,40"/></g>
  <path d="M40,120 C90,90 120,60 175,42"/><path d="M60,215 C110,200 150,262 205,268"/><path d="M262,252 C300,240 330,220 352,190"/>
  <path d="M340,90 C320,70 290,52 255,40"/><path d="M33,160 C50,175 52,200 70,225"/></g>
<g data-part="ribosomas" fill="#24476b">${ribos.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9"/>`).join('')}</g>
<g data-part="rel" fill="none" stroke="#3fb2a3" stroke-width="5" stroke-linecap="round">
  <rect x="50" y="154" width="66" height="46" fill="transparent" stroke="none"/>
  <path d="M58,166 q10,-9 20,0 t20,0 t14,-4"/><path d="M54,180 q10,-9 20,0 t20,0 t16,-2"/><path d="M60,194 q10,-9 20,0 t20,0 t12,2"/></g>
<g data-part="rer" fill="none" stroke="#4aa3df" stroke-width="5.5" stroke-linecap="round">
  <path d="${arc(72, -60, 60)}" stroke="transparent" stroke-width="30"/>
  <path d="${arc(62, -58, 58)}"/><path d="${arc(72, -58, 58)}"/><path d="${arc(82, -58, 58)}"/>
  <g fill="#1b4f80" stroke="none">${rerDots.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.7"/>`).join('')}</g></g>
<g data-part="nucleo">
  <circle cx="${N.x}" cy="${N.y}" r="50" fill="#b9a3ff" stroke="#5b3fc0" stroke-width="3"/>
  <circle cx="${N.x}" cy="${N.y}" r="45" fill="#cdbdff" stroke="#7b5cd6" stroke-width="1.6"/>
  <g fill="none" stroke="#5a3fb5" stroke-width="1.5" stroke-linecap="round">${chroma.map(d => `<path d="${d}"/>`).join('')}</g></g>
<g data-part="poros" fill="#ffd36e" stroke="#9a7410" stroke-width="1">${pores.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="transparent" stroke="none"/>`).join('')}${pores.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4"/>`).join('')}</g>
<g data-part="nucleolo"><circle cx="${N.x + 12}" cy="${N.y - 8}" r="14" fill="#3a1f7a"/></g>
<g data-part="golgi" fill="none" stroke="#e8902f" stroke-width="5" stroke-linecap="round">
  <rect x="270" y="78" width="60" height="58" fill="transparent" stroke="none"/>
  <path d="M278,84 Q300,98 322,84"/><path d="M276,95 Q300,110 324,95"/><path d="M278,106 Q300,121 322,106"/><path d="M282,117 Q300,130 318,117"/></g>
<g data-part="vesicula" fill="#ffc37a" stroke="#b8701c" stroke-width="1.4">
  <g fill="transparent" stroke="none"><circle cx="333" cy="122" r="10"/><circle cx="320" cy="137" r="9"/><circle cx="286" cy="136" r="9"/><circle cx="342" cy="102" r="9"/><circle cx="268" cy="118" r="8"/></g>
  <circle cx="333" cy="122" r="5.5"/><circle cx="320" cy="137" r="4.5"/><circle cx="286" cy="136" r="4.5"/><circle cx="342" cy="102" r="4"/><circle cx="268" cy="118" r="3.8"/></g>
<g data-part="mitocondria">${mito(92, 108, -32)}${mito(300, 205, 22)}${mito(148, 232, 8)}</g>
<g data-part="lisosoma" fill="#9b59b6" stroke="#5e2a78" stroke-width="1.5">
  <circle cx="235" cy="243" r="9"/><circle cx="262" cy="232" r="7"/>
  <g fill="#e7c6f5" stroke="none"><circle cx="232" cy="240" r="1.6"/><circle cx="238" cy="246" r="1.6"/><circle cx="260" cy="230" r="1.4"/><circle cx="264" cy="234" r="1.4"/></g></g>
<g data-part="centriolos" fill="#2ecc71" stroke="#167a42" stroke-width="1.4">
  <rect x="234" y="42" width="42" height="32" fill="transparent" stroke="none"/>
  <rect x="240" y="55" width="20" height="9" rx="2"/><rect x="262" y="49" width="9" height="20" rx="2"/>
  <g stroke="#0e5a30" stroke-width="1"><path d="M245,55 v9 M250,55 v9 M255,55 v9 M262,54 h9 M262,59 h9 M262,64 h9"/></g></g>
<g data-part="membrana" fill="none">
  <ellipse cx="200" cy="151" rx="180" ry="127" stroke="#8cc6f5" stroke-width="8"/>
  <ellipse cx="200" cy="151" rx="180" ry="127" stroke="#2a6fb0" stroke-width="1.6" stroke-dasharray="2 3"/></g>`;

  const onEllipse = deg => { const t = deg * Math.PI / 180; return [200 + 180 * Math.cos(t), 151 + 127 * Math.sin(t)]; };
  window.CELULA_ANIMAL_GUIDE = {
    viewBox: '0 0 400 300', svg,
    anchors: {
      membrana: onEllipse(-38), citoplasma: [112, 250], nucleo: [N.x - 40, N.y + 30], nucleolo: [N.x + 12, N.y - 8],
      poros: pores[7], rer: [N.x + 82 * Math.cos(.5), N.y + 82 * Math.sin(.5)], rel: [94, 180], golgi: [300, 106],
      mitocondria: [92, 108], lisosoma: [235, 243], vesicula: [333, 122], centriolos: [250, 59],
      ribosomas: ribos[0], citoesqueleto: [105.6, 76.5]
    }
  };
})();
