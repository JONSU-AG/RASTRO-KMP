/* Estructura interna de la Tierra: esfera con un cuarto recortado que deja ver capas y discontinuidades.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Rehecho a partir de la idea del recurso anterior. */
(() => {
const CUT0 = Math.PI / 2, CUT_LEN = Math.PI * 1.5;
// radios (superficie = 3). Proporcionales a los reales salvo corteza y litosfera, engrosadas para poder verlas.
const R = 3, RAD = { corteza: 1, litosfera: .955, astenosfera: .925, manto: .86, nucleo_externo: .546, nucleo_interno: .19 };
Rastro3D.start({
  title: 'Estructura interna de la Tierra',
  subtitle: 'Capas y discontinuidades · toca una capa',
  intro: 'La Tierra está formada por capas de distinta composición y estado: corteza, manto y núcleo. Las separan discontinuidades, donde las ondas sísmicas cambian de velocidad. Radio medio: 6371 km.',
  view: { theta: 22, phi: 72, zoom: 3.9 },
  guide: window.TIERRA_GUIDE,
  explode: false,
  animate(t, api) { api.root.rotation.y = t * .25; },
  animateLabel: 'Girar',
  autoplay: false,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Corteza y litosfera engrosadas para poder verlas; el resto, proporcional.',
  parts: [
    { id: 'corteza', name: 'Corteza', info: 'Capa sólida y delgada de rocas. Continental (granítica, hasta 70 km bajo las cordilleras) y oceánica (basáltica, unos 7 km).', fact: 'Es menos del 1 % del volumen de la Tierra. Bajo los Andes llega a unos 70 km.' },
    { id: 'litosfera', name: 'Litosfera', info: 'Capa rígida formada por la corteza y la parte superior del manto (hasta unos 100 km). Está dividida en placas tectónicas.', fact: 'Aquí se resalta su parte del manto; la corteza también forma parte de ella.' },
    { id: 'astenosfera', name: 'Astenosfera', info: 'Parte del manto superior, caliente y plástica (dúctil), sobre la que se desplazan las placas litosféricas.', fact: 'Entre unos 100 y 400 km de profundidad.' },
    { id: 'manto', name: 'Manto', info: 'Capa más voluminosa: rocas de silicatos de hierro y magnesio, sólidas pero con lentas corrientes de convección.', fact: 'Llega hasta 2900 km de profundidad y es cerca del 84 % del volumen terrestre.' },
    { id: 'nucleo_externo', name: 'Núcleo externo', info: 'Hierro y níquel fundidos (líquidos). Su movimiento genera el campo magnético terrestre.', fact: 'De 2900 a 5150 km. Las ondas S no lo atraviesan porque es líquido.' },
    { id: 'nucleo_interno', name: 'Núcleo interno', info: 'Esfera sólida de hierro y níquel: la presión enorme lo mantiene sólido pese a su temperatura.', fact: 'Radio de unos 1220 km y temperatura cercana a 5500 °C.' },
    { id: 'moho', name: 'Discontinuidad de Mohorovičić', info: 'Límite entre la corteza y el manto. Allí las ondas sísmicas aumentan su velocidad.' },
    { id: 'gutenberg', name: 'Discontinuidad de Gutenberg', info: 'Límite entre el manto y el núcleo externo, a unos 2900 km. Las ondas S dejan de propagarse.' },
    { id: 'lehmann', name: 'Discontinuidad de Lehmann', info: 'Límite entre el núcleo externo líquido y el núcleo interno sólido, a unos 5150 km.' }
  ],
  build(c) {
    const addTo = (id, ...objs) => c.add(id, ...objs);
    const semi = rr => { const pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI; pts.push(new THREE.Vector2(Math.max(1e-4, rr * Math.sin(a)), rr * Math.cos(a))); } return pts; };
    const shell = (rr, color, o = {}) => c.mesh(new THREE.LatheGeometry(semi(rr), 96, CUT0, CUT_LEN), color, { outline: true, ...o });
    const ringFace = (ro, ri, color, phi) => {
      const s = new THREE.Shape(); s.absarc(0, 0, ro, Math.PI / 2, -Math.PI / 2, true); s.lineTo(0, -ri);
      if (ri > 0) s.absarc(0, 0, ri, -Math.PI / 2, Math.PI / 2, false); s.lineTo(0, ro);
      const m = c.mesh(new THREE.ShapeGeometry(s, 48), color, { double: true, rough: .8 }); m.rotation.y = phi - Math.PI / 2; return m;
    };
    // Superficie: océanos y continentes pintados con ruido (colores por vértice)
    const surf = shell(R, 0xffffff, { rough: .75 });
    const pos = surf.geometry.attributes.position, col = [], n = new THREE.Vector3();
    const ocean = new THREE.Color(0x2f6db3).convertSRGBToLinear(), land = new THREE.Color(0x5f9b4c).convertSRGBToLinear(), dry = new THREE.Color(0xb59a6b).convertSRGBToLinear(), ice = new THREE.Color(0xeef4f8).convertSRGBToLinear();
    for (let i = 0; i < pos.count; i++) {
      n.fromBufferAttribute(pos, i).normalize();
      const h = Rastro3D.fbm(n.x * 1.7 + 4, n.y * 1.7 + 1, n.z * 1.7 + 9, 5, 4), c0 = Math.abs(n.y) > .9 ? ice : h > .08 ? (h > .3 ? dry : land) : ocean;
      col.push(c0.r, c0.g, c0.b);
    }
    surf.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); surf.material.vertexColors = true;
    addTo('corteza', surf);
    const layers = [['corteza', RAD.corteza, RAD.litosfera, 0x8f6a4a], ['litosfera', RAD.litosfera, RAD.astenosfera, 0xa9784f], ['astenosfera', RAD.astenosfera, RAD.manto, 0xe0904a],
      ['manto', RAD.manto, RAD.nucleo_externo, 0xd9663a], ['nucleo_externo', RAD.nucleo_externo, RAD.nucleo_interno, 0xf6a12f], ['nucleo_interno', RAD.nucleo_interno, 0, 0xffd45c]];
    for (const [id, ro, ri, color] of layers) {
      for (const phi of [CUT0, CUT0 + CUT_LEN]) addTo(id, ringFace(ro * R, ri * R, color, phi));
    }
    // el núcleo interno también como esfera sólida (se ve desde todos los ángulos del corte)
    addTo('nucleo_interno', c.sphere(RAD.nucleo_interno * R * .985, 0xffd45c, { glow: .35, w: 48, h: 32 }));
    // Discontinuidades: arcos blancos sobre las dos caras del corte
    const arc = (rr, id) => {
      for (const phi of [CUT0, CUT0 + CUT_LEN]) {
        const t = c.torus(rr * R, .028, 0xffffff, { arc: Math.PI, rs: 8, ts: 72, glow: .25 });
        t.rotation.z = -Math.PI / 2; const g = c.group([t]); g.rotation.y = phi - Math.PI / 2;
        addTo(id, g);
      }
    };
    arc(RAD.litosfera, 'moho'); arc(RAD.nucleo_externo, 'gutenberg'); arc(RAD.nucleo_interno, 'lehmann');
  }
});
})();
