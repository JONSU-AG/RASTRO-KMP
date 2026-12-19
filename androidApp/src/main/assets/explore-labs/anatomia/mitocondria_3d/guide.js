/* Guía ilustrada de la mitocondria en corte (RASTRO, MIT). */
(() => {
  let cr = ''; for (let i = 0; i < 7; i++) { const x = 70 + i * 40, up = i % 2 === 0; cr += `<path d="M${x},${up ? 52 : 208} L${x},${up ? 150 : 110} C${x},${up ? 162 : 98} ${x + 14},${up ? 162 : 98} ${x + 14},${up ? 150 : 110} L${x + 14},${up ? 52 : 208}" fill="#f6b8a8" stroke="#c0392b" stroke-width="3"/>`; }
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>
  <g data-part="externa"><ellipse cx="190" cy="130" rx="176" ry="96" fill="#f08a76" stroke="#8f2a1c" stroke-width="4"/></g>
  <g data-part="espacio"><ellipse cx="190" cy="130" rx="168" ry="88" fill="#ffd9cf"/></g>
  <g data-part="interna"><ellipse cx="190" cy="130" rx="160" ry="80" fill="none" stroke="#c0392b" stroke-width="3"/></g>
  <g data-part="matriz"><ellipse cx="190" cy="130" rx="157" ry="77" fill="#fff0e8"/></g>
  <g data-part="crestas">${cr}</g>
  <g data-part="adn"><circle cx="120" cy="130" r="10" fill="none" stroke="#7a3fb0" stroke-width="2.5"/><circle cx="262" cy="134" r="8" fill="none" stroke="#7a3fb0" stroke-width="2.5"/></g>
  <g data-part="ribosomas">${[[150, 120], [158, 140], [232, 122], [300, 124], [306, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#24476b"/>`).join('')}</g>
  <g data-part="atpsintasa">${[[77, 150], [117, 110], [157, 150], [197, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y + (y > 130 ? 6 : -6)}" r="4" fill="#f2b400" stroke="#a87b12"/>`).join('')}</g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.mitocondria_3d = { viewBox: '0 0 380 260', svg, anchors: { externa: [20, 130], interna: [350, 130], crestas: [84, 100], espacio: [190, 46], matriz: [230, 180], adn: [120, 130], ribosomas: [300, 124], atpsintasa: [77, 156] } };
})();
