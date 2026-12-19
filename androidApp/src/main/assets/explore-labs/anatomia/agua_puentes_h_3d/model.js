/* Molécula de agua y puentes de hidrógeno. Modelo procedimental RASTRO (MIT). */
(() => {
const ANG = 104.5 * Math.PI / 180, OH = .62;
function water(c, at, rotY, rotZ) {
  const g = c.group([], { at, rot: [0, rotY, rotZ] });
  const o = c.sphere(.36, 0xe74c3c, { w: 24, h: 16, rough: .3 });
  const h1 = c.sphere(.22, 0xf5f6fa, { at: [Math.sin(ANG / 2) * OH, -Math.cos(ANG / 2) * OH, 0], rough: .3 });
  const h2 = c.sphere(.22, 0xf5f6fa, { at: [-Math.sin(ANG / 2) * OH, -Math.cos(ANG / 2) * OH, 0], rough: .3 });
  g.add(o, h1, h2); g.userData = { o, h1, h2 };
  return g;
}
Rastro3D.start({
  guide: (window.GUIDES || {})['agua_puentes_h_3d'],
  title: 'Agua y puentes de hidrógeno',
  subtitle: 'Molécula polar · toca una parte',
  intro: 'El oxígeno atrae más a los electrones que el hidrógeno: la molécula es polar (δ− en el O y δ+ en los H). Por eso las moléculas de agua se atraen con puentes de hidrógeno.',
  view: { theta: 10, phi: 75, zoom: 3.0 },
  explode: false,
  parts: [
    { id: 'oxigeno', name: 'Oxígeno (δ−)', info: 'Átomo más electronegativo: concentra carga parcial negativa. Tiene 2 pares de electrones libres.' },
    { id: 'hidrogeno', name: 'Hidrógeno (δ+)', info: 'Queda con carga parcial positiva porque el oxígeno le «jala» el par compartido.' },
    { id: 'covalente', name: 'Enlace covalente polar', info: 'O y H comparten un par de electrones, pero de forma desigual.' },
    { id: 'angulo', name: 'Ángulo de 104,5°', info: 'Los pares libres empujan a los enlaces: la molécula es angular, no lineal (geometría angular según RPECV).' },
    { id: 'puente', name: 'Puente de hidrógeno', info: 'Atracción entre el H (δ+) de una molécula y el O (δ−) de otra. Es más débil que un enlace covalente, pero explica el alto punto de ebullición del agua.' },
    { id: 'pares', name: 'Pares libres', info: 'Dos pares de electrones no compartidos del oxígeno.' }
  ],
  build(c) {
    const mols = [water(c, [0, 0, 0], 0, 0), water(c, [1.55, -.9, .2], 30, 70), water(c, [-1.55, -.9, -.2], -30, -70), water(c, [0, 1.6, .1], 0, 180)];
    const O = [], Hs = [], bonds = [];
    mols.forEach(m => { O.push(m.userData.o); Hs.push(m.userData.h1, m.userData.h2); });
    c.add('oxigeno', ...O.map(o => { const p = o.parent; p.updateMatrixWorld(true); const w = o.getWorldPosition(Rastro3D.V(0, 0, 0)); p.remove(o); o.position.copy(w); return o; }));
    c.add('hidrogeno', ...Hs.map(h => { const p = h.parent; const w = h.getWorldPosition(Rastro3D.V(0, 0, 0)); p.remove(h); h.position.copy(w); return h; }));
    // Enlaces covalentes O–H (dentro de cada molécula)
    for (let i = 0; i < O.length; i++) for (const h of [Hs[i * 2], Hs[i * 2 + 1]]) bonds.push(c.tube([O[i].position, h.position], .06, 0xbdc3c7, { segs: 4, radial: 8 }));
    c.add('covalente', c.merge(bonds, 0xbdc3c7));
    // Puentes de hidrógeno: H de una molécula con el O más cercano de otra
    const hb = [];
    Hs.forEach((h, hi) => { const own = Math.floor(hi / 2); let best = null, bd = 1.6; O.forEach((o, oi) => { if (oi === own) return; const d = o.position.distanceTo(h.position); if (d < bd) { bd = d; best = o; } }); if (best) for (let k = 0; k < 6; k++) { const a = h.position.clone().lerp(best.position, (k + .3) / 6.4); hb.push(c.sphere(.035, 0x3498db, { at: a.toArray(), w: 8, h: 6 })); } });
    if (hb.length) c.add('puente', c.merge(hb, 0x3498db));
    c.add('angulo', c.torus(.32, .015, 0xf39c12, { arc: ANG, rot: [0, 0, -90 - 104.5 / 2], at: [0, 0, .38] }));
    const lp = []; for (const s of [-1, 1]) lp.push(c.capsule(.07, .12, 0xf8c291, { at: [s * .18, .36, .18 * s], rot: [s * 30, 0, -s * 30] }));
    c.add('pares', ...lp);
  },
  animate(t, api) {
    (api.parts.get('puente') || []).forEach(m => { m.material.opacity = .55 + Math.sin(t * 3) * .35; m.material.transparent = true; });
  },
  animateLabel: 'Puentes'
});
})();
