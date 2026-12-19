/* Guía ilustrada de una neurona motora con el impulso recorriendo el axón (RASTRO, MIT). */
(() => {
  const dend = [[60, 70], [40, 120], [50, 180], [100, 50], [110, 200]].map(([x, y]) => `<path d="M110,128 Q${(110 + x) / 2},${(128 + y) / 2 + 10} ${x},${y} M${x},${y} l-10,-8 M${x},${y} l-6,10" fill="none" stroke="#b07bd6" stroke-width="5" stroke-linecap="round"/>`).join('');
  let mye = '', nodes = '';
  for (let i = 0; i < 5; i++) { const x = 178 + i * 34; mye += `<rect x="${x}" y="118" width="28" height="20" rx="9" fill="#f6e6a8" stroke="#b5a44a" stroke-width="1.5"/>`; nodes += `<rect x="${x + 28}" y="124" width="6" height="8" fill="#b07bd6"/>`; }
  const term = [[364, 100], [372, 128], [364, 160]].map(([x, y]) => `<path d="M350,128 Q358,${(128 + y) / 2} ${x},${y}" fill="none" stroke="#b07bd6" stroke-width="4"/><circle cx="${x}" cy="${y}" r="6" fill="#d6a6f0" stroke="#7a3fb0"/>`).join('');
  const svg = `<rect width="390" height="250" fill="#f6f8fc"/>
  <g data-part="dendritas">${dend}</g>
  <g data-part="soma"><circle cx="115" cy="128" r="36" fill="#d6a6f0" stroke="#7a3fb0" stroke-width="2.5"/></g>
  <g data-part="nissl">${[[100, 112], [132, 116], [98, 146], [130, 146]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="#7a3fb0"/>`).join('')}</g>
  <g data-part="nucleo"><circle cx="115" cy="128" r="12" fill="#8e6bd8"/><circle cx="118" cy="126" r="4" fill="#4b2fa8"/></g>
  <g data-part="cono"><path d="M148,118 L178,124 L178,132 L148,140 Z" fill="#c792e6"/></g>
  <g data-part="axon"><line x1="178" y1="128" x2="352" y2="128" stroke="#b07bd6" stroke-width="5"/></g>
  <g data-part="mielina">${mye}</g><g data-part="ranvier">${nodes}</g><g data-part="terminales">${term}</g>
  <g data-part="impulso"><circle r="7" fill="#f2b400" stroke="#fff" stroke-width="2" opacity=".95"><animateMotion dur="2.4s" repeatCount="indefinite" path="M150,128 L352,128"/></circle></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.neurona_3d = { viewBox: '0 0 390 250', svg, anchors: { dendritas: [50, 180], soma: [115, 94], nucleo: [115, 128], nissl: [132, 146], cono: [164, 129], axon: [192, 128], mielina: [260, 118], ranvier: [245, 128], terminales: [372, 128], impulso: [300, 128] } };
})();
