/* Guía ilustrada: corte transversal de una hoja (RASTRO, MIT). */
(() => {
  let pal = '', esp = '', clo = '';
  for (let i = 0; i < 12; i++) { const x = 30 + i * 28; pal += `<rect x="${x}" y="58" width="22" height="54" rx="10" fill="#9fd68a" stroke="#3d7a2c" stroke-width="1.2"/>`; clo += `<circle cx="${x + 7}" cy="${72 + (i % 3) * 12}" r="3.2" fill="#2f8a2a"/><circle cx="${x + 15}" cy="${86 + (i % 2) * 14}" r="3.2" fill="#2f8a2a"/>`; }
  const R = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(4);
  for (let i = 0; i < 18; i++) { const x = 34 + R() * 320, y = 132 + R() * 46; if (x > 170 && x < 230) continue; esp += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="13" ry="9" fill="#c4e6a8" stroke="#3d7a2c" stroke-width="1.1"/>`; }
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>
  <g data-part="cuticula"><rect x="20" y="30" width="340" height="8" rx="3" fill="#f2e6a0" stroke="#b5a44a"/></g>
  <g data-part="epi_sup">${[...Array(12)].map((_, i) => `<rect x="${20 + i * 28.3}" y="38" width="28" height="18" fill="#eef7e6" stroke="#7aa65a" stroke-width="1"/>`).join('')}</g>
  <g data-part="empalizada">${pal}</g><g data-part="cloroplastos">${clo}</g>
  <g data-part="esponjoso">${esp}</g>
  <g data-part="xilema"><circle cx="190" cy="150" r="18" fill="#9bc4e6" stroke="#2f5d9a" stroke-width="2"/>${[[184, 144], [196, 146], [190, 156]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#2f5d9a"/>`).join('')}</g>
  <g data-part="floema"><path d="M172,168 A20,14 0 0 0 208,168" fill="#e6b38a" stroke="#a0522d" stroke-width="2"/></g>
  <g data-part="epi_inf">${[...Array(12)].map((_, i) => i === 8 ? '' : `<rect x="${20 + i * 28.3}" y="190" width="28" height="16" fill="#eef7e6" stroke="#7aa65a" stroke-width="1"/>`).join('')}</g>
  <g data-part="estomas"><path d="M246,190 c-6,8 -6,14 0,16 c4,-4 6,-10 6,-16 Z M266,190 c6,8 6,14 0,16 c-4,-4 -6,-10 -6,-16 Z" fill="#7fbf5a" stroke="#3d7a2c"/>
    <circle cx="256" cy="216" r="3" fill="#8fc8ff"><animate attributeName="cy" values="200;236" dur="2s" repeatCount="indefinite"/></circle></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.hoja_3d = { viewBox: '0 0 380 250', svg, anchors: { cuticula: [60, 34], epi_sup: [100, 47], empalizada: [150, 90], esponjoso: [100, 160], xilema: [190, 140], floema: [190, 172], epi_inf: [100, 198], estomas: [256, 198], cloroplastos: [310, 86] } };
})();
