/* Membrana plasmática: modelo de mosaico fluido. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['membrana_plasmatica_3d'],
  title: 'Membrana plasmática',
  subtitle: 'Modelo de mosaico fluido · toca una molécula',
  intro: 'La membrana es una bicapa de fosfolípidos con proteínas que se mueven en ella: por eso se llama «mosaico fluido».',
  view: { theta: 20, phi: 62, zoom: 3.0 },
  explode: false,
  parts: [
    { id: 'cabezas', name: 'Cabezas hidrofílicas', info: 'Parte polar del fosfolípido (fosfato): atrae el agua y mira hacia el exterior y el citoplasma.' },
    { id: 'colas', name: 'Colas hidrofóbicas', info: 'Dos cadenas de ácidos grasos que rechazan el agua y quedan escondidas en el centro de la bicapa.' },
    { id: 'integral', name: 'Proteína integral', info: 'Atraviesa toda la bicapa. Muchas son transportadoras o receptoras.' },
    { id: 'canal', name: 'Proteína canal', info: 'Forma un poro por el que pasan iones o agua (acuaporinas) a favor de su gradiente: transporte pasivo.' },
    { id: 'periferica', name: 'Proteína periférica', info: 'Unida a una sola cara de la membrana; participa en señalización o se ancla al citoesqueleto.' },
    { id: 'colesterol', name: 'Colesterol', info: 'Se intercala entre los fosfolípidos y regula la fluidez de la membrana animal.' },
    { id: 'glucocaliz', name: 'Glucocálix', info: 'Cadenas de azúcares unidas a proteínas (glucoproteínas) y lípidos (glucolípidos) en la cara externa: reconocimiento celular.' },
    { id: 'iones', name: 'Moléculas que pasan', info: 'Partículas que cruzan por el canal: así se ve el transporte a través de la membrana.' }
  ],
  build(c) {
    const N = 12, step = .42, heads = [], tails = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x = (i - N / 2) * step, z = (j - N / 2) * step;
      if (Math.hypot(x - .2, z) < .55 || Math.hypot(x + 1.2, z + 1) < .5 || Math.hypot(x - 1.6, z - 1.2) < .45) continue;
      for (const side of [1, -1]) {
        heads.push(c.sphere(.17, 0xf2a65a, { w: 14, h: 10, at: [x, side * .82, z] }));
        for (const dx of [-.05, .05]) tails.push(c.tube([[x + dx, side * .66, z], [x + dx * 1.6, side * .4, z + .02], [x + dx, side * .12, z]], .028, 0xfff1b8, { segs: 10, radial: 6 }));
      }
    }
    c.add('cabezas', c.merge(heads, 0xf2a65a)); c.add('colas', c.merge(tails, 0xfff1b8));
    c.add('integral', c.blob(.5, 0x6c8cd5, { noise: .15, stretch: [1, 1.9, 1], at: [-1.2, 0, -1] }));
    const canal = c.lathe([[.42, -1.05], [.55, -.6], [.5, 0], [.55, .6], [.42, 1.05], [.2, 1.05], [.22, 0], [.2, -1.05]], 0x3fb6a8, { at: [.2, 0, 0], double: true });
    c.add('canal', canal);
    c.add('periferica', c.blob(.36, 0xb07cd6, { noise: .15, stretch: [1.3, .8, 1], at: [1.6, -1.15, 1.2] }));
    const cr = c.rand(4);
    for (let i = 0; i < 9; i++) { const x = (cr() - .5) * 4.2, z = (cr() - .5) * 4.2; c.add('colesterol', c.capsule(.06, .38, 0x9fd36b, { at: [x, (i % 2 ? .45 : -.45), z] })); }
    // Glucocálix: cadenas de azúcares hexagonales sobre la cara externa
    const sugar = (x, z, n) => { const g = c.group(); for (let k = 0; k < n; k++) g.add(c.mesh(new THREE.CylinderGeometry(.09, .09, .05, 6), 0x5dade2, { at: [x + Math.sin(k) * .08, 1.25 + k * .17, z] })); return g; };
    c.add('glucocaliz', sugar(-1.2, -1, 5), sugar(1.6, 1.2, 3), sugar(-2.2, 1.6, 4), sugar(.9, -2.0, 4));
    const ions = []; for (let i = 0; i < 6; i++) ions.push(c.sphere(.08, 0xff5a7a, { at: [.2, 1.8 - i * .7, 0] }));
    c.add('iones', ...ions);
  },
  animate(t, api) {
    const ions = api.parts.get('iones'); if (!ions) return;
    ions.forEach((o, i) => { const s = ((t * .35 + i / ions.length) % 1); o.position.set(.2 + Math.sin(s * 9) * .05, 2.2 - s * 4.4, 0); o.material.opacity = 1; });
  },
  animateLabel: 'Transporte'
});
