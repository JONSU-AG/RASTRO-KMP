/* Orbitales atómicos s, p y d: regiones donde es más probable encontrar al electrón. Modelo procedimental RASTRO (MIT). */
(() => {
let show = 'p';
const groups = {};
// Lóbulo de orbital: superficie |cos θ|^n en forma de gota, orientada sobre un eje
function lobe(c, color, dir, size = 1.2, sharp = 1.6) {
  const g = new THREE.SphereGeometry(1, 48, 32), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const ct = v.y, r = Math.pow(Math.max(0, (ct + 1) / 2), sharp) * size; // gota con la punta en el núcleo
    p.setXYZ(i, v.x * r * .62, r * (1 + ct) * .5 * 1.1, v.z * r * .62);
  }
  g.computeVertexNormals();
  const m = c.mesh(g, color, { opacity: .72, rough: .35, double: true });
  m.quaternion.setFromUnitVectors(Rastro3D.V(0, 1, 0), Rastro3D.V(...dir).normalize());
  return m;
}
const INFO = {
  s: 'Orbital s (l = 0): forma esférica. Hay uno por nivel y caben 2 electrones.',
  p: 'Orbitales p (l = 1): tres orbitales en forma de dos lóbulos, sobre los ejes x, y, z. Caben 6 electrones.',
  d: 'Orbitales d (l = 2): cinco orbitales, la mayoría de cuatro lóbulos. Caben 10 electrones.'
};
Rastro3D.start({
  guide: (window.GUIDES || {})['orbitales_3d'],
  title: 'Orbitales atómicos',
  subtitle: 'Elige s, p o d · gira para ver su forma',
  intro: 'Un orbital es la región del espacio donde es más probable encontrar un electrón. Su forma depende del número cuántico secundario (l).',
  view: { theta: 35, phi: 65, zoom: 3.0 },
  explode: false,
  parts: [
    { id: 'nucleo', name: 'Núcleo', info: 'Protones y neutrones en el centro del átomo. Los orbitales se ubican a su alrededor.' },
    { id: 's', name: 'Orbital s', info: INFO.s },
    { id: 'px', name: 'Orbital px', info: 'Dos lóbulos sobre el eje x; en el núcleo la probabilidad es cero (nodo).' },
    { id: 'py', name: 'Orbital py', info: 'Dos lóbulos sobre el eje y.' },
    { id: 'pz', name: 'Orbital pz', info: 'Dos lóbulos sobre el eje z.' },
    { id: 'dxy', name: 'Orbitales d de cuatro lóbulos', info: 'dxy, dxz, dyz y dx²−y²: cuatro lóbulos en forma de trébol.' },
    { id: 'dz2', name: 'Orbital dz²', info: 'Dos lóbulos sobre el eje z con un anillo en el plano xy.' },
    { id: 'ejes', name: 'Ejes x, y, z', info: 'Sirven para orientar los orbitales en el espacio.' }
  ],
  build(c) {
    c.add('nucleo', c.sphere(.12, 0xe74c3c, { glow: .4 }));
    const ax = (d, col) => c.cyl(.012, .012, 5, col, { rot: d, segs: 6, opacity: .7 });
    c.add('ejes', ax([0, 0, 90], 0xc0392b), ax([0, 0, 0], 0x27ae60), ax([90, 0, 0], 0x2980b9));
    groups.s = c.group(); groups.p = c.group(); groups.d = c.group(); for (const k in groups) c.deco(groups[k]);
    const s = c.sphere(1.0, 0x74b9ff, { opacity: .55, rough: .3, double: true }); c.add('s', s); groups.s.add(s);
    const pairs = { px: [1, 0, 0], py: [0, 1, 0], pz: [0, 0, 1] }, pc = { px: 0xe17055, py: 0x00b894, pz: 0x0984e3 };
    for (const id in pairs) { const d = pairs[id], a = lobe(c, pc[id], d), b = lobe(c, pc[id], d.map(v => -v)); c.add(id, a, b); groups.p.add(a, b); }
    const four = []; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; four.push(lobe(c, 0xa29bfe, [Math.cos(a), Math.sin(a), 0], 1.05, 1.9)); }
    c.add('dxy', ...four); groups.d.add(...four);
    const z1 = lobe(c, 0xfd79a8, [0, 1, 0], 1.25, 1.9), z2 = lobe(c, 0xfd79a8, [0, -1, 0], 1.25, 1.9), ring = c.torus(.5, .14, 0xfd79a8, { rot: [90, 0, 0], opacity: .75 });
    c.add('dz2', z1, z2, ring); groups.d.add(z1, z2, ring);
    groups.s.visible = false; groups.d.visible = false;
  },
  extraControls(row, { el, redraw }) {
    row.append(el('label', '', 'Subnivel:'));
    const btns = [];
    for (const k of ['s', 'p', 'd']) {
      const b = el('button', 'chip', k); b.setAttribute('aria-pressed', String(k === show));
      b.onclick = () => { show = k; for (const g in groups) groups[g].visible = g === k; btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); const p = document.querySelector('.sheet .info'); if (p) p.textContent = INFO[k]; redraw(); };
      btns.push(b); row.append(b);
    }
  },
  animate(t, api) { api.root.rotation.y = t * .2; },
  animateLabel: 'Girar'
});
})();
