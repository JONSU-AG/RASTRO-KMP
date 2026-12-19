/* Pila de Daniell (Zn | Zn²⁺ || Cu²⁺ | Cu): celda galvánica. Modelo procedimental RASTRO (MIT). */
(() => {
const WIRE = [[-1.6, .9, 0], [-1.6, 2.1, 0], [-.45, 2.1, 0], [.45, 2.1, 0], [1.6, 2.1, 0], [1.6, .9, 0]];
Rastro3D.start({
  guide: (window.GUIDES || {})['pila_daniell_3d'],
  title: 'Pila de Daniell',
  subtitle: 'Celda galvánica · mira viajar los electrones',
  intro: 'Una reacción redox espontánea produce corriente eléctrica: el zinc se oxida (ánodo) y el cobre se reduce (cátodo). Zn + Cu²⁺ → Zn²⁺ + Cu, con un voltaje de 1,10 V.',
  view: { theta: 0, phi: 78, zoom: 3.1 },
  explode: false,
  parts: [
    { id: 'anodo', name: 'Ánodo de zinc (−)', info: 'Oxidación: Zn → Zn²⁺ + 2e⁻. La lámina se desgasta y los electrones salen por el cable.' },
    { id: 'catodo', name: 'Cátodo de cobre (+)', info: 'Reducción: Cu²⁺ + 2e⁻ → Cu. El cobre se deposita sobre la lámina.' },
    { id: 'znso4', name: 'Solución de ZnSO₄', info: 'Aumenta su concentración de Zn²⁺ a medida que el zinc se oxida.' },
    { id: 'cuso4', name: 'Solución de CuSO₄', info: 'Color azul por el Cu²⁺; se aclara a medida que el cobre se deposita.' },
    { id: 'puente', name: 'Puente salino', info: 'Tubo con una sal (KCl o KNO₃) que cierra el circuito y mantiene neutras las soluciones: los aniones van al ánodo y los cationes al cátodo.' },
    { id: 'electrones', name: 'Flujo de electrones', info: 'Van por el cable del ánodo (zinc) al cátodo (cobre).' },
    { id: 'voltimetro', name: 'Voltímetro', info: 'Mide la diferencia de potencial: E° = E°(Cu) − E°(Zn) = 0,34 − (−0,76) = 1,10 V.' },
    { id: 'iones', name: 'Iones en movimiento', info: 'Zn²⁺ entra a la solución del ánodo; Cu²⁺ sale de la solución del cátodo y se convierte en cobre.' }
  ],
  build(c) {
    const beaker = x => c.cyl(.95, .9, 2.1, 0xdfe6e9, { open: true, opacity: .25, double: true, at: [x, 0, 0] });
    c.deco(beaker(-1.6), beaker(1.6));
    c.add('znso4', c.cyl(.88, .86, 1.5, 0xdfe6e9, { opacity: .45, at: [-1.6, -.27, 0] }));
    c.add('cuso4', c.cyl(.88, .86, 1.5, 0x3a86ff, { opacity: .5, at: [1.6, -.27, 0] }));
    c.add('anodo', c.box(.42, 1.9, .06, 0x95a5a6, { metal: .7, rough: .35, at: [-1.6, 0, 0] }));
    c.add('catodo', c.box(.42, 1.9, .06, 0xd35400, { metal: .7, rough: .35, at: [1.6, 0, 0] }));
    c.add('puente', c.tube([[-1.05, -.35, 0], [-1.05, .85, 0], [-.6, 1.35, 0], [.6, 1.35, 0], [1.05, .85, 0], [1.05, -.35, 0]], .13, 0xf5f6fa, { opacity: .75, segs: 80 }));
    c.deco(c.tube(WIRE, .03, 0x2d3436, { segs: 80, tension: 0 }));
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 110; const g2 = cv.getContext('2d');
    g2.fillStyle = '#b8e994'; g2.fillRect(0, 0, 256, 110); g2.fillStyle = '#1e272e'; g2.font = 'bold 64px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('1,10 V', 128, 58);
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(.7, .32), new THREE.MeshBasicMaterial({ map: tex })); screen.position.set(0, .02, .131);
    const vm = c.group([c.box(.9, .55, .25, 0x2d3436), screen], { at: [0, 2.1, .02] });
    c.add('voltimetro', vm);
    const e = []; for (let i = 0; i < 10; i++) { const m = c.sphere(.07, 0xfdcb6e, { glow: .8 }); m.userData.i = i; e.push(m); } c.add('electrones', ...e);
    const ions = []; for (let i = 0; i < 12; i++) { const m = c.sphere(.08, i < 6 ? 0xb2bec3 : 0x0652dd); m.userData = { i, zn: i < 6 }; ions.push(m); } c.add('iones', ...ions);
  },
  animate(t, api) {
    const wire = api.parts.get('electrones'); if (wire) { const curve = new THREE.CatmullRomCurve3(WIRE.map(p => Rastro3D.V(...p)), false, 'catmullrom', 0); wire.forEach(m => { const u = (t * .18 + m.userData.i / 10) % 1; m.position.copy(curve.getPointAt(u)); }); }
    (api.parts.get('iones') || []).forEach(m => { const { i, zn } = m.userData, u = (t * .25 + i / 6) % 1, z = Math.sin(i * 2.1) * .4;
      if (zn) m.position.set(-1.6 + .25 + u * .5, .3 - u * .9 + Math.sin(i) * .2, z);   // Zn²⁺ sale de la lámina hacia la solución
      else m.position.set(1.6 + .75 - u * .5, -.6 + Math.sin(i) * .3, z); });          // Cu²⁺ va hacia la lámina de cobre
  },
  animateLabel: 'Corriente'
});
})();
