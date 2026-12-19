/* Guía ilustrada: sólido, líquido y gas (RASTRO, MIT). Las partículas del gas se mueven. */
(() => {
  const R = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(5);
  const box = x => `<rect x="${x}" y="70" width="100" height="120" rx="6" fill="#eef4fb" stroke="#55667a" stroke-width="2.5"/>`;
  let sol = '', liq = '', gas = '', bonds = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 32 + i * 22, y = 110 + j * 22; sol += `<circle cx="${x}" cy="${y}" r="9" fill="#3d6ee8"/>`; if (i < 3) bonds += `<line x1="${x}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="#f2b400" stroke-width="2"/>`; if (j < 3) bonds += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 22}" stroke="#f2b400" stroke-width="2"/>`; }
  for (let i = 0; i < 14; i++) liq += `<circle cx="${(148 + R() * 84).toFixed(1)}" cy="${(130 + R() * 52).toFixed(1)}" r="9" fill="#3d6ee8"/>`;
  for (let i = 0; i < 7; i++) { const x = 270 + R() * 80, y = 80 + R() * 100; gas += `<circle r="9" fill="#3d6ee8" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"><animate attributeName="cx" values="${x.toFixed(0)};${(270 + R() * 80).toFixed(0)};${x.toFixed(0)}" dur="${(2 + R() * 2).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="cy" values="${y.toFixed(0)};${(80 + R() * 100).toFixed(0)};${y.toFixed(0)}" dur="${(2 + R() * 2).toFixed(1)}s" repeatCount="indefinite"/></circle>`; }
  const t = (x, s) => `<text x="${x}" y="58" text-anchor="middle" font-size="12" font-weight="800" fill="#2c3e57" font-family="system-ui">${s}</text>`;
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>${t(70, 'Sólido')}${t(190, 'Líquido')}${t(310, 'Gas')}
  <g data-part="recipiente">${box(20)}${box(140)}${box(260)}</g><g data-part="fuerzas">${bonds}</g><g data-part="particulas">${sol}${liq}${gas}</g>
  <g data-part="termometro"><rect x="30" y="214" width="320" height="10" rx="5" fill="url(#tg)"/><text x="30" y="246" font-size="10" font-weight="700" fill="#3d6ee8" font-family="system-ui">frío</text><text x="350" y="246" text-anchor="end" font-size="10" font-weight="700" fill="#e5484d" font-family="system-ui">calor</text></g>
  <defs><linearGradient id="tg"><stop offset="0" stop-color="#3d6ee8"/><stop offset="1" stop-color="#e5484d"/></linearGradient></defs>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.estados_materia_3d = { viewBox: '0 0 380 260', svg, anchors: { particulas: [54, 132], fuerzas: [65, 143], recipiente: [190, 72], termometro: [190, 219] } };
})();
