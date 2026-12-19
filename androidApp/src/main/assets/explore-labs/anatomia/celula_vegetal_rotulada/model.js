/* Célula vegetal rotulada: guía ilustrada sin modelo 3D propio (el modelo 3D vegetal de RASTRO es «Célula vegetal»,
 * visor nativo). Mismas partes que se señalan en la ilustración; textos en español. RASTRO (MIT). */
Rastro3D.start({
  title: 'Célula vegetal',
  subtitle: 'Célula madura en corte · toca un nombre o una estructura',
  intro: 'Una célula eucariota vegetal madura. La pared celular, los cloroplastos y la gran vacuola central la distinguen de la célula animal, que no tiene pared y sí tiene centriolos. Toca una parte para saber qué es y qué hace.',
  guide: window.CELULA_VEGETAL_GUIDE,
  view: { theta: 18, phi: 64, zoom: 3.7 },
  // Modelo 3D propio: caja celular abierta por delante (se ve el interior), con la vacuola central empujando al núcleo.
  build(c) {
    const W = 4.4, H = 2.7, D = 2.4, t = .14;
    const slab = (w, h, d, at, color, o = {}) => c.box(w, h, d, color, { at, rough: .8, outline: true, ...o });
    // pared celular (verde, gruesa) sin la cara delantera
    c.add('pared', slab(W + 2 * t, t, D + t, [0, -H / 2 - t / 2, -t / 2], 0x6aa84f), slab(W + 2 * t, t, D + t, [0, H / 2 + t / 2, -t / 2], 0x6aa84f),
      slab(t, H, D + t, [-W / 2 - t / 2, 0, -t / 2], 0x6aa84f), slab(t, H, D + t, [W / 2 + t / 2, 0, -t / 2], 0x6aa84f), slab(W + 2 * t, H + 2 * t, t, [0, 0, -D / 2 - t], 0x5d9a44));
    // membrana pegada a la pared (fina, translúcida)
    c.add('membrana', c.box(W - .04, .03, D, 0xb6e38f, { at: [0, -H / 2 + .02, 0], opacity: .7 }), c.box(W - .04, .03, D, 0xb6e38f, { at: [0, H / 2 - .02, 0], opacity: .7 }),
      c.box(.03, H - .04, D, 0xb6e38f, { at: [-W / 2 + .02, 0, 0], opacity: .7 }), c.box(.03, H - .04, D, 0xb6e38f, { at: [W / 2 - .02, 0, 0], opacity: .7 }), c.box(W - .04, H - .04, .03, 0xb6e38f, { at: [0, 0, -D / 2 + .02], opacity: .7 }));
    c.add('citoplasma', c.box(W - .1, H - .1, D - .1, 0xeaf6d8, { opacity: .12, shell: true }));
    // vacuola central: ocupa gran parte de la célula
    c.add('vacuola', c.blob(1, 0x7fc4ec, { noise: .08, stretch: [1.55, .95, .85], at: [.45, -.05, -.1], opacity: .55, rough: .2, double: true }));
    // núcleo desplazado a un lado, con nucléolo
    c.add('nucleo', c.sphere(.48, 0x8e6bd8, { at: [-1.45, .45, .2], opacity: .9, rough: .4 }));
    c.add('nucleolo', c.sphere(.17, 0x4b2fa8, { at: [-1.38, .52, .58] }));
    // cloroplastos con grana
    const R = c.rand(14);
    const chloro = (x, y, z, ry) => {
      const g = c.group([], { at: [x, y, z], rot: [0, ry, 20 * (R() - .5)] });
      const body = c.sphere(.26, 0x3f9b3a, { rough: .45, outline: true }); body.scale.set(1.5, .7, .9); g.add(body);
      for (let k = -1; k <= 1; k++) g.add(c.cyl(.07, .07, .14, 0x1f5e1c, { at: [k * .14, .09, .18] }));
      return g;
    };
    [[-1.9, -.9, .5, 10], [-.9, -1.05, .7, -20], [.4, -1.1, .8, 30], [1.6, -.95, .6, 0], [1.9, .3, .7, 80], [1.4, 1.05, .5, -10], [.1, 1.08, .7, 15], [-.9, 1.05, .2, 40], [-1.95, -.1, .9, 90]]
      .forEach(p => c.add('cloroplastos', chloro(...p)));
    // mitocondrias
    [[-.6, -.55, .95, 30], [-2.0, .95, .6, 70], [1.95, -.4, .1, 10]].forEach(([x, y, z, r]) => { const m = c.capsule(.13, .32, 0xe8604c, { at: [x, y, z], rot: [0, 0, r], rough: .45, outline: true }); c.add('mitocondria', m); });
    // retículo rugoso alrededor del núcleo y Golgi
    for (let i = 0; i < 3; i++) { const sh = c.torus(.65 + i * .13, .035, 0x4aa3df, { arc: Math.PI * .9, rot: [90, 0, 200 + i * 8], at: [-1.45, .45 - i * .05, .2] }); sh.scale.set(1, 1, 2); c.add('rer', sh); }
    for (let i = 0; i < 5; i++) { const cis = c.torus(.34 - i * .03, .05, 0xf2a14b, { arc: Math.PI * .8, at: [-.55, .55 + i * .11, .75], rot: [90, 0, 250] }); cis.scale.set(1, 1, .5); c.add('golgi', cis); }
    // ribosomas libres
    const dots = []; for (let i = 0; i < 70; i++) { const x = (R() - .5) * (W - .5), y = (R() - .5) * (H - .5), z = (R() - .5) * (D - .5); if (Math.hypot((x - .45) / 1.6, (y + .05) / 1, (z + .1) / .9) < 1) continue; dots.push(c.sphere(.025, 0x24476b, { w: 6, h: 5, at: [x, y, z] })); }
    c.add('ribosomas', c.merge(dots, 0x24476b));
    // plasmodesmos: canales a través de la pared lateral
    for (const y of [-.6, 0, .6]) for (const sx of [-1, 1]) c.add('plasmodesmos', c.cyl(.045, .045, t + .14, 0xf2e6a0, { rot: [0, 0, 90], at: [sx * (W / 2 + t / 2), y, .2], glow: .2 }));
  },
  credits: 'Ilustración vectorial creada por RASTRO (licencia MIT). Formas y colores simplificados para estudiar; no están a escala.',
  parts: [
    { id: 'pared', name: 'Pared celular', info: 'Capa rígida de celulosa por fuera de la membrana. Da forma y sostén y evita que la célula estalle cuando la vacuola se llena de agua. No existe en la célula animal.' },
    { id: 'plasmodesmos', name: 'Plasmodesmos', info: 'Canales que atraviesan la pared y unen el citoplasma de células vecinas: por ellos pasan agua y moléculas pequeñas.' },
    { id: 'membrana', name: 'Membrana plasmática', info: 'Bicapa de fosfolípidos con proteínas, situada por dentro de la pared. Controla qué entra y qué sale de la célula.' },
    { id: 'citoplasma', name: 'Citoplasma', info: 'Medio acuoso donde están los organelos. En la célula vegetal madura queda como una capa delgada, empujada contra la pared por la vacuola.' },
    { id: 'vacuola', name: 'Vacuola central', info: 'Gran saco rodeado por una membrana llamada tonoplasto. Guarda agua, sales y pigmentos y mantiene la célula turgente; puede ocupar la mayor parte de la célula.' },
    { id: 'nucleo', name: 'Núcleo', info: 'Contiene el ADN y dirige la actividad celular. En la célula vegetal madura suele quedar desplazado hacia un lado por la vacuola.' },
    { id: 'nucleolo', name: 'Nucléolo', info: 'Zona densa del núcleo donde se fabrican las subunidades de los ribosomas.' },
    { id: 'cloroplastos', name: 'Cloroplastos', info: 'Organelos con doble membrana y tilacoides apilados en grana. Captan la luz y realizan la fotosíntesis. Tienen ADN propio.' },
    { id: 'mitocondria', name: 'Mitocondrias', info: 'Producen ATP por respiración celular. La célula vegetal también las tiene, aunque haga fotosíntesis.' },
    { id: 'rer', name: 'Retículo endoplasmático rugoso', info: 'Sacos con ribosomas unidos a la envoltura nuclear: sintetiza proteínas para exportar o para membranas.' },
    { id: 'golgi', name: 'Aparato de Golgi', info: 'Modifica, empaqueta y distribuye proteínas y lípidos; en la célula vegetal también aporta materiales para la pared celular.' },
    { id: 'ribosomas', name: 'Ribosomas libres', info: 'Fabrican proteínas en el citoplasma. No tienen membrana.' }
  ]
});
