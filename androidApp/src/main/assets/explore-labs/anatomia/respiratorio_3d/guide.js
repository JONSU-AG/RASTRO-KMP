/* Guía ilustrada del aparato respiratorio de frente, con los pulmones que se inflan (RASTRO, MIT). */
(() => {
  const breathe = '<animateTransform attributeName="transform" type="scale" values="1 1;1.04 1.06;1 1" dur="4s" repeatCount="indefinite" additive="sum"/>';
  const svg = `<rect width="360" height="320" fill="#f6f8fc"/>
  <g data-part="pleura"><path d="M150,96 C80,90 50,180 60,260 C90,280 140,270 160,250 Z M210,96 C280,90 310,180 300,260 C270,280 220,270 200,250 Z" fill="none" stroke="#7a9ab8" stroke-width="3" stroke-dasharray="5 4"/></g>
  <g transform="translate(180 180)"><g>${breathe}<g transform="translate(-180 -180)">
    <g data-part="pulmon_der"><path d="M152,104 C92,100 66,180 72,252 C100,266 140,258 156,240 Z" fill="#f2a8b8" stroke="#a8485a" stroke-width="2"/></g>
    <g data-part="pulmon_izq"><path d="M208,104 C268,100 294,180 288,252 C260,266 220,258 204,240 L214,200 Z" fill="#f2a8b8" stroke="#a8485a" stroke-width="2"/></g>
  </g></g></g>
  <g data-part="faringe"><path d="M172,14 L188,14 L190,42 L170,42 Z" fill="#e8a28a" stroke="#a8604a" stroke-width="1.5"/></g>
  <g data-part="laringe"><rect x="168" y="42" width="24" height="22" rx="6" fill="#d9b8a0" stroke="#8a6d3a" stroke-width="1.5"/></g>
  <g data-part="traquea"><rect x="173" y="64" width="14" height="70" fill="#e8dcc8" stroke="#8a7a5a" stroke-width="1.5"/>${[72, 84, 96, 108, 120].map(y => `<line x1="173" y1="${y}" x2="187" y2="${y}" stroke="#8a7a5a"/>`).join('')}</g>
  <g data-part="bronquios"><path d="M180,134 L140,170 L118,200 M140,170 L130,214 M180,134 L220,170 L242,200 M220,170 L230,214" fill="none" stroke="#c8a888" stroke-width="7" stroke-linecap="round"/></g>
  <g data-part="alveolos">${[[112, 206], [104, 214], [124, 222], [236, 206], [248, 214], [228, 222]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#f6c9d4" stroke="#c0392b" stroke-width="1.2"/>`).join('')}</g>
  <g data-part="diafragma"><path d="M50,276 C120,236 240,236 310,276" fill="none" stroke="#c0392b" stroke-width="8" stroke-linecap="round"><animate attributeName="d" values="M50,276 C120,236 240,236 310,276;M50,276 C120,256 240,256 310,276;M50,276 C120,236 240,236 310,276" dur="4s" repeatCount="indefinite"/></path></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.respiratorio_3d = { viewBox: '0 0 360 300', svg, anchors: { faringe: [180, 26], laringe: [180, 53], traquea: [180, 100], bronquios: [140, 170], pulmon_der: [90, 170], pulmon_izq: [270, 170], alveolos: [236, 206], pleura: [62, 200], diafragma: [180, 246] } };
})();
