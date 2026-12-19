/* Guía ilustrada: mapa esquemático del Perú con sus regiones, ríos y ciudades (RASTRO, MIT). Contorno simplificado. */
(() => {
  // contorno aproximado (x,y en el lienzo); oeste a la izquierda
  const peru = 'M96,40 L150,22 L200,30 L232,60 L268,70 L300,110 L290,160 L270,196 L276,240 L244,262 L214,286 L190,300 L160,282 L130,250 L104,210 L80,160 L60,110 L66,70 Z';
  const coast = 'M96,40 L66,70 L60,110 L80,160 L104,210 L130,250 L160,282 L190,300 L176,270 L148,234 L124,196 L104,154 L88,110 L94,70 Z';
  const sierra = 'M94,70 L88,110 L104,154 L124,196 L148,234 L176,270 L190,300 L214,286 L218,250 L196,212 L176,170 L156,124 L134,80 L120,46 Z';
  const city = (id, x, y, n) => `<g data-part="${id}"><circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#c0392b" stroke-width="3"/><text x="${x + 8}" y="${y + 4}" font-size="9" font-weight="800" fill="#2c3e57" font-family="system-ui">${n}</text></g>`;
  const svg = `<rect width="340" height="320" fill="#f6f8fc"/>
  <g data-part="mar"><rect x="0" y="0" width="120" height="320" fill="#8fc3ea"/><path d="M0,0 H96 L66,70 L60,110 L80,160 L104,210 L130,250 L160,282 L190,300 L190,320 H0 Z" fill="#8fc3ea"/></g>
  <g data-part="selva"><path d="${peru}" fill="#4f9a55" stroke="#2c3e57" stroke-width="2"/></g>
  <g data-part="sierra"><path d="${sierra}" fill="#b59a6b"/></g>
  <g data-part="costa"><path d="${coast}" fill="#e9d18f"/></g>
  <g data-part="amazonas"><path d="M232,60 C250,80 280,80 300,90" fill="none" stroke="#2f86d6" stroke-width="4"/></g>
  <g data-part="maranon"><path d="M150,110 C170,90 200,70 232,62" fill="none" stroke="#2f86d6" stroke-width="3"/></g>
  <g data-part="ucayali"><path d="M210,190 C220,150 228,100 236,64" fill="none" stroke="#2f86d6" stroke-width="3"/></g>
  <g data-part="titicaca"><ellipse cx="236" cy="262" rx="14" ry="8" fill="#3a7fc8" stroke="#1d4a7a"/></g>
  <g data-part="huascaran"><path d="M120,124 l8,-14 l8,14 Z" fill="#fff" stroke="#55667a" stroke-width="1.5"/></g>
  ${city('lima', 108, 172, 'Lima')}${city('arequipa', 186, 268, 'Arequipa')}${city('cusco', 196, 214, 'Cusco')}${city('iquitos', 254, 70, 'Iquitos')}`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.relieve_peru_3d = { viewBox: '0 0 340 320', svg, anchors: { costa: [86, 130], sierra: [150, 170], selva: [250, 150], mar: [30, 200], titicaca: [236, 262], amazonas: [290, 88], maranon: [176, 92], ucayali: [222, 140], huascaran: [128, 118], lima: [108, 172], arequipa: [186, 268], cusco: [196, 214], iquitos: [254, 70] } };
})();
