/* Secciones cónicas: un plano corta un doble cono y la curva de corte es circunferencia, elipse, parábola o hipérbola.
 * Las curvas se calculan resolviendo la intersección real plano–cono. Modelo procedimental RASTRO (MIT). */
(() => {
const A = Math.PI / 6, TA = Math.tan(A), HMAX = 2.2, groups = {};
const CUTS = {
  circunferencia: { n: [0, 1, 0], p: [0, 1.4, 0], color: 0xe5484d, name: 'Circunferencia', info: 'El plano es perpendicular al eje del cono: todos los puntos del corte están a la misma distancia del eje.', fact: 'x² + y² = r²' },
  elipse: { n: [Math.sin(.42), Math.cos(.42), 0], p: [0, 1.2, 0], color: 0x2fb47e, name: 'Elipse', info: 'El plano está inclinado, pero menos que la generatriz: corta todas las generatrices de una sola hoja y da una curva cerrada.', fact: 'x²/a² + y²/b² = 1' },
  parabola: { n: [Math.sin(Math.PI / 2 - A), Math.cos(Math.PI / 2 - A), 0], p: [0, .9, 0], color: 0xf2a400, name: 'Parábola', info: 'El plano es paralelo a una generatriz: la curva se abre y no se cierra nunca.', fact: 'y = a·x² · todos sus puntos equidistan del foco y de la directriz.' },
  hiperbola: { n: [1, 0, 0], p: [.55, 0, 0], color: 0x9b6ad6, name: 'Hipérbola', info: 'El plano es paralelo al eje y corta las dos hojas del cono: la curva tiene dos ramas.', fact: 'x²/a² − y²/b² = 1' }
};
function curves(cut) {
  const n = new THREE.Vector3(...cut.n).normalize(), p0 = new THREE.Vector3(...cut.p), out = [];
  for (const sg of [1, -1]) {
    let run = [];
    for (let i = 0; i <= 480; i++) {
      const f = i / 480 * Math.PI * 2, d = new THREE.Vector3(TA * Math.cos(f), sg, TA * Math.sin(f)), den = n.dot(d);
      const s = Math.abs(den) > 1e-6 ? n.dot(p0) / den : -1;
      if (s > 0 && s <= HMAX) run.push(d.multiplyScalar(s)); else if (run.length) { out.push(run); run = []; }
    }
    if (run.length) out.push(run);
  }
  // une el último tramo con el primero si la curva da la vuelta completa
  return out.filter(r => r.length > 3);
}
Rastro3D.start({
  title: 'Secciones cónicas',
  subtitle: 'Corta un cono con un plano · elige un corte',
  intro: 'Si cortas un doble cono con un plano, la forma del corte depende de la inclinación del plano respecto a la generatriz: circunferencia, elipse, parábola o hipérbola.',
  view: { theta: 30, phi: 70, zoom: 3.3 },
  guide: window.CONICAS_GUIDE,
  explode: false, focus: false,
  animate(t, api) { api.root.rotation.y = t * .25; }, animateLabel: 'Girar', autoplay: false,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Curvas calculadas como intersección exacta del plano y el cono.',
  modes: { label: 'Corte', initial: 'elipse', items: Object.entries(CUTS).map(([id, c]) => ({ id, name: c.name, title: c.name, info: c.info, fact: c.fact })), onChange(id) { for (const k in groups) groups[k].visible = k === id; } },
  parts: [
    { id: 'cono', name: 'Doble cono', info: 'Superficie que se obtiene al girar una recta (generatriz) alrededor del eje, cortándolo en el vértice.' },
    { id: 'vertice', name: 'Vértice', info: 'Punto donde se unen las dos hojas del cono. Si el plano pasa por él, el corte es un punto, una recta o dos rectas (cónicas degeneradas).' },
    { id: 'eje', name: 'Eje', info: 'Recta alrededor de la cual gira la generatriz.' },
    { id: 'generatriz', name: 'Generatriz', info: 'Recta que, al girar, forma el cono. Compara su inclinación con la del plano.' },
    ...Object.entries(CUTS).map(([id, c]) => ({ id, name: c.name, info: c.info, fact: c.fact }))
  ],
  build(c) {
    const prof = []; for (let i = 0; i <= 40; i++) { const y = -HMAX + 2 * HMAX * i / 40; prof.push([Math.max(1e-4, Math.abs(y) * TA), y]); }
    c.add('cono', c.lathe(prof, 0x8fb4e8, { opacity: .32, double: true, rough: .4, segs: 72 }));
    c.add('cono', c.torus(HMAX * TA, .015, 0x5b7fb0, { rot: [90, 0, 0], at: [0, HMAX, 0], rs: 4 }), c.torus(HMAX * TA, .015, 0x5b7fb0, { rot: [90, 0, 0], at: [0, -HMAX, 0], rs: 4 }));
    c.add('vertice', c.sphere(.07, 0x2c3e57));
    c.add('eje', c.cyl(.012, .012, 2 * HMAX + .8, 0x2c3e57, { opacity: .7 }));
    c.add('generatriz', c.tube([[-HMAX * TA, -HMAX, 0], [HMAX * TA, HMAX, 0]], .02, 0x55667a, { radial: 6 }));
    for (const [id, cut] of Object.entries(CUTS)) {
      const g = c.group([]); groups[id] = g; c.root.add(g);
      const n = new THREE.Vector3(...cut.n).normalize(), pl = c.mesh(new THREE.PlaneGeometry(4.2, 4.2), cut.color, { opacity: .22, double: true });
      pl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); pl.position.set(...cut.p);
      const parts = [pl, ...curves(cut).map(r => c.tube(r, .04, cut.color, { glow: .5, radial: 8, tension: 0 }))];
      c.add(id, ...parts); parts.forEach(o => g.add(o));
    }
  }
});
})();
