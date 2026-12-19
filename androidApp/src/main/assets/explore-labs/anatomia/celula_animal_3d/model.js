/* Célula animal en corte: organelos señalados. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  title: 'Célula animal',
  subtitle: 'Corte de la célula · toca un nombre o un organelo',
  intro: 'Una célula eucariota animal: el núcleo guarda el ADN y los organelos se reparten el trabajo. Toca una parte para saber qué hace.',
  view: { theta: 40, phi: 66, zoom: 3.38 },
  guide: window.CELULA_ANIMAL_GUIDE,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Formas y colores simplificados para estudiar; no están a escala.',
  parts: [
    { id: 'membrana', name: 'Membrana plasmática', info: 'Bicapa de fosfolípidos con proteínas que rodea la célula y controla qué entra y qué sale (permeabilidad selectiva).' },
    { id: 'citoplasma', name: 'Citoplasma', info: 'Medio acuoso (citosol) donde flotan los organelos y ocurren muchas reacciones, como la glucólisis.' },
    { id: 'nucleo', name: 'Núcleo', info: 'Contiene el ADN (cromatina) y dirige la actividad de la célula. Lo rodea la envoltura nuclear doble con poros.' },
    { id: 'nucleolo', name: 'Nucléolo', info: 'Zona densa del núcleo donde se fabrican las subunidades de los ribosomas (ARN ribosómico).' },
    { id: 'poros', name: 'Poros nucleares', info: 'Canales de la envoltura nuclear por los que salen los ARN y entran las proteínas.' },
    { id: 'rer', name: 'Retículo endoplasmático rugoso', info: 'Sacos aplanados unidos a la envoltura nuclear y cubiertos de ribosomas: sintetiza proteínas para exportar o para membranas.' },
    { id: 'rel', name: 'Retículo endoplasmático liso', info: 'Red de túbulos sin ribosomas: fabrica lípidos y ayuda a eliminar sustancias tóxicas.' },
    { id: 'golgi', name: 'Aparato de Golgi', info: 'Pila de cisternas que modifica, empaqueta y distribuye proteínas y lípidos en vesículas.' },
    { id: 'mitocondria', name: 'Mitocondrias', info: 'Realizan la respiración celular aeróbica y producen la mayor parte del ATP. Tienen ADN propio.' },
    { id: 'lisosoma', name: 'Lisosomas', info: 'Vesículas con enzimas digestivas que degradan moléculas, organelos viejos y partículas ingeridas.' },
    { id: 'vesicula', name: 'Vesículas', info: 'Pequeños sacos que transportan sustancias entre el Golgi, la membrana y otros organelos.' },
    { id: 'centriolos', name: 'Centriolos', info: 'Par de cilindros perpendiculares (centrosoma) que organizan el huso durante la división celular. Típicos de la célula animal.' },
    { id: 'ribosomas', name: 'Ribosomas libres', info: 'Fabrican proteínas que se quedan en el citoplasma. No tienen membrana.' },
    { id: 'citoesqueleto', name: 'Citoesqueleto', info: 'Red de filamentos y microtúbulos que da forma a la célula y sirve de «rieles» para mover organelos.' }
  ],
  build(c) {
    const cut = (r, color, o = {}) => c.mesh(new THREE.SphereGeometry(r, 72, 54, 0, Math.PI * 1.5), color, { double: true, rot: [0, 180, 0], ...o });
    c.add('membrana', cut(3.05, 0x9ed0ff, { opacity: .5, rough: .3 }));
    c.add('citoplasma', cut(2.98, 0xf3e6c8, { opacity: .22, rough: .9 }));
    // Núcleo con envoltura doble, nucléolo, cromatina y poros
    c.add('nucleo', cut(1.05, 0x7b5cd6, { opacity: .85, rough: .4 }), cut(.98, 0xb9a3ff, { opacity: .5 }));
    for (let i = 0; i < 9; i++) {
      const pts = []; const r = c.rand(31 + i);
      for (let k = 0; k < 7; k++) pts.push([(r() - .5) * 1.4, (r() - .5) * 1.4, (r() - .5) * 1.4].map(v => v * .9));
      c.add('nucleo', c.tube(pts, .025, 0x4b2fa8));
    }
    c.add('nucleolo', c.blob(.32, 0x3a1f7a, { noise: .2, at: [.25, .15, .2] }));
    const poreR = c.rand(5);
    for (let i = 0; i < 26; i++) {
      const th = poreR() * Math.PI * 2, ph = Math.acos(2 * poreR() - 1), n = Rastro3D.V(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      if (n.x > 0 && n.z > 0) continue;
      const t = c.torus(.06, .02, 0xffd36e, { at: [n.x * 1.06, n.y * 1.06, n.z * 1.06] }); t.lookAt(n.x * 3, n.y * 3, n.z * 3); c.add('poros', t);
    }
    // RER: láminas curvas alrededor del núcleo con ribosomas
    const rib = c.rand(9);
    for (let i = 0; i < 4; i++) {
      const R = 1.3 + i * .18, sheet = c.torus(R, .045, 0x4aa3df, { arc: Math.PI * 1.1, rot: [90, 0, 150 + i * 6], at: [0, -.05 * i, 0] });
      sheet.scale.set(1, 1, 2.2); c.add('rer', sheet);
      const dots = []; for (let k = 0; k < 26; k++) { const a = (150 + i * 6) * Math.PI / 180 + rib() * Math.PI * 1.1; dots.push(c.sphere(.032, 0x1b4f80, { w: 8, h: 6, at: [Math.cos(a) * R, -.05 * i + (rib() - .5) * .2, -Math.sin(a) * R] })); }
      c.add('rer', c.merge(dots, 0x1b4f80));
    }
    // REL: túbulos ondulados
    for (let i = 0; i < 4; i++) {
      const pts = []; for (let k = 0; k < 8; k++) pts.push([-1.6 - Math.sin(k + i) * .25, -1.2 + k * .22, -.6 + Math.cos(k * 1.3 + i) * .35 + i * .18]);
      c.add('rel', c.tube(pts, .05, 0x7fd1c7));
    }
    // Golgi: cisternas apiladas y curvas
    for (let i = 0; i < 6; i++) {
      const cis = c.torus(.62 - i * .05, .07, 0xf2a14b, { arc: Math.PI * .85, at: [.2, 1.55 + i * .17, -1.0], rot: [90, 0, 200] });
      cis.scale.set(1, 1, .5); c.add('golgi', cis);
    }
    c.many(i => c.add('vesicula', c.sphere(.08, 0xffc37a)), [[.9, 2.0, -.6], [.6, 2.4, -.4], [-.2, 2.2, -.9], [1.2, 1.4, -1.4], [-1.4, .9, -1.9], [.5, -2.2, -1.3]]);
    // Mitocondrias con crestas
    const mito = (x, y, z, ry, rz) => {
      const g = c.group([], { at: [x, y, z], rot: [0, ry, rz] });
      g.add(c.capsule(.2, .55, 0xe8604c, { rough: .45 }));
      for (let k = -2; k <= 2; k++) g.add(c.torus(.17, .022, 0xffb3a1, { at: [0, k * .12, 0], rot: [90, 0, 0], scale: [1, 1, .4] }));
      return g;
    };
    [[-1.3, -1.6, .6, 20, 60], [1.6, -.8, -1.2, 70, 20], [-.6, 1.9, .8, 10, 100], [1.0, .6, -1.9, 40, 140], [-2.0, .4, -.9, 90, 30]].forEach(p => c.add('mitocondria', mito(...p)));
    c.many(i => c.add('lisosoma', c.blob(.16, 0x9b59b6, { noise: .1, seed: i })), [[-1.9, -.6, .3], [.9, -1.9, .2], [-.4, -2.1, -.9], [2.1, .9, -.4]]);
    // Centriolos perpendiculares
    const cen = c.group([], { at: [-.9, 1.25, -.6] });
    const tri = rot => { const g = c.group([], { rot }); for (let k = 0; k < 9; k++) { const a = k / 9 * Math.PI * 2; g.add(c.cyl(.025, .025, .42, 0x2ecc71, { segs: 8, at: [Math.cos(a) * .1, 0, Math.sin(a) * .1] })); } return g; };
    cen.add(tri([0, 0, 0]), tri([90, 0, 0])); cen.children[1].position.set(.22, 0, 0); c.add('centriolos', cen);
    const fr = c.rand(77);
    const ribs = []; for (let i = 0; i < 90; i++) { const r = 1.3 + fr() * 1.5, th = fr() * Math.PI * 2, y = (fr() - .5) * 4; if (Math.cos(th) > 0 && Math.sin(th) > 0) continue; ribs.push(c.sphere(.028, 0x24476b, { w: 6, h: 5, at: [Math.cos(th) * r * .9, y * .6, Math.sin(th) * r * .9] })); }
    c.add('ribosomas', c.merge(ribs, 0x24476b));
    for (let i = 0; i < 10; i++) { const p = []; for (let k = 0; k < 5; k++) p.push([(fr() - .5) * 4.6, (fr() - .5) * 4.6, (fr() - .5) * 4.6].map(v => Math.max(-2.6, Math.min(2.6, v)))); c.add('citoesqueleto', c.tube(p, .012, 0xb8c4d6, { opacity: .7 })); }
  },
  animate(t, api) {
    const v = api.parts.get('vesicula'); if (v) v.forEach((o, i) => { o.scale.setScalar(1 + Math.sin(t * 2 + i) * .18); });
    const m = api.parts.get('mitocondria'); if (m) m.forEach((o, i) => { o.rotation.x = Math.sin(t * .7 + i) * .12; });
  },
  animateLabel: 'Movimiento'
});
