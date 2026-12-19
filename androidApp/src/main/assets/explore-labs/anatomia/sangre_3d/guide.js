/* Guía ilustrada: un vaso sanguíneo abierto con sus células (RASTRO, MIT). La sangre fluye a la derecha. */
(() => {
  const rbc = (x, y, i) => `<g transform="translate(${x} ${y})"><g><ellipse rx="16" ry="11" fill="#e5484d" stroke="#8f1f24" stroke-width="1.5"/><ellipse rx="7" ry="4" fill="#c0392b"/><animateTransform attributeName="transform" type="translate" values="0 0;30 0;0 0" dur="${3 + (i % 3)}s" repeatCount="indefinite"/></g></g>`;
  const svg = `<rect width="380" height="250" fill="#f6f8fc"/>
  <g data-part="pared"><rect x="0" y="30" width="380" height="16" fill="#e8a28a"/><rect x="0" y="204" width="380" height="16" fill="#e8a28a"/></g>
  <g data-part="plasma"><rect x="0" y="46" width="380" height="158" fill="#fbe7a8"/></g>
  <g data-part="eritrocito">${[[50, 80], [110, 160], [170, 90], [240, 170], [300, 70], [340, 140], [80, 130]].map(([x, y], i) => rbc(x, y, i)).join('')}</g>
  <g data-part="neutrofilo"><circle cx="210" cy="120" r="20" fill="#f4f0fa" stroke="#7a5ab8" stroke-width="2"/><path d="M198,116 c4,-8 10,4 14,-2 c4,-6 10,2 6,8 c-4,6 -12,0 -16,4" fill="none" stroke="#5a3a8a" stroke-width="4"/></g>
  <g data-part="linfocito"><circle cx="290" cy="118" r="15" fill="#f4f0fa" stroke="#7a5ab8" stroke-width="2"/><circle cx="290" cy="118" r="11" fill="#5a3a8a"/></g>
  <g data-part="monocito"><circle cx="130" cy="96" r="22" fill="#f4f0fa" stroke="#7a5ab8" stroke-width="2"/><path d="M118,90 c8,-10 22,-4 20,6 c-2,8 -14,4 -14,12 c-4,0 -10,-8 -6,-18" fill="#7a5ab8"/></g>
  <g data-part="plaquetas">${[[40, 180], [190, 186], [326, 186], [260, 60]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.5" fill="#c9a6d8" stroke="#7a5ab8"/>`).join('')}</g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.sangre_3d = { viewBox: '0 0 380 250', svg, anchors: { pared: [190, 38], plasma: [30, 120], eritrocito: [50, 80], neutrofilo: [210, 120], linfocito: [290, 118], monocito: [130, 96], plaquetas: [190, 186] } };
})();
