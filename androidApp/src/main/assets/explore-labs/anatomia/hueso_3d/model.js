/* Hueso largo (fémur) en corte longitudinal. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['hueso_3d'],
  title: 'Hueso largo',
  subtitle: 'Corte longitudinal · toca una parte',
  intro: 'El tejido óseo es conectivo con matriz mineralizada. Un hueso largo tiene dos extremos (epífisis) y un cuerpo (diáfisis) con una cavidad para la médula.',
  view: { theta: 30, phi: 80, zoom: 3.0 },
  parts: [
    { id: 'cartilago', name: 'Cartílago articular', info: 'Capa lisa de cartílago hialino que cubre las epífisis y reduce el roce en la articulación.' },
    { id: 'epifisis', name: 'Epífisis', info: 'Extremos del hueso, formados por hueso esponjoso con médula roja.' },
    { id: 'metafisis', name: 'Línea epifisaria', info: 'Resto del cartílago de crecimiento: mientras existe, el hueso crece en longitud.' },
    { id: 'diafisis', name: 'Diáfisis', info: 'Cuerpo del hueso, de hueso compacto, muy resistente.' },
    { id: 'compacto', name: 'Hueso compacto', info: 'Tejido denso formado por osteonas (sistemas de Havers) con canales para vasos.' },
    { id: 'esponjoso', name: 'Hueso esponjoso', info: 'Red de trabéculas con espacios llenos de médula roja; aligera el hueso.' },
    { id: 'roja', name: 'Médula ósea roja', info: 'Tejido que fabrica las células sanguíneas (hematopoyesis).' },
    { id: 'amarilla', name: 'Médula ósea amarilla', info: 'Tejido graso que llena la cavidad medular del adulto.' },
    { id: 'periostio', name: 'Periostio', info: 'Membrana que recubre el hueso: lo nutre y permite que crezca en grosor y se repare.' },
    { id: 'vasos', name: 'Arteria nutricia', info: 'Vaso que entra al hueso por el agujero nutricio y lo irriga.' }
  ],
  build(c) {
    const prof = [[.0001, -3.4], [.7, -3.3], [.95, -3.0], [.9, -2.5], [.5, -2.0], [.42, -1.0], [.4, 0], [.42, 1.0], [.5, 2.0], [.95, 2.6], [1.0, 3.0], [.75, 3.35], [.0001, 3.45]];
    const half = (scale, color, o) => c.mesh(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(.0001, r * scale), y * (scale > .98 ? 1 : .985))), 64, Math.PI / 2, Math.PI), color, { double: true, ...o });
    c.add('periostio', half(1.04, 0xd7a86e, { opacity: .45 }));
    c.add('compacto', half(1.0, 0xf3ead6, { rough: .8 }));
    c.add('diafisis', c.cyl(.43, .43, 3.6, 0xeadfc4, { open: true, at: [0, 0, 0], opacity: 0.0001 }));
    c.add('amarilla', c.mesh(new THREE.CylinderGeometry(.28, .28, 3.4, 32, 1, false, Math.PI / 2, Math.PI), 0xf7dc6f, { double: true }));
    const r = c.rand(3), tr = [];
    for (const sy of [-1, 1]) for (let i = 0; i < 40; i++) {
      const y = sy * (2.3 + r() * .9), rad = .75 * r(), a = Math.PI / 2 + r() * Math.PI;
      const p1 = Rastro3D.V(Math.sin(a) * rad, y, Math.cos(a) * rad), p2 = p1.clone().add(Rastro3D.V((r() - .5) * .5, (r() - .5) * .5, -r() * .3));
      tr.push(c.tube([p1, p2], .035, 0xf6efe0, { segs: 4, radial: 5 }));
    }
    c.add('esponjoso', ...tr);
    c.add('roja', c.mesh(new THREE.SphereGeometry(.78, 32, 20, Math.PI / 2, Math.PI), 0xc0392b, { double: true, opacity: .55, scale: [1, .5, 1], at: [0, 2.85, 0] }),
      c.mesh(new THREE.SphereGeometry(.72, 32, 20, Math.PI / 2, Math.PI), 0xc0392b, { double: true, opacity: .55, scale: [1, .5, 1], at: [0, -2.75, 0] }));
    c.add('epifisis', c.sphere(.04, 0xffffff, { opacity: 0, at: [.6, 2.9, -.4] }), c.sphere(.04, 0xffffff, { opacity: 0, at: [.6, -2.9, -.4] }));
    c.add('metafisis', c.mesh(new THREE.RingGeometry(.0, .62, 32, 1, Math.PI / 2, Math.PI), 0xbfa46f, { double: true, rot: [90, 0, 0], at: [0, 2.15, 0] }), c.mesh(new THREE.RingGeometry(0, .6, 32, 1, Math.PI / 2, Math.PI), 0xbfa46f, { double: true, rot: [90, 0, 0], at: [0, -2.05, 0] }));
    c.add('cartilago', c.mesh(new THREE.SphereGeometry(1.0, 40, 16, Math.PI / 2, Math.PI, 0, Math.PI * .28), 0x9fd8f0, { double: true, opacity: .8, at: [0, 2.6, 0] }),
      c.mesh(new THREE.SphereGeometry(.98, 40, 16, Math.PI / 2, Math.PI, Math.PI * .72, Math.PI * .28), 0x9fd8f0, { double: true, opacity: .8, at: [0, -2.55, 0] }));
    c.add('vasos', c.tube([[1.6, .6, -.1], [.6, .4, -.1], [.1, .2, -.1], [0, -1.2, -.05]], .05, 0xc0392b));
  }
});
