/* Geometría del espacio: prisma, pirámide, cilindro, cono y esfera con sus elementos y fórmulas de área y volumen.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
const groups = {};
const S = {
  prisma: { name: 'Prisma', info: 'Dos bases iguales y paralelas (aquí hexágonos) unidas por caras laterales que son paralelogramos (rectángulos si es recto).', fact: 'Área lateral = perímetro de la base × h · Volumen = área de la base × h' },
  piramide: { name: 'Pirámide', info: 'Una base poligonal y caras laterales triangulares que se juntan en el vértice (cúspide).', fact: 'Área lateral = perímetro de la base × apotema ÷ 2 · Volumen = área de la base × h ÷ 3' },
  cilindro: { name: 'Cilindro', info: 'Dos bases circulares iguales y una superficie lateral que, desplegada, es un rectángulo de 2πr por h.', fact: 'Área lateral = 2πrh · Área total = 2πr(h + r) · Volumen = πr²h' },
  cono: { name: 'Cono', info: 'Una base circular y una superficie lateral que termina en el vértice. La generatriz g une el vértice con el borde de la base.', fact: 'g² = h² + r² · Área lateral = πrg · Volumen = πr²h ÷ 3' },
  esfera: { name: 'Esfera', info: 'Todos sus puntos están a la misma distancia (radio) del centro. Al cortarla por el centro se obtiene un círculo máximo.', fact: 'Área = 4πr² · Volumen = 4πr³ ÷ 3' }
};
Rastro3D.start({
  title: 'Geometría del espacio',
  subtitle: 'Sólidos, sus elementos y fórmulas · elige un sólido',
  intro: 'Los sólidos geométricos tienen bases, caras o superficies laterales, aristas y una altura. Con esos elementos se calculan su área y su volumen.',
  view: { theta: 30, phi: 66, zoom: 3.9 },
  guide: window.ESPACIAL_GUIDE,
  explode: false, focus: false,
  animate(t, api) { api.root.rotation.y = t * .3; }, animateLabel: 'Girar', autoplay: false,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT).',
  modes: { label: 'Sólido', initial: 'prisma', items: Object.entries(S).map(([id, s]) => ({ id, name: s.name, title: s.name, info: s.info, fact: s.fact })), onChange(id) { for (const k in groups) groups[k].visible = k === id; } },
  parts: [
    { id: 'base', name: 'Base', info: 'Cara sobre la que se apoya el sólido. Su área (Ab) aparece en la fórmula del volumen.' },
    { id: 'caras_laterales', name: 'Superficie lateral', info: 'Caras o superficie que unen las bases (o la base con el vértice). Su área es el área lateral.' },
    { id: 'aristas', name: 'Aristas', info: 'Segmentos donde se encuentran dos caras. Los cuerpos redondos no tienen aristas rectas.' },
    { id: 'altura', name: 'Altura (h)', info: 'Distancia perpendicular entre las bases, o desde la base hasta el vértice.' },
    { id: 'radio', name: 'Radio (r)', info: 'Distancia del centro de la base (o de la esfera) a su borde.' },
    { id: 'generatriz', name: 'Generatriz (g)', info: 'En el cono, segmento del vértice al borde de la base: g² = h² + r². En el cilindro, coincide con la altura.' }
  ],
  build(c) {
    const blue = 0x8fb4e8, dark = 0x2f5d9a;
    const mk = id => { const g = c.group([]); groups[id] = g; c.root.add(g); return (part, ...o) => { c.add(part, ...o); o.forEach(x => g.add(x)); }; };
    const line = (a, b, color, r = .025) => c.bond(a, b, 1, { color, radius: r });
    const edges = (geo, at = [0, 0, 0]) => { const e = new THREE.EdgesGeometry(geo, 20), p = e.attributes.position, out = []; for (let i = 0; i < p.count; i += 2) out.push(line([p.getX(i) + at[0], p.getY(i) + at[1], p.getZ(i) + at[2]], [p.getX(i + 1) + at[0], p.getY(i + 1) + at[1], p.getZ(i + 1) + at[2]], dark, .022)); return out; };
    const disc = (r, y, n, color) => c.mesh(new THREE.CircleGeometry(r, n), color, { rot: [-90, 0, 0], at: [0, y, 0], double: true, rough: .5 });
    // prisma hexagonal
    let add = mk('prisma'); const pg = new THREE.CylinderGeometry(1.1, 1.1, 2, 6);
    add('caras_laterales', c.mesh(new THREE.CylinderGeometry(1.1, 1.1, 2, 6, 1, true), blue, { opacity: .55, double: true }));
    add('base', disc(1.1, 1, 6, 0x5f8fd6), disc(1.1, -1, 6, 0x5f8fd6)); add('aristas', ...edges(pg)); add('altura', line([0, -1, 0], [0, 1, 0], 0xe5484d));
    // pirámide cuadrada
    add = mk('piramide'); const yg = new THREE.ConeGeometry(1.3, 2.1, 4); yg.rotateY(Math.PI / 4);
    const lat = new THREE.ConeGeometry(1.3, 2.1, 4, 1, true); lat.rotateY(Math.PI / 4);
    add('caras_laterales', c.mesh(lat, 0xf2c48a, { opacity: .6, double: true }));
    const bq = disc(1.3, -1.05, 4, 0xd8a24a); bq.rotation.z = Math.PI / 4; add('base', bq); add('aristas', ...edges(yg)); add('altura', line([0, -1.05, 0], [0, 1.05, 0], 0xe5484d));
    // cilindro
    add = mk('cilindro');
    add('caras_laterales', c.mesh(new THREE.CylinderGeometry(1, 1, 2, 48, 1, true), blue, { opacity: .5, double: true }));
    add('base', disc(1, 1, 48, 0x5f8fd6), disc(1, -1, 48, 0x5f8fd6)); add('altura', line([0, -1, 0], [0, 1, 0], 0xe5484d)); add('radio', line([0, 1, 0], [1, 1, 0], 0x2fb47e, .03));
    add('generatriz', line([0, -1, 1], [0, 1, 1], 0x9b6ad6, .03));
    // cono
    add = mk('cono');
    add('caras_laterales', c.mesh(new THREE.ConeGeometry(1.1, 2.2, 48, 1, true), 0xf2c48a, { opacity: .55, double: true }));
    add('base', disc(1.1, -1.1, 48, 0xd8a24a)); add('altura', line([0, -1.1, 0], [0, 1.1, 0], 0xe5484d)); add('radio', line([0, -1.1, 0], [1.1, -1.1, 0], 0x2fb47e, .03));
    add('generatriz', line([0, 1.1, 0], [1.1, -1.1, 0], 0x9b6ad6, .03));
    // esfera
    add = mk('esfera');
    add('caras_laterales', c.sphere(1.2, blue, { opacity: .45, w: 48, h: 32, double: true }));
    add('base', c.torus(1.2, .025, 0x2f5d9a, { rot: [90, 0, 0], rs: 6, ts: 96 }), c.mesh(new THREE.CircleGeometry(1.2, 64), 0x5f8fd6, { rot: [-90, 0, 0], opacity: .35, double: true }));
    add('radio', line([0, 0, 0], [1.2, 0, 0], 0x2fb47e, .03), c.sphere(.05, 0x2c3e57));
  }
});
})();
