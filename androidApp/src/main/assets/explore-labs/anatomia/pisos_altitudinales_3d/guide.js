/* Guía ilustrada: corte del Perú de oeste a este con las 8 regiones de Pulgar Vidal (RASTRO, MIT). */
(() => {
  // perfil (x en 0..380, altitud en km → y)
  const Y = km => 250 - km * 32;
  const prof = [[0, 0], [40, 0], [80, .4], [110, 1.6], [140, 3.1], [158, 4.2], [172, 4.9], [190, 6.5], [208, 4.9], [228, 4.1], [250, 2.6], [272, 1.4], [298, .8], [330, .38], [380, .15]];
  const alt = x => { for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) { const [x0, y0] = prof[i - 1], [x1, y1] = prof[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return .15; };
  // franjas: [id, desde km, hasta km, lado, color]
  const B = [['chala', 0, .5, -1, '#e9d18f'], ['yunga', .5, 2.3, -1, '#c8a46a'], ['quechua', 2.3, 3.5, 0, '#8fb35a'], ['suni', 3.5, 4, 0, '#7b9a4d'], ['puna', 4, 4.8, 0, '#b5a26a'], ['janca', 4.8, 7, 0, '#f4f6f8'],
    ['yunga_f', 1, 2.3, 1, '#4f9a55'], ['rupa', .4, 1, 1, '#2f8a4a'], ['omagua', 0, .4, 1, '#1f6e3a']];
  const pk = 190, anchors = {};
  let s = '<rect width="400" height="270" fill="#e3f1ff"/>';
  { let g = ''; for (let x = 40; x <= 380; x += 2) g += `${x},${Y(alt(x))} `; s += `<polygon points="${g} 380,${Y(0) + 30} 40,${Y(0) + 30}" fill="#a88a62"/>`; }
  s += `<g data-part="mar"><rect x="0" y="${Y(0)}" width="44" height="30" fill="#3a7fc8"/></g>`;
  for (const [id, a, b, side, c] of B) {
    let pts = [], first = null, last = null;
    for (let x = 40; x <= 380; x += 2) {
      const h = alt(x), ok = h >= a - 1e-6 && h <= b && (side === 0 || (side < 0 ? x <= pk : x > pk));
      if (ok) { pts.push([x, Y(h)]); if (!first) first = x; last = x; }
    }
    if (!pts.length) continue;
    // cada piso solo entre el perfil y la altitud donde empieza
    const poly = pts.map(p => p.join(',')).join(' ') + ` ${last},${Y(a)} ${first},${Y(a)}`;
    s += `<g data-part="${id}"><polygon points="${poly}" fill="${c}" stroke="#55667a" stroke-width=".8"/></g>`;
    const mid = pts[Math.floor(pts.length / 2)]; anchors[id] = [mid[0], mid[1] + 6];
  }
  s += `<g data-part="rio"><path d="M260,${Y(2)} C290,${Y(1)} 320,${Y(.5)} 380,${Y(.2)}" fill="none" stroke="#2f86d6" stroke-width="3"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.pisos_altitudinales_3d = { viewBox: '0 0 400 280', svg: s, anchors: { ...anchors, mar: [20, Y(0) + 12], rio: [330, Y(.42)] } };
})();
