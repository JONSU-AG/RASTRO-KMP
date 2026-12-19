/* Guía ilustrada: modelo del mosaico fluido (RASTRO, MIT). */
(() => {
  let heads = '', tails = '';
  for (let i = 0; i < 20; i++) {
    const x = 20 + i * 18; if ((x > 108 && x < 156) || (x > 212 && x < 256)) continue;
    heads += `<circle cx="${x}" cy="100" r="8" fill="#f2b400" stroke="#a87b12"/><circle cx="${x}" cy="200" r="8" fill="#f2b400" stroke="#a87b12"/>`;
    tails += `<path d="M${x - 3},108 v34 M${x + 3},108 v30 M${x - 3},192 v-34 M${x + 3},192 v-30" stroke="#c9a24a" stroke-width="2"/>`;
  }
  const svg = `<rect width="380" height="290" fill="#f6f8fc"/>
  <text x="10" y="30" font-size="10" font-weight="800" fill="#55667a" font-family="system-ui">exterior</text><text x="10" y="276" font-size="10" font-weight="800" fill="#55667a" font-family="system-ui">citoplasma</text>
  <g data-part="colas">${tails}</g><g data-part="cabezas">${heads}</g>
  <g data-part="integral"><path d="M112,86 C108,120 108,180 112,214 C126,222 146,222 152,214 C156,180 156,120 152,86 C140,78 124,78 112,86 Z" fill="#9b6ad6" stroke="#5a3a8a" stroke-width="2"/></g>
  <g data-part="canal"><path d="M214,86 L214,214 L230,214 L230,86 Z M238,86 L238,214 L254,214 L254,86 Z" fill="#3d9b8a" stroke="#1d5a4a" stroke-width="2"/></g>
  <g data-part="iones"><circle cx="234" cy="60" r="5" fill="#e5484d"><animate attributeName="cy" values="50;250" dur="3s" repeatCount="indefinite"/></circle><circle cx="234" cy="140" r="5" fill="#e5484d"><animate attributeName="cy" values="50;250" dur="3s" begin="-1.5s" repeatCount="indefinite"/></circle></g>
  <g data-part="periferica"><ellipse cx="320" cy="222" rx="24" ry="14" fill="#e88a8a" stroke="#a84a4a" stroke-width="2"/></g>
  <g data-part="colesterol"><rect x="294" y="114" width="8" height="30" rx="3" fill="#7a7a7a"/><rect x="58" y="156" width="8" height="30" rx="3" fill="#7a7a7a"/></g>
  <g data-part="glucocaliz"><path d="M132,80 l-10,-18 m10,18 l8,-22 m-8,-4 l-8,-12 M70,90 l-6,-24 m6,24 l10,-20" stroke="#2fb47e" stroke-width="3" stroke-linecap="round"/>${[[122, 62], [140, 58], [124, 46], [64, 66], [80, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#2fb47e"/>`).join('')}</g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.membrana_plasmatica_3d = { viewBox: '0 0 380 290', svg, anchors: { cabezas: [38, 100], colas: [184, 150], integral: [132, 150], canal: [234, 120], periferica: [320, 222], colesterol: [298, 128], glucocaliz: [130, 56], iones: [234, 60] } };
})();
