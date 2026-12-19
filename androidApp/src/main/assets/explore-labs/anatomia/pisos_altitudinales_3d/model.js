/* Las 8 regiones naturales del Perú (Javier Pulgar Vidal) en un corte de la cordillera. Modelo procedimental RASTRO (MIT). */
(() => {
const KM = .55;                       // 1 km de altitud = 0,55 unidades
const DEPTH = 2.4;
// Perfil oeste → este (en km de altitud) de la costa a la selva baja.
const prof = x => {
  const pts = [[-4.6, 0], [-3.2, .5], [-2.2, 1.6], [-1.3, 3.1], [-.75, 4.2], [-.35, 4.9], [0, 6.2], [.35, 4.9], [.9, 4.1], [1.5, 2.6], [2.2, 1.4], [3.0, .8], [3.8, .38], [5, .2], [6.4, .12]];
  if (x <= pts[0][0]) return 0; if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], t = (x - x0) / (x1 - x0), s = t * t * (3 - 2 * t); return y0 + (y1 - y0) * s; }
};
const rough = x => Math.sin(x * 7.3) * .05 + Math.sin(x * 13.1 + 1) * .03;
const alt = x => Math.max(0, prof(x) + (prof(x) > .3 ? rough(x) : 0));
// [id, nombre, desde km, hasta km, lado (-1 oeste, 1 este, 0 ambos), color]
const BANDS = [
  ['chala', 'Chala o Costa (0 – 500 m)', 0, .5, -1, 0xe9d18f, 'Clima cálido y seco, desiertos y valles. Cultivos: algodón, caña de azúcar, vid, arroz. Ciudades como Lima y Trujillo.'],
  ['yunga', 'Yunga marítima (500 – 2300 m)', .5, 2.3, -1, 0xc8a46a, 'Valles estrechos y soleados de la vertiente occidental. Frutales: chirimoya, palta, lúcuma. Ejemplo: Chosica.'],
  ['quechua', 'Quechua (2300 – 3500 m)', 2.3, 3.5, 0, 0x8fb35a, 'Clima templado, la región más poblada de los Andes. Cultivos: maíz, trigo, habas. Ejemplos: Arequipa, Cusco, Huancayo.'],
  ['suni', 'Suni o Jalca (3500 – 4000 m)', 3.5, 4.0, 0, 0x7b9a4d, 'Frío y relieve escarpado. Tubérculos andinos: papa, oca, olluco, mashua; quinua y cañihua. Ejemplo: Puno.'],
  ['puna', 'Puna (4000 – 4800 m)', 4.0, 4.8, 0, 0xb5a26a, 'Mesetas frías con ichu. Ganadería de camélidos: llama, alpaca y vicuña. Ejemplos: Junín, Cerro de Pasco.'],
  ['janca', 'Janca o Cordillera (4800 – 6768 m)', 4.8, 7, 0, 0xf4f6f8, 'Nieves perpetuas, glaciares y roca. Hogar del cóndor. Punto más alto: el Huascarán (6768 m).'],
  ['yunga_f', 'Yunga fluvial (1000 – 2300 m)', 1.0, 2.3, 1, 0x4f9a55, 'Valles de la vertiente oriental, húmedos y con neblina. Cultivos: coca, frutales.'],
  ['rupa', 'Rupa Rupa o Selva Alta (400 – 1000 m)', .4, 1.0, 1, 0x2f8a4a, 'La región más lluviosa del Perú, con pongos y cataratas. Cultivos: café, cacao, té. Ejemplos: Tingo María, Quillabamba.'],
  ['omagua', 'Omagua o Selva Baja (80 – 400 m)', .08, .4, 1, 0x1f6e3a, 'Llanura amazónica con ríos caudalosos y bosque tropical. Recursos: madera, castaña, petróleo. Ejemplo: Iquitos.']
];
const PEAK = 0;
Rastro3D.start({
  guide: (window.GUIDES || {})['pisos_altitudinales_3d'],
  title: 'Las 8 regiones naturales del Perú',
  subtitle: 'Corte de oeste a este · toca un piso altitudinal',
  intro: 'Javier Pulgar Vidal (1941) dividió el Perú en 8 regiones según la altitud, el clima, la flora y la fauna. Del mar a la cumbre y de la cumbre a la selva.',
  view: { theta: 8, phi: 76, zoom: 3.4 },
  explode: false,
  parts: [
    ...BANDS.map(b => ({ id: b[0], name: b[1], info: b[6] })),
    { id: 'mar', name: 'Océano Pacífico (Mar de Grau)', info: 'Al oeste. La fría corriente de Humboldt hace que la costa sea desértica y el mar muy rico en peces.' },
    { id: 'rio', name: 'Ríos amazónicos', info: 'Nacen en los Andes y bajan hacia el este para formar el Amazonas.' }
  ],
  build(c) {
    const band = ([id, , y1, y2, side, color]) => {
      const lo = side === 1 ? PEAK : -4.6, hi = side === -1 ? PEAK : 6.4, pieces = [];
      // Cada lado de la cumbre es un trozo continuo: se dibuja la parte del terreno entre las dos altitudes.
      for (const [a, b] of side === 0 ? [[lo, PEAK], [PEAK, hi]] : [[lo, hi]]) {
        const top = []; let started = false;
        for (let i = 0; i <= 260; i++) { const x = a + (b - a) * i / 260, h = alt(x); if (h > y1) { top.push([x, Math.min(h, y2)]); started = true; } else if (started) break; }
        if (top.length < 2) continue;
        const s = new THREE.Shape(); s.moveTo(top[0][0], y1 * KM); top.forEach(([x, y]) => s.lineTo(x, y * KM)); s.lineTo(top[top.length - 1][0], y1 * KM); s.closePath();
        const g = new THREE.ExtrudeGeometry(s, { depth: DEPTH, bevelEnabled: false, steps: 1 }); g.translate(0, 0, -DEPTH / 2);
        pieces.push(c.mesh(g, color, { rough: .85 }));
      }
      c.add(id, ...pieces);
    };
    BANDS.forEach(band);
    // Base de roca bajo el terreno
    const base = new THREE.Shape(); base.moveTo(-4.6, 0); base.lineTo(6.4, 0); base.lineTo(6.4, -.5); base.lineTo(-4.6, -.5); base.closePath();
    const bg = new THREE.ExtrudeGeometry(base, { depth: DEPTH, bevelEnabled: false }); bg.translate(0, 0, -DEPTH / 2); c.deco(c.mesh(bg, 0x8a6d55, { rough: .9 }));
    c.add('mar', c.box(2.2, .5, DEPTH, 0x2e86de, { opacity: .7, at: [-5.7, -.25, 0] }));
    c.add('rio', c.tube([[2.4, alt(2.4) * KM + .02, -1.15], [3.4, alt(3.4) * KM + .02, -.4], [4.6, alt(4.6) * KM + .02, .3], [6.3, alt(6.3) * KM + .02, 1.15]], .05, 0x3498db, { segs: 60 }));
    // Marcas de altitud a la izquierda (regla)
    const ruler = c.group(); c.deco(ruler);
    for (const km of [0, 1, 2, 3, 4, 5, 6]) ruler.add(c.box(.18, .015, .015, 0x5d4e40, { at: [-6.95, km * KM, DEPTH / 2] }));
    ruler.add(c.box(.02, 6 * KM, .02, 0x5d4e40, { at: [-7.0, 3 * KM, DEPTH / 2] }));
    // Nieve en la cumbre y árboles en la selva para orientar
    const tr = c.rand(5), trees = [];
    for (let i = 0; i < 70; i++) { const x = 1.2 + tr() * 5, z = (tr() - .5) * DEPTH * .9, h = alt(x) * KM; if (alt(x) < 2.3) trees.push(c.cone(.09, .26, 0x1e5631, { at: [x, h + .13, z], segs: 6 })); }
    if (trees.length) c.deco(c.merge(trees, 0x1e5631));
  },
  labels: true
});
})();
