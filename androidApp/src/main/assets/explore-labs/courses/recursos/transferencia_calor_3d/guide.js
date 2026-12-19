/* Guía ilustrada: conducción, convección y radiación lado a lado. RASTRO (MIT). */
(() => {
  const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="800" fill="#2c3e57" font-family="system-ui">${s}</text>`;
  const flame = (x, y) => `<path d="M${x},${y} c-9,-10 -4,-20 0,-30 c4,10 9,20 0,30 Z" fill="#ff8a3d"/><path d="M${x},${y} c-4,-6 -2,-12 0,-16 c2,6 4,10 0,16 Z" fill="#ffd36e"/>`;
  const svg = `<defs><linearGradient id="hg"><stop offset="0" stop-color="#e5484d"/><stop offset=".5" stop-color="#f2a400"/><stop offset="1" stop-color="#5b8def"/></linearGradient>
    <marker id="ha" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#e5484d"/></marker></defs>
  <rect width="390" height="250" fill="#f6f8fc"/><line x1="130" y1="20" x2="130" y2="235" stroke="#d5dce6"/><line x1="260" y1="20" x2="260" y2="235" stroke="#d5dce6"/>
  ${t(65, 32, 'Conducción')}${t(195, 32, 'Convección')}${t(325, 32, 'Radiación')}
  <g data-part="llamas">${flame(28, 160)}${flame(195, 220)}</g>
  <g data-part="barra_metalica"><rect x="18" y="116" width="104" height="16" rx="4" fill="url(#hg)" stroke="#55667a" stroke-width="1.5"/></g>
  <g data-part="recipiente"><path d="M150,90 V188 H240 V90" fill="#bfe0ff" stroke="#55667a" stroke-width="3"/></g>
  <g data-part="corrientes_conveccion"><path d="M180,180 C170,140 172,110 195,104 C218,110 220,140 210,180" fill="none" stroke="#e5484d" stroke-width="2.5" marker-end="url(#ha)"/><path d="M228,110 C236,140 234,160 222,178" fill="none" stroke="#5b8def" stroke-width="2.5"/><path d="M162,110 C154,140 156,160 168,178" fill="none" stroke="#5b8def" stroke-width="2.5"/></g>
  <g data-part="fuente_radiante"><circle cx="292" cy="96" r="22" fill="#ffcf4a"/></g>
  <g data-part="ondas_radiacion">${[0, 1, 2].map(i => `<path d="M${304 + i * 4},${116 + i * 8} q8,10 16,0 t16,0 t16,0" fill="none" stroke="#e5484d" stroke-width="2" transform="rotate(35 ${304 + i * 4} ${116 + i * 8})"/>`).join('')}</g>
  <g data-part="objeto_calentado"><rect x="330" y="176" width="44" height="30" rx="6" fill="#c98a6b" stroke="#7a4a32" stroke-width="2"/></g>`;
  window.CALOR_GUIDE = { viewBox: '0 0 390 250', svg, anchors: { barra_metalica: [80, 124], llamas: [28, 145], recipiente: [240, 150], corrientes_conveccion: [195, 104], fuente_radiante: [292, 96], ondas_radiacion: [330, 140], objeto_calentado: [352, 190] } };
})();
