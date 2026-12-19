/* Mitosis: animación de las fases con cromosomas y huso. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['mitosis_3d'],
  title: 'Mitosis paso a paso',
  subtitle: 'Mira las fases en orden · toca una estructura',
  intro: 'En la mitosis una célula se divide en dos células hijas idénticas. Fases: profase, metafase, anafase y telofase, y al final la citocinesis.',
  view: { theta: 0, phi: 85, zoom: 3.0 },
  explode: false,
  parts: [
    { id: 'membrana', name: 'Membrana celular', info: 'En la citocinesis se estrangula por el centro (anillo contráctil) y separa las dos células hijas.' },
    { id: 'cromosomas', name: 'Cromosomas', info: 'En profase se condensan; cada uno tiene dos cromátidas hermanas unidas por el centrómero.' },
    { id: 'huso', name: 'Huso mitótico', info: 'Microtúbulos que salen de los centrosomas y se unen a los cinetocoros para mover los cromosomas.' },
    { id: 'centrosomas', name: 'Centrosomas', info: 'Se ubican en polos opuestos y organizan el huso.' },
    { id: 'nucleo', name: 'Envoltura nuclear', info: 'En profase se desintegra para que el huso alcance a los cromosomas; en telofase se vuelve a formar alrededor de cada grupo: quedan dos núcleos.' }
  ],
  build(c) {
    const mem = c.blob(2.2, 0x6fa8dc, { noise: .03, opacity: .16, rough: .3, double: true }); c.add('membrana', mem);
    const chroms = [];
    const colors = [0xe74c3c, 0x3498db, 0x27ae60, 0xf1c40f];
    for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
      const g = c.group(); g.add(c.capsule(.07, .6, colors[i], { rot: [0, 0, 10 * side] }));
      g.userData.i = i; g.userData.side = side; chroms.push(g);
    }
    c.add('cromosomas', ...chroms);
    const spindle = []; for (let i = 0; i < 16; i++) spindle.push(c.tube([[-1.8, 0, 0], [0, (i / 15 - .5) * 1.8, (i % 2 - .5) * .6], [1.8, 0, 0]], .012, 0x95a5a6, { segs: 20, radial: 5, opacity: .7 }));
    c.add('huso', ...spindle);
    c.add('centrosomas', c.sphere(.12, 0x8e44ad, { at: [-1.8, 0, 0] }), c.sphere(.12, 0x8e44ad, { at: [1.8, 0, 0] }));
    c.add('nucleo', c.sphere(1.0, 0x9b7fd4, { opacity: .3, double: true }), c.sphere(.75, 0x9b7fd4, { opacity: 0, double: true, at: [-1.4, 0, 0] }), c.sphere(.75, 0x9b7fd4, { opacity: 0, double: true, at: [1.4, 0, 0] }));
  },
  animate(t, api) {
    const T = 12, s = (t % T) / T; // 0..1 ciclo completo
    const phase = s < .25 ? 0 : s < .45 ? 1 : s < .7 ? 2 : 3, k = phase === 0 ? s / .25 : phase === 1 ? 1 : phase === 2 ? (s - .45) / .25 : (s - .7) / .3;
    const label = ['Profase', 'Metafase', 'Anafase', 'Telofase y citocinesis'][phase];
    if (api.lastLabel !== label) { api.lastLabel = label; const h = document.querySelector('header p'); if (h) h.textContent = 'Fase: ' + label; }
    (api.parts.get('cromosomas') || []).forEach(g => {
      const i = g.userData.i, side = g.userData.side, y = (i - 1.5) * .45;
      let x = 0, spread = 0;
      if (phase === 0) { g.position.set((Math.sin(i * 3 + side) * .8) * (1 - k), y * (1 - k * .2) + Math.cos(i) * .3 * (1 - k), 0); g.rotation.z = (1 - k) * (i + side); g.scale.setScalar(.6 + k * .4); }
      else if (phase === 1) { g.position.set(side * .05, y, 0); g.rotation.z = 0; g.scale.setScalar(1); }
      else if (phase === 2) { x = side * (.05 + k * 1.35); g.position.set(x, y * (1 - k * .3), 0); g.rotation.z = side * .4 * k; }
      else { g.position.set(side * 1.4, y * .7, 0); g.scale.setScalar(1 - k * .3); }
    });
    // Citocinesis: el anillo contráctil estrangula la membrana por el ecuador hasta separar dos células.
    const mem = api.parts.get('membrana');
    if (mem) {
      const m = mem[0], pos = m.geometry.attributes.position, pinch = phase === 3 ? k : 0;
      if (!m.userData.orig) m.userData.orig = Float32Array.from(pos.array);
      if (m.userData.pinch !== pinch) {
        m.userData.pinch = pinch; const o = m.userData.orig;
        for (let i = 0; i < pos.count; i++) {
          const x = o[i * 3], waist = 1 - pinch * .92 * Math.exp(-((x / .75) ** 2));
          pos.setXYZ(i, x * (1 + pinch * .25), o[i * 3 + 1] * waist, o[i * 3 + 2] * waist);
        }
        pos.needsUpdate = true; m.geometry.computeVertexNormals();
      }
    }
    // Envoltura nuclear: se desarma en profase y reaparece doble en telofase.
    const nu = api.parts.get('nucleo');
    if (nu) {
      const big = phase === 0 ? .3 * (1 - k) : 0, kids = phase === 3 ? .3 * Math.min(1, k * 1.6) : 0;
      nu[0].material.opacity = big; nu[0].visible = big > .01;
      for (const n of nu.slice(1)) { n.material.opacity = kids; n.visible = kids > .01; }
    }
    (api.parts.get('huso') || []).forEach(o => { o.visible = phase === 1 || phase === 2; });
  },
  animateLabel: 'Fases'
});
