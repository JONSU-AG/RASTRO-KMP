/* Guía ilustrada del encéfalo, vista lateral izquierda (RASTRO, MIT). Frente a la izquierda. */
(() => {
  const outline = 'M60,150 C40,90 90,30 170,28 C250,26 320,60 330,120 C336,160 318,182 296,186 C270,190 250,176 230,184 C206,194 180,200 150,196 C110,192 74,184 60,150 Z';
  const gyri = 'M90,90 c20,-10 30,10 50,0 M100,130 c20,-12 40,8 60,-4 M200,60 c20,12 40,-8 60,6 M210,110 c20,-10 40,10 60,-2 M120,170 c20,-6 40,6 60,0 M260,150 c14,-8 28,6 40,-4';
  const svg = `<rect width="360" height="300" fill="#f6f8fc"/>
  <defs><clipPath id="encClip"><path d="${outline}"/></clipPath></defs>
  <g clip-path="url(#encClip)">
    <g data-part="frontal"><path d="M0,0 H182 L150,138 L60,160 L0,180 Z" fill="#e8a39b"/></g>
    <g data-part="parietal"><path d="M182,0 H290 L262,120 L196,128 L150,138 Z" fill="#9cc0e3"/></g>
    <g data-part="occipital"><path d="M290,0 H360 V300 H270 L262,120 Z" fill="#f0cd8e"/></g>
    <g data-part="temporal"><path d="M0,180 L60,160 L150,138 L196,128 L262,120 L270,300 H0 Z" fill="#98d4ad"/></g>
    <path d="${gyri}" fill="none" stroke="#6b4a4a" stroke-width="1.6" opacity=".5"/>
  </g>
  <path d="${outline}" fill="none" stroke="#6b3a3a" stroke-width="2.5"/>
  <g data-part="cisura"><path d="M182,28 L150,138" stroke="#5b1a14" stroke-width="3.5"/><path d="M82,168 C130,150 180,134 250,124" fill="none" stroke="#5b1a14" stroke-width="3.5"/></g>
  <g data-part="cerebelo"><path d="M236,188 C250,176 300,180 316,196 C324,214 296,232 264,228 C240,224 228,206 236,188 Z" fill="#c9a6d8" stroke="#6b4a8a" stroke-width="2"/><path d="M244,200 c20,-6 50,-4 66,4 M244,212 c20,-4 46,-2 60,4" fill="none" stroke="#6b4a8a" stroke-width="1.4"/></g>
  <g data-part="tronco"><path d="M198,190 C214,192 232,196 232,214 L226,252 L206,252 C204,228 196,210 198,190 Z" fill="#e59866" stroke="#a0522d" stroke-width="2"/></g>
  <g data-part="medula"><rect x="207" y="250" width="18" height="46" rx="8" fill="#f0b27a" stroke="#a0522d" stroke-width="2"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.encefalo_3d = { viewBox: '0 0 360 300', svg, anchors: { frontal: [100, 90], parietal: [220, 70], temporal: [170, 170], occipital: [305, 120], cerebelo: [280, 206], tronco: [216, 226], medula: [216, 280], cisura: [168, 86] } };
})();
