/* Geometría molecular según la teoría RPECV (VSEPR): los pares de electrones del átomo central se alejan lo más posible.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
const t = 1 / Math.sqrt(3), D = 1.35;
const S = {
  lineal: { c: 'C', l: 'O', order: 2, dirs: [[1, 0, 0], [-1, 0, 0]], lp: [], name: 'Lineal', title: 'Lineal · AX₂ · CO₂', info: 'Dos grupos de electrones alrededor del átomo central se colocan en lados opuestos: 180°. Ejemplo: dióxido de carbono (O=C=O).', fact: 'Hibridación sp.' },
  angular: { c: 'O', l: 'H', dirs: [[Math.sin(.911), -Math.cos(.911), 0], [-Math.sin(.911), -Math.cos(.911), 0]], lp: [[.55, .6, .58], [-.55, .6, -.58]], name: 'Angular', title: 'Angular · AX₂E₂ · H₂O', info: 'Cuatro grupos (2 enlaces y 2 pares libres). Los pares libres empujan más que los enlaces y cierran el ángulo a 104,5°. Ejemplo: agua.', fact: 'Hibridación sp³. Por su forma angular el agua es polar.' },
  trigonal: { c: 'B', l: 'F', dirs: [0, 1, 2].map(k => [Math.cos(k * 2.0944), Math.sin(k * 2.0944), 0]), lp: [], name: 'Trigonal plana', title: 'Trigonal plana · AX₃ · BF₃', info: 'Tres grupos en un mismo plano, separados 120°. Ejemplo: trifluoruro de boro.', fact: 'Hibridación sp².' },
  piramidal: { c: 'N', l: 'H', dirs: [0, 1, 2].map(k => [.94 * Math.cos(k * 2.0944), -.34, .94 * Math.sin(k * 2.0944)]), lp: [[0, 1, 0]], name: 'Piramidal', title: 'Piramidal trigonal · AX₃E · NH₃', info: 'Cuatro grupos (3 enlaces y 1 par libre). El par libre ocupa la punta y empuja a los enlaces hacia abajo: 107°. Ejemplo: amoníaco.', fact: 'Hibridación sp³.' },
  tetraedrica: { c: 'C', l: 'H', dirs: [[t, t, t], [-t, -t, t], [-t, t, -t], [t, -t, -t]], lp: [], name: 'Tetraédrica', title: 'Tetraédrica · AX₄ · CH₄', info: 'Cuatro enlaces dirigidos a los vértices de un tetraedro: 109,5°. Ejemplo: metano.', fact: 'Hibridación sp³.' },
  bipiramidal: { c: 'P', l: 'Cl', dirs: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-.5, 0, .866], [-.5, 0, -.866]], lp: [], second: 2, name: 'Bipiramidal trigonal', title: 'Bipiramidal trigonal · AX₅ · PCl₅', info: 'Cinco enlaces: tres en el ecuador a 120° y dos en el eje, a 90° de ellos. Ejemplo: pentacloruro de fósforo.', fact: 'Hibridación sp³d.' },
  octaedrica: { c: 'S', l: 'F', dirs: [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], lp: [], second: 2, name: 'Octaédrica', title: 'Octaédrica · AX₆ · SF₆', info: 'Seis enlaces hacia los vértices de un octaedro, todos a 90° de sus vecinos. Ejemplo: hexafluoruro de azufre.', fact: 'Hibridación sp³d².' }
};
const groups = {};
Rastro3D.start({
  title: 'Geometría molecular (RPECV)',
  subtitle: 'Forma de las moléculas · elige una',
  intro: 'Según la teoría de repulsión de pares electrónicos de valencia (RPECV), los pares de electrones del átomo central —enlaces y pares libres— se separan lo más posible. Eso decide la forma y los ángulos.',
  view: { theta: 25, phi: 72, zoom: 3.6 },
  guide: window.MOLECULAR_GUIDE,
  explode: false, focus: false,
  animate(t, api) { api.root.rotation.y = t * .3; }, animateLabel: 'Girar', autoplay: false,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Colores de los átomos según la convención CPK.',
  modes: { label: 'Forma', initial: 'piramidal', items: Object.entries(S).map(([id, s]) => ({ id, name: s.name, title: s.title, info: s.info, fact: s.fact })), onChange(id) { for (const k in groups) groups[k].visible = k === id; } },
  parts: [
    { id: 'atomo_central', name: 'Átomo central', info: 'Átomo al que se unen los demás. Sus pares de electrones de valencia (enlazantes y libres) deciden la forma.' },
    { id: 'atomos_enlazados', name: 'Átomos enlazados', info: 'Átomos unidos al central. La forma de la molécula se nombra por la posición de estos átomos, no de los pares libres.' },
    { id: 'enlaces', name: 'Enlaces', info: 'Pares de electrones compartidos. Un enlace doble o triple cuenta como un solo grupo en la RPECV.' },
    { id: 'pares_libres', name: 'Pares libres', info: 'Pares de electrones que no forman enlace. Ocupan más espacio que un enlace y cierran los ángulos (por eso el agua tiene 104,5° y no 109,5°).' },
    { id: 'angulo', name: 'Ángulo de enlace', info: 'Ángulo entre dos enlaces que salen del átomo central.' }
  ],
  build(c) {
    for (const [id, s] of Object.entries(S)) {
      const g = c.group([]); groups[id] = g; c.root.add(g);
      const add = (part, o) => { c.add(part, o); g.add(o); };
      add('atomo_central', c.atom(s.c, [0, 0, 0], { r: .36 }));
      const ends = s.dirs.map(d => { const v = new THREE.Vector3(...d).normalize().multiplyScalar(D); return [v.x, v.y, v.z]; });
      ends.forEach(e => { add('atomos_enlazados', c.atom(s.l, e)); add('enlaces', c.bond([0, 0, 0], e, s.order || 1)); });
      s.lp.forEach(d => add('pares_libres', c.lobe([0, 0, 0], d, { dist: .78, glow: .35, opacity: .6 })));
      // arco del ángulo entre dos enlaces vecinos
      const a = new THREE.Vector3(...ends[0]).normalize(), b = new THREE.Vector3(...ends[s.second || 1]).normalize(), pts = [];
      const ax = a.clone().cross(b); if (ax.length() < 1e-3) ax.set(0, 0, 1); ax.normalize();
      const tot = a.angleTo(b) || Math.PI;
      for (let i = 0; i <= 24; i++) pts.push(a.clone().applyAxisAngle(ax, tot * i / 24).multiplyScalar(.72));
      add('angulo', c.tube(pts, .022, 0xf2b400, { glow: .4, segs: 48, radial: 8 }));
    }
  }
});
})();
