/* Flor completa con sus verticilos. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['flor_3d'],
  title: 'Partes de la flor',
  subtitle: 'Flor completa en corte · toca una parte',
  intro: 'La flor es el órgano reproductor de las angiospermas. Los estambres forman el androceo (parte masculina) y el pistilo forma el gineceo (parte femenina).',
  view: { theta: 30, phi: 64, zoom: 3.0 },
  parts: [
    { id: 'petalos', name: 'Pétalos (corola)', info: 'Hojas modificadas y de colores que atraen a los polinizadores.' },
    { id: 'sepalos', name: 'Sépalos (cáliz)', info: 'Hojitas verdes que protegen la flor cuando está en botón.' },
    { id: 'filamento', name: 'Filamento', info: 'Tallito del estambre que sostiene la antera.' },
    { id: 'antera', name: 'Antera', info: 'Parte del estambre donde se forman los granos de polen.' },
    { id: 'estigma', name: 'Estigma', info: 'Extremo pegajoso del pistilo que recibe el polen.' },
    { id: 'estilo', name: 'Estilo', info: 'Tubo por el que crece el tubo polínico hacia el ovario.' },
    { id: 'ovario', name: 'Ovario', info: 'Base del pistilo con los óvulos; tras la fecundación se convierte en fruto.' },
    { id: 'ovulos', name: 'Óvulos', info: 'Contienen el saco embrionario con la oosfera; fecundados, forman las semillas.' },
    { id: 'receptaculo', name: 'Receptáculo', info: 'Ensanchamiento del pedúnculo donde se insertan las piezas florales.' },
    { id: 'pedunculo', name: 'Pedúnculo', info: 'Tallo que une la flor a la planta.' },
    { id: 'polen', name: 'Granos de polen', info: 'Contienen los gametos masculinos; los llevan el viento o los insectos (polinización).' }
  ],
  build(c) {
    const petal = (len, wid, color, cupped) => {
      const g = new THREE.PlaneGeometry(wid, len, 10, 16), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + len / 2, w = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, y) / len * 1.02))) ** .7; p.setXYZ(i, x * w, y, -cupped * (x * x) * 1.5 + Math.sin(y / len * Math.PI) * .15); }
      g.computeVertexNormals(); return c.mesh(g, color, { double: true, rough: .5 });
    };
    for (let i = 0; i < 6; i++) { const pt = petal(2.1, 1.1, 0xe84393, .6); pt.rotation.set(-Math.PI / 2.9, 0, 0); const g = c.group([pt], { at: [0, .3, 0], rot: [0, i * 60, 0] }); if (i === 0 || i === 1) continue; c.add('petalos', g); }
    for (let i = 0; i < 5; i++) { const s = petal(1.1, .55, 0x2e8b57, .4); s.rotation.set(-Math.PI / 1.7, 0, 0); c.add('sepalos', c.group([s], { at: [0, 0, 0], rot: [0, i * 72 + 30, 0] })); }
    c.add('receptaculo', c.sphere(.32, 0x58a65c, { scale: [1, .6, 1] }));
    c.add('pedunculo', c.tube([[0, -.1, 0], [.05, -1.2, .05], [.2, -2.6, .1]], .1, 0x3c8d40));
    c.add('ovario', c.mesh(new THREE.SphereGeometry(.38, 32, 24, Math.PI / 2, Math.PI * 1.5), 0x9acd32, { double: true, scale: [1, 1.2, 1], at: [0, .45, 0] }));
    for (let i = 0; i < 5; i++) c.add('ovulos', c.sphere(.07, 0xfff8dc, { at: [Math.cos(i) * .14, .35 + i * .08, Math.sin(i) * .14] }));
    c.add('estilo', c.tube([[0, .8, 0], [0, 1.4, 0], [0, 2.0, 0]], .06, 0xc5e384));
    c.add('estigma', c.blob(.15, 0xf9e79f, { noise: .3, at: [0, 2.08, 0] }));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2 + .3, top = [Math.cos(a) * .55, 1.75, Math.sin(a) * .55];
      c.add('filamento', c.tube([[Math.cos(a) * .2, .45, Math.sin(a) * .2], [Math.cos(a) * .4, 1.1, Math.sin(a) * .4], top], .025, 0xfdebd0));
      c.add('antera', c.capsule(.07, .18, 0xf1c40f, { at: [top[0], top[1] + .1, top[2]] }));
    }
    const r = c.rand(6); for (let i = 0; i < 12; i++) c.add('polen', c.ico(.04, 0xf7dc6f, { detail: 1, at: [(r() - .5) * 1.4, 1.9 + r() * .6, (r() - .5) * 1.4] }));
  },
  animate(t, api) { (api.parts.get('polen') || []).forEach((o, i) => { o.rotation.y = t + i; o.position.y = o.userData.base.y + ((t * .25 + i * .13) % 1) * .3; }); },
  animateLabel: 'Polen'
});
