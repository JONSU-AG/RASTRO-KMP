/* Guía ilustrada del cloroplasto en corte (RASTRO, MIT). */
(() => {
  const granum = (x, y) => `<g>${[0, 1, 2, 3, 4].map(k => `<rect x="${x - 18}" y="${y - 22 + k * 9}" width="36" height="7" rx="3.5" fill="#2f8a2a" stroke="#1c5a18" stroke-width="1"/>`).join('')}</g>`;
  const G = [[100, 120], [170, 150], [240, 118], [300, 152]];
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>
  <g data-part="envoltura"><ellipse cx="200" cy="135" rx="178" ry="100" fill="#cfe9c0" stroke="#3d7a2c" stroke-width="4"/><ellipse cx="200" cy="135" rx="170" ry="92" fill="none" stroke="#5aa43f" stroke-width="2.5"/></g>
  <g data-part="estroma"><ellipse cx="200" cy="135" rx="166" ry="88" fill="#e6f5d6"/></g>
  <g data-part="lamelas">${G.slice(1).map(([x, y], i) => `<line x1="${G[i][0] + 18}" y1="${G[i][1] + 2}" x2="${x - 18}" y2="${y + 2}" stroke="#3f9b3a" stroke-width="4"/>`).join('')}</g>
  <g data-part="grana">${G.map(([x, y]) => granum(x, y)).join('')}</g>
  <g data-part="tilacoide"><rect x="152" y="185" width="36" height="7" rx="3.5" fill="#5bbd52" stroke="#1c5a18"/></g>
  <g data-part="almidon"><ellipse cx="128" cy="180" rx="16" ry="9" fill="#fff7d6" stroke="#c9a24a" stroke-width="1.5"/><ellipse cx="272" cy="90" rx="13" ry="8" fill="#fff7d6" stroke="#c9a24a" stroke-width="1.5"/></g>
  <g data-part="adn"><path d="M300,196 c8,-8 16,6 24,-2 c8,-8 14,6 4,10 c-10,4 -20,-4 -28,-8" fill="none" stroke="#7a3fb0" stroke-width="2.5"/></g>
  <g data-part="ribosomas">${[[80, 160], [92, 170], [210, 80], [222, 88], [330, 120], [340, 132]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#24476b"/>`).join('')}</g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.cloroplasto_3d = { viewBox: '0 0 400 260', svg, anchors: { envoltura: [40, 135], estroma: [200, 200], tilacoide: [170, 188], grana: [100, 110], lamelas: [205, 135], almidon: [128, 180], adn: [312, 196], ribosomas: [86, 165] } };
})();
