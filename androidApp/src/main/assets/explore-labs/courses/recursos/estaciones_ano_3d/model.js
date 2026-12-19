/* Estaciones del año: la Tierra en solsticios y equinoccios, con el eje inclinado 23,5° siempre hacia el mismo lado.
 * La luz sale del Sol (en el centro): la mitad iluminada de cada Tierra es la real. Modelo procedimental RASTRO (MIT). */
(() => {
const TILT = 23.44 * Math.PI / 180, R = 4.2, earths = [];
Rastro3D.start({
  title: 'Estaciones del año',
  subtitle: 'Solsticios y equinoccios · toca una posición',
  intro: 'Las estaciones no se deben a la distancia al Sol, sino a la inclinación del eje terrestre (23,5°), que apunta siempre hacia el mismo lado. Cada hemisferio recibe los rayos más directos en una parte de la órbita.',
  view: { theta: 0, phi: 58, zoom: 2.8 },
  guide: window.ESTACIONES_GUIDE,
  explode: false, focus: false,
  lighting: { point: [0, 0, 0], ambient: .14, power: 2 },
  animate(t) { earths.forEach(e => { e.userData.spin.rotation.y = t * .8; }); }, animateLabel: 'Rotación',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Distancias y tamaños sin escala.',
  parts: [
    { id: 'sol', name: 'Sol', info: 'Ilumina siempre la mitad de la Tierra que mira hacia él.' },
    { id: 'orbita', name: 'Órbita', info: 'La Tierra da una vuelta al Sol en 365,25 días (traslación). La órbita es casi circular.', fact: 'En enero la Tierra está más cerca del Sol (perihelio) y aun así en el hemisferio norte es invierno.' },
    { id: 'solsticio_dic', name: 'Solsticio de diciembre', info: 'Hacia el 21 de diciembre el hemisferio sur se inclina hacia el Sol: empieza el verano en el Perú y el invierno en el norte. Los rayos caen perpendiculares sobre el trópico de Capricornio.', fact: 'Es el día más largo del año en el hemisferio sur.' },
    { id: 'equinoccio_mar', name: 'Equinoccio de marzo', info: 'Hacia el 21 de marzo el eje no se inclina hacia el Sol ni se aleja: el día y la noche duran casi igual en todo el planeta. Empieza el otoño en el hemisferio sur.' },
    { id: 'solsticio_jun', name: 'Solsticio de junio', info: 'Hacia el 21 de junio el hemisferio norte se inclina hacia el Sol: invierno en el Perú y verano en el norte. Los rayos caen perpendiculares sobre el trópico de Cáncer.', fact: 'Es la noche más larga del año en el hemisferio sur.' },
    { id: 'equinoccio_sep', name: 'Equinoccio de septiembre', info: 'Hacia el 23 de septiembre, otra vez día y noche iguales. Empieza la primavera en el hemisferio sur.' },
    { id: 'eje', name: 'Eje inclinado', info: 'El eje de rotación forma 23,5° con la perpendicular a la órbita y apunta siempre hacia la estrella Polar.' },
    { id: 'ecuador', name: 'Ecuador', info: 'Línea que divide la Tierra en hemisferio norte y sur. En los equinoccios los rayos del Sol le llegan perpendiculares.' }
  ],
  build(c) {
    c.add('sol', c.sphere(.9, 0xffcf4a, { glow: 1.3, w: 64, h: 40 }));
    c.add('orbita', c.torus(R, .015, 0x9fb2cc, { rot: [90, 0, 0], rs: 5, ts: 180, opacity: .7 }));
    for (let i = 0; i < 4; i++) { const a = Math.PI / 2 + i * Math.PI / 2 - .25; c.add('orbita', c.cone(.09, .26, 0x9fb2cc, { at: [R * Math.cos(a), 0, -R * Math.sin(a)], rot: [0, a * 180 / Math.PI, 90] })); }
    // Tierra con continentes (colores por vértice), eje y ecuador. Polo norte inclinado hacia +x.
    const earth = () => {
      const s = c.sphere(.55, 0xffffff, { w: 64, h: 40, rough: .7 }), p = s.geometry.attributes.position, col = [], n = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i).normalize(); const hh = Rastro3D.fbm(n.x * 1.8 + 2, n.y * 1.8, n.z * 1.8 + 5, 5, 4), cc = new THREE.Color(Math.abs(n.y) > .88 ? 0xf2f6fa : hh > .08 ? 0x5f9b4c : 0x2f6db3).convertSRGBToLinear(); col.push(cc.r, cc.g, cc.b); }
      s.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); s.material.vertexColors = true;
      const spin = c.group([s]), tilt = c.group([spin]); tilt.rotation.z = -TILT; tilt.userData.spin = spin; return tilt;
    };
    const pos = [['solsticio_dic', 0], ['equinoccio_mar', Math.PI / 2], ['solsticio_jun', Math.PI], ['equinoccio_sep', 3 * Math.PI / 2]];
    for (const [id, a] of pos) {
      const at = [R * Math.cos(a), 0, -R * Math.sin(a)], e = earth(); e.position.set(...at); c.add(id, e); earths.push(e);
      const ax = c.cyl(.025, .025, 1.6, 0x2c3e57, { at, rot: [0, 0, -TILT * 180 / Math.PI] }); c.add('eje', ax);
      c.add('eje', c.cone(.06, .14, 0xe5484d, { at: [at[0] + .8 * Math.sin(TILT), .8 * Math.cos(TILT), at[2]], rot: [0, 0, -TILT * 180 / Math.PI] }));
      const eq = c.torus(.565, .012, 0xffffff, { rot: [90, 0, 0], rs: 4, ts: 80, glow: .3 }); c.add('ecuador', eq); e.add(eq);   // sigue la inclinación de su Tierra
    }
  }
});
})();
