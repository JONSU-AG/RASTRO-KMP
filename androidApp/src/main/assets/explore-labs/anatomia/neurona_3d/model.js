/* Neurona motora con vaina de mielina e impulso nervioso. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['neurona_3d'],
  title: 'Neurona',
  subtitle: 'Sigue el impulso nervioso · toca una parte',
  intro: 'La neurona recibe señales por las dendritas, las integra en el soma y las envía por el axón. La mielina hace que el impulso salte de nodo en nodo.',
  view: { theta: 0, phi: 80, zoom: 3.0 },
  parts: [
    { id: 'dendritas', name: 'Dendritas', info: 'Prolongaciones ramificadas que reciben señales de otras neuronas.' },
    { id: 'soma', name: 'Soma (cuerpo celular)', info: 'Contiene el núcleo y los organelos. Integra las señales que llegan.' },
    { id: 'nucleo', name: 'Núcleo', info: 'Guarda el ADN de la neurona; suele verse con un nucléolo grande.' },
    { id: 'nissl', name: 'Cuerpos de Nissl', info: 'Acúmulos de retículo endoplasmático rugoso: fabrican las proteínas de la neurona.' },
    { id: 'cono', name: 'Cono axónico', info: 'Zona donde nace el axón; allí se decide si se dispara el potencial de acción.' },
    { id: 'axon', name: 'Axón', info: 'Prolongación larga que conduce el impulso nervioso lejos del soma.' },
    { id: 'mielina', name: 'Vaina de mielina', info: 'Capa aislante formada por células de Schwann (en nervios) u oligodendrocitos (en el encéfalo). Acelera el impulso.' },
    { id: 'ranvier', name: 'Nodos de Ranvier', info: 'Espacios sin mielina donde se regenera el impulso: conducción saltatoria.' },
    { id: 'terminales', name: 'Terminales axónicos', info: 'Botones al final del axón que liberan neurotransmisores en la sinapsis.' },
    { id: 'impulso', name: 'Impulso nervioso', info: 'Potencial de acción que viaja por el axón; aquí se representa como una luz que avanza.' }
  ],
  build(c) {
    c.add('soma', c.blob(.85, 0xd58bd8, { noise: .18, stretch: [1.1, .95, .9] }));
    c.add('nucleo', c.sphere(.36, 0x6c3483, { at: [-.1, .05, .45] }), c.sphere(.12, 0x2c0f3d, { at: [-.05, .1, .78] }));
    const r = c.rand(21);
    for (let i = 0; i < 9; i++) c.add('nissl', c.blob(.08, 0x4a69bd, { noise: .3, seed: i, at: [(r() - .5) * 1, (r() - .5) * .9, .55 + r() * .2] }));
    const branch = (from, dir, len, depth, seed) => {
      const rr = c.rand(seed), pts = [from]; let p = from.clone(), d = dir.clone();
      for (let k = 0; k < 4; k++) { d.add(Rastro3D.V((rr() - .5) * .6, (rr() - .5) * .6, (rr() - .5) * .4)).normalize(); p = p.clone().addScaledVector(d, len / 4); pts.push(p); }
      c.add('dendritas', c.tube(pts, .09 * (depth + 1) / 3, 0xc77dcc, { r: t => 1 - t * .6 }));
      if (depth > 0) for (let b = 0; b < 2; b++) branch(p, d.clone().add(Rastro3D.V((rr() - .5), (rr() - .5), (rr() - .5) * .5)).normalize(), len * .6, depth - 1, seed * 7 + b);
    };
    for (let i = 0; i < 6; i++) { const a = Math.PI * .35 + i / 6 * Math.PI * 1.3; const d = Rastro3D.V(Math.cos(a), Math.sin(a), (i % 2 - .5) * .4).normalize(); branch(d.clone().multiplyScalar(.7), d, 1.4, 2, 11 + i); }
    c.add('cono', c.cone(.35, .6, 0xc77dcc, { at: [1.05, 0, 0], rot: [0, 0, 90] }));
    const ax = []; for (let i = 0; i <= 20; i++) ax.push([1.3 + i * .32, Math.sin(i * .45) * .18, 0]);
    const axon = c.tube(ax, .09, 0xd9a3dc, { segs: 120 }); c.add('axon', axon);
    const curve = axon.userData.curve;
    for (let i = 0; i < 7; i++) {
      const t0 = .06 + i * .135, p = curve.getPointAt(t0 + .055), tan = curve.getTangentAt(t0 + .055);
      const seg = c.capsule(.2, .62, 0xf5f0e1, { rough: .7 }); seg.position.copy(p); seg.quaternion.setFromUnitVectors(Rastro3D.V(0, 1, 0), tan); c.add('mielina', seg);
      const n = curve.getPointAt(t0 + .125); c.add('ranvier', c.torus(.1, .02, 0x34d1bf, { at: [n.x, n.y, n.z], rot: [0, 90, 0] }));
    }
    const end = curve.getPointAt(1);
    for (let i = 0; i < 5; i++) {
      const a = -.8 + i * .4, tip = Rastro3D.V(end.x + Math.cos(a) * .9, end.y + Math.sin(a) * .9, (i - 2) * .12);
      c.add('terminales', c.tube([end, end.clone().lerp(tip, .5).add(Rastro3D.V(0, .1, 0)), tip], .045, 0xd9a3dc), c.sphere(.14, 0xe67e22, { at: [tip.x, tip.y, tip.z] }));
    }
    c.add('impulso', c.sphere(.16, 0xfff36b, { glow: 1.2, at: [1.3, 0, 0] }));
    this._curve = curve;
  },
  animate(t, api) {
    const imp = api.parts.get('impulso'); if (!imp) return; const axon = api.parts.get('axon')[0];
    const curve = axon.userData.curve, nodes = 7, step = (t * 1.6) % (nodes + 1), k = Math.min(1, Math.floor(step) / nodes + (step % 1) * .02);
    const p = curve.getPointAt(Math.min(.999, .06 + k * .94)); imp[0].position.set(p.x, p.y, p.z);
  },
  animateLabel: 'Impulso'
});
