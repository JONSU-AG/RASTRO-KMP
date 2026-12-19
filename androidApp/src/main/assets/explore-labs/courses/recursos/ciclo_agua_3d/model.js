/* Ciclo del agua sobre un paisaje en corte: océano, montaña nevada, río, acuífero y los procesos del ciclo.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
const h = (x, z) => .12 + 1.9 * Math.exp(-((x - 2.4) ** 2) / 1.1 - (z ** 2) / 3) + .25 * Math.exp(-((x - .8) ** 2) / .6);
const drops = [], vapor = [], clouds = [];
Rastro3D.start({
  title: 'Ciclo del agua',
  subtitle: 'El agua cambia de estado y se mueve · toca un proceso',
  intro: 'El Sol calienta el agua: se evapora, se condensa en nubes, cae como lluvia o nieve y vuelve al mar por los ríos o bajo tierra. El ciclo no tiene inicio ni fin.',
  view: { theta: 18, phi: 68, zoom: 2.8 },
  guide: window.AGUA_GUIDE,
  explode: false, focus: false,
  animateLabel: 'Movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT).',
  parts: [
    { id: 'sol', name: 'Sol', info: 'Fuente de energía del ciclo: calienta el agua y la evapora.' },
    { id: 'oceano', name: 'Océano', info: 'Guarda cerca del 97 % del agua de la Tierra (salada). De él sale la mayor parte del vapor.' },
    { id: 'evaporacion', name: 'Evaporación', info: 'El agua líquida pasa a vapor al calentarse. Las sales quedan en el mar: el vapor es agua dulce.' },
    { id: 'transpiracion', name: 'Transpiración', info: 'Las plantas absorben agua por las raíces y la liberan como vapor por las hojas. Junto con la evaporación se llama evapotranspiración.' },
    { id: 'condensacion', name: 'Condensación', info: 'Al subir, el vapor se enfría y se convierte en gotitas o cristales de hielo: así se forman las nubes.' },
    { id: 'precipitacion', name: 'Precipitación', info: 'Cuando las gotas crecen y pesan, caen como lluvia, nieve o granizo.' },
    { id: 'nieve', name: 'Nieve y glaciares', info: 'En las cumbres el agua se acumula como hielo; al derretirse alimenta los ríos (como en los nevados de los Andes).' },
    { id: 'escorrentia', name: 'Escorrentía', info: 'Agua que corre por la superficie: arroyos y ríos que la llevan de vuelta al mar.' },
    { id: 'infiltracion', name: 'Infiltración', info: 'Parte del agua de lluvia entra en el suelo a través de sus poros y grietas.' },
    { id: 'agua_subterranea', name: 'Agua subterránea', info: 'Agua guardada en las rocas porosas (acuíferos). Fluye lentamente y alimenta manantiales, pozos y el mar.' }
  ],
  build(c) {
    const W = 7, D = 3.2;
    // corte del terreno: suelo y acuífero en la cara frontal
    c.deco(c.box(W, .9, D, 0x9c7652, { at: [0, -.45, 0], rough: .95, outline: true }));
    c.add('agua_subterranea', c.box(W - 3, .26, D + .02, 0x5aa5e6, { at: [1.5, -.55, 0], opacity: .85, rough: .3 }));
    // terreno
    const g = new THREE.PlaneGeometry(W - 3, D, 60, 30); g.rotateX(-Math.PI / 2); g.translate(1.5, 0, 0);
    const p = g.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = h(x, z); p.setY(i, y); const cc = new THREE.Color(y > 1.45 ? 0xf4f7fb : y > .5 ? 0x7f9a5a : 0x6f9b52).convertSRGBToLinear(); col.push(cc.r, cc.g, cc.b); }
    g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    const land = c.mesh(g, 0xffffff, { rough: .9 }); land.material.vertexColors = true; c.deco(land);
    c.add('nieve', c.cone(.45, .35, 0xf4f7fb, { at: [2.4, h(2.4, 0) - .05, 0], rough: .6, outline: true }));
    // océano
    c.add('oceano', c.box(3, .7, D, 0x2f6db3, { at: [-2, -.2, 0], rough: .25, opacity: .92 }));
    // sol
    c.add('sol', c.sphere(.45, 0xffcf4a, { glow: 1.1, at: [-3, 3.3, -1.2] }));
    // árboles
    for (const [x, z] of [[.5, .7], [.8, -.4], [1.1, .9], [.3, -.9]]) c.deco(c.group([c.cyl(.03, .04, .2, 0x6b4a2b, { at: [0, .1, 0] }), c.cone(.16, .4, 0x2f6b2a, { at: [0, .38, 0], outline: true })], { at: [x, h(x, z), z] }));
    // flechas onduladas que suben (evaporación y transpiración)
    const wavy = (x, z, y0, y1, part) => { const pts = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push([x + .12 * Math.sin(k * 9), y0 + (y1 - y0) * k, z]); }
      const t = c.tube(pts, .025, 0x6ab8ff, { glow: .3, radial: 6 }), a = c.cone(.07, .18, 0x6ab8ff, { glow: .3, at: pts[16] }); const grp = c.group([t, a]); c.add(part, grp); vapor.push(grp); };
    wavy(-2.6, .4, .2, 2.2, 'evaporacion'); wavy(-1.9, -.3, .2, 2.3, 'evaporacion'); wavy(-1.2, .6, .2, 2.1, 'evaporacion');
    wavy(.8, -.4, .9, 2.1, 'transpiracion');
    // nubes (condensación)
    const R = c.rand(6);
    for (const [x, z] of [[-1.6, 0], [.3, .3], [2, -.2]]) {
      const cl = c.group([...Array(5)].map((_, i) => c.blob(.3 + R() * .15, 0xffffff, { noise: .2, seed: 10 + i, at: [(i - 2) * .28, (R() - .5) * .12, (R() - .5) * .3], rough: 1 })), { at: [x, 2.7, z] });
      c.add('condensacion', cl); clouds.push(cl);
    }
    // lluvia sobre la montaña
    for (let i = 0; i < 40; i++) { const d = c.cyl(.012, .012, .2, 0x6ab8ff, { segs: 4, at: [1.5 + R() * 1.2, 1.5 + R() * 1.1, -.6 + R() * 1.2] }); d.userData.y0 = d.position.y; d.userData.k = R(); c.add('precipitacion', d); drops.push(d); }
    // río (escorrentía)
    const river = []; for (let i = 0; i <= 20; i++) { const k = i / 20, x = 2.1 - k * 2.6, z = .9 * Math.sin(k * 3) * .4; river.push([x, h(x, z) + .03, z]); }
    c.add('escorrentia', c.tube(river, .07, 0x3c8fe0, { radial: 8, glow: .15, r: t => .7 + t * .5 }));
    // infiltración: flechas hacia abajo en la cara frontal
    for (const x of [1.0, 1.6]) c.add('infiltracion', c.group([c.cyl(.025, .025, .42, 0x1d5fa0, { at: [x, -.12, D / 2 + .03] }), c.cone(.06, .14, 0x1d5fa0, { at: [x, -.38, D / 2 + .03], rot: [180, 0, 0] })]));
    // flujo subterráneo hacia el mar
    c.add('agua_subterranea', c.cone(.07, .2, 0x1d5fa0, { at: [-.35, -.55, D / 2 + .03], rot: [0, 0, 90] }));
  },
  animate(t) {
    drops.forEach(d => { const k = (t * .9 + d.userData.k) % 1; d.position.y = d.userData.y0 - k * 1.0; });
    clouds.forEach((cl, i) => { cl.position.x += Math.sin(t * .3 + i) * .002; });
    vapor.forEach((v, i) => { v.position.y = .08 * Math.sin(t * 1.5 + i); });
  }
});
})();
