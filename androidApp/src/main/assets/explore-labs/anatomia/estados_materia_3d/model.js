/* Estados de la materia: las mismas partículas en sólido, líquido y gas. Modelo procedimental RASTRO (MIT). */
(() => {
let state = 'solido', mix = { s: 1, l: 0, g: 0 }, target = { s: 1, l: 0, g: 0 };
const N = 64, parts = [], home = [], vel = [];
const INFO = {
  solido: 'Sólido: partículas muy juntas y ordenadas que solo vibran en su lugar. Forma y volumen propios.',
  liquido: 'Líquido: partículas juntas pero desordenadas que se deslizan unas sobre otras. Volumen propio, toma la forma del recipiente.',
  gas: 'Gas: partículas muy separadas que se mueven rápido en todas direcciones. Ocupa todo el recipiente y se puede comprimir.'
};
Rastro3D.start({
  guide: (window.GUIDES || {})['estados_materia_3d'],
  title: 'Estados de la materia',
  subtitle: 'Elige un estado · mira cómo se mueven las partículas',
  intro: INFO.solido,
  view: { theta: 25, phi: 68, zoom: 3.2 },
  explode: false,
  parts: [
    { id: 'particulas', name: 'Partículas', info: 'Átomos o moléculas. Son las mismas en los tres estados: solo cambian su separación y su movimiento.' },
    { id: 'fuerzas', name: 'Fuerzas de atracción', info: 'Mantienen unidas las partículas. Son fuertes en el sólido, medianas en el líquido y casi nulas en el gas.' },
    { id: 'recipiente', name: 'Recipiente', info: 'El gas lo llena por completo; el líquido ocupa solo el fondo; el sólido mantiene su forma.' },
    { id: 'termometro', name: 'Temperatura', info: 'Al calentar, las partículas ganan energía cinética: fusión (sólido → líquido) y vaporización (líquido → gas). Al enfriar ocurre lo contrario: condensación y solidificación.' }
  ],
  build(c) {
    c.add('recipiente', c.box(3.2, 3.2, 3.2, 0xbfd7ea, { opacity: .14, double: true }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(3.2, 3.2, 3.2)), new THREE.LineBasicMaterial({ color: 0x7f8c8d }));
    c.add('recipiente', edges);
    const r = c.rand(3);
    for (let i = 0; i < N; i++) {
      const ix = i % 4, iy = Math.floor(i / 16), iz = Math.floor(i / 4) % 4;
      home.push(new THREE.Vector3((ix - 1.5) * .42, -1.0 + iy * .42, (iz - 1.5) * .42));
      vel.push(new THREE.Vector3(r() - .5, r() - .5, r() - .5).normalize());
      const m = c.sphere(.17, 0x2e86de, { w: 18, h: 14, rough: .35 }); m.position.copy(home[i]); parts.push(m);
    }
    c.add('particulas', ...parts);
    // Enlaces visibles solo en el sólido
    const bonds = []; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) if (home[i].distanceTo(home[j]) < .43) {
      const a = home[i], b = home[j], m = c.cyl(.025, .025, a.distanceTo(b), 0x95a5a6, { segs: 6 });
      m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Rastro3D.V(0, 1, 0), b.clone().sub(a).normalize()); bonds.push(m);
    }
    const bm = c.merge(bonds, 0x95a5a6, { opacity: .8 }); c.add('fuerzas', bm);
    const th = c.group([c.cyl(.07, .07, 2.4, 0xecf0f1, { opacity: .6 }), c.sphere(.15, 0xe74c3c, { at: [0, -1.25, 0] })], { at: [2.2, 0, 0] });
    const fill = c.cyl(.045, .045, 1, 0xe74c3c); fill.userData.fill = true; th.add(fill); c.add('termometro', th);
  },
  extraControls(row, { el, redraw }) {
    row.append(el('label', '', 'Estado:'));
    const btns = [];
    for (const [id, name] of [['solido', 'Sólido'], ['liquido', 'Líquido'], ['gas', 'Gas']]) {
      const b = el('button', 'chip', name); b.setAttribute('aria-pressed', String(id === state));
      b.onclick = () => { state = id; target = { s: +(id === 'solido'), l: +(id === 'liquido'), g: +(id === 'gas') }; btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); const p = document.querySelector('.sheet .info'); if (p) p.textContent = INFO[id]; redraw(); };
      btns.push(b); row.append(b);
    }
  },
  animate(t, api) {
    const dt = .016;
    for (const k of ['s', 'l', 'g']) mix[k] += (target[k] - mix[k]) * .05;
    const box = 1.42;
    parts.forEach((m, i) => {
      // sólido: vibra en su sitio; líquido: cae al fondo y se desliza; gas: rebota por todo el recipiente
      const v = vel[i], sp = .4 * mix.l + 2.2 * mix.g;
      m.position.addScaledVector(v, sp * dt);
      const hs = home[i];
      if (mix.s > .01) m.position.lerp(hs.clone().add(Rastro3D.V(Math.sin(t * 18 + i) * .03, Math.cos(t * 21 + i * 2) * .03, Math.sin(t * 15 + i * 3) * .03)), mix.s * .2);
      if (mix.l > .01) { m.position.y += (-1.2 + (i % 4) * .35 - m.position.y) * .02 * mix.l; }
      for (const ax of ['x', 'y', 'z']) if (Math.abs(m.position[ax]) > box) { m.position[ax] = Math.sign(m.position[ax]) * box; v[ax] *= -1; }
      if (mix.l > .5 && Math.random() < .02) v.set(Math.random() - .5, (Math.random() - .5) * .3, Math.random() - .5).normalize();
    });
    const f = api.parts.get('fuerzas'); if (f) { f[0].visible = mix.s > .15; f[0].material.opacity = .8 * mix.s; }
    const th = api.parts.get('termometro'); if (th) { const fill = th[0].children.find(o => o.userData.fill), h = .3 + mix.l * .8 + mix.g * 1.7; fill.scale.y = h; fill.position.y = -1.2 + h / 2; }
  },
  animateLabel: 'Movimiento'
});
})();
