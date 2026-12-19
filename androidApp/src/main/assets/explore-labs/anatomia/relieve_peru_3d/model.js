/* Mapa en relieve del Perú: costa, sierra, selva, ríos, lago Titicaca y ciudades. Contorno y relieve simplificados. Modelo procedimental RASTRO (MIT). */
(() => {
// Contorno aproximado (longitud, latitud), en sentido horario desde Tumbes.
const PERU = [[-80.34, -3.39], [-80.1, -4.0], [-79.6, -4.45], [-79.0, -4.6], [-78.55, -4.2], [-78.3, -3.45], [-77.4, -2.9], [-76.6, -2.6], [-75.9, -2.1], [-75.55, -1.55], [-75.25, -.95], [-75.2, -.1],
  [-74.6, -.6], [-73.8, -1.2], [-73.0, -2.2], [-71.9, -2.35], [-70.9, -2.25], [-70.05, -2.75], [-70.0, -4.2], [-70.9, -4.4], [-72.2, -5.1], [-72.9, -5.6], [-73.5, -6.6], [-73.8, -7.3],
  [-73.4, -8.0], [-73.0, -8.8], [-72.4, -9.5], [-71.3, -9.95], [-70.55, -9.6], [-70.6, -11.0], [-69.6, -10.95], [-68.65, -12.5], [-68.95, -13.4], [-68.85, -14.2], [-69.35, -14.95], [-69.25, -15.6],
  [-69.0, -16.2], [-69.4, -16.9], [-69.55, -17.5], [-70.0, -17.9], [-70.37, -18.35], [-71.3, -17.7], [-72.1, -17.05], [-73.4, -16.3], [-74.5, -15.6], [-75.2, -15.25], [-76.2, -13.9],
  [-76.4, -13.2], [-77.05, -12.1], [-77.6, -11.2], [-78.2, -10.05], [-78.6, -9.1], [-79.0, -8.15], [-79.7, -7.05], [-80.6, -6.4], [-81.1, -6.0], [-81.2, -5.3], [-81.33, -4.68], [-81.1, -4.15], [-80.6, -3.6]];
// Eje de la cordillera (norte → sur)
const ANDES = [[-79.4, -4.6], [-78.4, -7.2], [-77.6, -9.1], [-76.6, -10.7], [-75.6, -12.2], [-74.2, -13.6], [-72.4, -14.6], [-70.8, -15.6], [-70.0, -16.8]];
const K = .36, LON0 = -75, LAT0 = -9.6;
const X = lon => (lon - LON0) * K, Z = lat => -(lat - LAT0) * K;
const inside = (lon, lat) => { let c = false; for (let i = 0, j = PERU.length - 1; i < PERU.length; j = i++) { const [xi, yi] = PERU[i], [xj, yj] = PERU[j]; if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) c = !c; } return c; };
const segDist = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return [Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy), t]; };
// Distancia con signo al eje andino (negativa al oeste) y ancho de la cordillera (más ancha en el sur: altiplano)
function andes(lon, lat) {
  let best = 1e9, west = false, w = 1;
  for (let i = 1; i < ANDES.length; i++) { const [d, t] = segDist([lon, lat], ANDES[i - 1], ANDES[i]); if (d < best) { best = d; const a = ANDES[i - 1], b = ANDES[i]; west = (b[0] - a[0]) * (lat - a[1]) - (b[1] - a[1]) * (lon - a[0]) < 0; w = .9 + ((i - 1 + t) / (ANDES.length - 1)) * .9; } }
  return { d: west ? -best : best, w };
}
// La vertiente occidental (d < 0) es más corta y empinada que la oriental.
const H = (lon, lat) => { const { d, w } = andes(lon, lat); const ww = d < 0 ? w * .55 : w; const core = Math.exp(-((d / ww) ** 2)) * 1.05 + Math.exp(-(((d - .6) / (w * 1.7)) ** 2)) * .22; const n = Rastro3D.fbm(lon * .9, lat * .9, 1, 3, 3) * .12; return Math.max(.02, core + n * core); };
const regionOf = (lon, lat) => { const h = H(lon, lat), { d } = andes(lon, lat); return h > .42 ? 'sierra' : d < 0 ? 'costa' : 'selva'; };
const P3 = (lon, lat, lift = 0) => [X(lon), H(lon, lat) * .55 + .03 + lift, Z(lat)];

