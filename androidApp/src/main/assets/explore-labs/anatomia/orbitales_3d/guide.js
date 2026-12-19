/* Guía ilustrada: formas de los orbitales s, p y d (RASTRO, MIT). */
(() => {
  const lobe = (cx, cy, ang, c, len = 34) => `<ellipse cx="${cx + len * .55 * Math.cos(ang)}" cy="${cy + len * .55 * Math.sin(ang)}" rx="${len * .55}" ry="${len * .28}" transform="rotate(${ang * 180 / Math.PI} ${cx + len * .55 * Math.cos(ang)} ${cy + len * .55 * Math.sin(ang)})" fill="${c}" stroke="#2c3e57" stroke-width="1.2" opacity=".85"/>`;
  const axes = (cx, cy) => `<line x1="${cx - 44}" y1="${cy}" x2="${cx + 44}" y2="${cy}" stroke="#9aa7b8"/><line x1="${cx}" y1="${cy - 44}" x2="${cx}" y2="${cy + 44}" stroke="#9aa7b8"/>`;
  const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="800" fill="#2c3e57" font-family="system-ui">${s}</text>`;
  const P = { s: [60, 80], px: [180, 80], py: [300, 80], pz: [60, 210], dxy: [180, 210], dz2: [300, 210] };
  const svg = `<rect width="360" height="290" fill="#f6f8fc"/>
  <g data-part="ejes">${Object.values(P).map(([x, y]) => axes(x, y)).join('')}</g>
  <g data-part="s"><circle cx="60" cy="80" r="30" fill="#5b8def" opacity=".75" stroke="#2c3e57"/></g>
  <g data-part="px">${lobe(180, 80, 0, '#e5484d')}${lobe(180, 80, Math.PI, '#e5484d')}</g>
  <g data-part="py">${lobe(300, 80, -Math.PI / 2, '#2fb47e')}${lobe(300, 80, Math.PI / 2, '#2fb47e')}</g>
  <g data-part="pz">${lobe(60, 210, -Math.PI / 4, '#f2a400')}${lobe(60, 210, 3 * Math.PI / 4, '#f2a400')}</g>
  <g data-part="dxy">${[1, 3, 5, 7].map(k => lobe(180, 210, k * Math.PI / 4, '#9b6ad6', 30)).join('')}</g>
  <g data-part="dz2">${lobe(300, 210, -Math.PI / 2, '#3d9b8a', 36)}${lobe(300, 210, Math.PI / 2, '#3d9b8a', 36)}<ellipse cx="300" cy="210" rx="22" ry="7" fill="none" stroke="#3d9b8a" stroke-width="5"/></g>
  <g data-part="nucleo">${Object.values(P).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#2c3e57"/>`).join('')}</g>
  ${t(60, 136, 's')}${t(180, 136, 'pₓ')}${t(300, 136, 'p_y')}${t(60, 268, 'p_z')}${t(180, 268, 'd (4 lóbulos)')}${t(300, 268, 'd_z²')}`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.orbitales_3d = { viewBox: '0 0 360 290', svg, anchors: { nucleo: [60, 80], s: [36, 62], px: [208, 80], py: [300, 52], pz: [78, 192], dxy: [196, 194], dz2: [300, 180], ejes: [104, 80] } };
})();
