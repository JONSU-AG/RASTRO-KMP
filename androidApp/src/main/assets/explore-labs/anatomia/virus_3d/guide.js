/* Guía ilustrada de un virus envuelto en corte (RASTRO, MIT). */
(() => {
  const C = [190, 140];
  const spikes = [...Array(16)].map((_, i) => { const a = i * Math.PI / 8, x0 = C[0] + 92 * Math.cos(a), y0 = C[1] + 92 * Math.sin(a), x1 = C[0] + 116 * Math.cos(a), y1 = C[1] + 116 * Math.sin(a); return `<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="#9b6ad6" stroke-width="4"/><circle cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="7" fill="#c792e6" stroke="#7a3fb0"/>`; }).join('');
  const hex = r => [...Array(6)].map((_, i) => `${(C[0] + r * Math.cos(i * Math.PI / 3 + Math.PI / 6)).toFixed(1)},${(C[1] + r * Math.sin(i * Math.PI / 3 + Math.PI / 6)).toFixed(1)}`).join(' ');
  const svg = `<rect width="380" height="280" fill="#f6f8fc"/>
  <g data-part="espiculas"><g>${spikes}<animateTransform attributeName="transform" type="rotate" values="0 ${C[0]} ${C[1]};360 ${C[0]} ${C[1]}" dur="40s" repeatCount="indefinite"/></g></g>
  <g data-part="envoltura"><circle cx="${C[0]}" cy="${C[1]}" r="94" fill="#f6e3b0" stroke="#c9a24a" stroke-width="6"/></g>
  <g data-part="matriz"><circle cx="${C[0]}" cy="${C[1]}" r="82" fill="none" stroke="#e5a400" stroke-width="5" stroke-dasharray="3 3"/></g>
  <g data-part="capside"><polygon points="${hex(66)}" fill="#a8d8ef" stroke="#2f86d6" stroke-width="3"/></g>
  <g data-part="genoma"><path d="M150,130 c14,-24 30,20 44,-4 c12,-20 30,14 20,30 c-10,16 -30,-10 -44,8 c-12,14 -30,-14 -20,-34" fill="none" stroke="#e5484d" stroke-width="4"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.virus_3d = { viewBox: '0 0 380 280', svg, anchors: { envoltura: [C[0] - 94, C[1]], espiculas: [C[0] + 116, C[1]], capside: [C[0] + 50, C[1] + 30], genoma: [C[0], C[1] - 10], matriz: [C[0], C[1] + 82] } };
})();
