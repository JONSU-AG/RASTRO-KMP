/* Límites de placas tectónicas: subducción (Perú), divergente y transformante. Modelo procedimental RASTRO (MIT). */
(() => {
let mode = 'sub';
const groups = {};
Rastro3D.start({
  guide: (window.GUIDES || {})['placas_tectonicas_3d'],
  title: 'Tectónica de placas',
  subtitle: 'Elige el tipo de límite · mira cómo se mueven',
  intro: 'La litosfera está dividida en placas que flotan sobre la astenosfera y se mueven pocos centímetros por año. En el Perú, la placa de Nazca se hunde bajo la Sudamericana: subducción.',
  view: { theta: 25, phi: 68, zoom: 3.0 },
  explode: false,
  parts: [
    { id: 'nazca', name: 'Placa de Nazca (oceánica)', info: 'Placa oceánica, más delgada y densa: se hunde bajo la continental.' },
    { id: 'sudamericana', name: 'Placa Sudamericana (continental)', info: 'Placa continental, más gruesa y liviana: se pliega y forma la cordillera de los Andes.' },
    { id: 'fosa', name: 'Fosa marina (Perú-Chile)', info: 'Depresión profunda del fondo oceánico donde empieza la subducción.' },
    { id: 'andes', name: 'Cordillera de los Andes', info: 'Montañas formadas por el choque y la compresión de las placas.' },
    { id: 'volcan', name: 'Volcanes', info: 'La placa que se hunde se funde parcialmente; el magma sube y forma volcanes como el Misti o el Ubinas.' },
    { id: 'magma', name: 'Magma', info: 'Roca fundida que asciende desde la zona de subducción.' },
    { id: 'astenosfera', name: 'Astenosfera', info: 'Capa del manto parcialmente fundida y plástica: sus corrientes de convección arrastran las placas.' },
    { id: 'oceano', name: 'Océano Pacífico', info: 'Agua sobre la placa oceánica.' },
    { id: 'dorsal', name: 'Dorsal oceánica', info: 'Límite divergente: las placas se separan y el magma que sube forma corteza nueva.' },
    { id: 'falla_t', name: 'Falla transformante', info: 'Límite transformante: las placas se deslizan de lado sin crear ni destruir corteza (como la falla de San Andrés).' }
  ],
  build(c) {
    // --- Subducción ---
    const sub = c.group(); groups.sub = sub; c.deco(sub);
    const ast = c.box(7, 1.4, 3, 0xd35400, { at: [0, -2.4, 0], opacity: .85 }); c.add('astenosfera', ast); sub.add(ast);
    const slabPts = [[-3.5, -.55, 0], [-1, -.55, 0], [.0, -.7, 0], [.9, -1.2, 0], [1.8, -2.2, 0], [2.4, -3.0, 0]];
    const slabMesh = c.tube(slabPts, .25, 0x34495e, { segs: 120 }); slabMesh.scale.set(1, 1, 6); c.add('nazca', slabMesh); sub.add(slabMesh);
    const stripes = []; for (let k = 0; k < 10; k++) { const s = c.box(.08, .52, 3.02, 0x5d6d7e, { at: [-3.4 + k * .5, -.55, 0] }); stripes.push(s); c.add('nazca', s); sub.add(s); }
    sub.userData.stripes = stripes; sub.userData.curve = slabMesh.userData.curve;
    const cont = c.box(3.6, 1.3, 3, 0xa98467, { at: [1.75, -.45, 0] }); c.add('sudamericana', cont); sub.add(cont);
    const mtn = c.blob(1, 0x8d6e63, { noise: .35, freq: 2.5, stretch: [1.4, .7, 1.5], at: [1.9, .25, 0], shape: n => n.y < 0 ? .2 : 1 }); c.add('andes', mtn); sub.add(mtn);
    const snow = c.blob(1, 0xf5f6fa, { noise: .35, freq: 2.5, stretch: [.9, .35, 1.0], at: [1.9, .7, 0], shape: n => n.y < 0 ? .2 : 1 }); c.add('andes', snow); sub.add(snow);
    const volc = (x, z) => { const g = c.group([], { at: [x, .55, z] }); g.add(c.cone(.35, .6, 0x6d4c41, { at: [0, .25, 0] }), c.cyl(.07, .1, .05, 0xff6b35, { glow: 1.2, at: [0, .56, 0] })); return g; };
    const v1 = volc(1.3, -.6), v2 = volc(1.6, .7); c.add('volcan', v1, v2); sub.add(v1, v2);
    const mg = []; for (let i = 0; i < 10; i++) { const m = c.sphere(.06, 0xff9f1c, { glow: 1.2 }); m.userData.i = i; mg.push(m); }
    c.add('magma', ...mg); mg.forEach(m => sub.add(m));
    const fosa = c.box(.3, .1, 3.02, 0x0b3954, { at: [-.05, -.08, 0] }); c.add('fosa', fosa); sub.add(fosa);
    const sea = c.box(3.5, .5, 3, 0x2e86de, { opacity: .35, at: [-1.75, -.05, 0] }); c.add('oceano', sea); sub.add(sea);
    // --- Divergente ---
    const div = c.group(); groups.div = div; c.deco(div); div.visible = false;
    const a1 = c.box(3.2, .5, 3, 0x34495e, { at: [-1.75, -.6, 0] }), a2 = c.box(3.2, .5, 3, 0x2c3e50, { at: [1.75, -.6, 0] });
    c.add('dorsal', a1, a2); div.add(a1, a2); div.userData.plates = [a1, a2];
    const ridge = c.cone(.5, .5, 0xe67e22, { at: [0, -.5, 0], segs: 4 }); ridge.scale.set(1, 1, 6); c.add('dorsal', ridge); div.add(ridge);
    const ast2 = c.box(7, 1.4, 3, 0xd35400, { at: [0, -1.6, 0], opacity: .85 }); c.add('astenosfera', ast2); div.add(ast2);
    const sea2 = c.box(7, .5, 3, 0x2e86de, { opacity: .3, at: [0, -.1, 0] }); c.add('oceano', sea2); div.add(sea2);
    // --- Transformante ---
    const tra = c.group(); groups.tra = tra; c.deco(tra); tra.visible = false;
    const b1 = c.box(3, .9, 3.4, 0xa1887f, { at: [-1.52, -.45, 0] }), b2 = c.box(3, .9, 3.4, 0x8d6e63, { at: [1.52, -.45, 0] });
    const river1 = c.box(.25, .02, 1.7, 0x3498db, { at: [-1.52, .01, .85] }), river2 = c.box(.25, .02, 1.7, 0x3498db, { at: [1.52, .01, -.85] });
    const line = c.box(.04, .92, 3.42, 0x3e2723, { at: [0, -.45, 0] });
    c.add('falla_t', b1, b2, line, river1, river2); tra.add(b1, b2, line, river1, river2); tra.userData.blocks = [[b1, river1], [b2, river2]];
  },
  extraControls(row, { el, redraw }) {
    const lab = el('label', '', 'Límite:'); row.append(lab);
    const opts = [['sub', 'Subducción (Perú)'], ['div', 'Divergente'], ['tra', 'Transformante']], btns = [];
    for (const [id, name] of opts) { const b = el('button', 'chip', name); b.setAttribute('aria-pressed', String(id === mode)); b.onclick = () => { mode = id; for (const k in groups) groups[k].visible = k === id; btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); redraw(); }; btns.push(b); row.append(b); }
  },
  animate(t, api) {
    const sub = groups.sub, curve = sub.userData.curve;
    sub.userData.stripes.forEach((s, k) => { const u = ((k / 10) + t * .04) % 1, p = curve.getPointAt(u), tan = curve.getTangentAt(u); s.position.set(p.x, p.y, 0); s.rotation.z = Math.atan2(tan.y, tan.x); });
    (api.parts.get('magma') || []).forEach(m => { const u = ((t * .25 + m.userData.i / 10) % 1); const x = 1.95 - .5 * (1 - u), y = -2.0 + u * 2.6; m.position.set(m.userData.i % 2 ? x - .55 * u : x - .3 * u, y, m.userData.i % 2 ? -.5 * u : .6 * u); });
    const dv = groups.div.userData.plates, k = (t * .15) % .6; dv[0].position.x = -1.75 - k; dv[1].position.x = 1.75 + k;
    const tb = groups.tra.userData.blocks, sh = Math.sin(t * .6) * .4; tb[0].forEach(o => { o.position.z = o.userData.base.z + sh; }); tb[1].forEach(o => { o.position.z = o.userData.base.z - sh; });
  },
  animateLabel: 'Movimiento'
});
})();
