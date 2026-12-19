/* Guía ilustrada: diamante, grafito y fullereno (RASTRO, MIT). */
(() => {
  const C = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a3f47"/>`;
  const L = (a, b, c, d) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#8b96a6" stroke-width="3"/>`;
  // diamante: red tetraédrica en perspectiva
  const dp = [[60, 80], [100, 60], [100, 100], [140, 80], [60, 140], [100, 120], [140, 140], [100, 160]];
  const de = [[0, 1], [0, 2], [1, 3], [2, 3], [0, 4], [2, 5], [3, 6], [4, 5], [5, 6], [5, 7], [4, 7], [6, 7]];
  // grafito: dos capas hexagonales
  const hexes = y => [0, 1, 2].map(k => { const cx = 180 + k * 34, pts = [...Array(6)].map((_, i) => [cx + 18 * Math.cos(i * Math.PI / 3), y + 18 * Math.sin(i * Math.PI / 3)]); return `<polygon points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#8b96a6" stroke-width="2.5"/>${pts.map(([a, b]) => C(a.toFixed(1), b.toFixed(1), 4)).join('')}`; }).join('');
  // fullereno: círculo con pentágonos y hexágonos sugeridos
  let ful = '<circle cx="300" cy="200" r="44" fill="#eef1f6" stroke="#8b96a6" stroke-width="2"/>';
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; ful += `<polygon points="${[...Array(5)].map((_, k) => `${(300 + 26 * Math.cos(a) + 9 * Math.cos(k * 1.2566)).toFixed(1)},${(200 + 26 * Math.sin(a) + 9 * Math.sin(k * 1.2566)).toFixed(1)}`).join(' ')}" fill="#cfd6e2" stroke="#3a3f47" stroke-width="1.5"/>`; }
  ful += `<polygon points="${[...Array(5)].map((_, k) => `${(300 + 10 * Math.cos(k * 1.2566 - 1.57)).toFixed(1)},${(200 + 10 * Math.sin(k * 1.2566 - 1.57)).toFixed(1)}`).join(' ')}" fill="#cfd6e2" stroke="#3a3f47" stroke-width="1.5"/>`;
  const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="800" fill="#2c3e57" font-family="system-ui">${s}</text>`;
  const svg = `<rect width="360" height="270" fill="#f6f8fc"/>${t(100, 30, 'Diamante')}${t(214, 30, 'Grafito')}${t(300, 140, 'Fullereno C₆₀')}
  <g data-part="diamante"><g data-part="enlaces">${de.map(([a, b]) => L(...dp[a], ...dp[b])).join('')}</g>${dp.map(p => C(...p)).join('')}</g>
  <g data-part="grafito">${hexes(70)}${hexes(126)}</g>
  <g data-part="capas"><line x1="170" y1="98" x2="170" y2="104" stroke="#2f86d6" stroke-width="2" stroke-dasharray="2 2"/><line x1="230" y1="92" x2="230" y2="110" stroke="#2f86d6" stroke-width="2" stroke-dasharray="3 3"/></g>
  <g data-part="fullereno">${ful}</g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.carbono_alotropos_3d = { viewBox: '0 0 360 270', svg, anchors: { diamante: [60, 140], enlaces: [120, 70], grafito: [214, 70], capas: [230, 101], fullereno: [300, 240] } };
})();
