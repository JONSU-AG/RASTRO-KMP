/* Modelo atómico (Bohr): núcleo con protones y neutrones, niveles de energía y electrones en movimiento.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Tamaños no a escala: el núcleo es unas 100 000 veces menor que el átomo. */
(() => {
const EL = [
  ['H', 'Hidrógeno', 1, 0, [1], '1s¹'], ['He', 'Helio', 2, 2, [2], '1s²'], ['Li', 'Litio', 3, 4, [2, 1], '1s² 2s¹'],
  ['C', 'Carbono', 6, 6, [2, 4], '1s² 2s² 2p²'], ['N', 'Nitrógeno', 7, 7, [2, 5], '1s² 2s² 2p³'], ['O', 'Oxígeno', 8, 8, [2, 6], '1s² 2s² 2p⁴'],
  ['Na', 'Sodio', 11, 12, [2, 8, 1], '1s² 2s² 2p⁶ 3s¹'], ['Cl', 'Cloro', 17, 18, [2, 8, 7], '1s² 2s² 2p⁶ 3s² 3p⁵']];
const SHELL = [1.05, 1.75, 2.45], TILT = [[90, 0, 0], [70, 25, 0], [105, -30, 0]];
const groups = {}, electrons = {}; let cur = 'C';
Rastro3D.start({
  title: 'Modelo atómico',
  subtitle: 'Núcleo, niveles y electrones · elige un elemento',
  intro: 'Un átomo tiene un núcleo con protones (+) y neutrones (sin carga), y electrones (−) en niveles de energía. El número de protones (Z) define el elemento; en un átomo neutro hay tantos electrones como protones.',
  view: { theta: 20, phi: 70, zoom: 3, previewZoom: .45 },
  guide: window.ATOMO_GUIDE,
  explode: false, focus: false,
  animateLabel: 'Electrones en movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Modelo de Bohr simplificado; no está a escala.',
  modes: {
    label: 'Elemento', initial: 'C',
    items: EL.map(([s, n, z, nn, sh, cfg]) => ({ id: s, name: s, title: `${n} (${s})`, info: `Z = ${z} y A = ${z + nn}: ${z} protón${z > 1 ? 'es' : ''}, ${nn} neutrón${nn === 1 ? '' : 'es'} y ${z} electrón${z > 1 ? 'es' : ''} (${sh.map((k, i) => `${k} en el nivel ${'KLM'[i]}`).join(', ')}).`, fact: `Configuración electrónica: ${cfg}.` })),
    onChange(id) { cur = id; for (const k in groups) groups[k].visible = k === id; }
  },
  parts: [
    { id: 'protones', name: 'Protones', info: 'Partículas del núcleo con carga positiva. Su número es el número atómico Z, que identifica al elemento.' },
    { id: 'neutrones', name: 'Neutrones', info: 'Partículas del núcleo sin carga. Protones + neutrones = número de masa A. Átomos del mismo elemento con distinto número de neutrones son isótopos.' },
    { id: 'electrones', name: 'Electrones', info: 'Partículas con carga negativa y masa unas 1836 veces menor que la del protón. Ocupan niveles de energía alrededor del núcleo.' },
    { id: 'nivel_k', name: 'Nivel K (n = 1)', info: 'Primer nivel de energía, el más cercano al núcleo: admite como máximo 2 electrones (2n²).' },
    { id: 'nivel_l', name: 'Nivel L (n = 2)', info: 'Segundo nivel: admite hasta 8 electrones (2n²).' },
    { id: 'nivel_m', name: 'Nivel M (n = 3)', info: 'Tercer nivel: admite hasta 18 electrones (2n²); los electrones del último nivel (de valencia) participan en los enlaces.' }
  ],
  build(c) {
    for (const [s, , z, n, shells] of EL) {
      const g = c.group([]); groups[s] = g; c.root.add(g); g.visible = s === cur;
      const N = z + n, rN = .13 * Math.cbrt(N), pr = [], ne = [];
      for (let i = 0; i < N; i++) {
        const y = 1 - 2 * (i + .5) / N, rr = Math.sqrt(1 - y * y), a = i * 2.39996, d = N === 1 ? 0 : rN * Math.cbrt((i + .7) / N);
        const p = [d * rr * Math.cos(a), d * y, d * rr * Math.sin(a)];
        // reparte protones y neutrones alternados hasta agotar cada tipo
        const isP = pr.length < z && (ne.length >= n || i % 2 === 0);
        (isP ? pr : ne).push(c.sphere(.11, isP ? 0xe5484d : 0x9aa7b8, { at: p, w: 20, h: 14 }));
      }
      const add = (id, o) => { c.add(id, o); g.add(o); };
      if (pr.length) add('protones', c.merge(pr, 0xe5484d, { rough: .45, outline: true }));
      if (ne.length) add('neutrones', c.merge(ne, 0x9aa7b8, { rough: .5, outline: true }));
      electrons[s] = [];
      shells.forEach((k, si) => {
        const ring = c.torus(SHELL[si], .012, [0x5b8def, 0x8a6ee6, 0x37b88f][si], { rot: TILT[si], rs: 6, ts: 120, opacity: .8 });
        add(['nivel_k', 'nivel_l', 'nivel_m'][si], ring);
        for (let e = 0; e < k; e++) {
          const ep = c.group([c.sphere(.085, 0x2fb4ff, { glow: .35, w: 20, h: 14 })], { rot: TILT[si] });
          ep.userData.r = SHELL[si]; ep.userData.a0 = e / k * Math.PI * 2; ep.userData.w = 1.2 / (si + 1);
          add('electrones', ep); electrons[s].push(ep);
        }
      });
    }
    for (const s in electrons) electrons[s].forEach(ep => { const a = ep.userData.a0; ep.children[0].position.set(ep.userData.r * Math.cos(a), ep.userData.r * Math.sin(a), 0); });
  },
  animate(t) {
    (electrons[cur] || []).forEach(ep => { const a = ep.userData.a0 + t * ep.userData.w; ep.children[0].position.set(ep.userData.r * Math.cos(a), ep.userData.r * Math.sin(a), 0); });
  }
});
})();
