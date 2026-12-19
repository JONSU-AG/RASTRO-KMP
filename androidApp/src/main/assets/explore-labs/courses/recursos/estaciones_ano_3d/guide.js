/* Guía ilustrada: la Tierra en solsticios y equinoccios, con su eje inclinado 23,5°. RASTRO (MIT). */
(() => {
  const C = [190, 140], E = (x, y, id, lit) => `<g data-part="${id}"><circle cx="${x}" cy="${y}" r="18" fill="#1f3f6e"/><path d="M${x},${y - 18} A18,18 0 0 ${lit === 'r' ? 1 : 0} ${x},${y + 18} Z" fill="#4a90d9"/>
    <line x1="${x - 8}" y1="${y - 22}" x2="${x + 8}" y2="${y + 22}" stroke="#2c3e57" stroke-width="2.2"/><ellipse cx="${x}" cy="${y}" rx="18" ry="4" fill="none" stroke="#fff" stroke-width="1" transform="rotate(-20 ${x} ${y})"/></g>`;
  const txt = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="10" font-weight="700" fill="#2c3e57" font-family="system-ui">${t}</text>`;
  const svg = `<rect width="380" height="280" fill="#eef3fa"/>
  <g data-part="orbita"><ellipse cx="190" cy="140" rx="150" ry="90" fill="none" stroke="#7d8fb0" stroke-width="2" stroke-dasharray="6 5"/><path d="M190,50 l-10,-5 v10 Z" fill="#7d8fb0"/></g>
  <g data-part="sol"><circle cx="190" cy="140" r="30" fill="#ffcf4a"/><circle cx="190" cy="140" r="22" fill="#ffe27a"/></g>
  ${E(340, 140, 'solsticio_dic', 'l')}${E(40, 140, 'solsticio_jun', 'r')}${E(190, 50, 'equinoccio_mar', 'd')}${E(190, 230, 'equinoccio_sep', 'u')}
  ${txt(340, 176, '21 dic')}${txt(40, 176, '21 jun')}${txt(240, 52, '21 mar')}${txt(240, 232, '23 sep')}`;
  window.ESTACIONES_GUIDE = { viewBox: '0 0 380 280', svg, anchors: { sol: [190, 140], orbita: [80, 85], solsticio_dic: [340, 128], solsticio_jun: [40, 128], equinoccio_mar: [190, 40], equinoccio_sep: [190, 240] } };
})();
