/* Guía ilustrada: doble cono visto de lado y los cuatro planos que dan las cónicas. RASTRO (MIT). */
(() => {
  const V = [150, 140], H = 110, T = Math.tan(Math.PI / 6) * H;
  const cut = (id, x1, y1, x2, y2, c, t, tx, ty) => `<g data-part="${id}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><text x="${tx}" y="${ty}" font-size="11" font-weight="800" fill="${c}" font-family="system-ui">${t}</text></g>`;
  const svg = `<rect width="320" height="280" fill="#f6f8fc"/>
  <g data-part="cono"><path d="M${V[0] - T},${V[1] - H} L${V[0] + T},${V[1] - H} L${V[0]},${V[1]} Z M${V[0] - T},${V[1] + H} L${V[0] + T},${V[1] + H} L${V[0]},${V[1]} Z" fill="#cfe0f7" stroke="#5b7fb0" stroke-width="2"/></g>
  <g data-part="eje"><line x1="150" y1="20" x2="150" y2="260" stroke="#2c3e57" stroke-width="1.5" stroke-dasharray="6 4"/></g>
  <g data-part="generatriz"><line x1="${V[0] - T - 8}" y1="${V[1] + H + 14}" x2="${V[0] + T + 8}" y2="${V[1] - H - 14}" stroke="#7d8796" stroke-width="2"/></g>
  <g data-part="vertice"><circle cx="150" cy="140" r="5" fill="#2c3e57"/></g>
  ${cut('circunferencia', 80, 60, 220, 60, '#e5484d', 'Circunferencia', 228, 64)}
  ${cut('elipse', 92, 118, 210, 68, '#2fb47e', 'Elipse', 214, 100)}
  ${cut('parabola', 112, 72, 186, 202, '#f2a400', 'Parábola', 190, 212)}
  ${cut('hiperbola', 182, 30, 182, 252, '#9b6ad6', 'Hipérbola', 190, 246)}`;
  window.CONICAS_GUIDE = { viewBox: '0 0 320 280', svg, anchors: { cono: [118, 220], eje: [150, 30], generatriz: [100, 236], vertice: [150, 140], circunferencia: [110, 60], elipse: [150, 93], parabola: [149, 137], hiperbola: [182, 230] } };
})();