Rastro3D.start({
  guide: (window.GUIDES || {})['relieve_peru_3d'],
  title: 'Relieve del Perú',
  subtitle: 'Mapa en 3D · toca una región, un río o una ciudad',
  intro: 'La cordillera de los Andes recorre el Perú de norte a sur y lo divide en tres regiones: costa (oeste), sierra (centro) y selva (este). Relieve exagerado para que se note.',
  view: { theta: 0, phi: 48, zoom: 2.9 },
  explode: false,
  parts: [
    { id: 'costa', name: 'Costa', info: 'Franja desértica y angosta junto al mar, con valles formados por los ríos que bajan de los Andes. Concentra la mayor parte de la población.' },
    { id: 'sierra', name: 'Sierra (cordillera de los Andes)', info: 'Montañas, valles interandinos y mesetas. Aquí están los nevados y la divisoria de aguas entre el Pacífico y el Atlántico.' },
    { id: 'selva', name: 'Selva (Amazonía)', info: 'Ocupa más de la mitad del territorio: selva alta en las laderas orientales y llanura amazónica al este.' },
    { id: 'mar', name: 'Mar de Grau (Océano Pacífico)', info: 'Mar peruano, enfriado por la corriente de Humboldt: uno de los más ricos en peces del mundo.' },
    { id: 'titicaca', name: 'Lago Titicaca', info: 'Compartido con Bolivia, a 3812 m de altitud: el lago navegable más alto del mundo.' },
    { id: 'amazonas', name: 'Río Amazonas', info: 'Nace de la unión del Marañón y el Ucayali, cerca de Nauta (Loreto), y pasa por Iquitos hacia Brasil.' },
    { id: 'maranon', name: 'Río Marañón', info: 'Nace en los Andes centrales y corre hacia el norte antes de girar al este.' },
    { id: 'ucayali', name: 'Río Ucayali', info: 'Corre de sur a norte por la selva y pasa por Pucallpa.' },
    { id: 'huascaran', name: 'Nevado Huascarán', info: 'En la Cordillera Blanca (Áncash): 6768 m, la montaña más alta del Perú.' },
    { id: 'lima', name: 'Lima', info: 'Capital del Perú, en la costa central.' },
    { id: 'arequipa', name: 'Arequipa', info: 'Ciudad del sur, a unos 2335 m, junto al volcán Misti. Sede de la UNSA.' },
    { id: 'cusco', name: 'Cusco', info: 'Antigua capital del Tahuantinsuyo, en la sierra sur a unos 3400 m.' },
    { id: 'iquitos', name: 'Iquitos', info: 'La mayor ciudad de la selva, a orillas del Amazonas. Solo se llega por aire o por río.' }
  ],
  build(c) {
    // Malla del relieve: se conservan solo los triángulos dentro del contorno, separados por región.
    const lon0 = -81.6, lon1 = -68.4, lat0 = -18.6, lat1 = .2, nx = 150, ny = 190;
    const pos = [], ll = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const lon = lon0 + (lon1 - lon0) * i / nx, lat = lat1 + (lat0 - lat1) * j / ny; pos.push(...P3(lon, lat).map((v, k) => k === 1 ? v - .03 : v)); ll.push([lon, lat]); }
    const byRegion = { costa: [], sierra: [], selva: [] };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1;
      for (const tri of [[a, d, b], [b, d, e]]) {
        const lon = (ll[tri[0]][0] + ll[tri[1]][0] + ll[tri[2]][0]) / 3, lat = (ll[tri[0]][1] + ll[tri[1]][1] + ll[tri[2]][1]) / 3;
        if (inside(lon, lat)) byRegion[regionOf(lon, lat)].push(...tri);
      }
    }
    const COL = { costa: 0xe3c98b, sierra: 0x9c7b55, selva: 0x3f8f4f };
    for (const r in byRegion) {
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(byRegion[r]); g.computeVertexNormals();
      c.add(r, c.mesh(g, COL[r], { rough: .9 }));
    }
    // Nieve en las cumbres más altas
    const snow = []; for (let k = 0; k < byRegion.sierra.length; k += 3) { const ia = byRegion.sierra[k]; if (pos[ia * 3 + 1] > .66) snow.push(byRegion.sierra[k], byRegion.sierra[k + 1], byRegion.sierra[k + 2]); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((v, i) => i % 3 === 1 ? v + .004 : v), 3)); sg.setIndex(snow); sg.computeVertexNormals();
    c.add('sierra', c.mesh(sg, 0xf5f7fa, { rough: .6 }));
    // Mar solo al oeste de la costa; el resto del fondo son los países vecinos
    const coastIdx = PERU.findIndex(q => q[0] === -70.37);
    const coast = PERU.slice(coastIdx).concat([PERU[0]]);
    const sea = new THREE.Shape(); sea.moveTo(X(-70.37), -Z(-19.4));
    coast.forEach(([lon, lat]) => sea.lineTo(X(lon), -Z(lat))); sea.lineTo(X(-80.34), -Z(.4)); sea.lineTo(X(-84), -Z(.4)); sea.lineTo(X(-84), -Z(-19.4)); sea.closePath();
    const sm = c.mesh(new THREE.ShapeGeometry(sea), 0x2e86de, { rough: .3, opacity: .85, double: true }); sm.rotation.x = -Math.PI / 2; sm.position.y = -.005; c.add('mar', sm);
    c.deco(c.box(X(-67.5) - X(-84), .02, Z(-19.4) - Z(.4), 0xd9d4c7, { at: [(X(-84) + X(-67.5)) / 2, -.025, (Z(.4) + Z(-19.4)) / 2] }));
    // Ríos
    const river = (pts, r = .028) => c.tube(pts.map(([lon, lat]) => P3(lon, lat, .015)), r, 0x2f80d1, { segs: 120, radial: 6 });
    c.add('maranon', river([[-76.6, -10.4], [-77.0, -9.2], [-77.7, -7.7], [-78.2, -6.2], [-77.9, -5.0], [-76.9, -4.6], [-75.4, -4.6], [-74.2, -4.5], [-73.6, -4.5]]));
    c.add('ucayali', river([[-73.4, -10.9], [-74.0, -9.6], [-74.5, -8.4], [-74.8, -7.4], [-74.3, -6.2], [-73.8, -5.2], [-73.6, -4.5]]));
    c.add('amazonas', river([[-73.6, -4.5], [-73.3, -3.75], [-72.4, -3.6], [-71.3, -3.9], [-70.05, -4.15]], .04));
    // Lago Titicaca (lado peruano)
    const lake = c.mesh(new THREE.CircleGeometry(1, 40), 0x2f80d1, { rot: [-90, 0, 0], rough: .2 }); lake.scale.set(.16, .3, 1); lake.rotation.z = .7;
    const [lx, ly, lz] = P3(-69.55, -15.75, .03); lake.position.set(lx, ly, lz); c.add('titicaca', lake);
    // Huascarán y ciudades
    const pin = (lon, lat, color) => { const [x, y, z] = P3(lon, lat); return c.group([c.cyl(.012, .012, .22, 0x333333, { at: [0, .11, 0], segs: 6 }), c.sphere(.06, color, { at: [0, .24, 0] })], { at: [x, y, z] }); };
    c.add('huascaran', c.cone(.07, .14, 0xffffff, { at: (([x, y, z]) => [x, y + .06, z])(P3(-77.6, -9.12)) }));
    c.add('lima', pin(-77.04, -12.05, 0xd63031));
    c.add('arequipa', pin(-71.54, -16.4, 0xe17055));
    c.add('cusco', pin(-71.97, -13.53, 0xe84393));
    c.add('iquitos', pin(-73.25, -3.75, 0xfdcb6e));
  }
});
})();
