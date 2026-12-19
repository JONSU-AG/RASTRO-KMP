/* Relieve submarino del mar peruano, corriente de Humboldt y afloramiento. Modelo procedimental RASTRO (MIT). */
(() => {
const DEPTH = 3;
// Fondo oeste → este (unidades: 1 = ~1000 m de profundidad, exagerado)
const floor = x => {
  const pts = [[-7, -3.6], [-5.8, -3.2], [-5, -1.9], [-4.4, -1.7], [-3.7, -3.1], [-2.6, -4.0], [-1.6, -4.4], [-1.05, -6.3], [-.7, -6.6], [-.3, -4.6], [.1, -2.0], [.45, -.5], [1.6, -.28], [2.2, -.05]];
  if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], t = (x - x0) / (x1 - x0), s = t * t * (3 - 2 * t); return y0 + (y1 - y0) * s; }
};
const V = .38; // escala vertical
const ZONES = [
  ['dorsal', 'Dorsal de Nazca', -7, -3.9, 0x6d5d8a, 'Cordillera submarina sobre la placa de Nazca, frente a Ica. Se hunde lentamente bajo el continente.'],
  ['abisal', 'Llanura abisal', -3.9, -1.25, 0x56607a, 'Fondo oceánico profundo y casi plano, a más de 4000 m.'],
  ['fosa', 'Fosa Perú-Chile', -1.25, -.45, 0x2d3447, 'Depresión muy profunda (más de 6000 m) donde la placa de Nazca se hunde bajo la Sudamericana. Origen de muchos sismos.'],
  ['talud', 'Talud continental', -.45, .45, 0x7d6a55, 'Pendiente fuerte que baja desde el borde de la plataforma hasta las grandes profundidades.'],
  ['plataforma', 'Zócalo o plataforma continental', .45, 2.2, 0xb59a6a, 'Fondo poco profundo (hasta 200 m) junto a la costa. Es más ancho frente a Chimbote y angosto en el norte y en el sur. Aquí está la mayor parte de la pesca.']
];
Rastro3D.start({
  guide: (window.GUIDES || {})['mar_peruano_3d'],
  title: 'El mar peruano',
  subtitle: 'Relieve submarino y corriente de Humboldt · toca una zona',
  intro: 'Frente a la costa el fondo baja por la plataforma y el talud hasta la fosa Perú-Chile. La corriente de Humboldt, fría, sube aguas del fondo cargadas de nutrientes: por eso hay tanta anchoveta.',
  view: { theta: 18, phi: 72, zoom: 3.1 },
  explode: false,
  parts: [
    ...ZONES.map(z => ({ id: z[0], name: z[1], info: z[5] })),
    { id: 'costa', name: 'Costa peruana', info: 'Desierto costero: el mar frío enfría el aire y casi no llueve.' },
    { id: 'humboldt', name: 'Corriente de Humboldt', info: 'Corriente fría que va de sur a norte pegada a la costa (unos 15 a 19 °C).' },
    { id: 'afloramiento', name: 'Afloramiento', info: 'El viento aleja el agua superficial y desde el fondo sube agua fría con nutrientes que alimentan al plancton.' },
    { id: 'plancton', name: 'Plancton y anchoveta', info: 'El plancton crece con los nutrientes y alimenta a la anchoveta, base de la pesca peruana.' },
    { id: 'agua', name: 'Agua del océano', info: 'La superficie del Pacífico frente al Perú.' }
  ],
  build(c) {
    for (const [id, , a, b, color] of ZONES) {
      const s = new THREE.Shape(); s.moveTo(a, -7.2 * V);
      for (let i = 0; i <= 60; i++) { const x = a + (b - a) * i / 60; s.lineTo(x, floor(x) * V); }
      s.lineTo(b, -7.2 * V); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: false }); g.translate(0, 0, -DEPTH / 2);
      c.add(id, c.mesh(g, color, { rough: .9 }));
    }
    const land = new THREE.Shape(); land.moveTo(2.2, -7.2 * V); land.lineTo(2.2, -.05 * V); land.lineTo(2.6, .25); land.lineTo(4.2, .55); land.lineTo(4.2, -7.2 * V); land.closePath();
    const lg = new THREE.ExtrudeGeometry(land, { depth: DEPTH, bevelEnabled: false }); lg.translate(0, 0, -DEPTH / 2); c.add('costa', c.mesh(lg, 0xe3c98b, { rough: .95 }));
    c.add('agua', c.box(9.2, 6.7 * V, DEPTH, 0x2e86de, { opacity: .22, at: [-2.4, -3.35 * V, 0] }));
    // Corriente de Humboldt: flechas de sur (+z) a norte (−z) junto a la costa
    const arrows = []; for (let k = 0; k < 4; k++) { const g = c.group(); g.add(c.cyl(.05, .05, .7, 0x74b9ff, { rot: [90, 0, 0] }), c.cone(.13, .25, 0x74b9ff, { rot: [-90, 0, 0], at: [0, 0, -.45] })); g.position.set(1.0 - k * .35, -.05, 1.2 - k * .2); arrows.push(g); }
    c.add('humboldt', ...arrows);
    // Agua que aflora: partículas que suben del fondo hacia la plataforma
    const up = []; for (let i = 0; i < 18; i++) { const m = c.sphere(.05, 0x81ecec, { w: 10, h: 8 }); m.userData.i = i; up.push(m); }
    c.add('afloramiento', ...up);
    const pr = c.rand(9), pl = [];
    for (let i = 0; i < 40; i++) pl.push(c.sphere(.03, 0x55efc4, { w: 8, h: 6, at: [.4 + pr() * 1.7, -.08 - pr() * .1, (pr() - .5) * DEPTH * .9] }));
    const fish = []; for (let i = 0; i < 8; i++) { const f = c.group(); f.add(c.sphere(.06, 0xb2bec3, { scale: [2.2, .8, .8] }), c.cone(.05, .1, 0xb2bec3, { rot: [0, 0, 90], at: [-.16, 0, 0] })); f.userData.i = i; fish.push(f); }
    c.add('plancton', c.merge(pl, 0x55efc4), ...fish);
  },
  animate(t, api) {
    (api.parts.get('afloramiento') || []).forEach(m => { const u = (t * .12 + m.userData.i / 18) % 1, x = -.9 + u * 2.2, y = (-2.5 + u * 2.4) * V * 2.4, z = ((m.userData.i * 37) % 10 / 10 - .5) * DEPTH * .8; m.position.set(x, Math.min(y, -.12), z); });
    (api.parts.get('humboldt') || []).forEach((g, k) => { g.position.z = g.userData.base.z - ((t * .4 + k * .25) % 1) * .5; });
    (api.parts.get('plancton') || []).slice(1).forEach(f => { const i = f.userData.i, a = t * .5 + i; f.position.set(1.2 + Math.cos(a) * .5, -.25 - (i % 3) * .08, Math.sin(a) * .9); f.rotation.y = -a - Math.PI / 2; });
  },
  animateLabel: 'Corriente'
});
})();
