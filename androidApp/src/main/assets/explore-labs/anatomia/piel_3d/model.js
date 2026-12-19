/* Piel: bloque con sus capas y anexos. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['piel_3d'],
  title: 'La piel',
  subtitle: 'Bloque de piel con sus capas · toca una estructura',
  intro: 'La piel es el órgano más grande: tiene tres capas (epidermis, dermis e hipodermis) y anexos como pelos y glándulas.',
  view: { theta: 28, phi: 72, zoom: 3.6 },
  parts: [
    { id: 'epidermis', name: 'Epidermis', info: 'Capa externa de epitelio plano estratificado queratinizado; sin vasos. Contiene melanocitos, que dan el color.', explode: [0, 1, 0] },
    { id: 'dermis', name: 'Dermis', info: 'Tejido conectivo con fibras de colágeno y elastina, vasos, nervios, receptores y glándulas.' },
    { id: 'hipodermis', name: 'Hipodermis', info: 'Capa profunda de tejido adiposo: aísla del frío y almacena energía.', explode: [0, -1, 0] },
    { id: 'pelo', name: 'Pelo y folículo piloso', info: 'El pelo crece desde el folículo, una invaginación de la epidermis en la dermis.' },
    { id: 'erector', name: 'Músculo erector del pelo', info: 'Músculo liso que eriza el pelo con el frío o el miedo («piel de gallina»).' },
    { id: 'sebacea', name: 'Glándula sebácea', info: 'Produce sebo, que lubrica el pelo y la piel.' },
    { id: 'sudoripara', name: 'Glándula sudorípara', info: 'Tubo enrollado que produce sudor para refrigerar el cuerpo; desemboca en un poro.' },
    { id: 'vasos', name: 'Vasos sanguíneos', info: 'Arteriolas y vénulas que nutren la piel y ayudan a regular la temperatura.' },
    { id: 'receptores', name: 'Receptores sensoriales', info: 'Corpúsculos que detectan tacto, presión, vibración, frío y calor.' },
    { id: 'nervio', name: 'Nervio', info: 'Lleva la información de los receptores al sistema nervioso.' }
  ],
  build(c) {
    const W = 4, D = 3;
    c.add('epidermis', c.box(W, .35, D, 0xf3c6a5, { at: [0, 1.45, 0], sx: 40, sz: 30 }), c.box(W, .06, D, 0xd7a07a, { at: [0, 1.65, 0] }));
    c.add('dermis', c.box(W, 1.6, D, 0xf5b7b1, { at: [0, .45, 0], opacity: .42 }));
    c.add('hipodermis', c.box(W, 1.1, D, 0xfcf3cf, { at: [0, -.9, 0], opacity: .5 }));
    const fat = c.rand(4); for (let i = 0; i < 18; i++) c.add('hipodermis', c.sphere(.2, 0xf9e79f, { at: [(fat() - .5) * 3.6, -.9 + (fat() - .5) * .8, (fat() - .5) * 2.6] }));
    for (const x of [-1, .9]) {
      c.add('pelo', c.tube([[x, -.3, 0], [x + .1, .8, 0], [x + .3, 1.7, 0], [x + .7, 2.7, 0]], .04, 0x3b2a1a), c.lathe([[.0001, -.45], [.17, -.4], [.12, .3], [.09, 1.4], [.0001, 1.42]], 0xe59866, { at: [x, -.1, 0], opacity: .6 }));
      c.add('erector', c.tube([[x + .15, .1, .02], [x + .6, .6, .02], [x + .8, 1.1, .02]], .045, 0xcd6155));
      c.add('sebacea', c.blob(.16, 0xf7dc6f, { at: [x + .25, .8, .05], noise: .2 }));
    }
    const sw = []; for (let i = 0; i <= 60; i++) { const s = i / 60, a = s * 18; sw.push([.1 + Math.cos(a) * .15, -.35 + Math.sin(a) * .1 + s * .05, Math.sin(a * .5) * .15]); }
    c.add('sudoripara', c.tube(sw, .035, 0x85c1e9, { segs: 300 }), c.tube([[.1, -.25, 0], [.15, .6, 0], [.05, 1.65, 0]], .03, 0x85c1e9));
    c.add('vasos', c.tube([[-2, .0, .8], [-.5, .1, .8], [1, -.05, .8], [2, .05, .8]], .07, 0xc0392b), c.tube([[-2, -.1, .5], [-.4, 0, .5], [1, -.15, .5], [2, -.05, .5]], .07, 0x2e86c1),
      c.tube([[-.5, .1, .8], [-.4, .9, .7], [-.2, 1.05, .6], [0, .95, .55], [-.4, 0, .5]], .025, 0xc0392b));
    c.add('receptores', c.blob(.13, 0xbb8fce, { at: [-1.6, 1.15, .3], noise: .15, stretch: [1, 1.5, 1] }), c.blob(.2, 0xaf7ac5, { at: [1.5, -.6, .4], noise: .05 }));
    c.add('nervio', c.tube([[2, -.4, .2], [1.6, -.5, .3], [.5, -.2, .3], [-1, .3, .3], [-1.6, 1.0, .3]], .05, 0xf4d03f));
  }
});
