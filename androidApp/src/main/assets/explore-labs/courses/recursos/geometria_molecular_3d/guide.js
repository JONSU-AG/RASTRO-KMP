/* Guía ilustrada: amoníaco (NH₃), forma piramidal trigonal según la RPECV. RASTRO (MIT). */
(() => {
  const H = [[86, 196], [150, 214], [214, 196]];
  const svg = `<rect width="300" height="260" fill="#f6f8fc"/>
  <g data-part="pares_libres"><ellipse cx="150" cy="78" rx="24" ry="40" fill="#9bd0ff" opacity=".7" stroke="#4a8fd0" stroke-width="1.5"/><circle cx="143" cy="70" r="4" fill="#1d5fa0"/><circle cx="157" cy="70" r="4" fill="#1d5fa0"/></g>
  <g data-part="enlaces">${H.map(([x, y]) => `<line x1="150" y1="140" x2="${x}" y2="${y}" stroke="#8b96a6" stroke-width="9" stroke-linecap="round"/>`).join('')}</g>
  <g data-part="angulo"><path d="M118,168 Q150,190 182,168" fill="none" stroke="#e5a400" stroke-width="3"/><text x="150" y="196" text-anchor="middle" font-size="13" font-weight="800" fill="#9a6a00" font-family="system-ui">107°</text></g>
  <g data-part="atomo_central"><circle cx="150" cy="140" r="30" fill="#3d6ee8" stroke="#1d3f8f" stroke-width="2"/><text x="150" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="system-ui">N</text></g>
  <g data-part="atomos_enlazados">${H.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#f2f4f7" stroke="#7d8796" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#3a3f47" font-family="system-ui">H</text>`).join('')}</g>`;
  window.MOLECULAR_GUIDE = { viewBox: '0 0 300 260', svg, anchors: { atomo_central: [168, 124], atomos_enlazados: [214, 196], enlaces: [118, 168], pares_libres: [150, 52], angulo: [182, 168] } };
})();
