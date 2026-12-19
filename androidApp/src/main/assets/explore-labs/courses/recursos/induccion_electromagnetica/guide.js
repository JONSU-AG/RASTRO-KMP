/* Guía ilustrada: experimento de Faraday (imán, bobina y galvanómetro). RASTRO (MIT). */
(() => {
  let coil = ''; for (let i = 0; i < 9; i++) coil += `<ellipse cx="${170 + i * 16}" cy="120" rx="7" ry="34" fill="none" stroke="#c87533" stroke-width="4"/>`;
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>
  <g data-part="cables"><path d="M170,154 V214 H150 M298,154 V214 H322" fill="none" stroke="#55667a" stroke-width="3"/></g>
  <g data-part="bobina">${coil}</g>
  <g data-part="iman"><rect x="40" y="104" width="50" height="32" fill="#e5484d" stroke="#8f1f24" stroke-width="2"/><rect x="90" y="104" width="50" height="32" fill="#3d6ee8" stroke="#1d3f8f" stroke-width="2"/>
    <text x="65" y="126" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="system-ui">N</text><text x="115" y="126" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="system-ui">S</text>
    <path d="M60,90 H120" stroke="#2c3e57" stroke-width="2.5" marker-end="url(#ia)"/></g>
  <g data-part="lineas_campo"><path d="M140,112 C170,100 250,100 330,110 M140,128 C170,140 250,140 330,130" fill="none" stroke="#5b8def" stroke-width="1.8" stroke-dasharray="5 4"/></g>
  <g data-part="corriente_inducida"><path d="M210,78 h40" stroke="#f2b400" stroke-width="3" marker-end="url(#ib)"/><text x="230" y="70" text-anchor="middle" font-size="12" font-weight="800" fill="#9a6a00" font-family="system-ui">I inducida</text></g>
  <g data-part="galvanometro"><rect x="190" y="190" width="90" height="56" rx="10" fill="#fff" stroke="#55667a" stroke-width="2.5"/><path d="M204,232 A31,31 0 0 1 266,232" fill="none" stroke="#9aa7b8" stroke-width="2"/><line x1="235" y1="236" x2="252" y2="210" stroke="#e5484d" stroke-width="3" stroke-linecap="round"/><circle cx="235" cy="236" r="3.5" fill="#2c3e57"/></g>
  <defs><marker id="ia" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#2c3e57"/></marker><marker id="ib" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#f2b400"/></marker></defs>`;
  window.INDUCCION_GUIDE = { viewBox: '0 0 380 260', svg, anchors: { iman: [65, 120], bobina: [250, 90], galvanometro: [252, 212], corriente_inducida: [240, 78], lineas_campo: [300, 106], cables: [160, 214] } };
})();
