/* Guía ilustrada: red cristalina del cloruro de sodio vista de frente (RASTRO, MIT). */
(() => {
  let ions = '', na = '', cl = '', lines = '';
  for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) {
    const x = 70 + i * 50, y = 40 + j * 50, isNa = (i + j) % 2 === 0;
    if (i < 4) lines += `<line x1="${x}" y1="${y}" x2="${x + 50}" y2="${y}" stroke="#b9c2cf" stroke-width="2"/>`;
    if (j < 4) lines += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 50}" stroke="#b9c2cf" stroke-width="2"/>`;
    const c = isNa ? `<circle cx="${x}" cy="${y}" r="11" fill="#9b6ad6" stroke="#5a3a8a" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="system-ui">Na⁺</text>`
      : `<circle cx="${x}" cy="${y}" r="19" fill="#47c46b" stroke="#2a7a40" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#0d3b1b" font-family="system-ui">Cl⁻</text>`;
    if (isNa) na += c; else cl += c;
  }
  const svg = `<rect width="380" height="290" fill="#f6f8fc"/>
  <g data-part="enlace">${lines}</g>
  <g data-part="celda"><rect x="120" y="90" width="100" height="100" fill="#f2b400" opacity=".14" stroke="#e5a400" stroke-width="3" stroke-dasharray="6 4"/></g>
  <g data-part="cl">${cl}</g><g data-part="na">${na}</g>
  <g data-part="coordinacion"><circle cx="170" cy="140" r="64" fill="none" stroke="#e5484d" stroke-width="2.5" stroke-dasharray="4 4"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.cristal_nacl_3d = { viewBox: '0 0 380 290', svg, anchors: { na: [70, 40], cl: [120, 40], enlace: [145, 240], celda: [220, 190], coordinacion: [215, 186] } };
})();
