/* Guía ilustrada del volcán en corte. Dibujo vectorial de RASTRO (MIT): mismas partes que el modelo 3D.
 * Cada estructura es un grupo data-part tocable; anchors marca un punto real de esa estructura para la línea guía. */
(() => {
  // perfil del cono: base en y=232, cumbre en y=92 (cráter entre x=184 y x=216)
  const cone = 'M18,232 C70,214 118,178 150,128 L176,96 L186,104 L200,108 L214,104 L224,96 L250,128 C282,178 330,214 382,232 Z';
  // estratos paralelos a las laderas (capas alternas de lava y piroclastos)
  const band = (k, col) => {
    const s = 1 - k * .14, cx = 200, by = 232;
    const p = (x, y) => `${(cx + (x - cx) * s).toFixed(1)},${(by + (y - by) * s).toFixed(1)}`;
    return `<path d="M${p(18, 232)} C${p(70, 214)} ${p(118, 178)} ${p(150, 128)} L${p(176, 96)} L${p(224, 96)} L${p(250, 128)} C${p(282, 178)} ${p(330, 214)} ${p(382, 232)} Z" fill="${col}"/>`;
  };
  const strata = [1, 2, 3, 4, 5].map(k => band(k, k % 2 ? '#c9a77a' : '#7d6656')).join('');
  const bombs = [[150, 70, 5], [252, 58, 6], [126, 98, 4], [276, 92, 4.5], [170, 46, 3.5]]
    .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3b2f2b" stroke="#ff8a3d" stroke-width="1.4"/>`).join('');
  const svg = `
  <defs>
    <linearGradient id="vSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe2ff"/><stop offset="1" stop-color="#eef7ff"/></linearGradient>
    <radialGradient id="vMagma" cx=".5" cy=".45" r=".6"><stop offset="0" stop-color="#ffd25a"/><stop offset=".55" stop-color="#ff7a1f"/><stop offset="1" stop-color="#c2331b"/></radialGradient>
  </defs>
  <rect x="0" y="0" width="400" height="232" fill="url(#vSky)"/>
  <g data-part="corteza"><rect x="0" y="232" width="400" height="22" fill="#a07a58"/><rect x="0" y="254" width="400" height="22" fill="#8a6548"/><rect x="0" y="276" width="400" height="24" fill="#6e4f3a"/></g>
  <g data-part="columna_ceniza">
    <path d="M200,96 C188,80 178,70 182,56 C168,52 160,38 172,28 C168,14 188,6 200,14 C212,4 236,10 232,26 C246,30 246,48 232,54 C238,68 222,78 210,74 C206,82 204,90 200,96 Z" fill="#8d8f96" stroke="#5c5e66" stroke-width="2"/>
    <path d="M186,40 C194,34 206,36 212,44 M200,24 C210,20 220,24 222,32" fill="none" stroke="#b5b7bd" stroke-width="2"/></g>
  <g data-part="bombas_volcanicas">${bombs}<path d="M190,92 Q160,40 150,64 M210,92 Q246,30 252,52" fill="none" stroke="#ff8a3d" stroke-width="1.2" stroke-dasharray="3 3"/></g>
  <g data-part="cono_volcanico"><path d="${cone}" fill="#7d6656" stroke="#3f3129" stroke-width="2.5"/></g>
  <g data-part="corte_estratigrafico">${strata}</g>
  <g data-part="camara_magmatica"><ellipse cx="200" cy="268" rx="70" ry="24" fill="url(#vMagma)" stroke="#8c2412" stroke-width="2.5"/></g>
  <g data-part="chimenea_principal"><path d="M193,246 L195,106 L205,106 L207,246 Z" fill="#ff6a1f" stroke="#8c2412" stroke-width="2"/></g>
  <g data-part="chimenea_secundaria"><path d="M204,190 C236,186 262,176 282,166" fill="none" stroke="#8c2412" stroke-width="9" stroke-linecap="round"/><path d="M204,190 C236,186 262,176 282,166" fill="none" stroke="#ff7a2a" stroke-width="5" stroke-linecap="round"/>
    <path d="M270,172 L282,156 L296,170 Z" fill="#6b5546" stroke="#3f3129" stroke-width="2"/></g>
  <g data-part="crater"><path d="M176,96 L186,104 L200,108 L214,104 L224,96" fill="none" stroke="#2b211c" stroke-width="5" stroke-linejoin="round"/><ellipse cx="200" cy="102" rx="16" ry="4" fill="#ff8a3d"/></g>
  <g data-part="colada_lava"><path d="M176,98 C164,118 150,140 132,166 C116,188 92,206 64,222 L72,228 C102,212 124,194 140,172 C158,146 170,122 184,102 Z" fill="#ff6a1a" stroke="#b33a12" stroke-width="2"/>
    <path d="M290,166 C302,182 318,200 334,214 L340,210 C326,196 310,180 296,164 Z" fill="#ff6a1a" stroke="#b33a12" stroke-width="1.6"/></g>`;
  window.VOLCAN_GUIDE = {
    viewBox: '0 0 400 300', svg,
    anchors: {
      cono_volcanico: [118, 186], corte_estratigrafico: [270, 214], crater: [218, 100], chimenea_principal: [200, 160],
      camara_magmatica: [160, 268], chimenea_secundaria: [286, 160], colada_lava: [110, 194], columna_ceniza: [222, 30],
      bombas_volcanicas: [252, 58], corteza: [360, 288]
    }
  };
})();
