/* Hidrocarburos: metano, etano, eteno, etino y benceno con sus enlaces simples, dobles, triples y el anillo aromático.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Distancias aproximadas en ångström. */
(() => {
const T = 1 / Math.sqrt(3);
const tet = (s = 1) => [[T, T, T], [-T, -T, T], [-T, T, -T], [T, -T, -T]].map(v => v.map(x => x * s * 1.09));
const ring = (n, r, a0 = 0) => [...Array(n)].map((_, i) => [r * Math.cos(a0 + i * 2 * Math.PI / n), 0, r * Math.sin(a0 + i * 2 * Math.PI / n)]);
const M = {
  metano: { name: 'Metano', title: 'Metano · CH₄ (alcano)', info: 'El hidrocarburo más simple: un carbono con cuatro enlaces simples a hidrógenos, en forma tetraédrica (109,5°).', fact: 'Alcanos: CₙH₂ₙ₊₂, solo enlaces simples (carbono sp³). Es el principal componente del gas natural.',
    C: [[0, 0, 0]], H: tet(), b: [[0, 'H0', 1], [0, 'H1', 1], [0, 'H2', 1], [0, 'H3', 1]] },
  etano: { name: 'Etano', title: 'Etano · C₂H₆ (alcano)', info: 'Dos carbonos unidos por un enlace simple; cada uno completa sus cuatro enlaces con hidrógenos.', fact: 'El enlace simple C–C permite que los dos extremos giren.',
    C: [[-.77, 0, 0], [.77, 0, 0]], H: [0, 1, 2].map(k => [-1.13, .94 * Math.cos(k * 2.094), .94 * Math.sin(k * 2.094)]).concat([0, 1, 2].map(k => [1.13, .94 * Math.cos(k * 2.094 + 1.047), .94 * Math.sin(k * 2.094 + 1.047)])),
    b: [[0, 'C1', 1], [0, 'H0', 1], [0, 'H1', 1], [0, 'H2', 1], [1, 'H3', 1], [1, 'H4', 1], [1, 'H5', 1]] },
  eteno: { name: 'Eteno', title: 'Eteno (etileno) · C₂H₄ (alqueno)', info: 'Dos carbonos unidos por un enlace doble. La molécula es plana y sus ángulos son de unos 120°.', fact: 'Alquenos: CₙH₂ₙ, al menos un enlace doble (carbono sp²). El doble enlace no deja girar.',
    C: [[-.67, 0, 0], [.67, 0, 0]], H: [[-1.24, .92, 0], [-1.24, -.92, 0], [1.24, .92, 0], [1.24, -.92, 0]],
    b: [[0, 'C1', 2], [0, 'H0', 1], [0, 'H1', 1], [1, 'H2', 1], [1, 'H3', 1]] },
  etino: { name: 'Etino', title: 'Etino (acetileno) · C₂H₂ (alquino)', info: 'Dos carbonos unidos por un enlace triple: la molécula es lineal (180°).', fact: 'Alquinos: CₙH₂ₙ₋₂, al menos un enlace triple (carbono sp). Se usa en soldadura oxiacetilénica.',
    C: [[-.6, 0, 0], [.6, 0, 0]], H: [[-1.66, 0, 0], [1.66, 0, 0]], b: [[0, 'C1', 3], [0, 'H0', 1], [1, 'H1', 1]] },
  benceno: { name: 'Benceno', title: 'Benceno · C₆H₆ (aromático)', info: 'Seis carbonos en un anillo hexagonal plano. Sus electrones del doble enlace no están fijos: se reparten por todo el anillo (resonancia).', fact: 'Por eso se dibuja con un círculo dentro del hexágono. Es la base de los compuestos aromáticos.',
    C: ring(6, 1.39), H: ring(6, 2.47), b: [0, 1, 2, 3, 4, 5].flatMap(i => [[i, 'C' + ((i + 1) % 6), 1], [i, 'H' + i, 1]]), aromatic: true }
};
const groups = {};
Rastro3D.start({
  title: 'Hidrocarburos',
  subtitle: 'Alcanos, alquenos, alquinos y aromáticos · elige uno',
  intro: 'Los hidrocarburos solo tienen carbono e hidrógeno. El carbono forma siempre cuatro enlaces; según sean simples, dobles o triples, el compuesto es alcano, alqueno o alquino.',
  view: { theta: 20, phi: 66, zoom: 3.3 },
  guide: window.HIDROCARBUROS_GUIDE,
  explode: false, focus: false,
  animate(t, api) { api.root.rotation.y = t * .3; }, animateLabel: 'Girar', autoplay: false,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Colores de átomos según la convención CPK.',
  modes: { label: 'Compuesto', initial: 'eteno', items: Object.entries(M).map(([id, m]) => ({ id, name: m.name, title: m.title, info: m.info, fact: m.fact })), onChange(id) { for (const k in groups) groups[k].visible = k === id; } },
  parts: [
    { id: 'carbonos', name: 'Carbonos', info: 'El carbono tiene 4 electrones de valencia y forma siempre 4 enlaces (tetravalente). Puede unirse a otros carbonos en cadenas y anillos.' },
    { id: 'hidrogenos', name: 'Hidrógenos', info: 'Cada hidrógeno forma un solo enlace simple.' },
    { id: 'enlace_simple', name: 'Enlace simple', info: 'Un par de electrones compartido (enlace σ). Permite el giro de los átomos.' },
    { id: 'enlace_doble', name: 'Enlace doble', info: 'Dos pares compartidos: un enlace σ y uno π. Es más corto y fuerte que el simple y no deja girar.' },
    { id: 'enlace_triple', name: 'Enlace triple', info: 'Tres pares compartidos: un σ y dos π. Es el más corto de los tres.' },
    { id: 'anillo_aromatico', name: 'Anillo aromático', info: 'Nube de electrones π repartida por igual sobre los seis carbonos del benceno (resonancia).' }
  ],
  build(c) {
    for (const [id, m] of Object.entries(M)) {
      const g = c.group([]); groups[id] = g; c.root.add(g);
      const add = (part, o) => { c.add(part, o); g.add(o); };
      const pos = { }; m.C.forEach((p, i) => { pos['C' + i] = p; add('carbonos', c.atom('C', p)); }); m.H.forEach((p, i) => { pos['H' + i] = p; add('hidrogenos', c.atom('H', p)); });
      for (const [a, b, order] of m.b) add(order === 3 ? 'enlace_triple' : order === 2 ? 'enlace_doble' : 'enlace_simple', c.bond(m.C[a], pos[b], order, { side: [0, 0, 1], color: order > 1 ? 0xe0b84a : 0xb9c2cf }));
      if (m.aromatic) add('anillo_aromatico', c.torus(.78, .05, 0xf2b400, { rot: [90, 0, 0], glow: .45, rs: 8, ts: 72 }));
    }
  }
});
})();
