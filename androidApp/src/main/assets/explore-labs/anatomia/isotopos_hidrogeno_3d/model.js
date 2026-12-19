/* Isótopos del hidrógeno: protio, deuterio y tritio. Modelo procedimental RASTRO (MIT). */
(() => {
const ATOMS = [['protio', 'Protio ¹H', 0, -2.6], ['deuterio', 'Deuterio ²H', 1, 0], ['tritio', 'Tritio ³H', 2, 2.6]];
Rastro3D.start({
  guide: (window.GUIDES || {})['isotopos_hidrogeno_3d'],
  title: 'Isótopos del hidrógeno',
  subtitle: 'Mismo Z, distinto A · toca un átomo',
  intro: 'Los isótopos tienen el mismo número de protones (Z = 1, por eso son hidrógeno) pero distinto número de neutrones, así que su número de masa A cambia: A = Z + N.',
  view: { theta: 0, phi: 80, zoom: 2.5 },
  explode: false,
  parts: [
    { id: 'protio', name: 'Protio (¹H)', info: '1 protón, 0 neutrones, 1 electrón. A = 1. Es el 99,98 % del hidrógeno natural.' },
    { id: 'deuterio', name: 'Deuterio (²H o D)', info: '1 protón, 1 neutrón, 1 electrón. A = 2. Forma el «agua pesada» D₂O.' },
    { id: 'tritio', name: 'Tritio (³H o T)', info: '1 protón, 2 neutrones, 1 electrón. A = 3. Es radiactivo.' },
    { id: 'protones', name: 'Protones', info: 'Carga positiva. Su número (Z) define el elemento: siempre 1 en el hidrógeno.' },
    { id: 'neutrones', name: 'Neutrones', info: 'Sin carga. Cambian la masa pero no las propiedades químicas.' },
    { id: 'electrones', name: 'Electrones', info: 'Carga negativa. En el átomo neutro hay tantos como protones: 1. Se mueve en la nube del orbital 1s.' }
  ],
  build(c) {
    const pr = [], ne = [], el = [];
    for (const [id, , n, x] of ATOMS) {
      const p = c.sphere(.2, 0xe74c3c, { at: [x + (n ? -.12 : 0), 0, 0] }); pr.push(p);
      const ns = []; for (let k = 0; k < n; k++) ns.push(c.sphere(.2, 0x95a5a6, { at: [x + .14 + k * .02, (k ? -.16 : .12), k ? .12 : -.08] }));
      ne.push(...ns);
      const e = c.sphere(.08, 0x0984e3, { glow: .6, at: [x + 1, 0, 0] }); e.userData = { x }; el.push(e);
      c.add(id, c.sphere(1.0, 0x74b9ff, { opacity: .12, double: true, at: [x, 0, 0] }));
    }
    c.add('protones', ...pr); c.add('neutrones', ...ne); c.add('electrones', ...el);
  },
  animate(t, api) { (api.parts.get('electrones') || []).forEach((e, i) => { const a = t * 1.6 + i * 2; e.position.set(e.userData.x + Math.cos(a) * .95, Math.sin(a * .7) * .5, Math.sin(a) * .95); }); },
  animateLabel: 'Electrón'
});
})();
