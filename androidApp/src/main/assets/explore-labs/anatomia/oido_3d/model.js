/* Oído externo, medio e interno. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['oido_3d'],
  title: 'El oído humano',
  subtitle: 'Externo, medio e interno · toca una parte',
  intro: 'El sonido entra por el conducto auditivo, hace vibrar el tímpano y los huesecillos, y en la cóclea se convierte en impulsos nerviosos. El vestíbulo controla el equilibrio.',
  view: { theta: 0, phi: 80, zoom: 3.0 },
  parts: [
    { id: 'pabellon', name: 'Pabellón auricular', info: 'Oreja de cartílago que capta y dirige las ondas sonoras.' },
    { id: 'conducto', name: 'Conducto auditivo externo', info: 'Lleva el sonido al tímpano; sus glándulas producen cerumen.' },
    { id: 'timpano', name: 'Tímpano', info: 'Membrana que vibra con el sonido y separa el oído externo del medio.' },
    { id: 'martillo', name: 'Martillo', info: 'Primer huesecillo, unido al tímpano.' },
    { id: 'yunque', name: 'Yunque', info: 'Huesecillo central de la cadena.' },
    { id: 'estribo', name: 'Estribo', info: 'El hueso más pequeño del cuerpo: transmite la vibración a la ventana oval de la cóclea.' },
    { id: 'trompa', name: 'Trompa de Eustaquio', info: 'Comunica el oído medio con la faringe e iguala la presión del aire.' },
    { id: 'coclea', name: 'Cóclea (caracol)', info: 'Tubo enrollado con líquido y el órgano de Corti, cuyas células ciliadas transforman la vibración en impulsos.' },
    { id: 'canales', name: 'Conductos semicirculares', info: 'Tres anillos con líquido en ángulo recto: detectan el giro de la cabeza (equilibrio dinámico).' },
    { id: 'vestibulo', name: 'Vestíbulo (utrículo y sáculo)', info: 'Detecta la posición de la cabeza y la gravedad (equilibrio estático).' },
    { id: 'nervio', name: 'Nervio vestibulococlear', info: 'Par craneal VIII: lleva la información del sonido y del equilibrio al encéfalo.' },
    { id: 'onda', name: 'Ondas sonoras', info: 'Vibraciones del aire que llegan al oído.' }
  ],
  build(c) {
    const pinna = c.blob(.95, 0xf0b998, { noise: .12, stretch: [.35, 1.45, 1], at: [-3.1, .2, .2], shape: n => n.x > 0 ? .7 : 1 });
    c.add('pabellon', pinna, c.torus(.62, .1, 0xe5a585, { rot: [0, 90, 0], at: [-3.05, .35, .2], scale: [1, 1.4, 1] }));
    c.add('conducto', c.tube([[-2.8, .1, .1], [-2.2, .05, 0], [-1.5, -.05, 0], [-1.05, -.05, 0]], .2, 0xe7b08f, { opacity: .75 }));
    c.add('timpano', c.mesh(new THREE.CircleGeometry(.32, 32), 0xf7e1c8, { double: true, rot: [0, 90, 20], at: [-1.0, -.05, 0] }));
    c.add('martillo', c.tube([[-.95, .15, 0], [-.8, .35, 0], [-.6, .4, 0]], .06, 0xf8f3e8), c.sphere(.12, 0xf8f3e8, { at: [-.6, .42, 0] }));
    c.add('yunque', c.sphere(.13, 0xf3ecdc, { at: [-.42, .38, 0] }), c.tube([[-.42, .35, 0], [-.35, .05, 0], [-.25, -.05, 0]], .05, 0xf3ecdc));
    c.add('estribo', c.torus(.1, .03, 0xece4d2, { at: [-.12, -.05, 0], rot: [0, 90, 0] }), c.cyl(.09, .09, .04, 0xece4d2, { at: [-.02, -.05, 0], rot: [0, 0, 90] }));
    c.add('trompa', c.tube([[-.6, -.3, 0], [-.4, -.9, .2], [-.1, -1.6, .45]], .1, 0xe8a0a0, { r: t => .6 + t * .6 }));
    const sp = []; for (let i = 0; i <= 120; i++) { const s = i / 120, a = s * Math.PI * 2 * 2.6, rr = .55 * (1 - s * .75); sp.push([.55 + Math.cos(a) * rr, -.35 - s * .25, Math.sin(a) * rr]); }
    c.add('coclea', c.tube(sp, .11, 0xf5b7b1, { r: t => 1 - t * .55, segs: 400 }));
    c.add('vestibulo', c.blob(.24, 0xfad7a0, { at: [.12, .12, 0], noise: .1 }));
    const ring = (rot, at) => c.torus(.36, .055, 0xf8c471, { rot, at, arc: Math.PI * 1.7 });
    c.add('canales', ring([0, 0, 0], [.2, .5, 0]), ring([90, 0, 0], [.35, .4, .1]), ring([0, 90, 0], [.05, .45, .15]));
    c.add('nervio', c.tube([[.3, .05, -.1], [.9, .3, -.2], [1.8, .5, -.3]], .12, 0xf1c40f));
    const wv = []; for (let k = 0; k < 4; k++) wv.push(c.torus(.35 + k * .25, .02, 0x7fb3d5, { arc: Math.PI * .7, rot: [0, 90, 145], at: [-4.0 - k * .3, .1, .1], glow: .5 }));
    c.add('onda', ...wv);
  },
  animate(t, api) {
    (api.parts.get('onda') || []).forEach((o, i) => { const s = 1 + ((t * .8 + i * .25) % 1) * .4; o.scale.setScalar(s); o.material.opacity = 1; });
    const ti = api.parts.get('timpano'); if (ti) ti[0].scale.setScalar(1 + Math.sin(t * 14) * .04);
  },
  animateLabel: 'Sonido'
});
