/* Guía ilustrada del aparato urinario de frente, con un riñón en corte (RASTRO, MIT). */
(() => {
  const drop = (d, b) => `<circle r="3.5" fill="#f2d33a"><animateMotion dur="3s" begin="${b}s" repeatCount="indefinite" path="${d}"/></circle>`;
  const ureL = 'M110,150 C116,200 140,240 160,262', ureR = 'M250,150 C244,200 220,240 200,262';
  const svg = `<rect width="360" height="320" fill="#f6f8fc"/>
  <g data-part="aorta"><rect x="168" y="10" width="12" height="250" fill="#e5484d"/><rect x="184" y="10" width="12" height="250" fill="#3d6ee8"/></g>
  <g data-part="arteria"><path d="M168,110 L128,112 M196,112 L236,114" stroke="#e5484d" stroke-width="6"/></g>
  <g data-part="vena"><path d="M184,124 L128,124 M196,126 L236,126" stroke="#3d6ee8" stroke-width="6"/></g>
  <g data-part="rinon"><path d="M90,70 C50,72 46,160 92,168 C112,170 120,150 112,130 C106,116 108,104 116,96 C126,82 114,68 90,70 Z" fill="#b5523f" stroke="#6b2a22" stroke-width="2"/><path d="M270,70 C310,72 314,160 268,168 C248,170 240,150 248,130 C254,116 252,104 244,96 C234,82 246,68 270,70 Z" fill="#b5523f" stroke="#6b2a22" stroke-width="2"/></g>
  <g data-part="corteza"><path d="M88,80 C62,84 60,154 90,158" fill="none" stroke="#e08a6a" stroke-width="7"/></g>
  <g data-part="medula">${[[78, 96], [74, 120], [80, 144]].map(([x, y]) => `<path d="M${x - 8},${y - 8} L${x + 10},${y} L${x - 8},${y + 8} Z" fill="#8a3a2a"/>`).join('')}</g>
  <g data-part="pelvis"><path d="M96,110 C104,116 104,136 110,150" fill="none" stroke="#f2d07a" stroke-width="8"/></g>
  <g data-part="ureter"><path d="${ureL}" fill="none" stroke="#e8c070" stroke-width="5"/><path d="${ureR}" fill="none" stroke="#e8c070" stroke-width="5"/>${drop(ureL, 0)}${drop(ureL, -1.5)}${drop(ureR, -.7)}</g>
  <g data-part="vejiga"><path d="M140,262 C140,240 220,240 220,262 C222,292 140,292 140,262 Z" fill="#f2cf7a" stroke="#b5904a" stroke-width="2"/></g>
  <g data-part="uretra"><path d="M180,290 L180,316" stroke="#e8c070" stroke-width="5"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.urinario_3d = { viewBox: '0 0 360 320', svg, anchors: { rinon: [270, 120], corteza: [64, 120], medula: [78, 96], pelvis: [104, 130], arteria: [148, 111], vena: [216, 126], ureter: [230, 210], vejiga: [180, 266], uretra: [180, 306], aorta: [174, 40] } };
})();
