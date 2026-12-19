/* Biomoléculas orgánicas: glucosa, proteína (cadena de aminoácidos en hélice), triglicérido y ADN.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Formas simplificadas. */
(() => {
const groups = {};
Rastro3D.start({
  title: 'Biomoléculas',
  subtitle: 'Glúcidos, proteínas, lípidos y ácidos nucleicos · elige una',
  intro: 'Las biomoléculas orgánicas están formadas sobre todo por C, H, O y N. Muchas son polímeros: unidades pequeñas (monómeros) unidas en cadenas largas.',
  view: { theta: 20, phi: 70, zoom: 3.2 },
  guide: window.BIOMOLECULAS_GUIDE,
  explode: false, focus: false,
  animate(t, api) { api.root.rotation.y = t * .3; }, animateLabel: 'Girar', autoplay: false,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Formas simplificadas.',
  modes: {
    label: 'Biomolécula', initial: 'glucosa', items: [
      { id: 'glucosa', name: 'Glúcido', title: 'Glucosa · C₆H₁₂O₆', info: 'Monosacárido: anillo de cinco carbonos y un oxígeno con grupos hidroxilo (–OH). Es la principal fuente de energía de la célula.', fact: 'Unidas por enlaces glucosídicos forman almidón, glucógeno y celulosa.' },
      { id: 'proteina', name: 'Proteína', title: 'Proteína · cadena de aminoácidos', info: 'Polímero de aminoácidos unidos por enlaces peptídicos. La cadena se pliega; aquí, en hélice alfa (estructura secundaria).', fact: 'Existen 20 aminoácidos distintos; su orden lo dicta el ADN.' },
      { id: 'lipido', name: 'Lípido', title: 'Triglicérido', info: 'Un glicerol unido a tres ácidos grasos. Insoluble en agua: reserva energía y aísla del frío.', fact: 'Los ácidos grasos insaturados tienen dobles enlaces que doblan la cadena (aceites, líquidos a temperatura ambiente).' },
      { id: 'adn', name: 'ADN', title: 'Ácido nucleico · ADN', info: 'Doble hélice de nucleótidos. Dos cadenas de azúcar y fosfato por fuera y bases nitrogenadas pareadas por dentro: A con T y G con C.', fact: 'Las bases se unen por puentes de hidrógeno: 2 entre A y T, 3 entre G y C.' }],
    onChange(id) { for (const k in groups) groups[k].visible = k === id; }
  },
  parts: [
    { id: 'anillo_glucosa', name: 'Anillo de la glucosa', info: 'Cinco carbonos y un oxígeno cerrados en anillo (forma cíclica de la glucosa en el agua).' },
    { id: 'grupos_hidroxilo', name: 'Grupos hidroxilo (–OH)', info: 'Hacen a la glucosa soluble en agua y participan en el enlace glucosídico.' },
    { id: 'aminoacidos', name: 'Aminoácidos', info: 'Monómeros de las proteínas: un carbono central con grupo amino, grupo carboxilo y una cadena lateral distinta en cada uno.' },
    { id: 'enlaces_peptidicos', name: 'Enlaces peptídicos', info: 'Unión entre el carboxilo de un aminoácido y el amino del siguiente, con salida de una molécula de agua.' },
    { id: 'glicerol', name: 'Glicerol', info: 'Alcohol de tres carbonos al que se unen los ácidos grasos por enlaces éster.' },
    { id: 'acidos_grasos', name: 'Ácidos grasos', info: 'Cadenas largas de carbono e hidrógeno. Saturados: rectos; insaturados: con dobles enlaces y codos.' },
    { id: 'cadena_azucar_fosfato', name: 'Azúcar y fosfato', info: 'Esqueleto de cada cadena del ADN: desoxirribosa y grupo fosfato alternados.' },
    { id: 'bases_nitrogenadas', name: 'Bases nitrogenadas', info: 'Adenina, timina, guanina y citosina. Su secuencia guarda la información genética.' }
  ],
  build(c) {
    const mk = id => { const g = c.group([]); groups[id] = g; c.root.add(g); return (part, o) => { c.add(part, o); g.add(o); return o; }; };
    // glucosa
    let add = mk('glucosa');
    const ring = [...Array(6)].map((_, i) => [1.1 * Math.cos(i * Math.PI / 3), .18 * (i % 2 ? 1 : -1), 1.1 * Math.sin(i * Math.PI / 3)]);
    ring.forEach((p, i) => add('anillo_glucosa', c.atom(i === 0 ? 'O' : 'C', p, { r: .3 })));
    ring.forEach((p, i) => add('anillo_glucosa', c.bond(p, ring[(i + 1) % 6], 1)));
    [1, 2, 3, 4].forEach(i => { const p = ring[i], up = i % 2 ? 1 : -1, o = [p[0] * 1.5, p[1] + .55 * up, p[2] * 1.5]; add('grupos_hidroxilo', c.group([c.bond(p, o, 1), c.atom('O', o, { r: .26 }), c.atom('H', [o[0] * 1.18, o[1] + .2 * up, o[2] * 1.18], { r: .16 })])); });
    const c6 = [ring[5][0] * 1.6, ring[5][1] + .7, ring[5][2] * 1.6];
    add('anillo_glucosa', c.group([c.bond(ring[5], c6, 1), c.atom('C', c6, { r: .28 })]));
    add('grupos_hidroxilo', c.group([c.bond(c6, [c6[0] + .5, c6[1] + .4, c6[2]], 1), c.atom('O', [c6[0] + .5, c6[1] + .4, c6[2]], { r: .26 })]));
    // proteína: hélice alfa de aminoácidos
    add = mk('proteina');
    const cols = [0xe5484d, 0x3d6ee8, 0x2fb47e, 0xf2b400, 0x9b6ad6], P = [];
    for (let i = 0; i < 18; i++) { const a = i * 100 * Math.PI / 180; P.push([.75 * Math.cos(a), -1.7 + i * .2, .75 * Math.sin(a)]); }
    P.forEach((p, i) => add('aminoacidos', c.sphere(.2, cols[i % 5], { at: p, rough: .4, outline: true })));
    P.slice(1).forEach((p, i) => add('enlaces_peptidicos', c.bond(P[i], p, 1, { color: 0x7a5ab8, radius: .06 })));
    // lípido: glicerol + tres cadenas en zigzag (una insaturada)
    add = mk('lipido');
    const gl = [[-1.6, .7, 0], [-1.6, 0, 0], [-1.6, -.7, 0]];
    gl.forEach(p => add('glicerol', c.atom('C', p, { r: .3, color: 0xe08a4a })));
    add('glicerol', c.bond(gl[0], gl[1], 1)); add('glicerol', c.bond(gl[1], gl[2], 1));
    gl.forEach((g0, k) => {
      const pts = [g0]; let x = g0[0], y = g0[1];
      for (let i = 1; i <= 12; i++) { x += .3; if (k === 1 && i > 6) y -= .12; pts.push([x, y + (i % 2 ? .14 : -.14), 0]); }
      pts.slice(1).forEach((p, i) => add('acidos_grasos', c.group([c.atom('C', p, { r: .14, color: 0xc9a24a }), c.bond(pts[i], p, k === 1 && i === 6 ? 2 : 1, { radius: .04, side: [0, 0, 1] })])));
    });
    // ADN: doble hélice corta
    add = mk('adn');
    const B = [[0xe5484d, 0x2fb47e], [0xf2b400, 0x3d6ee8]];
    for (let i = 0; i < 12; i++) {
      const a = i * 36 * Math.PI / 180, y = -1.7 + i * .31, p1 = [Math.cos(a), y, Math.sin(a)], p2 = [-Math.cos(a), y, -Math.sin(a)];
      add('cadena_azucar_fosfato', c.sphere(.17, 0x5a6b85, { at: p1, outline: true })); add('cadena_azucar_fosfato', c.sphere(.17, 0x5a6b85, { at: p2, outline: true }));
      const [ca, cb] = B[i % 2];
      add('bases_nitrogenadas', c.group([c.bond(p1, [0, y, 0], 1, { color: ca, radius: .07 }), c.bond([0, y, 0], p2, 1, { color: cb, radius: .07 })]));
      if (i) { const a0 = (i - 1) * 36 * Math.PI / 180, y0 = y - .31; add('cadena_azucar_fosfato', c.bond([Math.cos(a0), y0, Math.sin(a0)], p1, 1, { radius: .05 })); add('cadena_azucar_fosfato', c.bond([-Math.cos(a0), y0, -Math.sin(a0)], p2, 1, { radius: .05 })); }
    }
  }
});
})();
