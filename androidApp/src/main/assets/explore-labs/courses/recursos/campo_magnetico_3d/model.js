/* Campo magnético: imán de barra, conductor recto y solenoide, con líneas de campo, su sentido y brújulas.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
const groups = {}, flow = [];
const dip = (x, y, z) => { const r = Math.hypot(x, y, z), ux = x / r, uy = y / r, uz = z / r, d = 3 * ux; return new THREE.Vector3(d * ux - 1, d * uy, d * uz); };
Rastro3D.start({
  title: 'Campo magnético',
  subtitle: 'Imanes y corrientes · elige una fuente',
  intro: 'Un imán o una corriente eléctrica crean un campo magnético. Sus líneas salen del polo norte y entran por el sur; una brújula se alinea con ellas.',
  view: { theta: 20, phi: 66, zoom: 2.6 },
  guide: window.CAMPO_GUIDE,
  explode: false, focus: false,
  animateLabel: 'Sentido del campo',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT).',
  modes: {
    label: 'Fuente', initial: 'iman', items: [
      { id: 'iman', name: 'Imán de barra', title: 'Imán de barra', info: 'Las líneas salen del polo norte (rojo) y entran por el sur (azul); dentro del imán van de sur a norte. Donde las líneas están más juntas, el campo es más intenso.', fact: 'Polos iguales se repelen y opuestos se atraen. Si partes un imán, cada trozo tiene sus dos polos.' },
      { id: 'conductor', name: 'Conductor recto', title: 'Conductor recto (Ørsted)', info: 'Una corriente en un cable crea líneas de campo circulares alrededor de él. Regla de la mano derecha: el pulgar en el sentido de la corriente; los dedos curvados dan el sentido del campo.', fact: 'B = μ₀·I / (2π·d): el campo disminuye al alejarse del cable.' },
      { id: 'solenoide', name: 'Solenoide', title: 'Solenoide (bobina)', info: 'Muchas espiras seguidas suman sus campos: dentro el campo es casi uniforme y, afuera, se parece al de un imán de barra.', fact: 'B = μ₀·N·I / L. Con un núcleo de hierro se obtiene un electroimán.' }],
    onChange(id) { for (const k in groups) groups[k].visible = k === id; }
  },
  parts: [
    { id: 'polo_norte', name: 'Polo norte', info: 'Extremo del que salen las líneas de campo. El polo norte de una brújula apunta hacia el norte geográfico (que es un polo sur magnético).' },
    { id: 'polo_sur', name: 'Polo sur', info: 'Extremo por el que entran las líneas de campo.' },
    { id: 'lineas_campo', name: 'Líneas de campo', info: 'Curvas cerradas que indican la dirección del campo magnético en cada punto; nunca se cruzan.' },
    { id: 'brujulas', name: 'Brújulas', info: 'Su aguja (rojo = norte) se orienta en la dirección del campo en ese lugar.' },
    { id: 'conductor', name: 'Conductor', info: 'Cable por el que circula la corriente eléctrica I.' },
    { id: 'sentido_corriente', name: 'Sentido de la corriente', info: 'Sentido convencional de la corriente: del polo positivo al negativo por el circuito externo.' },
    { id: 'espiras', name: 'Espiras', info: 'Vueltas de alambre del solenoide. Más espiras o más corriente dan un campo más intenso.' }
  ],
  build(c) {
    const mk = id => { const g = c.group([]); groups[id] = g; c.root.add(g); return (part, o) => { c.add(part, o); g.add(o); return o; }; };
    const arrowAt = (add, p, dir, color = 0x1d5fa0) => { const a = c.cone(.07, .2, color, { segs: 16 }); a.position.copy(p); a.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); add('lineas_campo', a); flow.push({ a, p0: p.clone(), d: dir.clone().normalize() }); };
    const compass = (add, p, B) => {
      const g = c.group([c.cyl(.17, .17, .04, 0xf4f6f9, { segs: 24, outline: true }), c.cone(.05, .16, 0xe5484d, { at: [0, .03, .08], rot: [90, 0, 0] }), c.cone(.05, .16, 0x3d6ee8, { at: [0, .03, -.08], rot: [-90, 0, 0] })]);
      g.position.copy(p); const d = B.clone().setY(0).normalize(); g.rotation.y = Math.atan2(d.x, d.z); add('brujulas', g);
    };
    // imán de barra (norte en +x)
    let add = mk('iman');
    add('polo_norte', c.box(.8, .38, .38, 0xe5484d, { at: [.4, 0, 0], outline: true })); add('polo_sur', c.box(.8, .38, .38, 0x3d6ee8, { at: [-.4, 0, 0], outline: true }));
    for (const L of [1.3, 1.9, 2.7]) for (let k = 0; k < 6; k++) {
      const phi = k * Math.PI / 3, pts = [];
      for (let i = 0; i <= 40; i++) { const th = .32 + (Math.PI - .64) * i / 40, r = L * Math.sin(th) ** 2; pts.push(new THREE.Vector3(r * Math.cos(th), r * Math.sin(th) * Math.cos(phi), r * Math.sin(th) * Math.sin(phi))); }
      add('lineas_campo', c.tube(pts, .012, 0x5b8def, { radial: 5, opacity: .8 }));
      arrowAt(add, pts[20], new THREE.Vector3(-1, 0, 0));
    }
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .2, p = new THREE.Vector3(2.3 * Math.cos(a), 0, 2.3 * Math.sin(a)); compass(add, p.clone().setY(-.9), dip(p.x, p.y, p.z)); }
    // conductor recto (corriente hacia arriba)
    add = mk('conductor');
    add('conductor', c.cyl(.07, .07, 3.6, 0xc87533, { metal: .6, rough: .3, outline: true }));
    add('sentido_corriente', c.cone(.16, .36, 0xf2b400, { at: [0, 1.95, 0], glow: .4 }));
    for (const r of [.6, 1.1, 1.7]) for (const y of [-1, 0, 1]) {
      add('lineas_campo', c.torus(r, .012, 0x5b8def, { rot: [90, 0, 0], at: [0, y, 0], rs: 5, ts: 72, opacity: .8 }));
      // antihorario visto desde arriba: en (r,0,0) la tangente es (0,0,-1)
      arrowAt(add, new THREE.Vector3(r, y, 0), new THREE.Vector3(0, 0, -1));
    }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, p = new THREE.Vector3(1.35 * Math.cos(a), -1.5, 1.35 * Math.sin(a)); compass(add, p, new THREE.Vector3(Math.sin(a), 0, -Math.cos(a))); }
    // solenoide a lo largo de x: corriente que produce norte en +x
    add = mk('solenoide');
    const hel = []; for (let i = 0; i <= 400; i++) { const t = i / 400, a = t * 10 * 2 * Math.PI; hel.push(new THREE.Vector3(-1.4 + 2.8 * t, .55 * Math.cos(a), .55 * Math.sin(a))); }
    add('espiras', c.tube(hel, .045, 0xc87533, { segs: 600, radial: 8, metal: .6, rough: .3 }));
    add('polo_norte', c.sphere(.001, 0xe5484d, { at: [1.6, 0, 0] })); add('polo_sur', c.sphere(.001, 0x3d6ee8, { at: [-1.6, 0, 0] }));
    add('polo_norte', c.torus(.6, .03, 0xe5484d, { rot: [0, 90, 0], at: [1.45, 0, 0], glow: .3 })); add('polo_sur', c.torus(.6, .03, 0x3d6ee8, { rot: [0, 90, 0], at: [-1.45, 0, 0], glow: .3 }));
    for (const y of [-.25, 0, .25]) { add('lineas_campo', c.tube([[-1.7, y, 0], [1.7, y, 0]], .012, 0x5b8def, { radial: 5 })); arrowAt(add, new THREE.Vector3(0, y, 0), new THREE.Vector3(1, 0, 0)); }
    for (const L of [2.6, 3.4]) for (let k = 0; k < 4; k++) {
      const phi = k * Math.PI / 2, pts = [];
      for (let i = 0; i <= 40; i++) { const th = .42 + (Math.PI - .84) * i / 40, r = L * Math.sin(th) ** 2; pts.push(new THREE.Vector3(r * Math.cos(th), r * Math.sin(th) * Math.cos(phi), r * Math.sin(th) * Math.sin(phi))); }
      add('lineas_campo', c.tube(pts, .012, 0x5b8def, { radial: 5, opacity: .8 })); arrowAt(add, pts[20], new THREE.Vector3(-1, 0, 0));
    }
    add('sentido_corriente', c.cone(.1, .26, 0xf2b400, { at: [0, .62, .05], rot: [90, 0, 0], glow: .4 }));
  },
  animate(t) { flow.forEach(f => { f.a.position.copy(f.p0).addScaledVector(f.d, .12 * Math.sin(t * 3)); }); }
});
})();
