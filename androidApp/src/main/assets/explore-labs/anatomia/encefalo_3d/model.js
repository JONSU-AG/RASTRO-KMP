/* Encéfalo humano: lóbulos, cerebelo y tronco encefálico. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['encefalo_3d'],
  title: 'Encéfalo humano',
  subtitle: 'Vista lateral izquierda · toca un lóbulo',
  intro: 'El cerebro se divide en dos hemisferios y cada uno en lóbulos. Debajo están el cerebelo y el tronco encefálico, que continúa en la médula espinal.',
  view: { theta: 12, phi: 80, zoom: 3.9 },
  parts: [
    { id: 'frontal', name: 'Lóbulo frontal', info: 'Planificación, decisiones, personalidad y movimiento voluntario (corteza motora). Incluye el área de Broca, del habla.', explode: [-1, .3, 0] },
    { id: 'parietal', name: 'Lóbulo parietal', info: 'Recibe la sensibilidad del cuerpo (tacto, dolor, temperatura) y orienta en el espacio.', explode: [0, 1, 0] },
    { id: 'temporal', name: 'Lóbulo temporal', info: 'Audición, memoria y comprensión del lenguaje (área de Wernicke).', explode: [0, -.4, -1] },
    { id: 'occipital', name: 'Lóbulo occipital', info: 'Procesa la visión.', explode: [1, .2, 0] },
    { id: 'cerebelo', name: 'Cerebelo', info: 'Coordina los movimientos, el equilibrio y la postura.', explode: [1, -1, 0] },
    { id: 'tronco', name: 'Tronco encefálico', info: 'Mesencéfalo, protuberancia y bulbo raquídeo: controla funciones vitales como la respiración y el ritmo cardiaco.', explode: [0, -1, 0] },
    { id: 'medula', name: 'Médula espinal', info: 'Conduce los impulsos entre el encéfalo y el cuerpo y coordina los actos reflejos.', explode: [0, -1, 0] },
    { id: 'cisura', name: 'Cisura de Rolando y de Silvio', info: 'Surcos profundos: la de Rolando separa el lóbulo frontal del parietal; la de Silvio separa el temporal de los de arriba.' }
  ],
  build(c) {
    // Un hemisferio con circunvoluciones (ruido) dividido en lóbulos según la posición de cada vértice
    const lobe = (filter, color, seed) => {
      const g = new THREE.SphereGeometry(2, 220, 160), p = g.attributes.position, n = Rastro3D.V(0, 0, 0), keep = [], shade = [];
      for (let i = 0; i < p.count; i++) {
        n.fromBufferAttribute(p, i).normalize();
        // circunvoluciones: crestas redondeadas (gyri) separadas por surcos finos, con ruido «plegado»
        // surcos: donde el ruido cruza por cero se forma una línea sinuosa y profunda; entre surcos quedan las circunvoluciones
        const f1 = Rastro3D.fbm(n.x * 3.4 + 1, n.y * 3.4 + 2, n.z * 3.4 + 3, 9, 2), f2 = Rastro3D.fbm(n.x * 6.5 + 5, n.y * 6.5, n.z * 6.5 + 1, 11, 2);
        let gyri = .05 - .12 * Math.exp(-((f1 / .13) ** 2)) - .07 * Math.exp(-((f2 / .1) ** 2));
        // cisura interhemisférica: surco profundo en la línea media de arriba
        if (n.y > -.15) gyri -= .14 * Math.exp(-((n.z / .07) ** 2));
        // polo temporal y base más plana
        const sx = 1.25 + (n.y < -.2 && n.x < 0 ? .05 : 0), sz = .84;
        const sy = .95 - (n.y < -.3 ? (-.3 - n.y) * .7 : 0);
        p.setXYZ(i, n.x * 2 * sx * (1 + gyri), n.y * 2 * sy * (1 + gyri), n.z * 2 * sz * (1 + gyri));
        // sombra en el fondo de cada surco (se lee aunque la luz venga de frente)
        const k = Math.max(.32, 1 - Math.max(0, .05 - gyri) * 5.5); shade.push(k, k, k);
      }
      g.computeVertexNormals(); g.setAttribute('color', new THREE.Float32BufferAttribute(shade, 3));
      // Recorta triángulos que no pertenecen al lóbulo
      const idx = g.index.array, out = [];
      for (let i = 0; i < idx.length; i += 3) {
        const cx = (p.getX(idx[i]) + p.getX(idx[i + 1]) + p.getX(idx[i + 2])) / 3, cy = (p.getY(idx[i]) + p.getY(idx[i + 1]) + p.getY(idx[i + 2])) / 3, cz = (p.getZ(idx[i]) + p.getZ(idx[i + 1]) + p.getZ(idx[i + 2])) / 3;
        if (filter(cx, cy, cz)) out.push(idx[i], idx[i + 1], idx[i + 2]);
      }
      g.setIndex(out);
      const m = c.mesh(g, color, { rough: .72, double: true, outline: false }); m.material.vertexColors = true; return m;
    };
    // x hacia atrás (occipital), -x hacia la frente; y arriba; z hacia el lado izquierdo
    const rolando = (x, y) => x > -.2 + y * .35;            // detrás de Rolando
    const silvio = (x, y) => y < -.25 - x * .18;             // debajo de Silvio
    const occ = x => x > 1.55;
    c.add('frontal', lobe((x, y, z) => !rolando(x, y) && !silvio(x, y), 0xe8a39b, 1));
    c.add('parietal', lobe((x, y, z) => rolando(x, y) && !silvio(x, y) && !occ(x), 0x9cc0e3, 2));
    c.add('temporal', lobe((x, y, z) => silvio(x, y) && !occ(x), 0x98d4ad, 3));
    c.add('occipital', lobe((x, y, z) => occ(x), 0xf0cd8e, 4));
    // Cerebelo con láminas
    const cb = c.blob(.95, 0xc39bd3, { noise: .05, stretch: [1.0, .65, 1.1], at: [1.75, -1.55, 0] });
    const pc = cb.geometry.attributes.position; for (let i = 0; i < pc.count; i++) { const x = pc.getX(i), y = pc.getY(i), z = pc.getZ(i), f = 1 + .045 * Math.sin((y * 1.2 + x * .4) * 34) - .1 * Math.exp(-((z / .12) ** 2)); pc.setXYZ(i, x * f, y * f, z * f); }
    cb.geometry.computeVertexNormals(); c.add('cerebelo', cb);
    c.add('tronco', c.blob(.42, 0xe59866, { noise: .04, stretch: [1, .8, 1.05], at: [.72, -1.55, 0] }), c.tube([[.7, -1.0, 0], [.9, -1.7, 0], [1.0, -2.4, 0]], .38, 0xe59866, { r: t => 1 - t * .3 }));
    c.add('medula', c.tube([[1.0, -2.4, 0], [1.05, -3.2, 0], [1.08, -4, 0]], .2, 0xf0b27a));
    // Cisuras dibujadas sobre la superficie del lado izquierdo
    const groove = pts => c.tube(pts, .03, 0x5b1a14, { segs: 60 });
    c.add('cisura', groove([[-.55, 1.85, .9], [-.3, 1.2, 1.45], [.05, .3, 1.66]]), groove([[-1.2, -.35, 1.4], [-.2, -.25, 1.66], [.9, -.05, 1.5]]));
  },
  explodeNote: true
});
