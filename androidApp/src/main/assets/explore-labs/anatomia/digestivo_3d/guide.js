/* Guía ilustrada del aparato digestivo de frente (RASTRO, MIT). Derecha e izquierda de la persona. */
(() => {
  let gut = 'M150,196 C170,190 200,200 220,194 C246,186 250,206 226,212 C200,218 170,206 150,214 C130,222 140,240 166,236 C196,232 226,240 234,252';
  const svg = `<rect width="320" height="320" fill="#f6f8fc"/>
  <path d="M110,10 C70,40 70,120 80,200 C90,280 230,300 250,200 C262,120 250,40 210,10" fill="#fdeee6" stroke="#e6c3b0" stroke-width="2"/>
  <g data-part="boca"><ellipse cx="160" cy="22" rx="18" ry="8" fill="#e5737f" stroke="#a8404a" stroke-width="2"/></g>
  <g data-part="esofago"><path d="M160,30 L162,98" stroke="#e8a28a" stroke-width="10" stroke-linecap="round"/></g>
  <g data-part="higado"><path d="M92,104 C110,88 170,90 186,104 C190,122 150,134 104,132 C90,130 84,114 92,104 Z" fill="#a8473a" stroke="#6b2a22" stroke-width="2"/></g>
  <g data-part="vesicula"><ellipse cx="148" cy="134" rx="8" ry="11" fill="#7fb04a" stroke="#4a7a22" stroke-width="1.5"/></g>
  <g data-part="estomago"><path d="M164,98 C200,92 228,106 226,130 C224,152 194,162 176,150 C168,144 172,128 162,118 Z" fill="#f2a38a" stroke="#b5654a" stroke-width="2"/></g>
  <g data-part="pancreas"><path d="M168,166 C190,156 222,156 238,162 C232,172 200,174 172,176 Z" fill="#f2cf7a" stroke="#b5904a" stroke-width="1.5"/></g>
  <g data-part="duodeno"><path d="M168,150 C150,160 150,180 166,184" fill="none" stroke="#f0b5a0" stroke-width="10" stroke-linecap="round"/></g>
  <g data-part="grueso"><path d="M118,262 L118,190 C118,176 130,172 150,172 L216,172 C238,172 248,180 248,196 L248,262" fill="none" stroke="#d08a6a" stroke-width="16" stroke-linejoin="round"/></g>
  <g data-part="delgado"><path d="${gut}" fill="none" stroke="#f0b5a0" stroke-width="9" stroke-linecap="round"/></g>
  <g data-part="apendice"><path d="M118,262 C112,272 108,280 112,288" fill="none" stroke="#d08a6a" stroke-width="5" stroke-linecap="round"/></g>
  <g data-part="recto"><path d="M248,262 C246,284 210,292 180,296 L172,312" fill="none" stroke="#c07a5a" stroke-width="12" stroke-linecap="round"/></g>
  <g data-part="bolo"><circle cx="161" cy="60" r="7" fill="#c98a4b"><animate attributeName="cy" values="40;96;40" dur="4s" repeatCount="indefinite"/></circle></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.digestivo_3d = { viewBox: '0 0 320 320', svg, anchors: { boca: [160, 22], esofago: [162, 70], estomago: [206, 120], higado: [110, 110], vesicula: [148, 140], pancreas: [220, 164], duodeno: [154, 172], delgado: [200, 210], grueso: [248, 230], apendice: [112, 284], recto: [190, 294], bolo: [161, 60] } };
})();
