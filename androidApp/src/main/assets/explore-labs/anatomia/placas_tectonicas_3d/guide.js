/* Guía ilustrada: subducción de la placa de Nazca bajo la Sudamericana (RASTRO, MIT). */
(() => {
  const svg = `<rect width="400" height="280" fill="#f6f8fc"/><rect width="400" height="96" fill="#e3f1ff"/>
  <g data-part="astenosfera"><rect x="0" y="180" width="400" height="100" fill="#f2a46a"/></g>
  <g data-part="magma"><path d="M282,170 C290,140 296,120 300,96" stroke="#ff5a1f" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="282" cy="176" rx="20" ry="10" fill="#ff7a2a"/></g>
  <g data-part="oceano"><path d="M0,96 L210,96 L230,112 L0,112 Z" fill="#3a7fc8"/></g>
  <g data-part="nazca"><path d="M0,112 L220,112 C250,120 290,170 320,240 L296,250 C268,186 236,140 206,132 L0,132 Z" fill="#7d6656" stroke="#3f3129" stroke-width="2"/>
    <path d="M60,122 h40" stroke="#fff" stroke-width="2.5" marker-end="url(#ptA)"/></g>
  <g data-part="sudamericana"><path d="M230,96 L250,90 L280,72 L300,60 L320,72 L350,86 L400,88 L400,170 L300,160 C280,140 250,118 230,112 Z" fill="#b59a6b" stroke="#6b5a3a" stroke-width="2"/>
    <path d="M380,128 h-40" stroke="#fff" stroke-width="2.5" marker-end="url(#ptA)"/></g>
  <g data-part="andes"><path d="M262,84 L280,56 L292,72 L304,46 L320,70 L340,62 L356,86 Z" fill="#8a7a5a" stroke="#5a4a2a" stroke-width="1.5"/><path d="M300,52 l4,-6 l4,6 Z" fill="#fff"/></g>
  <g data-part="volcan"><path d="M290,64 L300,44 L310,64 Z" fill="#6a5040"/><circle cx="300" cy="38" r="5" fill="#9aa"><animate attributeName="cy" values="40;20" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2.4s" repeatCount="indefinite"/></circle></g>
  <g data-part="fosa"><path d="M214,96 L226,118 L238,96" fill="#1f4f8a"/></g>
  <g data-part="dorsal"><path d="M20,112 L30,100 L40,112" fill="#ff7a2a"/><line x1="30" y1="112" x2="30" y2="180" stroke="#ff7a2a" stroke-width="2" stroke-dasharray="4 3"/></g>
  <g data-part="falla_t"><line x1="120" y1="96" x2="132" y2="132" stroke="#2c3e57" stroke-width="2.5" stroke-dasharray="5 3"/></g>
  <defs><marker id="ptA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#fff"/></marker></defs>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.placas_tectonicas_3d = { viewBox: '0 0 400 280', svg, anchors: { nazca: [140, 124], sudamericana: [360, 140], fosa: [226, 108], andes: [330, 74], volcan: [300, 54], magma: [282, 176], astenosfera: [120, 240], oceano: [110, 104], dorsal: [30, 104], falla_t: [126, 114] } };
})();
