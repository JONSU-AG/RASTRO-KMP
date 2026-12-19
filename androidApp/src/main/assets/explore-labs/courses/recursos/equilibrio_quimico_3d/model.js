/* Equilibrio químico (síntesis de Haber): N₂ + 3 H₂ ⇌ 2 NH₃, ΔH = −92 kJ. Cambia una condición y el sistema
 * se desplaza según el principio de Le Châtelier. Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
const W = 3, D = 1.6, Y0 = -1.2;
const MODES = {
  equilibrio: { name: 'En equilibrio', top: 1.2, n: [6, 12, 6], arrow: 0, info: 'Las reacciones directa e inversa ocurren a la misma velocidad: las cantidades de N₂, H₂ y NH₃ ya no cambian, aunque las moléculas siguen reaccionando.', fact: 'Kc = [NH₃]² / ([N₂]·[H₂]³)' },
  reactivo: { name: 'Agregar N₂', top: 1.2, n: [9, 9, 9], arrow: 1, info: 'Al añadir N₂ el sistema consume parte de él: se desplaza a la derecha y se forma más NH₃.', fact: 'Agregar un reactivo desplaza hacia los productos; retirar un producto, también.' },
  presion: { name: 'Aumentar presión', top: .2, n: [4, 8, 9], arrow: 1, info: 'Al bajar el émbolo (menos volumen, más presión) el sistema se desplaza hacia el lado con menos moles de gas: 4 moles a la izquierda, 2 a la derecha. Se forma más NH₃.', fact: 'Si ambos lados tienen los mismos moles de gas, la presión no lo desplaza.' },
  temperatura: { name: 'Aumentar temperatura', top: 1.2, n: [8, 18, 2], arrow: -1, info: 'La reacción directa libera calor (exotérmica). Al calentar, el sistema absorbe ese calor desplazándose a la izquierda: se descompone NH₃.', fact: 'La temperatura es la única condición que cambia el valor de Kc.' }
};
const mols = { n2: [], h2: [], nh3: [] }; let mode = 'equilibrio', piston = null, arrowR = null, arrowL = null, heat = null, top = 1.2;
Rastro3D.start({
  title: 'Equilibrio químico',
  subtitle: 'N₂ + 3 H₂ ⇌ 2 NH₃ · cambia una condición',
  intro: 'En un equilibrio químico la reacción va en ambos sentidos a la vez. Según el principio de Le Châtelier, si cambias una condición el sistema se desplaza para contrarrestar ese cambio.',
  view: { theta: 18, phi: 72, zoom: 2.8 },
  guide: window.EQUILIBRIO_GUIDE,
  explode: false, focus: false,
  animateLabel: 'Moléculas en movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Cantidades de moléculas ilustrativas.',
  modes: {
    label: 'Condición', initial: 'equilibrio', items: Object.entries(MODES).map(([id, m]) => ({ id, name: m.name, title: m.name, info: m.info, fact: m.fact })),
    onChange(id) {
      mode = id; const m = MODES[id]; top = m.top; piston.position.y = top + .06;
      ['n2', 'h2', 'nh3'].forEach((k, i) => mols[k].forEach((o, j) => { o.visible = j < m.n[i]; o.position.y = Math.min(o.position.y, top - .2); }));
      arrowR.visible = m.arrow > 0; arrowL.visible = m.arrow < 0; heat.visible = id === 'temperatura';
    }
  },
  parts: [
    { id: 'recipiente', name: 'Recipiente', info: 'Sistema cerrado: no entra ni sale materia, pero sí puede intercambiar calor.' },
    { id: 'embolo', name: 'Émbolo', info: 'Al bajarlo disminuye el volumen y aumenta la presión del gas.' },
    { id: 'nitrogeno', name: 'Nitrógeno (N₂)', info: 'Reactivo. Su triple enlace es muy fuerte: por eso la reacción necesita un catalizador de hierro.' },
    { id: 'hidrogeno', name: 'Hidrógeno (H₂)', info: 'Reactivo: se necesitan 3 moléculas por cada N₂.' },
    { id: 'amoniaco', name: 'Amoníaco (NH₃)', info: 'Producto. Se usa sobre todo para fabricar fertilizantes.' },
    { id: 'desplazamiento', name: 'Sentido del desplazamiento', info: 'Hacia la derecha se forma más producto; hacia la izquierda, más reactivos.' }
  ],
  build(c) {
    c.add('recipiente', c.box(W, 2.7, D, 0xbfe0ff, { opacity: .18, at: [0, .15, 0] }), c.box(W + .1, .08, D + .1, 0x55667a, { at: [0, Y0 - .04, 0], outline: true }));
    piston = c.group([c.box(W - .04, .12, D - .04, 0x9aa7b8, { metal: .4, outline: true }), c.cyl(.08, .08, 1.2, 0x9aa7b8, { at: [0, .66, 0], metal: .4 })], { at: [0, 1.26, 0] });
    c.add('embolo', piston);
    const R = c.rand(12), rnd = () => [(R() - .5) * (W - .5), Y0 + .3 + R() * 2.1, (R() - .5) * (D - .4)];
    const vel = () => [(R() - .5) * .9, (R() - .5) * .9, (R() - .5) * .6];
    const add = (k, part, g) => { g.position.set(...rnd()); g.userData.v = vel(); g.rotation.set(R() * 6, R() * 6, 0); c.add(part, g); mols[k].push(g); };
    for (let i = 0; i < 10; i++) add('n2', 'nitrogeno', c.group([c.sphere(.12, 0x3d6ee8, { at: [-.08, 0, 0], w: 16, h: 12 }), c.sphere(.12, 0x3d6ee8, { at: [.08, 0, 0], w: 16, h: 12 })]));
    for (let i = 0; i < 18; i++) add('h2', 'hidrogeno', c.group([c.sphere(.075, 0xf2f4f7, { at: [-.05, 0, 0], w: 12, h: 8 }), c.sphere(.075, 0xf2f4f7, { at: [.05, 0, 0], w: 12, h: 8 })]));
    for (let i = 0; i < 10; i++) add('nh3', 'amoniaco', c.group([c.sphere(.13, 0x3d6ee8, { w: 16, h: 12 }), ...[[.13, -.07, 0], [-.07, -.07, .11], [-.07, -.07, -.11]].map(p => c.sphere(.07, 0xf2f4f7, { at: p, w: 12, h: 8 }))]));
    arrowR = c.group([c.cyl(.06, .06, 1.2, 0x2fb47e, { rot: [0, 0, 90], glow: .4 }), c.cone(.16, .35, 0x2fb47e, { rot: [0, 0, -90], at: [.75, 0, 0], glow: .4 })], { at: [0, 2.35, 0] });
    arrowL = c.group([c.cyl(.06, .06, 1.2, 0xe5484d, { rot: [0, 0, 90], glow: .4 }), c.cone(.16, .35, 0xe5484d, { rot: [0, 0, 90], at: [-.75, 0, 0], glow: .4 })], { at: [0, 2.35, 0] });
    c.add('desplazamiento', arrowR, arrowL);
    heat = c.group([0, 1, 2].map(i => c.group([c.cone(.13, .4, 0xff8a3d, { glow: 1 }), c.cone(.06, .24, 0xffd36e, { glow: 1.2, at: [0, -.05, 0] })], { at: [-.8 + i * .8, Y0 - .32, 0] })));
    c.deco(heat);
  },
  animate(t) {
    const dt = .016, lim = [W / 2 - .2, D / 2 - .15];
    for (const k in mols) mols[k].forEach(o => { if (!o.visible) return; const v = o.userData.v;
      o.position.x += v[0] * dt * 2; o.position.y += v[1] * dt * 2; o.position.z += v[2] * dt * 2;
      if (Math.abs(o.position.x) > lim[0]) v[0] = -Math.sign(o.position.x) * Math.abs(v[0]);
      if (Math.abs(o.position.z) > lim[1]) v[2] = -Math.sign(o.position.z) * Math.abs(v[2]);
      if (o.position.y < Y0 + .2) v[1] = Math.abs(v[1]); if (o.position.y > top - .15) v[1] = -Math.abs(v[1]);
      o.rotation.y += .02; });
  }
});
})();
