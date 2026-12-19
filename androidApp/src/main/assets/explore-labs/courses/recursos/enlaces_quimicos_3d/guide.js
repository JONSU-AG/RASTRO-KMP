/* Guía ilustrada: los tres tipos de enlace, uno por columna. RASTRO (MIT). */
(() => {
  const txt = (x, y, t, s = 11, c = '#2c3e57', w = 800) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="${w}" fill="${c}" font-family="system-ui">${t}</text>`;
  const e = (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="#2fb4ff" stroke="#0b5b8c"/>`;
  // grilla metálica
  let metal = '', sea = '';
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) metal += `<circle cx="${262 + i * 34}" cy="${92 + j * 34}" r="11" fill="#c9a24a" stroke="#7a5d1c" stroke-width="1.5"/>` + txt(262 + i * 34, 96 + j * 34, '+', 12, '#4a3608');
  const R = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(4);
  for (let i = 0; i < 16; i++) sea += e((248 + R() * 96).toFixed(0), (80 + R() * 130).toFixed(0));
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>
  ${txt(64, 30, 'Iónico', 13)}${txt(190, 30, 'Covalente', 13)}${txt(312, 30, 'Metálico', 13)}
  <line x1="127" y1="20" x2="127" y2="240" stroke="#d5dce6"/><line x1="250" y1="20" x2="250" y2="240" stroke="#d5dce6"/>
  <g data-part="cation_na"><circle cx="40" cy="120" r="20" fill="#9b6ad6" stroke="#5a3a8a" stroke-width="2"/>${txt(40, 124, 'Na⁺', 11, '#fff')}</g>
  <g data-part="anion_cl"><circle cx="92" cy="120" r="27" fill="#47c46b" stroke="#2a7a40" stroke-width="2"/>${txt(92, 124, 'Cl⁻', 12, '#0d3b1b')}</g>
  <g data-part="electron_transferido"><path d="M44,92 C56,66 80,66 88,88" fill="none" stroke="#2fb4ff" stroke-width="2.5" marker-end="url(#ar)"/>${e(44, 92)}</g>
  <g data-part="red_cristalina">${[0, 1, 2].map(i => [0, 1].map(j => `<circle cx="${34 + i * 30}" cy="${186 + j * 28}" r="${(i + j) % 2 ? 11 : 8}" fill="${(i + j) % 2 ? '#47c46b' : '#9b6ad6'}"/>`).join('')).join('')}</g>
  <g data-part="atomo_o"><circle cx="190" cy="110" r="24" fill="#e5484d" stroke="#8f1f24" stroke-width="2"/>${txt(190, 115, 'O', 14, '#fff')}</g>
  <g data-part="atomo_h"><circle cx="152" cy="170" r="16" fill="#f2f4f7" stroke="#7d8796" stroke-width="2"/>${txt(152, 175, 'H', 12)}<circle cx="228" cy="170" r="16" fill="#f2f4f7" stroke="#7d8796" stroke-width="2"/>${txt(228, 175, 'H', 12)}</g>
  <g data-part="par_compartido">${e(166, 140)}${e(174, 148)}${e(206, 148)}${e(214, 140)}</g>
  <g data-part="par_libre_o">${e(182, 78)}${e(198, 78)}${e(214, 96)}${e(166, 96)}</g>
  <g data-part="mar_electrones"><rect x="244" y="74" width="106" height="146" rx="10" fill="#bfe0ff" opacity=".6"/>${sea}</g>
  <g data-part="cationes_metalicos">${metal}</g>
  <defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#2fb4ff"/></marker></defs>`;
  window.ENLACES_GUIDE = { viewBox: '0 0 380 260', svg, anchors: { cation_na: [40, 120], anion_cl: [100, 128], electron_transferido: [66, 70], red_cristalina: [64, 200], atomo_o: [196, 104], atomo_h: [228, 176], par_compartido: [170, 144], par_libre_o: [198, 78], mar_electrones: [300, 216], cationes_metalicos: [296, 126] } };
})();
