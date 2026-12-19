/* Guía ilustrada de la flor en corte longitudinal (RASTRO, MIT). */
(() => {
  const svg = `<rect width="340" height="320" fill="#f6f8fc"/>
  <g data-part="pedunculo"><path d="M170,312 L170,236" stroke="#3f8a2c" stroke-width="10" stroke-linecap="round"/></g>
  <g data-part="receptaculo"><ellipse cx="170" cy="230" rx="34" ry="12" fill="#6aa84f" stroke="#3d7a2c" stroke-width="2"/></g>
  <g data-part="sepalos"><path d="M140,228 C110,224 90,206 84,190 C110,196 132,208 146,222 Z M200,228 C230,224 250,206 256,190 C230,196 208,208 194,222 Z" fill="#7fb04a" stroke="#3d7a2c" stroke-width="2"/></g>
  <g data-part="petalos"><path d="M146,220 C90,200 50,130 72,80 C110,96 140,160 158,214 Z M194,220 C250,200 290,130 268,80 C230,96 200,160 182,214 Z" fill="#f5a3c7" stroke="#b5487a" stroke-width="2"/></g>
  <g data-part="ovario"><ellipse cx="170" cy="206" rx="24" ry="20" fill="#cde7a8" stroke="#5a8a2c" stroke-width="2"/></g>
  <g data-part="ovulos"><circle cx="162" cy="204" r="5" fill="#f2f4d0" stroke="#8a8a2c"/><circle cx="178" cy="204" r="5" fill="#f2f4d0" stroke="#8a8a2c"/><circle cx="170" cy="214" r="5" fill="#f2f4d0" stroke="#8a8a2c"/></g>
  <g data-part="estilo"><path d="M170,186 L170,108" stroke="#a6c86a" stroke-width="7" stroke-linecap="round"/></g>
  <g data-part="estigma"><ellipse cx="170" cy="102" rx="12" ry="7" fill="#d6c34a" stroke="#8a7a1c" stroke-width="2"/></g>
  <g data-part="filamento"><path d="M150,212 C138,170 128,140 124,120 M190,212 C202,170 212,140 216,120" fill="none" stroke="#e6e2b0" stroke-width="4"/></g>
  <g data-part="antera"><ellipse cx="124" cy="114" rx="9" ry="14" fill="#f2b400" stroke="#a87b12" stroke-width="2"/><ellipse cx="216" cy="114" rx="9" ry="14" fill="#f2b400" stroke="#a87b12" stroke-width="2"/></g>
  <g data-part="polen">${[[110, 90], [104, 74], [230, 92], [238, 76], [150, 84]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#f2c94c" stroke="#a87b12"><animate attributeName="cy" values="${y};${y - 10};${y}" dur="${2 + i * .3}s" repeatCount="indefinite"/></circle>`).join('')}</g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.flor_3d = { viewBox: '0 0 340 320', svg, anchors: { petalos: [80, 110], sepalos: [92, 196], filamento: [134, 170], antera: [124, 114], estigma: [170, 102], estilo: [170, 150], ovario: [186, 200], ovulos: [170, 214], receptaculo: [196, 232], pedunculo: [170, 290], polen: [230, 92] } };
})();
