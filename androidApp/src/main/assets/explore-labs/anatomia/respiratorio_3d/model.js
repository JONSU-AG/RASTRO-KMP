/* Aparato respiratorio con respiración animada. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['respiratorio_3d'],
  title: 'Aparato respiratorio',
  subtitle: 'Mira cómo respira · toca un órgano',
  intro: 'El aire entra por la nariz, baja por la faringe, la laringe y la tráquea, se reparte por los bronquios y llega a los alvéolos, donde ocurre el intercambio de gases.',
  view: { theta: 0, phi: 82, zoom: 3.12 },
  parts: [
    { id: 'faringe', name: 'Faringe', info: 'Conducto compartido por el aire y los alimentos, detrás de la nariz y la boca.' },
    { id: 'laringe', name: 'Laringe', info: 'Contiene las cuerdas vocales. La epiglotis la tapa al tragar para que el alimento no pase a la tráquea.' },
    { id: 'traquea', name: 'Tráquea', info: 'Tubo reforzado con anillos de cartílago en forma de C que mantienen la vía abierta.' },
    { id: 'bronquios', name: 'Bronquios', info: 'La tráquea se divide en dos bronquios principales, uno para cada pulmón; luego se ramifican en bronquiolos.' },
    { id: 'pulmon_der', name: 'Pulmón derecho', info: 'Tiene 3 lóbulos (superior, medio e inferior). Es algo más grande que el izquierdo.' },
    { id: 'pulmon_izq', name: 'Pulmón izquierdo', info: 'Tiene 2 lóbulos y una escotadura donde se apoya el corazón.' },
    { id: 'alveolos', name: 'Alvéolos', info: 'Sacos diminutos rodeados de capilares: el O₂ pasa a la sangre y el CO₂ sale de ella por difusión.' },
    { id: 'pleura', name: 'Pleura', info: 'Doble membrana que envuelve cada pulmón y permite que se deslice sin roce.' },
    { id: 'diafragma', name: 'Diafragma', info: 'Músculo en forma de cúpula. Al contraerse baja y el aire entra (inspiración); al relajarse sube y el aire sale.' }
  ],
  build(c) {
    c.add('faringe', c.tube([[0, 3.3, -.25], [0, 2.9, -.2], [0, 2.6, -.1]], .2, 0xe8a0a0));
    c.add('laringe', c.lathe([[.0001, 2.6], [.3, 2.6], [.34, 2.35], [.28, 2.1], [.0001, 2.1]], 0xd98880, { at: [0, 0, -.05] }));
    const tr = c.group(); for (let i = 0; i < 9; i++) tr.add(c.torus(.2, .05, 0xf2d7d5, { at: [0, 2.0 - i * .17, -.05], rot: [90, 0, 0], arc: Math.PI * 1.6 }));
    tr.add(c.cyl(.19, .19, 1.55, 0xe6b0aa, { at: [0, 1.3, -.05], open: true }));
    c.add('traquea', tr);
    const bro = []; const tree = (from, dir, len, r, depth) => {
      const to = from.clone().addScaledVector(dir, len); bro.push(c.tube([from, from.clone().lerp(to, .5), to], r, 0xb9636b, { r: t => 1 - t * .25 }));
      if (depth > 0) for (const s of [-1, 1]) { const d = dir.clone().applyAxisAngle(Rastro3D.V(0, 0, 1), s * (.45 + depth * .05)).applyAxisAngle(Rastro3D.V(0, 1, 0), s * .4).normalize(); tree(to, d, len * .72, r * .7, depth - 1); }
    };
    tree(Rastro3D.V(0, .52, -.05), Rastro3D.V(-.75, -.66, 0).normalize(), .7, .13, 3);
    tree(Rastro3D.V(0, .52, -.05), Rastro3D.V(.85, -.55, 0).normalize(), .7, .13, 3);
    c.add('bronquios', c.merge(bro, 0xb9636b));
    const lung = (x, color, seed, notch) => c.blob(1.25, color, { noise: .06, seed, opacity: .62, rough: .6, at: [x, -.35, 0], shape: n => (1 + (n.y > 0 ? -n.y * .35 : n.y * .05)) * (notch && n.x < -.3 && n.z > .1 ? .82 : 1), stretch: [.75, 1.35, .7] });
    // El pulmón derecho del paciente queda a la izquierda de la imagen (vista frontal)
    c.add('pulmon_der', lung(-1.15, 0xe27588, 3, false));
    c.add('pulmon_izq', lung(1.1, 0xe8899a, 4, true));
    c.add('pleura', c.blob(1.32, 0xf6c9d1, { noise: .06, seed: 3, opacity: .12, at: [-1.15, -.35, 0], stretch: [.75, 1.35, .7] }), c.blob(1.32, 0xf6c9d1, { noise: .06, seed: 4, opacity: .12, at: [1.1, -.35, 0], stretch: [.75, 1.35, .7] }));
    // Racimo de alvéolos ampliado junto a un bronquiolo
    const cl = c.group([], { at: [2.75, .9, .2] });
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = (i % 3) * .6; cl.add(c.sphere(.17, 0xf1948a, { at: [Math.cos(a) * .3, Math.sin(b) * .25, Math.sin(a) * .3] })); }
    cl.add(c.tube([[-.6, .5, 0], [-.25, .2, 0], [0, 0, 0]], .06, 0xe6b0aa));
    for (let i = 0; i < 6; i++) cl.add(c.tube([[Math.cos(i) * .45, -.2, Math.sin(i) * .45], [Math.cos(i + .8) * .35, .3, Math.sin(i + .8) * .35]], .02, i % 2 ? 0xc0392b : 0x2e86c1));
    c.add('alveolos', cl);
    const dia = c.mesh(new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2.4), 0xb03a2e, { double: true, scale: [2.3, .55, 1.3], at: [0, -2.05, 0], rough: .7 });
    c.add('diafragma', dia);
  },
  animate(t, api) {
    const k = (Math.sin(t * 1.4) + 1) / 2;
    for (const id of ['pulmon_der', 'pulmon_izq', 'pleura']) (api.parts.get(id) || []).forEach(o => o.scale.set(1 + k * .07, 1 + k * .09, 1 + k * .07));
    const d = api.parts.get('diafragma'); if (d) d[0].scale.y = .55 - k * .18;
  },
  animateLabel: 'Respirar'
});
