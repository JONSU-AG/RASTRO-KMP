/* Cloroplasto en corte. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['cloroplasto_3d'],
  title: 'Cloroplasto',
  subtitle: 'Corte del organelo de la fotosíntesis · toca una parte',
  intro: 'En los tilacoides se capta la luz (fase luminosa) y en el estroma se fija el CO₂ (ciclo de Calvin).',
  view: { theta: 22, phi: 66, zoom: 3.12 },
  parts: [
    { id: 'envoltura', name: 'Doble membrana', info: 'Membranas externa e interna que separan el cloroplasto del citoplasma.' },
    { id: 'estroma', name: 'Estroma', info: 'Líquido interno con enzimas como la RuBisCO, donde ocurre el ciclo de Calvin (fase oscura).' },
    { id: 'tilacoide', name: 'Tilacoides', info: 'Sacos aplanados con clorofila en su membrana: ahí ocurre la fase luminosa y se produce ATP, NADPH y O₂.' },
    { id: 'grana', name: 'Granas', info: 'Pilas de tilacoides, como monedas apiladas.' },
    { id: 'lamelas', name: 'Lamelas (tilacoides del estroma)', info: 'Membranas que conectan unas granas con otras.' },
    { id: 'almidon', name: 'Granos de almidón', info: 'Reserva de glucosa fabricada con lo producido en la fotosíntesis.' },
    { id: 'adn', name: 'ADN del cloroplasto', info: 'ADN circular propio: como la mitocondria, apoya la teoría endosimbiótica.' },
    { id: 'ribosomas', name: 'Ribosomas', info: 'Ribosomas 70S que fabrican algunas proteínas del cloroplasto.' }
  ],
  build(c) {
    const lens = (r, color, o) => c.mesh(new THREE.SphereGeometry(r, 64, 40, Math.PI, Math.PI), color, { double: true, scale: [1.9, .75, 1], rot: [0, 0, 0], ...o });
    c.add('envoltura', lens(1.6, 0x3b9b45, { rough: .5 }), lens(1.52, 0x6cc56f, { opacity: .6 }));
    c.add('estroma', lens(1.47, 0xd9f2c4, { opacity: .35 }));
    const granaX = [-1.7, -.6, .5, 1.6], granaZ = [-.6, -.9, -.5, -.8];
    granaX.forEach((x, gi) => {
      const g = c.group([], { at: [x, -.35, granaZ[gi]] });
      for (let k = 0; k < 6; k++) g.add(c.cyl(.36, .36, .09, 0x1e7d32, { at: [0, k * .13, 0] }));
      c.add('grana', g);
      c.add('tilacoide', c.cyl(.36, .36, .09, 0x2fa04a, { at: [x, -.35 + 6 * .13, granaZ[gi]] }));
    });
    for (let i = 0; i < 3; i++) c.add('lamelas', c.tube([[granaX[i] + .3, -.1 + i * .08, granaZ[i]], [(granaX[i] + granaX[i + 1]) / 2, .1, -.7], [granaX[i + 1] - .3, -.05, granaZ[i + 1]]], .03, 0x58b85f));
    c.add('almidon', c.blob(.22, 0xf4f1e1, { noise: .25, at: [.1, .4, -.6] }), c.blob(.17, 0xf4f1e1, { noise: .25, seed: 3, at: [-1.2, .45, -.4] }));
    const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; pts.push([1.0 + Math.cos(a) * .16, .45 + Math.sin(a) * .1, -.3]); }
    c.add('adn', c.tube(pts, .022, 0x2f6fd8, { closed: true }));
    const r = c.rand(2); for (let i = 0; i < 24; i++) c.add('ribosomas', c.sphere(.032, 0x2c3e50, { w: 6, h: 5, at: [(r() - .5) * 4.6, (r() - .5) * .8, -r() * .9] }));
  }
});
