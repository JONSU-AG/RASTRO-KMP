/* Músculo esquelético: del músculo al sarcómero, con contracción. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['musculo_3d'],
  title: 'Músculo esquelético y sarcómero',
  subtitle: 'De lo grande a lo pequeño · mira la contracción',
  intro: 'Un músculo está hecho de fascículos, cada fascículo de fibras (células) y cada fibra de miofibrillas. La unidad que se contrae es el sarcómero.',
  view: { theta: 10, phi: 78, zoom: 2.88 },
  parts: [
    { id: 'musculo', name: 'Músculo', info: 'Órgano envuelto por el epimisio; se une al hueso mediante tendones.' },
    { id: 'tendon', name: 'Tendón', info: 'Tejido conectivo denso que une el músculo al hueso.' },
    { id: 'fasciculo', name: 'Fascículo', info: 'Haz de fibras musculares envuelto por el perimisio.' },
    { id: 'fibra', name: 'Fibra muscular', info: 'Célula larga y multinucleada (con varios núcleos) rodeada por el sarcolema.' },
    { id: 'miofibrilla', name: 'Miofibrilla', info: 'Cilindro de proteínas contráctiles dentro de la fibra; sus bandas le dan el aspecto estriado.' },
    { id: 'lineaz', name: 'Líneas Z', info: 'Límites de cada sarcómero; en ellas se anclan los filamentos de actina.' },
    { id: 'actina', name: 'Actina (filamentos delgados)', info: 'Filamentos que se deslizan hacia el centro del sarcómero al contraerse.' },
    { id: 'miosina', name: 'Miosina (filamentos gruesos)', info: 'Filamentos con cabezas que se unen a la actina y la jalan usando ATP (puentes cruzados).' }
  ],
  build(c) {
    c.add('musculo', c.capsule(.9, 3.2, 0xc0392b, { rot: [0, 0, 90], at: [0, 2.2, 0], opacity: .9, scale: [1, 1, 1] }));
    c.add('tendon', c.tube([[-2.6, 2.2, 0], [-3.4, 2.2, 0]], .25, 0xf5eedc), c.tube([[2.6, 2.2, 0], [3.4, 2.2, 0]], .25, 0xf5eedc));
    const fg = c.group([], { at: [-1.6, .5, 0] });
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; fg.add(c.cyl(.17, .17, 1.8, 0xd35454, { rot: [0, 0, 90], at: [0, Math.cos(a) * .32, Math.sin(a) * .32] })); }
    fg.add(c.cyl(.52, .52, 1.8, 0xf5b7b1, { opacity: .22, rot: [0, 0, 90] })); c.add('fasciculo', fg);
    const fib = c.group([], { at: [.6, .5, 0] });
    fib.add(c.cyl(.3, .3, 1.8, 0xe57373, { rot: [0, 0, 90], opacity: .55 }));
    for (let i = 0; i < 5; i++) fib.add(c.sphere(.06, 0x4a235a, { at: [-.7 + i * .35, .2 * (i % 2 ? 1 : -1), .22] }));
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; fib.add(c.cyl(.08, .08, 1.8, 0xf1948a, { rot: [0, 0, 90], at: [0, Math.cos(a) * .12, Math.sin(a) * .12] })); }
    c.add('fibra', fib);
    const mf = c.group([], { at: [2.4, .5, 0] });
    for (let i = 0; i < 10; i++) mf.add(c.cyl(.12, .12, .1, i % 2 ? 0xf5b7b1 : 0xa93226, { rot: [0, 0, 90], at: [-.5 + i * .11, 0, 0] }));
    c.add('miofibrilla', mf);
    // Sarcómero ampliado
    const S = c.group([], { at: [0, -1.4, 0] });
    S.userData.isSarc = true;
    const z1 = c.box(.06, 1.6, 1.0, 0x2c3e50, { at: [-2, 0, 0] }), z2 = c.box(.06, 1.6, 1.0, 0x2c3e50, { at: [2, 0, 0] });
    c.add('lineaz', z1, z2);
    const act = [], myo = [];
    for (const y of [-.55, -.18, .18, .55]) for (const z of [-.3, .3]) {
      act.push(c.cyl(.03, .03, 1.7, 0x5dade2, { rot: [0, 0, 90], at: [-1.15, y, z] }), c.cyl(.03, .03, 1.7, 0x5dade2, { rot: [0, 0, 90], at: [1.15, y, z] }));
    }
    for (const y of [-.36, 0, .36]) for (const z of [-.15, .15]) {
      const m = c.group([], { at: [0, y, z] }); m.add(c.cyl(.06, .06, 2.2, 0xe67e22, { rot: [0, 0, 90] }));
      for (let k = -5; k <= 5; k++) if (k) m.add(c.sphere(.045, 0xd35400, { at: [k * .2, .07 * (k % 2 ? 1 : -1), 0] }));
      myo.push(m);
    }
    c.add('actina', ...act.map(a => { a.position.y -= 1.4; return a; })); c.add('miosina', ...myo.map(m => { m.position.y -= 1.4; return m; }));
    z1.position.y -= 1.4; z2.position.y -= 1.4;
    c.deco(S);
  },
  animate(t, api) {
    const k = (Math.sin(t * 1.5) + 1) / 2, shift = k * .45;
    const z = api.parts.get('lineaz'); if (z) { z[0].position.x = -2 + shift; z[1].position.x = 2 - shift; }
    (api.parts.get('actina') || []).forEach((a, i) => { a.position.x = (i % 2 ? 1.15 - shift : -1.15 + shift); });
    const m = api.parts.get('musculo'); if (m) m[0].scale.set(1 + k * .12, 1 - k * .06, 1 + k * .12);
  },
  animateLabel: 'Contraer'
});
