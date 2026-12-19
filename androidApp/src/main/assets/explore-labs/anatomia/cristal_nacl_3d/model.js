/* Red cristalina del cloruro de sodio (NaCl): enlace iónico. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['cristal_nacl_3d'],
  title: 'Cristal de cloruro de sodio',
  subtitle: 'Red iónica de la sal común · toca un ion',
  intro: 'El sodio cede un electrón al cloro: quedan Na⁺ y Cl⁻, que se atraen por fuerzas electrostáticas. Cada ion queda rodeado por 6 de carga contraria formando una red cúbica.',
  view: { theta: 35, phi: 62, zoom: 3.6 },
  parts: [
    { id: 'na', name: 'Ion sodio (Na⁺)', info: 'Catión: perdió 1 electrón. Es más pequeño que el átomo de sodio.', explode: [1, 1, 0] },
    { id: 'cl', name: 'Ion cloruro (Cl⁻)', info: 'Anión: ganó 1 electrón y completó su octeto. Es más grande que el Na⁺.', explode: [-1, 1, 0] },
    { id: 'enlace', name: 'Atracción iónica', info: 'Fuerza electrostática entre cargas opuestas. No es una molécula: es una red continua.' },
    { id: 'celda', name: 'Celda unitaria', info: 'La menor porción que, repetida, forma todo el cristal. Para el NaCl es un cubo centrado en las caras.' },
    { id: 'coordinacion', name: 'Número de coordinación 6', info: 'El Na⁺ resaltado tiene 6 Cl⁻ alrededor (arriba, abajo, adelante, atrás, izquierda, derecha).' }
  ],
  build(c) {
    const n = 1, a = 1.1, na = [], cl = [], bonds = [];
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
      const isNa = (i + j + k) % 2 === 0, p = [i * a, j * a, k * a];
      if (i === 0 && j === 0 && k === 0) continue;
      (isNa ? na : cl).push(c.sphere(isNa ? .19 : .33, isNa ? 0x9b59b6 : 0x2ecc71, { at: p, w: 20, h: 14, rough: .35 }));
      for (const [di, dj, dk] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) if (i + di <= n && j + dj <= n && k + dk <= n) {
        const b = c.cyl(.03, .03, a, 0xbdc3c7, { segs: 6 }); b.position.set((i + di / 2) * a, (j + dj / 2) * a, (k + dk / 2) * a);
        if (di) b.rotation.z = Math.PI / 2; if (dk) b.rotation.x = Math.PI / 2; bonds.push(b);
      }
    }
    c.add('na', c.merge(na, 0x9b59b6, { rough: .35 })); c.add('cl', c.merge(cl, 0x2ecc71, { rough: .35 }));
    c.add('enlace', c.merge(bonds, 0xbdc3c7, { opacity: .7 }));
    // Na⁺ central resaltado con su coordinación
    c.add('coordinacion', c.sphere(.22, 0xf1c40f, { glow: .5 }), c.sphere(a * 1.05, 0xf1c40f, { opacity: .08, double: true }));
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(a * 2, a * 2, a * 2)), new THREE.LineBasicMaterial({ color: 0xe67e22 }));
    edges.position.set(0, 0, 0); edges.scale.setScalar(1); c.add('celda', edges);
  },
  animate(t, api) { api.root.rotation.y = t * .15; },
  animateLabel: 'Girar'
});
