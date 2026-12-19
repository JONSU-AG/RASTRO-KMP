/* Ojo humano en corte sagital con rayos de luz. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['ojo_3d'],
  title: 'El ojo humano',
  subtitle: 'Corte del globo ocular · sigue la luz',
  intro: 'La luz atraviesa la córnea, la pupila y el cristalino, que la enfocan sobre la retina. La retina la convierte en impulsos que el nervio óptico lleva al cerebro.',
  view: { theta: 55, phi: 75, zoom: 3.12 },
  parts: [
    { id: 'cornea', name: 'Córnea', info: 'Capa transparente y curva del frente del ojo: es la principal lente fija.' },
    { id: 'iris', name: 'Iris', info: 'Disco de color con músculos que agrandan o achican la pupila según la luz.' },
    { id: 'pupila', name: 'Pupila', info: 'Orificio del iris por el que entra la luz.' },
    { id: 'cristalino', name: 'Cristalino', info: 'Lente elástica que cambia de forma para enfocar de cerca o de lejos (acomodación).' },
    { id: 'ciliar', name: 'Cuerpo ciliar', info: 'Músculo que, con sus ligamentos, tensa o relaja el cristalino.' },
    { id: 'acuoso', name: 'Humor acuoso', info: 'Líquido entre la córnea y el cristalino que nutre y mantiene la presión del ojo.' },
    { id: 'vitreo', name: 'Humor vítreo', info: 'Gel transparente que llena el globo ocular y mantiene su forma.' },
    { id: 'esclerotica', name: 'Esclerótica', info: 'La «parte blanca»: capa externa resistente que protege el ojo.' },
    { id: 'coroides', name: 'Coroides', info: 'Capa media con vasos sanguíneos que nutren la retina.' },
    { id: 'retina', name: 'Retina', info: 'Capa interna con conos (color) y bastones (poca luz) que convierten la luz en impulsos nerviosos.' },
    { id: 'fovea', name: 'Fóvea (mácula)', info: 'Punto de la retina con más conos: da la visión más nítida.' },
    { id: 'nervio', name: 'Nervio óptico', info: 'Lleva los impulsos al cerebro. Donde sale no hay receptores: el punto ciego.' },
    { id: 'luz', name: 'Rayos de luz', info: 'Se refractan en la córnea y el cristalino y se cruzan para formar en la retina una imagen invertida.' }
  ],
  build(c) {
    const half = (r, color, o = {}) => c.mesh(new THREE.SphereGeometry(r, 72, 48, Math.PI, Math.PI), color, { double: true, ...o });
    // El eje óptico es x: la luz llega desde -x. El medio globo de detrás del corte queda en z ≤ 0
    c.add('esclerotica', half(2, 0xf4f1ea, { rough: .7 }));
    c.add('coroides', half(1.93, 0x7b2d26, { rough: .7 }));
    c.add('retina', half(1.87, 0xe8836f, { rough: .6 }));
    c.add('vitreo', half(1.85, 0xd6eaf8, { opacity: .22 }));
    c.add('cornea', c.mesh(new THREE.SphereGeometry(1.15, 48, 24, Math.PI, Math.PI, 0, Math.PI * .32), 0xbfe3ff, { double: true, opacity: .45, rot: [0, 0, 90], at: [-1.15, 0, 0] }));
    c.add('acuoso', c.mesh(new THREE.CircleGeometry(.85, 48), 0x9fd3f5, { opacity: .25, double: true, rot: [0, 90, 0], at: [-1.95, 0, 0] }));
    const iris = c.mesh(new THREE.RingGeometry(.32, 1.05, 48, 1), 0x3d7bbd, { double: true, rot: [0, 90, 0], at: [-1.72, 0, 0] });
    c.add('iris', iris);
    c.add('pupila', c.mesh(new THREE.CircleGeometry(.32, 32), 0x111111, { double: true, opacity: .55, rot: [0, 90, 0], at: [-1.72, 0, 0] }));
    c.add('cristalino', c.sphere(.62, 0xfdf2c2, { opacity: .6, scale: [.45, 1, 1], at: [-1.42, 0, 0], rough: .2 }));
    c.add('ciliar', c.torus(.86, .1, 0xb03a2e, { rot: [0, 90, 0], at: [-1.45, 0, 0] }));
    c.add('fovea', c.sphere(.09, 0xf1c40f, { at: [1.86, -.12, 0] }));
    c.add('nervio', c.tube([[1.75, -.4, -.05], [2.4, -.55, -.05], [3.2, -.6, -.05]], .32, 0xf5cba7));
    const rays = [];
    for (const y of [.25, -.25]) rays.push(c.tube([[-4, y * 3.2, 0], [-2.0, y * 1.1, 0], [-1.4, y * .7, 0], [1.86, -y * .5, 0]], .02, 0xfff176, { tension: 0, glow: 1 }));
    c.add('luz', ...rays);
  },
  animate(t, api) { (api.parts.get('luz') || []).forEach(o => { o.material.emissiveIntensity = .6 + Math.sin(t * 4) * .4; }); },
  animateLabel: 'Luz'
});
