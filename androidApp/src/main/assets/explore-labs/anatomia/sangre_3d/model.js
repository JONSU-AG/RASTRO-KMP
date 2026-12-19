/* Sangre dentro de un vaso: elementos figurados. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['sangre_3d'],
  title: 'Sangre y elementos figurados',
  subtitle: 'Dentro de un vaso sanguíneo · toca una célula',
  intro: 'La sangre es tejido conectivo líquido: plasma (55 %) y elementos figurados (45 %): glóbulos rojos, glóbulos blancos y plaquetas.',
  view: { theta: 25, phi: 72, zoom: 2.5 },
  explode: false,
  parts: [
    { id: 'pared', name: 'Pared del vaso', info: 'Capas del vaso (endotelio, músculo liso y tejido conectivo) que conducen la sangre.' },
    { id: 'plasma', name: 'Plasma', info: 'Parte líquida (90 % agua) con proteínas, nutrientes, hormonas y desechos disueltos.' },
    { id: 'eritrocito', name: 'Glóbulos rojos (eritrocitos)', info: 'Discos bicóncavos sin núcleo, llenos de hemoglobina, que transportan O₂ y parte del CO₂. Viven unos 120 días.' },
    { id: 'neutrofilo', name: 'Neutrófilo', info: 'Glóbulo blanco más abundante, con núcleo en varios lóbulos: fagocita bacterias.' },
    { id: 'linfocito', name: 'Linfocito', info: 'Glóbulo blanco con núcleo grande y redondo: los linfocitos B producen anticuerpos y los T atacan células infectadas.' },
    { id: 'monocito', name: 'Monocito', info: 'El glóbulo blanco más grande, con núcleo en forma de riñón; en los tejidos se convierte en macrófago.' },
    { id: 'plaquetas', name: 'Plaquetas', info: 'Fragmentos celulares que intervienen en la coagulación y tapan las heridas.' }
  ],
  build(c) {
    c.add('pared', c.mesh(new THREE.CylinderGeometry(2, 2, 9, 64, 1, true, Math.PI * .44, Math.PI * 1.35), 0xc0392b, { double: true, rot: [0, 0, 90], rough: .7 }));
    c.add('plasma', c.mesh(new THREE.CylinderGeometry(1.95, 1.95, 9, 48, 1, true), 0xf7dc6f, { opacity: .08, double: true, rot: [0, 0, 90] }));
    const rbc = () => { const g = c.lathe([[.0001, -.08], [.2, -.06], [.42, -.13], [.5, 0], [.42, .13], [.2, .06], [.0001, .08]], 0xd62c2c, { rough: .35 }); return g; };
    const r = c.rand(5), cells = [];
    for (let i = 0; i < 26; i++) { const o = rbc(); o.position.set((r() - .5) * 8, (r() - .5) * 2.4, (r() - .5) * 2.4); o.rotation.set(r() * 3, r() * 3, r() * 3); if (o.position.y ** 2 + o.position.z ** 2 > 2.6) o.position.multiplyScalar(.7); cells.push(o); }
    c.add('eritrocito', ...cells);
    const wbc = (at, nucleus) => { const g = c.group([], { at }); g.add(c.blob(.55, 0xf2f3f4, { noise: .1, opacity: .75 })); nucleus(g); return g; };
    c.add('neutrofilo', wbc([-1.8, .3, .2], g => { [[-.15, .1, 0], [.12, .15, .05], [.18, -.12, 0], [-.1, -.15, .05]].forEach(p => g.add(c.sphere(.15, 0x8e44ad, { at: p }))); }));
    c.add('linfocito', wbc([1.5, -.4, .3], g => g.add(c.sphere(.4, 0x5b2c6f, { at: [.03, 0, .02] }))));
    c.add('monocito', wbc([.2, .9, -.6], g => { g.scale.setScalar(1.3); g.add(c.blob(.3, 0x76448a, { noise: .1, stretch: [1.3, .8, 1], shape: n => n.x > .4 ? .7 : 1 })); }));
    const pl = []; for (let i = 0; i < 12; i++) pl.push(c.blob(.09, 0xe8a87c, { noise: .3, seed: i, at: [(r() - .5) * 8, (r() - .5) * 2.4, (r() - .5) * 2.4].map(v => v * .7) }));
    c.add('plaquetas', ...pl);
  },
  animate(t, api) {
    for (const id of ['eritrocito', 'plaquetas', 'neutrofilo', 'linfocito', 'monocito']) (api.parts.get(id) || []).forEach((o, i) => {
      const speed = id === 'eritrocito' || id === 'plaquetas' ? .9 : .45, x = ((o.userData.base.x + 4.5 + t * speed + i * .01) % 9 + 9) % 9 - 4.5;
      o.position.x = x; o.rotation.z += .004;
    });
  },
  animateLabel: 'Flujo'
});
