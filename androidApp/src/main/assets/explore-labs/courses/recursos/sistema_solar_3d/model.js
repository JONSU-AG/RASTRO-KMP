/* Sistema Solar: el Sol, los ocho planetas en órbita y el cinturón de asteroides; modo para comparar tamaños.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Distancias sin escala; tamaños reales solo en «Comparar tamaños». */
(() => {
// id, nombre, radio en la vista de órbitas, radio de órbita, color, radio real (Tierra = 1), periodo (años)
const PL = [
  ['mercurio', 'Mercurio', .11, 1.7, 0xa8a29b, .38, .24], ['venus', 'Venus', .19, 2.25, 0xe3c07a, .95, .62],
  ['tierra', 'Tierra', .2, 2.85, 0x3f86d6, 1, 1], ['marte', 'Marte', .15, 3.4, 0xc8553a, .53, 1.88],
  ['jupiter', 'Júpiter', .5, 4.7, 0xd9a36b, 11.2, 11.9], ['saturno', 'Saturno', .42, 5.85, 0xe2c787, 9.45, 29.5],
  ['urano', 'Urano', .3, 6.85, 0x8fd3dd, 4.0, 84], ['neptuno', 'Neptuno', .29, 7.7, 0x4a6fd1, 3.9, 165]];
const obj = {}; let mode = 'orbitas', sun = null, belt = null, orbits = [], tAnim = 0;
const ang0 = id => ({ mercurio: .4, venus: 2.1, tierra: 3.6, marte: 5.1, jupiter: .9, saturno: 2.6, urano: 4.3, neptuno: 5.6 })[id];
function place(t) {
  tAnim = t;
  if (mode === 'orbitas') {
    PL.forEach(([id, , r, R, , , per]) => { const a = ang0(id) + t * .9 / Math.sqrt(per * 4); obj[id].position.set(R * Math.cos(a), 0, -R * Math.sin(a)); obj[id].scale.setScalar(1); });
  } else {
    // fila con tamaños reales (Tierra = 0,12); el Sol sería 109 veces la Tierra: solo se insinúa su borde
    let x = -4.6; const k = .12;
    PL.forEach(([id, , r, , , real]) => { const rr = real * k; x += rr; obj[id].position.set(x, 0, 0); obj[id].scale.setScalar(rr / r); x += rr + .18; });
  }
  obj.tierra.children[1]?.position.set(.36 * Math.cos(t * 3), .05, .36 * Math.sin(t * 3));
}
Rastro3D.start({
  title: 'Sistema Solar',
  subtitle: 'El Sol y sus planetas · toca uno',
  intro: 'Ocho planetas giran alrededor del Sol. Los cuatro interiores son rocosos; después del cinturón de asteroides vienen los cuatro gigantes. Las distancias no están a escala.',
  view: { theta: 0, phi: 60, zoom: 2.25, previewZoom: .6 },
  guide: window.SISTEMA_SOLAR_GUIDE,
  explode: false, focus: false,
  lighting: { point: [0, 0, 0], ambient: .35, power: 1.7 },
  animateLabel: 'Órbitas en movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Datos: NASA (radios y periodos aproximados).',
  modes: {
    label: 'Vista', items: [
      { id: 'orbitas', name: 'Órbitas', title: 'Órbitas', info: 'Los planetas giran en el mismo sentido y casi en el mismo plano. Cuanto más lejos del Sol, más tardan en dar la vuelta: Mercurio, 88 días; Neptuno, 165 años.' },
      { id: 'tamanos', name: 'Comparar tamaños', title: 'Tamaños reales', info: 'Aquí sí están a escala entre ellos: Júpiter tiene unas 11 veces el diámetro de la Tierra. El Sol (109 veces la Tierra) no cabría en la pantalla.' }],
    onChange(id) {
      mode = id; orbits.forEach(o => { o.visible = id === 'orbitas'; }); belt.visible = id === 'orbitas'; sun.visible = id === 'orbitas';
      place(tAnim);
    }
  },
  parts: [
    { id: 'sol', name: 'Sol', info: 'Estrella en el centro del sistema: concentra el 99,8 % de su masa y produce luz y calor por fusión nuclear de hidrógeno.', fact: 'Su diámetro es unas 109 veces el de la Tierra.' },
    { id: 'mercurio', name: 'Mercurio', info: 'El más pequeño y cercano al Sol. Rocoso, sin atmósfera apreciable: de día supera los 400 °C y de noche baja a −180 °C.', fact: 'Año: 88 días. Sin lunas.' },
    { id: 'venus', name: 'Venus', info: 'Rocoso y del tamaño de la Tierra, con una atmósfera densa de CO₂ que produce un fuerte efecto invernadero: es el más caliente (unos 465 °C).', fact: 'Gira en sentido contrario a la mayoría. Sin lunas.' },
    { id: 'tierra', name: 'Tierra', info: 'El único planeta conocido con vida y agua líquida en superficie. Tiene una luna.', fact: 'Distancia media al Sol: 150 millones de km (1 UA). Año: 365,25 días.' },
    { id: 'marte', name: 'Marte', info: 'El planeta rojo: rocoso, frío, con óxido de hierro en su superficie y el volcán más alto conocido, el monte Olimpo.', fact: 'Dos lunas: Fobos y Deimos.' },
    { id: 'cinturon', name: 'Cinturón de asteroides', info: 'Millones de rocas entre Marte y Júpiter. El mayor cuerpo es el planeta enano Ceres.' },
    { id: 'jupiter', name: 'Júpiter', info: 'El más grande: gigante gaseoso de hidrógeno y helio. Su Gran Mancha Roja es una tormenta más grande que la Tierra.', fact: 'Tiene más de 90 lunas, entre ellas Ganímedes, la mayor del Sistema Solar.' },
    { id: 'saturno', name: 'Saturno', info: 'Gigante gaseoso con los anillos más visibles, formados por hielo y roca. Su densidad media es menor que la del agua.', fact: 'Titán, su mayor luna, tiene atmósfera densa.' },
    { id: 'urano', name: 'Urano', info: 'Gigante helado de color celeste por el metano. Su eje está tan inclinado que gira «acostado».' },
    { id: 'neptuno', name: 'Neptuno', info: 'El más lejano: gigante helado azul con los vientos más rápidos del Sistema Solar.', fact: 'Una vuelta al Sol le toma 165 años.' }
  ],
  build(c) {
    sun = c.sphere(.85, 0xffcf4a, { glow: 1.1, w: 64, h: 40 }); c.add('sol', sun);
    for (const [id, , r, R, color] of PL) {
      const g = c.group([c.sphere(r, color, { rough: .7, outline: true, w: 48, h: 32 })]);
      if (id === 'saturno') g.add(c.torus(r * 1.7, r * .28, 0xcdb57c, { rot: [72, 0, 0], scale: [1, 1, .12], rs: 6, ts: 80, opacity: .85 }));
      if (id === 'tierra') g.add(c.sphere(.055, 0xd8d8d8, { w: 20, h: 14 }));
      if (id === 'jupiter') g.add(c.torus(r * 1.0, .02, 0xb8784a, { rot: [90, 0, 0], at: [0, -.12, 0], rs: 4 }));
      c.add(id, g); obj[id] = g;
      const o = c.torus(R, .007, 0x9fb2cc, { rot: [90, 0, 0], rs: 4, ts: 160, opacity: .5 }); c.deco(o); orbits.push(o);
    }
    const R = c.rand(5), rocks = [];
    for (let i = 0; i < 260; i++) { const a = R() * Math.PI * 2, rr = 3.85 + R() * .5; rocks.push(c.ico(.018 + R() * .02, 0xa39684, { at: [rr * Math.cos(a), (R() - .5) * .12, rr * Math.sin(a)] })); }
    belt = c.merge(rocks, 0xa39684, { rough: .9 }); c.add('cinturon', belt);
    // estrellas de fondo
    const st = []; for (let i = 0; i < 300; i++) { const v = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(30 + R() * 10); st.push(v.x, v.y, v.z); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(st, 3));
    c.root.parent.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: .08, transparent: true, opacity: .7 })));
    place(0);
  },
  animate(t) { place(t); }
});
})();
