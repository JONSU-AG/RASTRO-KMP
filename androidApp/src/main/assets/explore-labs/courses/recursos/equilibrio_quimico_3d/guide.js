/* Guía ilustrada: N₂ + 3 H₂ ⇌ 2 NH₃ en un recipiente con émbolo. RASTRO (MIT). */
(() => {
  const N2 = (x, y) => `<circle cx="${x}" cy="${y}" r="9" fill="#3d6ee8" stroke="#1d3f8f"/><circle cx="${x + 13}" cy="${y}" r="9" fill="#3d6ee8" stroke="#1d3f8f"/>`;
  const H2 = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#f2f4f7" stroke="#7d8796"/><circle cx="${x + 9}" cy="${y}" r="6" fill="#f2f4f7" stroke="#7d8796"/>`;
  const NH3 = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#3d6ee8" stroke="#1d3f8f"/>${[[-11, 7], [11, 7], [0, -12]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="6" fill="#f2f4f7" stroke="#7d8796"/>`).join('')}`;
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>
  <text x="190" y="28" text-anchor="middle" font-size="16" font-weight="800" fill="#2c3e57" font-family="system-ui">N₂ + 3 H₂ ⇌ 2 NH₃ + calor</text>
  <g data-part="recipiente"><path d="M90,60 V230 H290 V60" fill="#e6f0fb" stroke="#55667a" stroke-width="4"/></g>
  <g data-part="embolo"><rect x="94" y="62" width="192" height="14" fill="#9aa7b8" stroke="#55667a" stroke-width="2"/><rect x="182" y="40" width="16" height="24" fill="#9aa7b8" stroke="#55667a" stroke-width="2"/></g>
  <g data-part="nitrogeno">${N2(112, 110)}${N2(220, 190)}${N2(160, 205)}</g>
  <g data-part="hidrogeno">${H2(200, 105)}${H2(250, 130)}${H2(120, 170)}${H2(240, 214)}${H2(150, 140)}</g>
  <g data-part="amoniaco">${NH3(190, 150)}${NH3(250, 170)}${NH3(118, 210)}</g>`;
  window.EQUILIBRIO_GUIDE = { viewBox: '0 0 380 260', svg, anchors: { recipiente: [290, 140], embolo: [190, 69], nitrogeno: [112, 110], hidrogeno: [254, 130], amoniaco: [190, 150] } };
})();
