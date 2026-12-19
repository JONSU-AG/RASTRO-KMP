/* Capas de la atmósfera: columna de aire con sus cinco capas, la capa de ozono, la curva de temperatura
 * y lo que se encuentra a cada altura. Modelo procedimental RASTRO (MIT) con el motor de Explora 3D.
 * Altitud comprimida por tramos (cada capa con un alto parecido) para poder ver todas. */
(() => {
const KM = [[0, 0], [12, 1.1], [50, 2.4], [85, 3.4], [600, 4.9], [1000, 5.9]];
const yOf = km => { for (let i = 1; i < KM.length; i++) if (km <= KM[i][0]) { const [a0, y0] = KM[i - 1], [a1, y1] = KM[i]; return y0 + (y1 - y0) * (km - a0) / (a1 - a0); } return 5.9; };
const W = 5.2, D = 2.4;
const moving = { meteor: [], aurora: null, iss: null, sat: null, plane: null };
Rastro3D.start({
  title: 'Capas de la atmósfera',
  subtitle: 'De la superficie al espacio · toca una capa',
  intro: 'La atmósfera se divide en capas según cómo cambia la temperatura con la altura: troposfera, estratosfera, mesosfera, termosfera y exosfera. La línea roja es la temperatura.',
  view: { theta: 30, phi: 72, zoom: 3.5 },
  guide: window.ATMOSFERA_GUIDE,
  explode: false,
  animateLabel: 'Movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Altitud comprimida por tramos para ver todas las capas; valores típicos de latitudes medias.',
  parts: [
    { id: 'troposfera', name: 'Troposfera', info: 'Capa más baja (hasta unos 12 km; 8 km en los polos y 18 km en el ecuador). Contiene casi todo el vapor de agua: aquí están las nubes, la lluvia y el clima.', fact: 'La temperatura baja unos 6,5 °C por cada kilómetro: de 15 °C a cerca de −56 °C.' },
    { id: 'estratosfera', name: 'Estratosfera', info: 'De unos 12 a 50 km. El aire es estable y seco; la temperatura sube con la altura porque el ozono absorbe radiación ultravioleta.' },
    { id: 'capa_ozono', name: 'Capa de ozono (O₃)', info: 'Zona de la estratosfera, entre unos 15 y 35 km, con más ozono. Absorbe la mayor parte de la radiación ultravioleta del Sol.', fact: 'Los CFC la dañaron; el Protocolo de Montreal (1987) los prohibió y la capa se está recuperando.' },
    { id: 'mesosfera', name: 'Mesosfera', info: 'De unos 50 a 85 km. Es la capa más fría: llega a cerca de −90 °C en su límite superior. Allí se queman la mayoría de los meteoroides.' },
    { id: 'termosfera', name: 'Termosfera (ionosfera)', info: 'De unos 85 a 600 km. El poco aire que hay absorbe radiación solar muy energética y su temperatura sube a cientos o miles de grados. Sus gases ionizados reflejan ondas de radio.' },
    { id: 'exosfera', name: 'Exosfera', info: 'Capa externa, desde unos 600 km hasta perderse en el espacio. El aire es tan escaso que sus partículas pueden escapar de la gravedad terrestre.' },
    { id: 'nubes', name: 'Nubes', info: 'Gotas de agua o cristales de hielo formados al enfriarse el aire húmedo que sube. Casi todas están en la troposfera.' },
    { id: 'avion', name: 'Avión comercial', info: 'Vuela a unos 10–12 km, cerca del límite entre troposfera y estratosfera, donde hay menos turbulencia.' },
    { id: 'globo_sonda', name: 'Globo sonda', info: 'Globo meteorológico que sube hasta unos 30–35 km midiendo temperatura, presión y humedad.' },
    { id: 'meteoros', name: 'Meteoros (estrellas fugaces)', info: 'Fragmentos que entran desde el espacio y se queman por fricción con el aire, sobre todo en la mesosfera.' },
    { id: 'aurora', name: 'Auroras polares', info: 'Luces en la termosfera cerca de los polos: partículas del viento solar chocan con oxígeno y nitrógeno y los hacen brillar.' },
    { id: 'eei', name: 'Estación Espacial Internacional', info: 'Orbita a unos 400 km de altura, dentro de la termosfera, dando una vuelta a la Tierra cada 90 minutos.' },
    { id: 'satelite', name: 'Satélite en órbita baja', info: 'Muchos satélites de observación orbitan a unos 700–800 km, ya en la exosfera.' }
  ],
  build(c) {
    // suelo con relieve
    const g = new THREE.PlaneGeometry(W, D, 40, 16); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, Math.max(0, .55 * Math.exp(-((x + 1.3) ** 2) * 2.2) + .25 * Math.exp(-((x + .3) ** 2) * 4)) * (1 - Math.abs(z) / D) + .03 * Rastro3D.fbm(x, 0, z, 3)); }
    g.computeVertexNormals();
    c.deco(c.mesh(g, 0x7a9a5b, { rough: .95, double: true }), c.box(W, .25, D, 0x8a6548, { at: [0, -.13, 0], rough: .95, outline: true }));
    // capas: cajas translúcidas apiladas
    const layer = (id, k0, k1, color, op) => {
      const y0 = yOf(k0), y1 = yOf(k1);
      c.add(id, c.box(W, y1 - y0, D, color, { at: [0, (y0 + y1) / 2, 0], opacity: op, rough: .9, outline: false }));
      // borde superior bien visible
      c.add(id, c.box(W, .015, D, color, { at: [0, y1, 0], opacity: .85, rough: .5 }));
    };
    layer('troposfera', 0, 12, 0xbfe0ff, .28); layer('estratosfera', 12, 50, 0x8fbbe8, .25); layer('mesosfera', 50, 85, 0x6f84cc, .25);
    layer('termosfera', 85, 600, 0x5157a6, .25); layer('exosfera', 600, 1000, 0x262c5a, .3);
    c.add('capa_ozono', c.box(W * .995, yOf(35) - yOf(15), D * .995, 0x6fd6bd, { at: [0, (yOf(15) + yOf(35)) / 2, 0], opacity: .42, glow: .25 }));
    // curva de temperatura en la pared del fondo
    const T = [[0, 15], [12, -56], [20, -56], [50, -2], [85, -90], [120, 20], [200, 120], [260, 300]];
    const xT = t => -2.3 + (t + 100) * .021;
    c.deco(c.tube(T.map(([k, t]) => [Math.min(2.4, xT(t)), yOf(k), -D / 2 + .02]), .035, 0xe5484d, { glow: .5, tension: .2 }));
    // nubes
    for (const [x, y, z, s] of [[.6, .5, .3, .28], [1.5, .7, -.4, .22], [-.2, .62, -.6, .2]]) {
      const cl = c.group([c.blob(s, 0xffffff, { noise: .2, seed: 3, at: [0, 0, 0] }), c.blob(s * .8, 0xffffff, { noise: .2, seed: 4, at: [s * .9, -.05, 0] }), c.blob(s * .7, 0xffffff, { noise: .2, seed: 5, at: [-s * .8, -.06, .05] })], { at: [x, y, z] });
      c.add('nubes', cl);
    }
    // avión
    const plane = c.group([c.capsule(.05, .42, 0xf4f6f9, { rot: [0, 0, 90] }), c.box(.12, .012, .5, 0xd9dee6), c.box(.06, .1, .012, 0xd9dee6, { at: [-.2, .05, 0] })], { at: [1.4, yOf(11), .5] });
    c.add('avion', plane); moving.plane = plane;
    // globo sonda
    c.add('globo_sonda', c.group([c.sphere(.13, 0xf5f7fa, { at: [0, .12, 0] }), c.cyl(.004, .004, .2, 0x55667a, { at: [0, -.08, 0] }), c.box(.06, .05, .06, 0xe0904a, { at: [0, -.2, 0] })], { at: [-.9, yOf(33), .4] }));
    // meteoros: estelas brillantes
    for (let i = 0; i < 3; i++) {
      const m = c.tube([[0, 0, 0], [-.35, -.22, 0]], .022, 0xffd36e, { glow: 1, r: t => 1 - t * .8 });
      m.position.set(.5 + i * .7, yOf(78) + i * .1, -.3 + i * .3); m.userData.p0 = m.position.clone(); m.userData.k = i / 3;
      c.add('meteoros', m); moving.meteor.push(m);
    }
    // aurora: cortina ondulada translúcida
    const ag = new THREE.PlaneGeometry(2.2, 1, 40, 4), ap = ag.attributes.position;
    for (let i = 0; i < ap.count; i++) ap.setZ(i, .18 * Math.sin(ap.getX(i) * 3));
    ag.computeVertexNormals();
    const aurora = c.mesh(ag, 0x5df2a6, { glow: .9, opacity: .55, double: true, at: [-1.2, yOf(150), -.3] });
    c.add('aurora', aurora); moving.aurora = aurora;
    // estación espacial y satélite
    const iss = c.group([c.box(.16, .07, .07, 0xd9dee6), c.box(.04, .32, .14, 0x3b6fb6, { at: [-.14, 0, 0] }), c.box(.04, .32, .14, 0x3b6fb6, { at: [.14, 0, 0] })], { at: [1.3, yOf(400), .3] });
    c.add('eei', iss); moving.iss = iss;
    const sat = c.group([c.box(.09, .09, .09, 0xf0c94a), c.box(.22, .01, .08, 0x3b6fb6, { at: [-.16, 0, 0] }), c.box(.22, .01, .08, 0x3b6fb6, { at: [.16, 0, 0] })], { at: [-.6, yOf(800), .2] });
    c.add('satelite', sat); moving.sat = sat;
  },
  animate(t) {
    moving.meteor.forEach(m => { const k = (t * .4 + m.userData.k) % 1; m.position.set(m.userData.p0.x - k * .5, m.userData.p0.y - k * .3, m.userData.p0.z); m.visible = k < .8; });
    if (moving.aurora) moving.aurora.material.opacity = .4 + .2 * Math.sin(t * 1.3);
    if (moving.iss) moving.iss.position.x = 1.3 - ((t * .15) % 1) * 2.4;
    if (moving.sat) moving.sat.rotation.y = t * .5;
    if (moving.plane) moving.plane.position.x = 1.4 - ((t * .08) % 1) * 2.6;
  }
});
})();
