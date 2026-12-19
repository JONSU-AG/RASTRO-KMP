/* Guía ilustrada del ADN (RASTRO, MIT): doble hélice desenrollada como escalera, con sus bases y puentes. */
(() => {
  const pairs = [['A', 'T'], ['G', 'C'], ['T', 'A'], ['C', 'G'], ['A', 'T'], ['G', 'C']], col = { A: '#e5484d', T: '#f2b400', G: '#2fb47e', C: '#3d6ee8' };
  const id = { A: 'adenina', T: 'timina', G: 'guanina', C: 'citosina' };
  let s = '<rect width="360" height="280" fill="#f6f8fc"/>';
  let back = '', phos = '', bases = '', hb = '';
  pairs.forEach(([l, r], i) => {
    const y = 40 + i * 38;
    back += `<rect x="64" y="${y - 12}" width="22" height="24" rx="4" fill="#9aa7b8"/><rect x="274" y="${y - 12}" width="22" height="24" rx="4" fill="#9aa7b8"/>`;
    phos += `<circle cx="75" cy="${y + 19}" r="7" fill="#f2994a"/><circle cx="285" cy="${y + 19}" r="7" fill="#f2994a"/>`;
    bases += `<g data-part="${id[l]}"><rect x="86" y="${y - 9}" width="80" height="18" rx="5" fill="${col[l]}"/><text x="126" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="system-ui">${l}</text></g>`;
    bases += `<g data-part="${id[r]}"><rect x="194" y="${y - 9}" width="80" height="18" rx="5" fill="${col[r]}"/><text x="234" y="${y + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="system-ui">${r}</text></g>`;
    const n = (l === 'G' || l === 'C') ? 3 : 2;
    for (let k = 0; k < n; k++) hb += `<line x1="170" y1="${y - 5 + k * 5}" x2="190" y2="${y - 5 + k * 5}" stroke="#55667a" stroke-width="1.6" stroke-dasharray="2 2"/>`;
  });
  s += `<g data-part="esqueleto"><line x1="75" y1="24" x2="75" y2="262" stroke="#9aa7b8" stroke-width="4"/><line x1="285" y1="24" x2="285" y2="262" stroke="#9aa7b8" stroke-width="4"/>${back}</g>`;
  s += `<g data-part="fosfato">${phos}</g>${bases}<g data-part="puentes">${hb}</g>`;
  s += `<g data-part="surcos"><path d="M318,40 C340,90 340,130 318,170 M318,180 C334,210 334,236 318,256" fill="none" stroke="#7a5ab8" stroke-width="3"/><text x="336" y="110" font-size="9" font-weight="800" fill="#7a5ab8" font-family="system-ui" transform="rotate(90 336 110)">surco mayor</text><text x="340" y="206" font-size="9" font-weight="800" fill="#7a5ab8" font-family="system-ui" transform="rotate(90 340 206)">menor</text></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.adn_3d = { viewBox: '0 0 360 280', svg: s, anchors: { esqueleto: [75, 230], fosfato: [75, 59], adenina: [110, 40], timina: [250, 40], guanina: [110, 78], citosina: [250, 78], puentes: [180, 154], surcos: [330, 100] } };
})();
