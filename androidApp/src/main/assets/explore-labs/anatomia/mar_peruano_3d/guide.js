/* Guía ilustrada: corte del mar frente a la costa peruana con la corriente de Humboldt y el afloramiento (RASTRO, MIT). */
(() => {
  const up = [0, 1, 2].map(i => `<path d="M${250 - i * 30},236 C${240 - i * 30},180 ${250 - i * 20},120 ${280 - i * 10},80" fill="none" stroke="#2f86d6" stroke-width="2.5" marker-end="url(#mpA)"/>`).join('');
  const dots = [...Array(14)].map((_, i) => `<circle cx="${190 + (i * 37) % 110}" cy="${74 + (i * 13) % 30}" r="3" fill="#3f9b3a"/>`).join('');
  const fish = (x, y) => `<path d="M${x},${y} c8,-6 18,-6 24,0 c-6,6 -16,6 -24,0 Z M${x + 24},${y} l8,-5 v10 Z" fill="#8aa6c0"><animateTransform attributeName="transform" type="translate" values="0 0;-30 0;0 0" dur="6s" repeatCount="indefinite"/></path>`;
  const svg = `<defs><marker id="mpA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#2f86d6"/></marker></defs>
  <rect width="400" height="270" fill="#e3f1ff"/>
  <g data-part="agua"><path d="M0,70 H330 L330,260 H0 Z" fill="#5aa5e6"/><path d="M0,70 H330 V130 H0 Z" fill="#7cc0f0"/></g>
  <g data-part="costa"><path d="M330,70 L330,60 C350,50 370,40 400,30 V270 H330 Z" fill="#c9a77a" stroke="#8a6d3a" stroke-width="2"/><path d="M350,44 l10,-20 l8,14 l8,-24 l12,26" fill="#8a6d3a"/></g>
  <g data-part="humboldt"><path d="M60,160 C120,170 200,170 300,160" fill="none" stroke="#1d5fa0" stroke-width="6" stroke-dasharray="14 8"><animate attributeName="stroke-dashoffset" values="0;-44" dur="1.6s" repeatCount="indefinite"/></path>
    <text x="70" y="186" font-size="10" font-weight="800" fill="#0b3a6b" font-family="system-ui">agua fría hacia el norte</text></g>
  <g data-part="afloramiento">${up}</g>
  <g data-part="plancton">${dots}${fish(200, 100)}${fish(240, 116)}</g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.mar_peruano_3d = { viewBox: '0 0 400 270', svg, anchors: { costa: [360, 120], humboldt: [120, 164], afloramiento: [240, 200], plancton: [220, 88], agua: [60, 230] } };
})();
