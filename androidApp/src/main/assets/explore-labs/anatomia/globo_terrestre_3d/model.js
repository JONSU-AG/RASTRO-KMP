/* Globo terrestre: continentes, océanos y líneas imaginarias. Contornos simplificados dibujados por RASTRO (MIT). */
(() => {
const L = {
  'América del Sur': [[-77.5,8.5],[-72,12],[-63,10.5],[-60,8.5],[-52,5],[-50,0],[-44.5,-2.5],[-35,-5.5],[-39,-13],[-41,-22],[-48.5,-26],[-53,-34],[-58,-34.5],[-57,-38],[-62,-39],[-65,-42],[-67.5,-46],[-69,-50.5],[-68.5,-53],[-71,-54.5],[-74.5,-51],[-75,-46],[-73.5,-40],[-71.5,-30],[-70.3,-18.5],[-76.3,-13.9],[-79.2,-7.5],[-81.3,-5.5],[-80.5,-2.5],[-80.5,.5],[-78.8,1.5],[-77.5,4],[-77.3,8.5]],
  'América del Norte': [[-165,62],[-156,71],[-140,69.5],[-125,70],[-105,68],[-90,69],[-80,66],[-78,62],[-94,59],[-92,57],[-82,55],[-79,52],[-77,58],[-70,59],[-64,60],[-56,52],[-60,47],[-66,44.5],[-70,42],[-74,40.5],[-76,35],[-80.5,32],[-81,25.5],[-82.5,28],[-85,30],[-90,29.2],[-95,29],[-97.3,26],[-97.5,22],[-95,18.5],[-91,19],[-90.5,21],[-87,21.5],[-88,16],[-84,15.5],[-83.5,11],[-79.5,9],[-77.5,8.5],[-80,7.5],[-85.5,10],[-87.5,13],[-91.5,14],[-94.5,16],[-98,16.5],[-105.5,20],[-106,23],[-112,29],[-114.5,31],[-117,32.5],[-120.5,34.5],[-122.5,37.5],[-124.3,40.5],[-124,46],[-124.5,48.5],[-127,50.5],[-131,54.5],[-136,58],[-140,60],[-146,61],[-152,59],[-158,57],[-162,55],[-158,58.5],[-162,60],[-165,62]],
  'Groenlandia': [[-73,78],[-60,82],[-30,83.5],[-20,81],[-20,75],[-22,70],[-32,68],[-40,65],[-43,60],[-50,63],[-53,67],[-55,70],[-60,76],[-73,78]],
  'África': [[-17,21],[-16.5,14.5],[-13,9],[-8,4.5],[-3,5],[4,6.2],[9,4],[9.5,1],[9,-1],[12,-5],[13.5,-11],[12,-17],[14.5,-23],[16.5,-28.5],[18.5,-34],[20,-34.8],[25.5,-34],[28,-33],[32.5,-28.5],[35.5,-24],[35,-19],[40.5,-15],[40,-10.5],[39.5,-5],[41,-1.5],[43,2],[48,5],[51,11.5],[44,11],[43,12.5],[39,16],[37,19],[35,24],[32.5,30],[29,31],[25,32],[20,31],[15.5,32],[11,33.5],[10.5,37],[5,36.8],[-1,35.5],[-6,35.8],[-9.5,32],[-10,29],[-13,27.5],[-16,24],[-17,21]],
  'Madagascar': [[44,-25],[47,-25],[50.5,-15.5],[49.5,-12],[44,-17]],
  'Eurasia': [[-9.5,38.7],[-9,43],[-2,43.5],[-1.5,46.5],[-4.5,48.5],[-1.5,49.7],[2,51],[4,52],[8.5,53.8],[8,57],[10.5,57.7],[12,55.5],[14,54.5],[20,54.5],[21,57],[24,58.5],[28,60],[23,60],[21.5,63],[25,65.8],[21.5,65.8],[17,62],[18.5,59.5],[16,56],[12.5,56],[11,59],[8,58],[5,59],[5.5,62],[11,64.5],[15,68.5],[20,70],[26,71],[31,70],[41,67],[44,68.5],[53,68.5],[60,69.5],[68,72.5],[73,72.5],[80,73.5],[88,75.5],[100,77.5],[105,77.5],[113,73.5],[125,73.5],[140,72.5],[150,71],[160,70],[170,70],[180,69],[180,65],[176,64.5],[170,60],[163,59],[162,55],[156,51],[155.5,57],[160,61],[152,59],[143,59],[137,54],[141,52],[140,48],[133,43],[129.5,42.5],[129,35],[126.5,34.5],[126,37.5],[124.5,40],[121.5,39],[122,37],[119,35],[121,32],[122,30],[119.5,25],[114,22],[110,21],[108,21.5],[106,19],[109,12],[105,8.7],[103,10.5],[100.5,13.5],[100,10],[103.5,1.5],[101,3],[98,8],[98.5,13],[97.5,16.5],[94,19],[91.5,22.5],[89,21.7],[87,21],[86.5,19.5],[80.5,15.5],[80,10],[77.5,8],[76,10],[73,17],[72.5,21],[70,22.5],[67,24.5],[62,25],[57,25.5],[56.5,27],[51,28],[48,30],[50,26],[51.5,24.5],[55,24],[56.5,24],[57.5,22.5],[59.5,22.5],[58.5,20.5],[55,17],[52,16],[45,12.8],[43,12.7],[42.5,15],[39,21.5],[35,28],[34.5,29.5],[32.5,31],[34,31.5],[35.5,33.5],[36,36],[32,36.5],[28,36.7],[26.5,39.5],[28.5,41],[31,41.2],[36,41.7],[41.5,41.5],[39.5,47],[35,45.5],[33,44.5],[30,45.5],[28.5,43.5],[28,41.5],[26,40.8],[24,40],[23.5,38],[22,37],[21,39.5],[19.5,41.8],[15.5,44],[13.6,45.7],[12.3,44.5],[7,43.8],[3,43.2],[3.2,42],[0.5,40.5],[-0.5,38],[-2,36.7],[-5.5,36],[-7,37.2],[-9,37],[-9.5,38.7]],
  'Italia': [[13.6,45.7],[12.3,44.5],[14,42],[16,39],[15.6,38],[16.8,39.8],[17,40.5],[18.5,40.2],[16,41.9],[13.6,45.7]],
  'Gran Bretaña': [[-5.5,50],[1.5,51],[1.5,53],[-.5,54.5],[-2,56],[-2,57.6],[-3,58.6],[-5,58.5],[-6,56.5],[-5,55],[-3,54],[-4.5,53],[-4,51.5],[-5.5,50]],
  'Irlanda': [[-6,52],[-6.2,54],[-8,55.2],[-10,54],[-10,52],[-8,51.5],[-6,52]],
  'Islandia': [[-24,65.5],[-18,66.3],[-13.5,65],[-18,63.4],[-22,63.8],[-24,65.5]],
  'Japón': [[130,31],[131,34],[135,35],[140,36],[141.5,40.5],[142,43.5],[145,44],[143,42],[141,41.5],[140.5,38],[139,35.5],[136,33.5],[133,33.5],[130,31]],
  'Sumatra': [[95,5.5],[98,4],[104,-2],[106,-6],[102,-4],[97,1],[95,5.5]],
  'Java': [[105.5,-6.5],[114.5,-7.5],[114,-8.7],[106,-7.5]],
  'Borneo': [[109,1.5],[111,-3],[116,-4],[118.5,1],[117.5,7],[115,5],[111,2]],
  'Nueva Guinea': [[131,-1],[141,-2.5],[150,-10],[147,-8],[142,-9],[138,-8],[132,-4]],
  'Filipinas': [[120,18.5],[122,18.5],[124,13],[126,8],[125,6],[122,7],[121.5,13.5],[120,15]],
  'Cuba': [[-85,22],[-80,23.2],[-74.2,20.2],[-77.5,19.8],[-82,22.5]],
  'Australia': [[114,-22],[113.5,-26],[115,-34],[118,-35],[123,-34],[129,-31.5],[132,-32],[135,-34.8],[138,-35],[140,-38],[145,-38.5],[147.5,-38],[150,-37.5],[153,-31],[153.5,-28],[153,-25],[150.5,-22.5],[149,-20.5],[146,-18.5],[145.5,-15],[143.5,-14],[142.5,-10.7],[141.5,-13],[141.5,-17],[139,-17.5],[136,-15],[136.5,-12],[132.5,-11.5],[130,-13],[129.5,-15],[127,-14],[125.5,-14.5],[122.5,-17.5],[121,-19.5],[117,-20.5],[114,-22]],
  'Nueva Zelanda': [[172.5,-34.5],[178,-37.5],[175,-41.5],[172,-41],[170.5,-46],[167,-46],[172,-40.5],[174.5,-36.5]]
};
const PERU = [[-81.3,-4.5],[-80.3,-3.4],[-79,-4.9],[-78.3,-3.4],[-77,-2.6],[-75.6,-1.6],[-75.3,-.1],[-73.7,-1.2],[-72.5,-2.4],[-70.5,-2.8],[-70,-4.2],[-73,-7.3],[-72.5,-9.5],[-70.5,-11],[-69.5,-11],[-68.7,-12.5],[-69.4,-15.3],[-69,-16.5],[-69.8,-17.6],[-70.4,-18.35],[-71.5,-17.4],[-74.5,-15.6],[-76.3,-13.9],[-77.2,-12],[-78.7,-9],[-79.7,-7.1],[-81.2,-6],[-81.3,-4.5]];
const P = (lat, lon, r = 2) => { const phi = (lon + 180) / 360 * Math.PI * 2, th = (90 - lat) / 180 * Math.PI; return Rastro3D.V(-Math.cos(phi) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(phi) * Math.sin(th) * r); };
const fmt = (v, pos, neg) => Math.abs(v).toFixed(0) + '° ' + (v >= 0 ? pos : neg);

Rastro3D.start({
  guide: (window.GUIDES || {})['globo_terrestre_3d'],
  title: 'Globo terrestre y líneas imaginarias',
  subtitle: 'Gira la Tierra · toca un continente o cualquier punto',
  intro: 'Los continentes se ubican con coordenadas: la latitud (norte o sur del Ecuador) y la longitud (este u oeste del meridiano de Greenwich). Toca el globo para leer las coordenadas de un punto.',
  view: { theta: 15, phi: 92, zoom: 3.25 },
  explode: false,
  cullBackLabels: true,
  labels: true,
  parts: [
    { id: 'sudamerica', name: 'América del Sur', info: 'Continente donde está el Perú; lo recorre la cordillera de los Andes de norte a sur.', anchor: P(-15, -60).toArray() },
    { id: 'norteamerica', name: 'América del Norte y Central', info: 'Incluye Canadá, Estados Unidos, México, Centroamérica y el Caribe.', anchor: P(45, -100).toArray() },
    { id: 'europa', name: 'Europa', info: 'Unida a Asia formando Eurasia; el límite tradicional son los Urales.', anchor: P(50, 15).toArray() },
    { id: 'asia', name: 'Asia', info: 'El continente más grande y poblado.', anchor: P(45, 90).toArray() },
    { id: 'africa', name: 'África', info: 'La atraviesan el Ecuador y los dos trópicos.', anchor: P(5, 20).toArray() },
    { id: 'oceania', name: 'Oceanía', info: 'Australia, Nueva Zelanda y miles de islas del Pacífico.', anchor: P(-25, 135).toArray() },
    { id: 'antartida', name: 'Antártida', info: 'Continente helado alrededor del polo sur.', anchor: P(-80, 0).toArray() },
    { id: 'peru', name: 'Perú', info: 'Entre 0° y 18° de latitud sur y entre 68° y 81° de longitud oeste: está en el hemisferio sur y el hemisferio occidental.', anchor: P(-9.5, -75).toArray() },
    { id: 'ecuador', name: 'Línea ecuatorial (0°)', info: 'El paralelo mayor: divide la Tierra en hemisferio norte y sur.', anchor: P(0, -40).toArray() },
    { id: 'tropicos', name: 'Trópicos (23,5°)', info: 'De Cáncer (norte) y de Capricornio (sur): límites donde el Sol puede quedar en el cenit.', anchor: P(-23.44, -40).toArray() },
    { id: 'polares', name: 'Círculos polares (66,5°)', info: 'Ártico y Antártico: más allá hay días o noches de 24 horas.', anchor: P(66.56, -40).toArray() },
    { id: 'greenwich', name: 'Meridiano de Greenwich (0°)', info: 'Meridiano base: divide la Tierra en hemisferio oriental y occidental.', anchor: P(35, 0).toArray() },
    { id: 'paralelos', name: 'Paralelos y meridianos', info: 'Los paralelos miden la latitud (0° a 90°); los meridianos, de polo a polo, miden la longitud (0° a 180°).', anchor: P(-45, -120).toArray() }
  ],
  build(c) {
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const g = cv.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 1024); grad.addColorStop(0, '#1f5f99'); grad.addColorStop(.5, '#2b7bbf'); grad.addColorStop(1, '#1f5f99');
    g.fillStyle = grad; g.fillRect(0, 0, 2048, 1024);
    const X = lon => (lon + 180) / 360 * 2048, Y = lat => (90 - lat) / 180 * 1024;
    const poly = (pts, fill, stroke) => { g.beginPath(); pts.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
    for (const [name, pts] of Object.entries(L)) poly(pts, name === 'Groenlandia' ? '#e8eef2' : '#5fa04e', '#3e7a33');
    g.fillStyle = '#eef3f6'; g.fillRect(0, Y(-66), 2048, 1024 - Y(-66)); g.fillRect(0, 0, 2048, Y(84));
    for (let lo = -180; lo <= 180; lo += 4) { const la = -66 - Math.sin(lo / 9) * 2.5; g.fillRect(X(lo), Y(la), 24, Y(-70) - Y(la)); }
    // Relieve: los Andes, el Himalaya y las Rocosas en tono más oscuro
    g.strokeStyle = '#7a6a3a'; g.lineWidth = 7; g.lineCap = 'round';
    const range = pts => { g.beginPath(); pts.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.stroke(); };
    range([[-74, 8], [-77, 2], [-78, -5], [-75, -12], [-70, -17], [-69, -25], [-70.5, -35], [-72, -45], [-73, -50]]); range([[73, 36], [80, 32], [88, 28], [95, 28]]); range([[-150, 62], [-125, 55], [-113, 45], [-106, 37]]);
    poly(PERU, '#e5b54a', '#8a5a00');
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
    const earth = c.mesh(new THREE.SphereGeometry(2, 96, 64), 0xffffff, { material: new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }) });
    earth.material.userData.baseOpacity = 1; earth.material.userData.baseTransparent = false; earth.material.userData.baseEmissive = earth.material.emissive.clone(); earth.material.userData.baseEI = 0;
    earth.userData.surface = true; c.deco(earth);
    const marker = (lat, lon, part) => c.add(part, c.sphere(.16, 0xffffff, { opacity: 0, at: P(lat, lon, 2.02).toArray() }));
    marker(-15, -60, 'sudamerica'); marker(45, -100, 'norteamerica'); marker(50, 15, 'europa'); marker(45, 90, 'asia'); marker(5, 20, 'africa'); marker(-25, 135, 'oceania'); marker(-80, 0, 'antartida');
    c.add('peru', c.sphere(.06, 0xe5b54a, { glow: .6, at: P(-9.5, -75, 2.03).toArray() }));
    const ring = (lat, color, part, w = .012) => { const pts = []; for (let lo = -180; lo <= 180; lo += 4) pts.push(P(lat, lo, 2.015)); return c.add(part, c.tube(pts, w, color, { closed: true, segs: 180, radial: 6, glow: .4 })); };
    ring(0, 0xffe066, 'ecuador', .02); ring(23.44, 0xff9f43, 'tropicos'); ring(-23.44, 0xff9f43, 'tropicos'); ring(66.56, 0x74b9ff, 'polares'); ring(-66.56, 0x74b9ff, 'polares');
    const mer = (lon, color, part, w = .012) => { const pts = []; for (let la = -90; la <= 90; la += 4) pts.push(P(la, lon, 2.015)); return c.add(part, c.tube(pts, w, color, { segs: 90, radial: 6, glow: .4 })); };
    mer(0, 0xff4d6d, 'greenwich', .02);
    for (let lo = -150; lo <= 180; lo += 30) if (lo) mer(lo, 0xdfe6e9, 'paralelos', .006);
    for (const la of [-60, -30, 30, 60]) ring(la, 0xdfe6e9, 'paralelos', .006);
    c.deco(c.cyl(.025, .025, 5, 0xbdc3c7, { at: [0, 0, 0] }));
  },
  onSurfaceTap(hit, api) {
    const p = api.root.worldToLocal(hit.point.clone()).normalize(), lat = Math.asin(p.y) * 180 / Math.PI;
    let lon = Math.atan2(p.z, -p.x) * 180 / Math.PI - 180; if (lon < -180) lon += 360;
    const hemi = (lat >= 0 ? 'hemisferio norte' : 'hemisferio sur') + ' · ' + (lon >= 0 ? 'hemisferio oriental' : 'hemisferio occidental');
    return { title: 'Coordenadas del punto', text: 'Latitud ' + fmt(lat, 'N', 'S') + ' · Longitud ' + fmt(lon, 'E', 'O') + '.', hint: hemi + '. Los contornos son simplificados.' };
  },
  animate(t, api) { api.root.rotation.y = t * .12; },
  animateLabel: 'Rotación'
});
})();
