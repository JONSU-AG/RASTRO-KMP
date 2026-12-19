/* Guía ilustrada: célula animal en metafase de la mitosis (RASTRO, MIT). */
(() => {
  const chrom = (y, c) => `<g transform="translate(190 ${y})"><path d="M-14,-8 L14,8 M-14,8 L14,-8" stroke="${c}" stroke-width="7" stroke-linecap="round"/><circle r="3.5" fill="#2c3e57"/></g>`;
  let spindle = ''; [92, 116, 140, 164, 188].forEach(y => { spindle += `<path d="M70,140 Q130,${y} 190,${y}" fill="none" stroke="#2fb47e" stroke-width="1.6"/><path d="M310,140 Q250,${y} 190,${y}" fill="none" stroke="#2fb47e" stroke-width="1.6"/>`; });
  const svg = `<rect width="380" height="280" fill="#f6f8fc"/>
  <g data-part="membrana"><ellipse cx="190" cy="140" rx="170" ry="118" fill="#fdf2dc" stroke="#d1a64a" stroke-width="4"/></g>
  <g data-part="nucleo"><ellipse cx="190" cy="140" rx="70" ry="92" fill="none" stroke="#8e6bd8" stroke-width="2" stroke-dasharray="4 6" opacity=".7"/></g>
  <g data-part="huso">${spindle}</g>
  <g data-part="centrosomas"><g transform="translate(70 140)"><rect x="-8" y="-3" width="16" height="6" fill="#2fb47e"/><rect x="-3" y="-8" width="6" height="16" fill="#1f8a5f"/></g><g transform="translate(310 140)"><rect x="-8" y="-3" width="16" height="6" fill="#2fb47e"/><rect x="-3" y="-8" width="6" height="16" fill="#1f8a5f"/></g></g>
  <g data-part="cromosomas">${chrom(92, '#e5484d')}${chrom(116, '#3d6ee8')}${chrom(140, '#e5484d')}${chrom(164, '#3d6ee8')}${chrom(188, '#f2a400')}</g>
  <text x="190" y="270" text-anchor="middle" font-size="11" font-weight="800" fill="#55667a" font-family="system-ui">Metafase: cromosomas en el ecuador</text>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.mitosis_3d = { viewBox: '0 0 380 280', svg, anchors: { membrana: [40, 80], cromosomas: [204, 116], huso: [130, 104], centrosomas: [70, 140], nucleo: [190, 52] } };
})();
