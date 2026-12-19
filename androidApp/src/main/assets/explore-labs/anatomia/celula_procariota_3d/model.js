/* Célula procariota (bacteria bacilo) en corte. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['celula_procariota_3d'],
  title: 'Célula procariota (bacteria)',
  subtitle: 'Bacilo en corte · toca una estructura',
  intro: 'Las procariotas no tienen núcleo ni organelos con membrana: su ADN está libre en el nucleoide. Toca una parte para estudiarla.',
  view: { theta: 30, phi: 70, zoom: 3.25 },
  parts: [
    { id: 'capsula', name: 'Cápsula', info: 'Capa externa de polisacáridos que protege a la bacteria de la desecación y del sistema inmune. No todas la tienen.' },
    { id: 'pared', name: 'Pared celular', info: 'Capa rígida de peptidoglucano (mureína) que da forma y evita que la célula estalle. Su grosor separa a las Gram positivas de las Gram negativas.' },
    { id: 'membrana', name: 'Membrana plasmática', info: 'Bicapa lipídica que regula el paso de sustancias. En ella ocurre la respiración, porque no hay mitocondrias.' },
    { id: 'citoplasma', name: 'Citoplasma', info: 'Medio acuoso con enzimas, ribosomas y gránulos de reserva.' },
    { id: 'nucleoide', name: 'Nucleoide (ADN)', info: 'Región donde está el cromosoma bacteriano: una molécula de ADN circular, sin envoltura nuclear.' },
    { id: 'plasmido', name: 'Plásmido', info: 'Pequeño ADN circular extra. Puede llevar genes de resistencia a antibióticos y pasar a otras bacterias.' },
    { id: 'ribosomas', name: 'Ribosomas 70S', info: 'Fabrican proteínas. Son más pequeños (70S) que los de las eucariotas (80S).' },
    { id: 'flagelo', name: 'Flagelo', info: 'Filamento que gira como una hélice para que la bacteria se desplace.' },
    { id: 'pili', name: 'Pili (fimbrias)', info: 'Filamentos cortos para adherirse a superficies; el pilus sexual permite la conjugación (paso de ADN).' },
    { id: 'inclusiones', name: 'Gránulos de reserva', info: 'Depósitos de sustancias de reserva, como glucógeno o polifosfatos.' }
  ],
  build(c) {
    const cutCaps = (r, len, color, o = {}) => {
      const half = len / 2, prof = [];
      for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(.0001, Math.cos(a) * r), -half + Math.sin(a) * r)); }
      for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(.0001, Math.cos(a) * r), half + Math.sin(a) * r)); }
      return c.mesh(new THREE.LatheGeometry(prof, 64, Math.PI / 2, Math.PI * 1.5), color, { double: true, rot: [0, 0, 90], ...o });
    };
    c.add('capsula', cutCaps(1.42, 3.6, 0xbfe7a6, { opacity: .32 }));
    c.add('pared', cutCaps(1.25, 3.6, 0x6fbf73, { rough: .7 }));
    c.add('membrana', cutCaps(1.13, 3.6, 0xf0c26b, { rough: .4 }));
    c.add('citoplasma', cutCaps(1.06, 3.6, 0xfff3d6, { opacity: .3 }));
    // ADN enrollado en el nucleoide
    const pts = []; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2 * 5; pts.push([Math.sin(i * .37) * 1.1, Math.cos(a) * .35 + Math.sin(i * .2) * .1, Math.sin(a) * .35]); }
    c.add('nucleoide', c.tube(pts, .035, 0x3b6fd6, { segs: 600 }));
    const ring = (R, at) => c.torus(R, .025, 0xd6336c, { at });
    c.add('plasmido', ring(.18, [-1.2, -.45, .25]), ring(.14, [1.4, .5, -.3]));
    const r = c.rand(13);
    for (let i = 0; i < 80; i++) { const x = (r() - .5) * 4.4, y = (r() - .5) * 1.7, z = (r() - .5) * 1.7; if (y * y + z * z > 1 || (y < 0 && z > 0)) continue; c.add('ribosomas', c.sphere(.04, 0x2a3f66, { w: 6, h: 5, at: [x * .95, y, z] })); }
    c.add('inclusiones', c.blob(.2, 0xffffff, { noise: .2, at: [1.7, -.3, .2] }), c.blob(.15, 0xf6e7b0, { noise: .2, at: [-1.8, .4, -.3] }));
    // Flagelo helicoidal y pili
    const fp = []; for (let i = 0; i <= 80; i++) { const s = i / 80; fp.push([2.9 + s * 3.8, Math.sin(s * 14) * .28, Math.cos(s * 14) * .28]); }
    c.add('flagelo', c.tube(fp, .04, 0x8a6d3b, { segs: 400 }), c.cyl(.09, .09, .2, 0x5b4321, { at: [2.85, 0, 0], rot: [0, 0, 90] }));
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2, x = -1.6 + (i % 7) * .55, d = Rastro3D.V(0, Math.cos(a), Math.sin(a));
      c.add('pili', c.tube([[x, d.y * 1.25, d.z * 1.25], [x + .05, d.y * 1.75, d.z * 1.75]], .018, 0x9e8b5a, { segs: 6, radial: 6 }));
    }
  },
  animate(t, api) { const f = api.parts.get('flagelo'); if (f) f[0].rotation.x = t * 6; }
});
