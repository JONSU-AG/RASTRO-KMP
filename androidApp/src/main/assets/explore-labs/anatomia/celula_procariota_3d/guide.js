/* Guía ilustrada de la bacteria en corte (RASTRO, MIT). */
(() => {
  const R = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(8);
  let ribo = ''; for (let i = 0; i < 40; i++) { const x = 90 + R() * 180, y = 112 + R() * 56; if (Math.hypot((x - 180) / 60, (y - 140) / 22) < 1) continue; ribo += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="#24476b"/>`; }
  const svg = `<rect width="360" height="280" fill="#f6f8fc"/>
  <g data-part="flagelo"><path d="M300,140 C320,120 330,160 350,140 C360,130 362,150 372,140" fill="none" stroke="#55667a" stroke-width="3"/></g>
  <g data-part="pili">${[[110, 92, 100, 72], [150, 88, 146, 66], [220, 88, 226, 66], [260, 92, 272, 74], [120, 190, 108, 212], [240, 190, 252, 212]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#7d8796" stroke-width="2"/>`).join('')}</g>
  <g data-part="capsula"><rect x="44" y="82" width="262" height="116" rx="58" fill="#e8f4d8" stroke="#8fb06a" stroke-width="2" stroke-dasharray="5 4"/></g>
  <g data-part="pared"><rect x="56" y="92" width="238" height="96" rx="48" fill="#cfe0b0" stroke="#6a8f3a" stroke-width="3"/></g>
  <g data-part="membrana"><rect x="64" y="100" width="222" height="80" rx="40" fill="#fdf2d8" stroke="#d1a64a" stroke-width="2"/></g>
  <g data-part="citoplasma"><rect x="70" y="106" width="210" height="68" rx="34" fill="#fff8e6"/></g>
  <g data-part="ribosomas">${ribo}</g>
  <g data-part="nucleoide"><path d="M140,140 c10,-20 30,10 40,-6 c10,-16 30,10 20,20 c-10,10 -30,-8 -40,6 c-10,14 -26,0 -20,-20" fill="none" stroke="#7a3fb0" stroke-width="3"/></g>
  <g data-part="plasmido"><circle cx="248" cy="128" r="10" fill="none" stroke="#e5484d" stroke-width="3"/><circle cx="104" cy="156" r="7" fill="none" stroke="#e5484d" stroke-width="2.5"/></g>
  <g data-part="inclusiones"><circle cx="240" cy="160" r="7" fill="#f2c94c"/><circle cx="110" cy="122" r="6" fill="#f2c94c"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.celula_procariota_3d = { viewBox: '0 0 380 280', svg, anchors: { capsula: [70, 96], pared: [130, 93], membrana: [200, 101], citoplasma: [210, 170], nucleoide: [180, 134], plasmido: [248, 118], ribosomas: [120, 170], flagelo: [340, 140], pili: [150, 70], inclusiones: [240, 160] } };
})();
