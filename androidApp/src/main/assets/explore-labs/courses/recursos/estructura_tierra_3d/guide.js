/* Guía ilustrada: estructura interna de la Tierra en corte. Dibujo vectorial de RASTRO (MIT), mismas partes que el 3D.
 * Radios proporcionales a los reales salvo la corteza y la litosfera, engrosadas para poder verlas. */
(() => {
  const C = { x: 150, y: 150 }, R = 130;
  // radios relativos (1 = superficie)
  const r = { corteza: 1, litosfera: .955, astenosfera: .925, manto: .86, nucleo_externo: .546, nucleo_interno: .19 };
  const half = (rr, fill, stroke) => `<path d="M${C.x},${C.y - rr * R} A${rr * R},${rr * R} 0 0 1 ${C.x},${C.y + rr * R} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
  const ring = (rr, col) => `<path d="M${C.x},${C.y - rr * R} A${rr * R},${rr * R} 0 0 1 ${C.x},${C.y + rr * R}" fill="none" stroke="${col}" stroke-width="2.6" stroke-dasharray="6 4"/>`;
  const svg = `
  <defs>
    <radialGradient id="tOcean" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#5aa0e6"/><stop offset="1" stop-color="#1f5b9c"/></radialGradient>
    <radialGradient id="tCore" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff3b0"/><stop offset="1" stop-color="#f2b33d"/></radialGradient>
  </defs>
  <g data-part="corteza">
    <path d="M${C.x},${C.y - R} A${R},${R} 0 0 0 ${C.x},${C.y + R} Z" fill="url(#tOcean)" stroke="#173f6b" stroke-width="2"/>
    <path d="M70,92 C88,76 112,74 120,92 C126,108 108,118 98,132 C88,146 74,140 68,124 C62,110 62,100 70,92 Z M60,176 C76,170 92,180 96,196 C100,212 86,222 74,214 C62,206 54,190 60,176 Z" fill="#6da452" stroke="#3d6b2c" stroke-width="1.5"/>
    ${half(r.corteza, '#8f6a4a', '#4e3523')}</g>
  <g data-part="litosfera">${half(r.litosfera, '#a9784f', '#5a3b22')}</g>
  <g data-part="astenosfera">${half(r.astenosfera, '#e0904a', '#8a4a1c')}</g>
  <g data-part="manto">${half(r.manto, '#d9663a', '#7f2d14')}</g>
  <g data-part="nucleo_externo">${half(r.nucleo_externo, '#f6a12f', '#9a5a0c')}</g>
  <g data-part="nucleo_interno">${half(r.nucleo_interno, 'url(#tCore)', '#a77712')}</g>
  <g data-part="moho">${ring(r.litosfera, '#ffffff')}</g>
  <g data-part="gutenberg">${ring(r.nucleo_externo, '#ffffff')}</g>
  <g data-part="lehmann">${ring(r.nucleo_interno, '#ffffff')}</g>`;
  const on = (rr, deg) => [C.x + rr * R * Math.cos(deg * Math.PI / 180), C.y + rr * R * Math.sin(deg * Math.PI / 180)];
  window.TIERRA_GUIDE = {
    viewBox: '0 0 300 300', svg,
    anchors: {
      corteza: on(.985, -60), litosfera: on(.94, -35), astenosfera: on(.895, -12), manto: on(.7, 10),
      nucleo_externo: on(.38, 30), nucleo_interno: on(.08, 0), moho: on(.955, 70), gutenberg: on(.546, 60), lehmann: on(.19, 80)
    }
  };
})();
