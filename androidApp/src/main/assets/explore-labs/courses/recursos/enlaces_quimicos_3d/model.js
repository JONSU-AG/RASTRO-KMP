/* Enlaces químicos: iónico (NaCl), covalente (H₂O) y metálico (cationes en un mar de electrones).
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
const groups = {}, moving = { e: null, sea: [] };
Rastro3D.start({
  title: 'Enlaces químicos',
  subtitle: 'Iónico, covalente y metálico · elige uno',
  intro: 'Los átomos se unen para quedar más estables, casi siempre con ocho electrones en su último nivel (regla del octeto). Pueden transferir electrones (iónico), compartirlos (covalente) o soltarlos en común (metálico).',
  view: { theta: 18, phi: 74, zoom: 3.1 },
  guide: window.ENLACES_GUIDE,
  explode: false, focus: false,
  animateLabel: 'Electrones en movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Tamaños relativos aproximados.',
  modes: {
    label: 'Enlace', initial: 'ionico', items: [
      { id: 'ionico', name: 'Iónico', title: 'Enlace iónico · NaCl', info: 'Un metal (Na) cede su electrón de valencia a un no metal (Cl). Quedan iones de carga opuesta (Na⁺ y Cl⁻) que se atraen y forman una red cristalina.', fact: 'Suele darse con diferencia de electronegatividad mayor que 1,7. Sólidos de alto punto de fusión que conducen la corriente fundidos o disueltos.' },
      { id: 'covalente', name: 'Covalente', title: 'Enlace covalente · H₂O', info: 'Dos no metales comparten pares de electrones. En el agua, el oxígeno comparte un par con cada hidrógeno y conserva dos pares libres.', fact: 'Es polar porque el oxígeno atrae más a los electrones compartidos (es más electronegativo).' },
      { id: 'metalico', name: 'Metálico', title: 'Enlace metálico', info: 'Los átomos de un metal sueltan sus electrones de valencia, que se mueven libres entre los cationes como un «mar de electrones».', fact: 'Por eso los metales conducen la electricidad y el calor y se pueden deformar sin romperse (dúctiles y maleables).' }],
    onChange(id) { for (const k in groups) groups[k].visible = k === id; }
  },
  parts: [
    { id: 'cation_na', name: 'Catión sodio (Na⁺)', info: 'El sodio perdió su único electrón de valencia: queda con carga +1 y es más pequeño que el átomo neutro.' },
    { id: 'anion_cl', name: 'Anión cloruro (Cl⁻)', info: 'El cloro ganó un electrón y completó su octeto: queda con carga −1 y es más grande que el átomo neutro.' },
    { id: 'electron_transferido', name: 'Electrón transferido', info: 'El electrón de valencia del sodio pasa al cloro. Esa transferencia es la que origina los iones.' },
    { id: 'red_cristalina', name: 'Red cristalina', info: 'En el sólido, cada Na⁺ queda rodeado de 6 Cl⁻ y cada Cl⁻ de 6 Na⁺, en una red cúbica.' },
    { id: 'atomo_o', name: 'Oxígeno', info: 'Tiene 6 electrones de valencia: comparte 2 (uno con cada H) y le quedan 2 pares libres.' },
    { id: 'atomo_h', name: 'Hidrógenos', info: 'Cada hidrógeno aporta su único electrón al par compartido y queda con 2 electrones, como el helio.' },
    { id: 'par_compartido', name: 'Par compartido', info: 'Dos electrones que pertenecen a la vez a los dos átomos: eso es un enlace covalente simple.' },
    { id: 'par_libre_o', name: 'Pares libres del oxígeno', info: 'Electrones de valencia que no forman enlace. Le dan al agua su forma angular.' },
    { id: 'cationes_metalicos', name: 'Cationes metálicos', info: 'Átomos del metal que soltaron sus electrones de valencia, ordenados en una red.' },
    { id: 'mar_electrones', name: 'Mar de electrones', info: 'Electrones deslocalizados que se mueven por todo el metal y mantienen unidos a los cationes.' }
  ],
  build(c) {
    const mk = id => { const g = c.group([]); groups[id] = g; c.root.add(g); return (part, o) => { c.add(part, o); g.add(o); return o; }; };
    // iónico: par Na → Cl y una red cristalina pequeña
    let add = mk('ionico');
    add('cation_na', c.atom('Na', [-1.5, .7, 0], { r: .36 }));
    add('anion_cl', c.atom('Cl', [.2, .7, 0], { r: .6 }));
    const arc = [], A = new THREE.Vector3(-1.5, 1.15, 0), B = new THREE.Vector3(.1, 1.4, 0);
    for (let i = 0; i <= 20; i++) { const k = i / 20; arc.push(A.clone().lerp(B, k).add(new THREE.Vector3(0, Math.sin(k * Math.PI) * .55, 0))); }
    const path = c.tube(arc, .02, 0x2fb4ff, { glow: .5, radial: 6 }); const el = c.sphere(.08, 0x2fb4ff, { glow: .8 });
    add('electron_transferido', c.group([path, el])); moving.e = { el, arc };
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) {
      const na = (i + j + k) % 2 === 0;
      add('red_cristalina', c.sphere(na ? .14 : .22, na ? 0x9b6ad6 : 0x47c46b, { at: [1.6 + i * .42, -1.3 + j * .42, -.4 + k * .42], rough: .4, outline: true }));
    }
    // covalente: agua con pares compartidos y libres
    add = mk('covalente');
    const O = [0, .3, 0], H1 = [-.95, -.45, 0], H2 = [.95, -.45, 0];
    add('atomo_o', c.atom('O', O, { r: .5 })); add('atomo_h', c.atom('H', H1, { r: .32 })); add('atomo_h', c.atom('H', H2, { r: .32 }));
    for (const H of [H1, H2]) {
      const m = O.map((v, i) => (v + H[i]) / 2);
      add('par_compartido', c.group([c.sphere(.07, 0x2fb4ff, { glow: .6, at: [m[0], m[1] + .06, .38] }), c.sphere(.07, 0x2fb4ff, { glow: .6, at: [m[0] + .1, m[1] - .04, .38] })]));
    }
    add('par_libre_o', c.lobe(O, [.5, .8, .4], { dist: .62, glow: .3, opacity: .6 }));
    add('par_libre_o', c.lobe(O, [-.5, .8, -.4], { dist: .62, glow: .3, opacity: .6 }));
    // metálico: red de cationes y electrones libres
    add = mk('metalico');
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++)
      add('cationes_metalicos', c.sphere(.22, 0xc9a24a, { at: [-1.2 + i * .8, -.8 + j * .8, -.4 + k * .8], metal: .5, rough: .35, outline: true }));
    add('mar_electrones', c.box(3.3, 2.5, 1.7, 0x9fd0ff, { opacity: .16, at: [0, 0, 0] }));
    const R = c.rand(8);
    for (let i = 0; i < 26; i++) { const s = c.sphere(.06, 0x2fb4ff, { glow: .8, at: [(R() - .5) * 3, (R() - .5) * 2.2, (R() - .5) * 1.4] }); s.userData.v = [R() - .5, R() - .5, R() - .5]; add('mar_electrones', s); moving.sea.push(s); }
  },
  animate(t) {
    if (moving.e) { const k = (t * .35) % 1, i = Math.floor(k * 20), f = k * 20 - i, a = moving.e.arc; moving.e.el.position.copy(a[i]).lerp(a[Math.min(20, i + 1)], f); }
    moving.sea.forEach(s => { const v = s.userData.v; for (const [ax, lim, j] of [['x', 1.55, 0], ['y', 1.15, 1], ['z', .75, 2]]) { s.position[ax] += v[j] * .02; if (Math.abs(s.position[ax]) > lim) v[j] *= -1; } });
  }
});
})();
