/* Transferencia de calor: conducción (barra metálica), convección (agua en una olla) y radiación (fuente que irradia).
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
let bar = null; const water = [], waves = [], flames = [];
Rastro3D.start({
  title: 'Transferencia de calor',
  subtitle: 'Conducción, convección y radiación · toca una parte',
  intro: 'El calor es energía que pasa de un cuerpo caliente a uno más frío. Viaja de tres maneras: por contacto (conducción), con el movimiento de un fluido (convección) o como ondas electromagnéticas (radiación).',
  view: { theta: 0, phi: 72, zoom: 2.7 },
  guide: window.CALOR_GUIDE,
  explode: false, focus: false,
  animateLabel: 'Movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT).',
  parts: [
    { id: 'barra_metalica', name: 'Barra metálica (conducción)', info: 'Las partículas del extremo caliente vibran más y pasan esa energía a sus vecinas, sin desplazarse. Los metales conducen bien; la madera o el plástico, mal (aislantes).', fact: 'Por eso el mango de una olla se hace de un material aislante.' },
    { id: 'llamas', name: 'Fuente de calor', info: 'Entrega energía al cuerpo que está en contacto con ella.' },
    { id: 'recipiente', name: 'Agua en el recipiente', info: 'Un fluido (líquido o gas) puede transportar calor moviéndose.' },
    { id: 'corrientes_conveccion', name: 'Corrientes de convección', info: 'El agua caliente del fondo se dilata, se vuelve menos densa y sube; la fría, más densa, baja. Se forma una corriente circular.', fact: 'Así se forman los vientos y las corrientes en el manto terrestre.' },
    { id: 'fuente_radiante', name: 'Fuente que irradia', info: 'Todo cuerpo caliente emite radiación (sobre todo infrarroja). El Sol nos calienta así.' },
    { id: 'ondas_radiacion', name: 'Radiación', info: 'Ondas electromagnéticas que no necesitan un medio: atraviesan el vacío del espacio.', fact: 'Los colores oscuros absorben más radiación; los claros la reflejan.' },
    { id: 'objeto_calentado', name: 'Objeto que se calienta', info: 'Absorbe la radiación y aumenta su temperatura aunque no toque la fuente.' }
  ],
  build(c) {
    const flame = at => { const f = c.group([c.cone(.16, .45, 0xff8a3d, { glow: 1, at: [0, .22, 0] }), c.cone(.08, .28, 0xffd36e, { glow: 1.2, at: [0, .16, 0] })], { at }); flames.push(f); return f; };
    c.deco(c.box(8.4, .12, 2, 0x55667a, { at: [0, -1.2, 0], rough: .8, outline: true }));
    // conducción: barra con degradado de temperatura (rojo → azul)
    const g = new THREE.CylinderGeometry(.12, .12, 2.4, 24, 30); g.rotateZ(Math.PI / 2);
    const p = g.attributes.position, col = [], hot = new THREE.Color(0xe5484d), mid = new THREE.Color(0xf2a400), cold = new THREE.Color(0x5b8def);
    for (let i = 0; i < p.count; i++) { const k = (p.getX(i) + 1.2) / 2.4, cc = k < .5 ? hot.clone().lerp(mid, k * 2) : mid.clone().lerp(cold, (k - .5) * 2); cc.convertSRGBToLinear(); col.push(cc.r, cc.g, cc.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    bar = c.mesh(g, 0xffffff, { at: [-2.8, .3, 0], metal: .5, rough: .35, outline: true }); bar.material.vertexColors = true; c.add('barra_metalica', bar);
    c.deco(c.cyl(.03, .03, 1.2, 0x55667a, { at: [-1.7, -.6, 0] }));
    c.add('llamas', flame([-3.9, -.4, 0]), flame([0, -1.12, 0]));
    // convección: olla de vidrio con agua y partículas en circuito
    c.add('recipiente', c.cyl(.9, .9, 1.6, 0xd9e6f2, { open: true, opacity: .35, double: true, at: [0, -.2, 0] }), c.cyl(.86, .86, 1.3, 0x5aa5e6, { opacity: .35, at: [0, -.35, 0] }));
    for (let i = 0; i < 18; i++) { const s = c.sphere(.06, 0xe5484d, { glow: .4, w: 12, h: 8 }); s.userData.k = i / 18; s.userData.side = i % 2 ? 1 : -1; c.add('corrientes_conveccion', s); water.push(s); }
    // radiación: fuente brillante, ondas y objeto
    c.add('fuente_radiante', c.sphere(.45, 0xff7a2a, { glow: 1.2, at: [2.4, 1.0, 0] }));
    for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 30; k++) { const s = k / 30; pts.push([2.6 + s * 1.0, .75 - s * 1.2 + i * .25 - .25, .12 * Math.sin(s * 18)]); } const w = c.tube(pts, .025, 0xe5484d, { glow: .6, radial: 6 }); c.add('ondas_radiacion', w); waves.push(w); }
    c.add('objeto_calentado', c.box(.8, .5, .8, 0x7a4a32, { at: [3.8, -.9, 0], rough: .8, outline: true }));
  },
  animate(t) {
    water.forEach(s => { const a = (t * .5 + s.userData.k) * Math.PI * 2, x = s.userData.side * (.45 + .3 * Math.cos(a)), y = -.35 + .55 * Math.sin(a);
      s.position.set(x, y, .2 * Math.sin(a * 2)); const hot = Math.cos(a) * s.userData.side < 0 ? 1 : 0; s.material.color.setHex(Math.sin(a) < 0 || hot ? 0xe5484d : 0x5b8def); });
    flames.forEach((f, i) => { f.scale.y = 1 + .15 * Math.sin(t * 9 + i); });
    waves.forEach((w, i) => { w.material.emissiveIntensity = .3 + .5 * Math.max(0, Math.sin(t * 3 - i)); });
  }
});
})();
