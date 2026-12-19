/* Aparato digestivo con el recorrido del bolo. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['digestivo_3d'],
  title: 'Aparato digestivo',
  subtitle: 'Sigue el alimento · toca un órgano',
  intro: 'El tubo digestivo va de la boca al ano; las glándulas anexas (glándulas salivales, hígado y páncreas) vierten sus jugos para digerir el alimento.',
  view: { theta: 0, phi: 84, zoom: 2.94 },
  parts: [
    { id: 'boca', name: 'Boca', info: 'Inicia la digestión mecánica (masticación) y química: la amilasa salival empieza a degradar el almidón.', explode: [0, 1, 0] },
    { id: 'esofago', name: 'Esófago', info: 'Tubo muscular que lleva el bolo alimenticio al estómago mediante movimientos peristálticos.' },
    { id: 'estomago', name: 'Estómago', info: 'Mezcla el alimento con el jugo gástrico (HCl y pepsina) y forma el quimo. Empieza la digestión de proteínas.', explode: [1, .3, .3] },
    { id: 'higado', name: 'Hígado', info: 'La glándula más grande: produce la bilis, que emulsiona las grasas, y almacena glucógeno.', explode: [-1, .5, .3] },
    { id: 'vesicula', name: 'Vesícula biliar', info: 'Almacena y concentra la bilis y la libera al duodeno.', explode: [-1, 0, 1] },
    { id: 'pancreas', name: 'Páncreas', info: 'Vierte el jugo pancreático (enzimas y bicarbonato) al duodeno; también produce insulina y glucagón.', explode: [.4, 0, -1] },
    { id: 'duodeno', name: 'Duodeno', info: 'Primera parte del intestino delgado: allí llegan la bilis y el jugo pancreático.' },
    { id: 'delgado', name: 'Intestino delgado', info: 'Yeyuno e íleon: termina la digestión y absorbe los nutrientes a través de sus vellosidades.', explode: [0, -.3, 1] },
    { id: 'grueso', name: 'Intestino grueso', info: 'Colon ascendente, transverso y descendente: absorbe agua y sales y forma las heces.' },
    { id: 'apendice', name: 'Apéndice', info: 'Pequeña prolongación del ciego, con tejido linfático.' },
    { id: 'recto', name: 'Recto y ano', info: 'El recto almacena las heces hasta su expulsión por el ano.' },
    { id: 'bolo', name: 'Bolo alimenticio', info: 'El alimento masticado que recorre el tubo digestivo (aquí, la bolita que avanza).' }
  ],
  build(c) {
    c.add('boca', c.mesh(new THREE.SphereGeometry(.42, 32, 20, 0, Math.PI * 2, 0, Math.PI * .6), 0xe8a0a0, { double: true, at: [0, 4.15, .1], scale: [1.3, .7, 1] }));
    const eso = [[0, 3.9, 0], [.05, 3.2, -.1], [.1, 2.4, -.15], [.25, 1.6, -.1]];
    c.add('esofago', c.tube(eso, .13, 0xe6a0a0));
    const sto = c.tube([[.25, 1.6, -.1], [.75, 1.55, 0], [1.1, 1.1, .1], [1.0, .55, .15], [.55, .35, .15], [.15, .5, .1]], .38, 0xe59866, { r: t => .55 + Math.sin(Math.PI * Math.min(1, t * 1.15)) * .75, segs: 90 });
    c.add('estomago', sto);
    c.add('higado', c.blob(1.15, 0x8e3b2f, { noise: .08, stretch: [1.6, .7, .9], at: [-.85, 1.35, .25], rough: .5, shape: n => n.x > .5 ? 1 - (n.x - .5) * .7 : 1 }));
    c.add('vesicula', c.blob(.2, 0x58a65c, { stretch: [.8, 1.4, .8], at: [-.6, .65, .75], noise: .05 }));
    c.add('pancreas', c.tube([[-.25, .35, -.4], [.3, .45, -.45], [.85, .55, -.4], [1.2, .7, -.35]], .16, 0xf5cba7, { r: t => 1.3 - t * .6 }));
    const duo = [[.15, .5, .1], [-.25, .45, .1], [-.4, .05, 0], [-.15, -.25, -.05], [.35, -.15, 0]];
    c.add('duodeno', c.tube(duo, .14, 0xf0b27a));
    // Intestino delgado: un tubo largo plegado en serpentina dentro del marco del colon
    const si = [];
    for (let i = 0; i <= 140; i++) { const s = i / 140, row = Math.floor(s * 7), u = (s * 7) % 1, dir = row % 2 ? -1 : 1; si.push([(dir > 0 ? -.9 + u * 1.8 : .9 - u * 1.8), -.35 - row * .22 + Math.sin(u * Math.PI) * .08, .35 + Math.sin(u * 12 + row) * .18]); }
    si.unshift([.35, -.15, 0]); c.add('delgado', c.tube(si, .1, 0xf8c9a0, { segs: 900 }));
    const colon = [[-1.25, -1.95, .15], [-1.3, -1.1, .1], [-1.3, -.2, .1], [-1.15, .1, .2], [0, .05, .45], [1.15, .1, .2], [1.3, -.3, .1], [1.3, -1.3, .1], [.9, -1.9, .1], [.3, -2.05, 0], [.1, -2.3, -.1]];
    c.add('grueso', c.tube(colon, .2, 0xd4a373, { segs: 300, r: t => 1 + Math.sin(t * 90) * .08 }), c.sphere(.26, 0xd4a373, { at: [-1.25, -1.95, .15] }));
    c.add('apendice', c.tube([[-1.25, -2.1, .2], [-1.1, -2.35, .3], [-.95, -2.5, .25]], .045, 0xc69c6d));
    c.add('recto', c.tube([[.1, -2.3, -.1], [.05, -2.65, -.15], [0, -3.0, -.1]], .16, 0xc0855a), c.torus(.1, .04, 0x7e5032, { at: [0, -3.05, -.1], rot: [90, 0, 0] }));
    c.add('bolo', c.sphere(.12, 0x6b8e23, { glow: .3, at: [0, 3.9, 0] }));
  },
  animate(t, api) {
    const b = api.parts.get('bolo'); if (!b) return;
    const path = [...api.parts.get('esofago')[0].userData.curve.getPoints(20), ...api.parts.get('estomago')[0].userData.curve.getPoints(20), ...api.parts.get('duodeno')[0].userData.curve.getPoints(12),
      ...api.parts.get('delgado')[0].userData.curve.getPoints(80), ...api.parts.get('grueso')[0].userData.curve.getPoints(40), ...api.parts.get('recto')[0].userData.curve.getPoints(8)];
    const i = Math.floor((t * 9) % path.length); b[0].position.copy(path[i]);
  },
  animateLabel: 'Recorrido'
});
