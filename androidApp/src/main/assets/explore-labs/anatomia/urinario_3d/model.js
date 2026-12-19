/* Aparato urinario y corte del riñón. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['urinario_3d'],
  title: 'Aparato urinario y riñón',
  subtitle: 'El riñón izquierdo está en corte · toca una parte',
  intro: 'Los riñones filtran la sangre y forman la orina, que baja por los uréteres a la vejiga y sale por la uretra. La unidad que filtra es la nefrona.',
  view: { theta: 0, phi: 84, zoom: 3.0 },
  parts: [
    { id: 'rinon', name: 'Riñón', info: 'Órgano en forma de frijol que filtra unos 180 litros de plasma al día y regula el agua y las sales del cuerpo.' },
    { id: 'corteza', name: 'Corteza renal', info: 'Zona externa donde están los glomérulos y las cápsulas de Bowman de las nefronas.' },
    { id: 'medula', name: 'Pirámides renales (médula)', info: 'Zona interna con forma de conos: contiene las asas de Henle y los túbulos colectores.' },
    { id: 'pelvis', name: 'Pelvis renal', info: 'Embudo que recoge la orina de los cálices y la lleva al uréter.' },
    { id: 'arteria', name: 'Arteria renal', info: 'Lleva sangre con desechos desde la aorta hacia el riñón.' },
    { id: 'vena', name: 'Vena renal', info: 'Devuelve la sangre ya filtrada a la vena cava inferior.' },
    { id: 'ureter', name: 'Uréteres', info: 'Dos conductos musculares que llevan la orina del riñón a la vejiga mediante peristaltismo.' },
    { id: 'vejiga', name: 'Vejiga urinaria', info: 'Bolsa muscular elástica que almacena la orina hasta la micción.' },
    { id: 'uretra', name: 'Uretra', info: 'Conducto por el que la orina sale al exterior.' },
    { id: 'aorta', name: 'Aorta y vena cava', info: 'Grandes vasos de los que salen las arterias renales y a los que llegan las venas renales.' }
  ],
  build(c) {
    const bean = (x, color, o = {}) => c.blob(1, color, { noise: .03, stretch: [.6, 1.1, .45], at: [x, 1, 0], shape: n => n.x * Math.sign(x) < -.55 ? 1 - (-.55 - n.x * Math.sign(x)) * 1.2 : 1, ...o });
    c.add('rinon', bean(-1.5, 0x9b3b3b));
    // Riñón izquierdo (derecha de la imagen) en corte: medio riñón trasero con zonas internas
    const back = c.mesh(new THREE.SphereGeometry(1, 64, 44, Math.PI, Math.PI), 0x9b3b3b, { double: true, scale: [.6, 1.1, .45], at: [1.5, 1, 0] });
    c.add('rinon', back);
    c.add('corteza', c.mesh(new THREE.CircleGeometry(1, 64), 0xd98880, { double: true, scale: [.58, 1.08, 1], at: [1.5, 1, .001] }));
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * .5 + (i - 2.5) * .38, d = Rastro3D.V(Math.cos(a) * .58, Math.sin(a) * 1.0, 0);
      const py = c.cone(.17, .42, 0x7b241c, { at: [1.5 - Math.cos(a) * .25 - .05, 1 + Math.sin(a) * .55, .01], rot: [0, 0, (a - Math.PI / 2) * 180 / Math.PI + 90] });
      py.scale.set(1, 1, .2); c.add('medula', py);
    }
    c.add('pelvis', c.mesh(new THREE.CircleGeometry(.24, 32), 0xf5e0b0, { double: true, scale: [1, 1.6, 1], at: [1.15, 1, .02] }));
    c.add('aorta', c.cyl(.16, .16, 4, 0xc0392b, { at: [-.2, .4, -.3] }), c.cyl(.18, .18, 4, 0x2e5fa3, { at: [.2, .4, -.3] }));
    c.add('arteria', c.tube([[-.2, 1.05, -.3], [-.8, 1.05, -.15], [-1.15, 1.0, 0]], .07, 0xe74c3c), c.tube([[-.2, 1.15, -.3], [.6, 1.15, -.1], [1.15, 1.1, 0]], .07, 0xe74c3c));
    c.add('vena', c.tube([[.2, .9, -.3], [-.6, .9, -.1], [-1.15, .9, 0]], .08, 0x3b6fd6), c.tube([[.2, .85, -.3], [.8, .88, -.1], [1.15, .9, 0]], .08, 0x3b6fd6));
    c.add('ureter', c.tube([[-1.2, .6, 0], [-1.0, -.4, .05], [-.4, -1.6, .15]], .06, 0xf7dc6f), c.tube([[1.15, .6, 0], [1.0, -.4, .05], [.4, -1.6, .15]], .06, 0xf7dc6f));
    c.add('vejiga', c.blob(.62, 0xf0b27a, { noise: .05, stretch: [1.1, .85, .9], at: [0, -1.95, .2], opacity: .9 }));
    c.add('uretra', c.tube([[0, -2.45, .2], [0, -2.85, .25], [0, -3.2, .3]], .06, 0xe59866));
  },
  explodeNote: true
});
