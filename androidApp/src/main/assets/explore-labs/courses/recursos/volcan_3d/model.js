/* Volcán en corte (estratovolcán): cámara magmática, chimeneas, cráter, coladas, columna eruptiva y estratos.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Rehecho a partir de la idea del recurso anterior. */
(() => {
const CUT0 = Math.PI / 2, CUT_LEN = Math.PI * 1.5;          // falta el cuarto delantero: se ve el interior
const PROFILE = [[2.75, 0], [2.25, .28], [1.7, .66], [1.18, 1.12], [.78, 1.55], [.52, 1.88], [.44, 1.96], [.34, 1.86], [.2, 1.76], [.0001, 1.74]];
const plume = [], bombs = [], glow = [];
Rastro3D.start({
  title: 'Volcán en corte',
  subtitle: 'Estratovolcán como el Misti · toca una parte',
  intro: 'Un estratovolcán se forma por capas de lava y piroclastos de muchas erupciones. El magma sube desde la cámara magmática por la chimenea y sale por el cráter. El Misti y el Ubinas, en Arequipa y Moquegua, son de este tipo.',
  view: { theta: 42, phi: 72, zoom: 3.2 },
  guide: window.VOLCAN_GUIDE,
  explode: false,
  animateLabel: 'Erupción',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Formas simplificadas y sin escala.',
  parts: [
    { id: 'cono_volcanico', name: 'Cono volcánico', info: 'Relieve con forma de cono que se construye con el material de erupciones sucesivas. Sus laderas son empinadas cerca de la cumbre.', fact: 'Ejemplos: Misti (Arequipa), Ubinas (Moquegua), Fuji (Japón), Cotopaxi (Ecuador).' },
    { id: 'corte_estratigrafico', name: 'Estratos (capas)', info: 'Capas alternas de lava solidificada y de piroclastos (ceniza, lapilli). Por eso se le llama estratovolcán.', fact: 'Leyendo las capas se reconstruye la historia de erupciones del volcán.' },
    { id: 'crater', name: 'Cráter', info: 'Depresión en la cumbre por donde salen la lava, los gases y los piroclastos.', fact: 'Si la cámara se vacía de golpe, la cumbre puede hundirse y formar una caldera.' },
    { id: 'chimenea_principal', name: 'Chimenea principal', info: 'Conducto que une la cámara magmática con el cráter. Por él asciende el magma empujado por los gases.' },
    { id: 'camara_magmatica', name: 'Cámara magmática', info: 'Zona bajo la corteza donde se acumula el magma, a varios kilómetros de profundidad, antes de una erupción.', fact: 'No es un lago abierto: es roca fundida mezclada con cristales.' },
    { id: 'chimenea_secundaria', name: 'Chimenea secundaria y cono adventicio', info: 'Rama lateral de la chimenea que sale por la ladera y forma un cono pequeño (cono adventicio o parásito).' },
    { id: 'colada_lava', name: 'Colada de lava', info: 'Lava que baja por las laderas. Lava es el magma que ya salió a la superficie y perdió gases.', fact: 'Magma: bajo tierra, con gases disueltos. Lava: en la superficie, desgasificada.' },
    { id: 'columna_ceniza', name: 'Columna eruptiva', info: 'Nube de gases (sobre todo vapor de agua y CO₂), ceniza y fragmentos que sube sobre el cráter.', fact: 'El Tambora (1815) lanzó tanta ceniza que 1816 fue «el año sin verano».' },
    { id: 'bombas_volcanicas', name: 'Bombas y lapilli', info: 'Fragmentos de lava lanzados al aire: lapilli (de 2 a 64 mm) y bombas (más de 64 mm), que se enfrían en vuelo.' },
    { id: 'corteza', name: 'Corteza terrestre', info: 'Capa sólida externa de la Tierra. El magma se abre paso a través de sus fracturas.' }
  ],
  build(c) {
    const lathe = (pts, color, o = {}) => c.mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 72, CUT0, CUT_LEN), color, { double: true, outline: true, ...o });
    // cara plana del corte, en el ángulo phi (mismo convenio que el torno: x = r·sen φ, z = r·cos φ)
    const cap = (shape, color, phi, o = {}) => { const m = c.mesh(new THREE.ShapeGeometry(shape), color, { double: true, ...o }); m.rotation.y = phi - Math.PI / 2; return m; };
    const shapeOf = pts => { const s = new THREE.Shape(); s.moveTo(0, pts[0][1]); pts.forEach(([r, y]) => s.lineTo(r, y)); s.lineTo(0, pts[pts.length - 1][1]); return s; };

    // Corteza: tres capas horizontales con el mismo corte
    const crust = [[-.0, -.75, 0xa07a58], [-.75, -1.55, 0x8a6548], [-1.55, -2.5, 0x6e4f3a]];
    for (const [y0, y1, col] of crust) {
      const g = new THREE.CylinderGeometry(3.3, 3.3, y0 - y1, 72, 1, false, CUT0, CUT_LEN);
      c.add('corteza', c.mesh(g, col, { at: [0, (y0 + y1) / 2, 0], rough: .9, outline: true }));
      const rect = new THREE.Shape([new THREE.Vector2(0, y1), new THREE.Vector2(3.3, y1), new THREE.Vector2(3.3, y0), new THREE.Vector2(0, y0)]);
      for (const phi of [CUT0, CUT0 + CUT_LEN]) c.add('corteza', cap(rect, col, phi, { rough: .9 }));
    }

    // Cono: superficie exterior y estratos en las dos caras del corte
    c.add('cono_volcanico', lathe(PROFILE, 0x6f5a4c, { rough: .85 }));
    const layer = s => PROFILE.map(([r, y]) => [r * s, y * s]);
    for (let k = 0; k < 6; k++) {
      const outer = layer(1 - k * .13), inner = layer(1 - (k + 1) * .13);
      const s = new THREE.Shape(); s.moveTo(outer[0][0], outer[0][1]); outer.forEach(([r, y]) => s.lineTo(r, y));
      inner.slice().reverse().forEach(([r, y]) => s.lineTo(r, y));
      const col = k % 2 ? 0xcaa97c : 0x7b6455;
      for (const phi of [CUT0, CUT0 + CUT_LEN]) c.add(k === 0 ? 'cono_volcanico' : 'corte_estratigrafico', cap(s, col, phi, { rough: .9 }));
    }
    const core = layer(1 - 6 * .13);
    for (const phi of [CUT0, CUT0 + CUT_LEN]) c.add('corte_estratigrafico', cap(shapeOf(core), 0x9b8068, phi, { rough: .9 }));

    // Cráter: borde oscuro y lava incandescente en el fondo
    c.add('crater', c.torus(.4, .05, 0x2b211c, { rot: [90, 0, 0], at: [0, 1.93, 0], rough: .8 }), c.mesh(new THREE.CircleGeometry(.3, 40), 0xff7a2a, { glow: .9, rot: [-90, 0, 0], at: [0, 1.78, 0], double: true }));

    // Cámara magmática y chimeneas (brillan: son magma)
    const chamber = c.blob(.8, 0xff6a1f, { glow: .55, noise: .12, stretch: [1.5, .55, 1.5], at: [0, -1.75, 0] });
    c.add('camara_magmatica', chamber); glow.push(chamber);
    const pipe = c.tube([[0, -1.4, 0], [.03, -.6, .02], [-.02, .4, 0], [0, 1.78, 0]], .13, 0xff5a1f, { glow: .65 });
    c.add('chimenea_principal', pipe); glow.push(pipe);
    const sideA = 2.2, sinA = Math.sin(sideA), cosA = Math.cos(sideA);
    const flank = [1.32 * sinA, 1.0, 1.32 * cosA];
    const side = c.tube([[0, .15, 0], [.55 * sinA, .45, .55 * cosA], [1.0 * sinA, .78, 1.0 * cosA], flank], .085, 0xff6a2a, { glow: .6 });
    const adv = c.cone(.3, .36, 0x6b5546, { at: [flank[0], flank[1] + .08, flank[2]], rough: .85, outline: true });
    adv.lookAt(flank[0] * 3, 3.2, flank[2] * 3); adv.rotateX(Math.PI / 2);
    c.add('chimenea_secundaria', side, adv); glow.push(side);

    // Coladas de lava sobre la ladera (siguen el perfil, un poco por encima)
    const flow = (phi, from, to, w) => {
      const pts = []; for (let i = 0; i <= 10; i++) {
        const t = from + (to - from) * i / 10, seg = Math.min(PROFILE.length - 2, Math.floor(t)), f = t - seg;
        const r = PROFILE[seg][0] + (PROFILE[seg + 1][0] - PROFILE[seg][0]) * f, y = PROFILE[seg][1] + (PROFILE[seg + 1][1] - PROFILE[seg][1]) * f;
        const a = phi + Math.sin(i * .9) * .05; pts.push([(r + .05) * Math.sin(a), y + .04, (r + .05) * Math.cos(a)]);
      }
      return c.tube(pts, w, 0xff6a1a, { glow: .7, r: t => 1 - t * .35 });
    };
    const f1 = flow(1.95, 6, .3, .08), f2 = flow(3.6, 5.6, .6, .065);
    c.add('colada_lava', f1, f2); glow.push(f1, f2);

    // Columna eruptiva: nubes de ceniza apiladas
    const R = c.rand(11);
    for (let i = 0; i < 6; i++) {
      const y = 2.2 + i * .3, s = .3 + i * .07;
      const puff = c.blob(s, i < 2 ? 0x77787f : 0x8f9198, { noise: .25, seed: 20 + i, at: [(R() - .5) * .3 * i * .2, y, (R() - .5) * .3 * i * .2], rough: 1, outline: true });
      puff.userData.y0 = y; puff.userData.s0 = 1; c.add('columna_ceniza', puff); plume.push(puff);
    }
    // Bombas: trayectorias parabólicas desde el cráter
    for (let i = 0; i < 7; i++) {
      const b = c.blob(.07 + R() * .05, 0x3b2f2b, { noise: .3, seed: 40 + i, rough: .7 });
      b.userData.dir = [Math.cos(i * 2.4) * (.6 + R() * .5), 1.6 + R() * .8, Math.sin(i * 2.4) * (.6 + R() * .5)]; b.userData.ph = i / 7;
      { const [vx, vy, vz] = b.userData.dir, T = .5; b.position.set(vx * T, 1.85 + vy * T - 1.4 * T * T, vz * T); }
      c.add('bombas_volcanicas', b); bombs.push(b);
    }
  },
  animate(t) {
    plume.forEach((p, i) => {
      const k = (t * .12 + i / plume.length) % 1;
      p.position.y = p.userData.y0 + Math.sin(t * .8 + i) * .05;
      p.scale.setScalar(.92 + .12 * Math.sin(t * 1.1 + i * 1.7) + k * .04);
    });
    bombs.forEach(b => {
      const k = (t * .35 + b.userData.ph) % 1, [vx, vy, vz] = b.userData.dir, T = k * 1.6;
      b.position.set(vx * T, 1.85 + vy * T - 1.4 * T * T, vz * T);
      b.visible = b.position.y > 1.0;
    });
    const pulse = .55 + .25 * Math.sin(t * 2.2);
    glow.forEach(m => { m.material.emissiveIntensity = pulse; });
  }
});
})();
