/* Alótropos del carbono: diamante, grafito y fullereno C60. Modelo procedimental RASTRO (MIT). */
(() => {
let show = 'diamante';
const groups = {};
const INFO = {
  diamante: 'Diamante: cada carbono se une a otros 4 formando tetraedros (hibridación sp³). Red muy rígida: es el material natural más duro y no conduce la electricidad.',
  grafito: 'Grafito: capas de hexágonos donde cada carbono se une a 3 (sp²). Las capas se deslizan entre sí; es blando y conduce la electricidad. Se usa en lápices.',
  fullereno: 'Fullereno C₆₀: 60 carbonos formando una esfera de 12 pentágonos y 20 hexágonos, como una pelota de fútbol.'
};
function bondsBetween(c, pts, d0, tol, color, r = .045) {
  const out = [];
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const d = pts[i].distanceTo(pts[j]); if (Math.abs(d - d0) > tol) continue;
    const m = c.cyl(r, r, d, color, { segs: 8 }); m.position.copy(pts[i]).add(pts[j]).multiplyScalar(.5);
    m.quaternion.setFromUnitVectors(Rastro3D.V(0, 1, 0), pts[j].clone().sub(pts[i]).normalize()); out.push(m);
  }
  return out;
}
Rastro3D.start({
  guide: (window.GUIDES || {})['carbono_alotropos_3d'],
  title: 'Alótropos del carbono',
  subtitle: 'Mismo elemento, distinta estructura · elige uno',
  intro: 'La alotropía es la existencia de un elemento en formas distintas por la manera en que se unen sus átomos. El carbono forma diamante, grafito, fullerenos y grafeno.',
  view: { theta: 30, phi: 66, zoom: 3.0 },
  explode: false,
  parts: [
    { id: 'diamante', name: 'Diamante', info: INFO.diamante },
    { id: 'grafito', name: 'Grafito', info: INFO.grafito },
    { id: 'fullereno', name: 'Fullereno C₆₀', info: INFO.fullereno },
    { id: 'enlaces', name: 'Enlaces covalentes', info: 'Pares de electrones compartidos entre carbonos. Son muy fuertes.' },
    { id: 'capas', name: 'Fuerzas entre capas', info: 'En el grafito las capas solo se atraen por fuerzas de Van der Waals, débiles: por eso se desliza.' }
  ],
  build(c) {
    for (const k of ['diamante', 'grafito', 'fullereno']) { groups[k] = c.group(); c.deco(groups[k]); }
    // Diamante: red cúbica de 2×2×2 celdas
    const a = 1.25, dp = [], base = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) for (const [x, y, z] of base) for (const s of [0, .25]) {
      const p = Rastro3D.V((i + x + s - 1) * a, (j + y + s - 1) * a, (k + z + s - 1) * a); if (!dp.some(q => q.distanceTo(p) < .01)) dp.push(p);
    }
    const dAt = c.merge(dp.map(p => c.sphere(.16, 0, { at: p.toArray(), w: 14, h: 10 })), 0x5d6d7e, { rough: .3 });
    const dB = c.merge(bondsBetween(c, dp, Math.sqrt(3) / 4 * a, .02, 0), 0xaab7b8);
    c.add('diamante', dAt); c.add('enlaces', dB); groups.diamante.add(dAt, dB);
    // Grafito: 3 capas de hexágonos
    const gp = [], L = .55, layers = [-1, 0, 1];
    // Red de panal: dos átomos por celda, enlace de largo L
    for (const ly of layers) for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) {
      const cx = (i + j * .5) * Math.sqrt(3) * L, cz = j * 1.5 * L + (ly === 0 ? L : 0); // apilamiento AB
      for (const dz of [L * .5, -L * .5]) { const p = Rastro3D.V(cx, ly * 1.1, cz + dz); if (Math.hypot(p.x, p.z) < 2.1 && !gp.some(q => q.distanceTo(p) < .05)) gp.push(p); }
    }
    const gAt = c.merge(gp.map(p => c.sphere(.13, 0, { at: p.toArray(), w: 12, h: 8 })), 0x2d3436, { rough: .4 });
    const gB = c.merge(bondsBetween(c, gp, L, .02, 0, .035), 0x95a5a6);
    const vdw = []; for (const p of gp) if (p.y < 1) { const q = gp.find(o => Math.abs(o.y - p.y - 1.1) < .01 && Math.hypot(o.x - p.x, o.z - p.z) < .05); if (q) vdw.push(c.cyl(.012, .012, 1.1, 0, { at: [p.x, p.y + .55, p.z], segs: 4 })); }
    c.add('grafito', gAt); c.add('enlaces', gB); groups.grafito.add(gAt, gB);
    if (vdw.length) { const vm = c.merge(vdw, 0x74b9ff, { opacity: .5 }); c.add('capas', vm); groups.grafito.add(vm); }
    // Fullereno C60: vértices del icosaedro truncado
    const f = (1 + Math.sqrt(5)) / 2, raw = [], cyc = (x, y, z) => [[x, y, z], [y, z, x], [z, x, y]];
    for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
      raw.push(...cyc(0, s1 * 1, s2 * 3 * f));
      for (const s3 of [1, -1]) { raw.push(...cyc(s1 * 1, s2 * (2 + f), s3 * 2 * f)); raw.push(...cyc(s1 * f, s2 * 2, s3 * (2 * f + 1))); }
    }
    const fp = raw.map(v => Rastro3D.V(...v).multiplyScalar(.36));
    const fAt = c.merge(fp.map(p => c.sphere(.12, 0, { at: p.toArray(), w: 12, h: 8 })), 0x34495e, { rough: .3 });
    const fB = c.merge(bondsBetween(c, fp, 2 * .36, .03, 0, .04), 0xaab7b8);
    c.add('fullereno', fAt); c.add('enlaces', fB); groups.fullereno.add(fAt, fB);
    groups.grafito.visible = false; groups.fullereno.visible = false;
  },
  extraControls(row, { el, redraw }) {
    row.append(el('label', '', 'Forma:'));
    const btns = [];
    for (const [k, n] of [['diamante', 'Diamante'], ['grafito', 'Grafito'], ['fullereno', 'Fullereno']]) {
      const b = el('button', 'chip', n); b.setAttribute('aria-pressed', String(k === show));
      b.onclick = () => { show = k; for (const g in groups) groups[g].visible = g === k; btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); const p = document.querySelector('.sheet .info'); if (p) p.textContent = INFO[k]; redraw(); };
      btns.push(b); row.append(b);
    }
  },
  animate(t, api) { api.root.rotation.y = t * .2; },
  animateLabel: 'Girar'
});
})();
