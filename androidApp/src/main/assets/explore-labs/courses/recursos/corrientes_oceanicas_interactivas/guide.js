/* Guía ilustrada: planisferio con las corrientes cálidas y frías en movimiento (RASTRO, MIT). */
(() => {
  const { L, PERU } = window.RASTRO_LAND, X = lo => 10 + (lo + 180) / 360 * 380, Y = la => 10 + (80 - la) / 150 * 250;
  const path = pts => pts.map(([lo, la], i) => `${i ? 'L' : 'M'}${X(lo).toFixed(1)},${Y(la).toFixed(1)}`).join(' ');
  let land = ''; for (const pts of Object.values(L)) land += `<path d="${path(pts)} Z" fill="#e3d6b0" stroke="#a89a6a" stroke-width=".8"/>`;
  const groups = {}; let k = 0;
  for (const [id, , warm, pts] of window.RASTRO_CURRENTS) {
    const c = warm ? '#e5484d' : '#2f86d6', pid = 'oc' + (k++);
    groups[id] = (groups[id] || '') + `<path id="${pid}" d="${path(pts)}" fill="none" stroke="${c}" stroke-width="${id === 'humboldt' ? 4.5 : 3}" stroke-linecap="round" opacity=".9"/>` +
      [0, 1, 2].map(i => `<circle r="${id === 'humboldt' ? 3.6 : 2.6}" fill="#fff" stroke="${c}" stroke-width="1.5"><animateMotion dur="5s" begin="${-i * 5 / 3}s" repeatCount="indefinite"><mpath href="#${pid}"/></animateMotion></circle>`).join('');
  }
  const svg = `<rect width="400" height="270" fill="#bfe0f5"/>${land}
  <g data-part="peru"><path d="${path(PERU)} Z" fill="#e5b54a" stroke="#8a5a00" stroke-width="1.2"/></g>
  <g data-part="afloramiento">${[0, 1].map(i => `<circle cx="${X(-80 + i * 2)}" cy="${Y(-12 - i * 5)}" r="3" fill="#2fb47e"><animate attributeName="r" values="2;6;2" dur="2s" begin="${i}s" repeatCount="indefinite"/></circle>`).join('')}</g>
  ${Object.entries(groups).map(([id, s]) => `<g data-part="${id}">${s}</g>`).join('')}`;
  const A = (lo, la) => [X(lo), Y(la)];
  window.CORRIENTES_GUIDE = { viewBox: '0 0 400 270', svg, anchors: { humboldt: A(-76, -22), frias: A(-126, 38), calidas: A(-60, 40), ecuatoriales: A(-130, -3), contracorriente: A(-140, 6), circumpolar: A(-30, -58), peru: A(-74, -10), afloramiento: A(-80, -12) } };
})();
