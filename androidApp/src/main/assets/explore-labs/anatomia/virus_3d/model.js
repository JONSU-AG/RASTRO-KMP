/* Virus envuelto (tipo gripe) en corte. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['virus_3d'],
  title: 'Estructura de un virus',
  subtitle: 'Virus envuelto en corte · toca una parte',
  intro: 'Los virus no son células: son ácido nucleico protegido por una cápside de proteínas. Solo se multiplican dentro de una célula huésped.',
  view: { theta: 35, phi: 70, zoom: 3.25 },
  parts: [
    { id: 'envoltura', name: 'Envoltura lipídica', info: 'Membrana que el virus toma de la célula huésped al salir. No todos los virus la tienen.' },
    { id: 'espiculas', name: 'Espículas (glucoproteínas)', info: 'Proteínas que se unen a receptores de la célula huésped para entrar en ella.' },
    { id: 'capside', name: 'Cápside', info: 'Cubierta de proteínas (capsómeros) que protege el material genético.' },
    { id: 'genoma', name: 'Ácido nucleico', info: 'ADN o ARN (nunca ambos): contiene la información para fabricar nuevos virus.' },
    { id: 'matriz', name: 'Proteína de matriz', info: 'Capa que une la envoltura con la cápside y da estabilidad.' }
  ],
  build(c) {
    const cut = (r, color, o) => c.mesh(new THREE.SphereGeometry(r, 64, 40, 0, Math.PI * 1.5), color, { double: true, rot: [0, 180, 0], ...o });
    c.add('envoltura', cut(2, 0xf0b27a, { rough: .6 }));
    c.add('matriz', cut(1.86, 0xd35400, { opacity: .6 }));
    const cap = new THREE.IcosahedronGeometry(1.4, 1); c.add('capside', c.mesh(cap, 0x5dade2, { flat: true, rough: .5 }));
    const pts = []; for (let i = 0; i < 80; i++) { const a = i * .5; pts.push([Math.cos(a) * .7 * Math.sin(i * .07), (i / 80 - .5) * 1.6, Math.sin(a) * .7 * Math.sin(i * .07)]); }
    c.add('genoma', c.tube(pts, .05, 0xe74c3c, { segs: 500 }));
    const r = c.rand(17), sp = [], heads = [[], []];
    for (let i = 0; i < 70; i++) {
      const th = r() * Math.PI * 2, ph = Math.acos(2 * r() - 1), n = Rastro3D.V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      if (n.x > .2 && n.z > .2) continue;
      const g = c.group(); g.add(c.cyl(.03, .03, .45, 0x7d3c98, { at: [0, .22, 0], segs: 6 }));
      const h = c.group(); h.add(c.sphere(.08, 0, { at: [0, .46, 0], w: 10, h: 8 }));
      g.position.copy(n.clone().multiplyScalar(2)); g.quaternion.setFromUnitVectors(Rastro3D.V(0, 1, 0), n); h.position.copy(g.position); h.quaternion.copy(g.quaternion); sp.push(g); heads[i % 2].push(h);
    }
    c.add('espiculas', c.merge(sp, 0x7d3c98), c.merge(heads[0], 0x27ae60), c.merge(heads[1], 0x8e44ad));
  },
  animate(t, api) { api.root.rotation.y = t * .25; },
  animateLabel: 'Girar'
});
