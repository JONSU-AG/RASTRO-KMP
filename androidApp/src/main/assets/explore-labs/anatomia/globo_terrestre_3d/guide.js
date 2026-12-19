/* Guía ilustrada: planisferio con continentes y líneas imaginarias (RASTRO, MIT). Formas simplificadas. */
(() => {
  const X = lon => 20 + (lon + 180) / 360 * 360, Y = lat => 20 + (90 - lat) / 180 * 220;
  const poly = pts => pts.map(([lo, la]) => `${X(lo).toFixed(1)},${Y(la).toFixed(1)}`).join(' ');
  const land = (id, pts, c) => `<g data-part="${id}"><polygon points="${poly(pts)}" fill="${c}" stroke="#3d6b2c" stroke-width="1.2"/></g>`;
  const lat = (id, list, c, dash) => `<g data-part="${id}">${list.map(l => `<line x1="20" y1="${Y(l)}" x2="380" y2="${Y(l)}" stroke="${c}" stroke-width="2" ${dash ? 'stroke-dasharray="6 4"' : ''}/>`).join('')}</g>`;
  const svg = `<rect width="400" height="262" fill="#f6f8fc"/><rect x="20" y="20" width="360" height="220" fill="#bfe0f5"/>
  <g data-part="paralelos">${[-60, -30, 30, 60].map(l => `<line x1="20" y1="${Y(l)}" x2="380" y2="${Y(l)}" stroke="#7aa6c8" stroke-width=".8"/>`).join('')}${[-120, -60, 60, 120].map(l => `<line x1="${X(l)}" y1="20" x2="${X(l)}" y2="240" stroke="#7aa6c8" stroke-width=".8"/>`).join('')}</g>
  ${land('norteamerica', [[-165, 65], [-120, 72], [-80, 70], [-60, 50], [-80, 25], [-95, 17], [-80, 8], [-105, 20], [-125, 40], [-150, 58]], '#9cc96f')}
  ${land('sudamerica', [[-80, 10], [-60, 10], [-35, -7], [-40, -22], [-58, -38], [-68, -55], [-75, -45], [-72, -18], [-81, -5]], '#7fbf5a')}
  ${land('peru', [[-81, -4], [-70, -2], [-69, -11], [-70, -18], [-75, -16], [-79, -8]], '#e5484d')}
  ${land('europa', [[-10, 36], [-10, 44], [-5, 58], [20, 70], [40, 66], [40, 45], [25, 36], [10, 44]], '#c5d36a')}
  ${land('africa', [[-17, 21], [-10, 35], [10, 37], [32, 31], [51, 11], [40, -15], [30, -34], [18, -34], [10, -5], [-8, 5]], '#e0b85a')}
  ${land('asia', [[40, 45], [40, 66], [70, 74], [140, 72], [175, 66], [140, 45], [120, 22], [105, 10], [80, 8], [60, 25], [45, 30]], '#d9a36b')}
  ${land('oceania', [[114, -22], [130, -12], [145, -12], [153, -28], [146, -39], [130, -32], [115, -34]], '#b98ad6')}
  ${land('antartida', [[-180, -72], [-60, -64], [0, -70], [90, -66], [180, -72], [180, -90], [-180, -90]], '#eef4f8')}
  ${lat('ecuador', [0], '#e5484d')}${lat('tropicos', [23.44, -23.44], '#f2a400', true)}${lat('polares', [66.56, -66.56], '#2f86d6', true)}
  <g data-part="greenwich"><line x1="${X(0)}" y1="20" x2="${X(0)}" y2="240" stroke="#7a3fb0" stroke-width="2.4"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.globo_terrestre_3d = { viewBox: '0 0 400 262', svg, anchors: { sudamerica: [X(-55), Y(-15)], norteamerica: [X(-105), Y(50)], europa: [X(15), Y(55)], asia: [X(95), Y(45)], africa: [X(20), Y(5)], oceania: [X(135), Y(-25)], antartida: [X(60), Y(-80)], peru: [X(-75), Y(-10)], ecuador: [X(-150), Y(0)], tropicos: [X(160), Y(23.4)], polares: [X(-150), Y(66.5)], greenwich: [X(0), Y(-45)], paralelos: [X(-120), Y(-30)] } };
})();
