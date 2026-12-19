/* ADN: doble hélice con pares de bases. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['adn_3d'],
  title: 'ADN: la doble hélice',
  subtitle: 'Gira la molécula · toca una parte',
  intro: 'El ADN son dos cadenas antiparalelas enrolladas en hélice. Las bases se unen siempre igual: A con T (2 puentes de hidrógeno) y G con C (3).',
  view: { theta: 0, phi: 88, zoom: 2.75 },
  explode: false,
  parts: [
    { id: 'esqueleto', name: 'Esqueleto azúcar-fosfato', info: 'Alternancia de desoxirribosa y fosfato unidos por enlaces fosfodiéster: forma los «pasamanos» de la escalera.' },
    { id: 'fosfato', name: 'Grupos fosfato', info: 'Dan carga negativa al ADN y unen un nucleótido con el siguiente.' },
    { id: 'adenina', name: 'Adenina (A)', info: 'Purina (dos anillos). Se aparea con la timina mediante 2 puentes de hidrógeno.' },
    { id: 'timina', name: 'Timina (T)', info: 'Pirimidina (un anillo). Exclusiva del ADN; en el ARN la reemplaza el uracilo.' },
    { id: 'guanina', name: 'Guanina (G)', info: 'Purina. Se aparea con la citosina mediante 3 puentes de hidrógeno.' },
    { id: 'citosina', name: 'Citosina (C)', info: 'Pirimidina. Se aparea con la guanina.' },
    { id: 'puentes', name: 'Puentes de hidrógeno', info: 'Uniones débiles entre bases complementarias: permiten separar las cadenas para copiarlas (replicación) o leerlas (transcripción).' },
    { id: 'surcos', name: 'Surcos mayor y menor', info: 'Huecos de distinto ancho que deja la hélice; por ellos las proteínas «leen» la secuencia sin abrir la molécula.' }
  ],
  build(c) {
    const turns = 2.2, n = 44, H = 7, R = 1;
    const A = [], B = [];
    for (let i = 0; i <= 200; i++) { const s = i / 200, a = s * turns * Math.PI * 2, y = -H / 2 + s * H; A.push([Math.cos(a) * R, y, Math.sin(a) * R]); B.push([Math.cos(a + 2.4) * R, y, Math.sin(a + 2.4) * R]); }
    c.add('esqueleto', c.tube(A, .1, 0x3e6fb0, { segs: 400 }), c.tube(B, .1, 0x2f8f8f, { segs: 400 }));
    const seq = 'ATGCGTACCGATTGCAATGCGTACGGATCATGCCGTATGCATGGC';
    const col = { A: 0xe74c3c, T: 0xf1c40f, G: 0x27ae60, C: 0x3498db }, part = { A: 'adenina', T: 'timina', G: 'guanina', C: 'citosina' }, pair = { A: 'T', T: 'A', G: 'C', C: 'G' };
    for (let i = 0; i < n; i++) {
      const s = (i + .5) / n, a = s * turns * Math.PI * 2, y = -H / 2 + s * H;
      const p1 = Rastro3D.V(Math.cos(a) * R, y, Math.sin(a) * R), p2 = Rastro3D.V(Math.cos(a + 2.4) * R, y, Math.sin(a + 2.4) * R);
      const b = seq[i % seq.length], m1 = p1.clone().lerp(p2, .47), m2 = p1.clone().lerp(p2, .53);
      const rod = (from, to, base) => { const len = from.distanceTo(to), o = c.cyl(.075, .075, len, col[base], { segs: 10 }); o.position.copy(from).add(to).multiplyScalar(.5); o.lookAt(to); o.rotateX(Math.PI / 2); return o; };
      c.add(part[b], rod(p1, m1, b)); c.add(part[pair[b]], rod(p2, m2, pair[b]));
      const hb = (b === 'G' || b === 'C') ? 3 : 2;
      for (let k = 0; k < hb; k++) { const q = m1.clone().lerp(m2, .5); c.add('puentes', c.sphere(.025, 0xffffff, { w: 6, h: 4, at: [q.x, q.y + (k - (hb - 1) / 2) * .05, q.z] })); }
      c.add('fosfato', c.sphere(.14, 0xf39c12, { w: 12, h: 8, at: [p1.x, p1.y, p1.z] }), c.sphere(.14, 0xf39c12, { w: 12, h: 8, at: [p2.x, p2.y, p2.z] }));
    }
    // Indicadores invisibles para señalar los surcos
    c.add('surcos', c.sphere(.05, 0xffffff, { opacity: 0, at: [Math.cos(1.2) * 1.05, 0, Math.sin(1.2) * 1.05] }));
  },
  animate(t, api) { api.root.rotation.y = t * .35; },
  animateLabel: 'Girar'
});
