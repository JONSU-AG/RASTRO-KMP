/* Sismo: falla, hipocentro, epicentro y ondas P, S y superficiales con sismograma. Modelo procedimental RASTRO (MIT). */
(() => {
const VP = 1.7, VS = 1.0, VR = .75, T = 9;
const H = { x: -.6, y: -1.7, z: 0 }; // hipocentro bajo la superficie (y = 0 es la superficie)
let seis = null, seisCtx = null, seisTex = null, lastT = -1;
Rastro3D.start({
  guide: (window.GUIDES || {})['sismos_3d'],
  title: 'Sismos: ondas y efectos',
  subtitle: 'Mira cómo viaja un terremoto · toca una parte',
  intro: 'La energía acumulada en una falla se libera de golpe en el hipocentro. Viaja en ondas P (las más rápidas), ondas S y, al llegar a la superficie, ondas superficiales, que son las que más daño causan.',
  view: { theta: 35, phi: 64, zoom: 3.6 },
  explode: false,
  parts: [
    { id: 'falla', name: 'Falla', info: 'Fractura de la corteza donde los bloques se desplazan. Al romperse de golpe produce el sismo.' },
    { id: 'hipocentro', name: 'Hipocentro (foco)', info: 'Punto en el interior de la Tierra donde se origina el sismo.' },
    { id: 'epicentro', name: 'Epicentro', info: 'Punto de la superficie justo encima del hipocentro: allí suele sentirse con más fuerza.' },
    { id: 'ondasp', name: 'Ondas P (primarias)', info: 'Ondas de compresión, las más rápidas: atraviesan sólidos y líquidos y llegan primero al sismógrafo.' },
    { id: 'ondass', name: 'Ondas S (secundarias)', info: 'Ondas de cizalla, más lentas: mueven el suelo de lado a lado y no atraviesan líquidos.' },
    { id: 'superficiales', name: 'Ondas superficiales', info: 'Ondas Love y Rayleigh que viajan por la superficie: son lentas pero las más destructivas.' },
    { id: 'estratos', name: 'Capas de la corteza', info: 'Estratos de roca de la corteza terrestre por donde viajan las ondas.' },
    { id: 'ciudad', name: 'Edificaciones', info: 'Las casas tiemblan cuando llegan las ondas; la intensidad depende de la distancia, del suelo y de la construcción.' },
    { id: 'sismografo', name: 'Sismógrafo', info: 'Registra el movimiento del suelo en un sismograma: primero llegan las ondas P, luego las S y al final las superficiales.' }
  ],
  build(c) {
    const layers = [[0x7a9a5b, .25], [0xb8956a, .7], [0x9c7652, .9], [0x7d5c45, 1.0]]; let y = 0;
    for (const [col, h] of layers) {
      c.add('estratos', c.box(2.4, h, 3.4, col, { at: [-1.3, y - h / 2, 0], opacity: .5 }), c.box(2.4, h, 3.4, col, { at: [1.3, y - h / 2 - .08, 0], opacity: .5 }));
      y -= h;
    }
    const fault = c.box(.04, 3, 3.4, 0x3b2a1a, { at: [0, -1.4, 0], rot: [0, 0, 12] }); c.add('falla', fault);
    c.add('hipocentro', c.sphere(.12, 0xff3b30, { glow: 1, at: [H.x, H.y, H.z] }));
    c.add('epicentro', c.cyl(.18, .18, .03, 0xffd60a, { glow: .8, at: [H.x, .03, H.z] }), c.cone(.08, .25, 0xffd60a, { at: [H.x, .25, H.z], rot: [180, 0, 0] }));
    const shell = (color) => { const m = c.mesh(new THREE.SphereGeometry(1, 48, 32), color, { opacity: .25, double: true, at: [H.x, H.y, H.z] }); m.material.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)]; return m; };
    c.add('ondasp', shell(0x4cc9f0)); c.add('ondass', shell(0xf72585));
    const rings = []; for (let k = 0; k < 3; k++) rings.push(c.torus(1, .03, 0xffb703, { rot: [90, 0, 0], at: [H.x, .04, H.z], glow: .5 }));
    c.add('superficiales', ...rings);
    const houses = []; const r = c.rand(3);
    for (let i = 0; i < 9; i++) {
      const g = c.group([], { at: [(r() - .5) * 4.2, 0, (r() - .5) * 2.8] });
      g.add(c.box(.28, .26, .28, 0xf5f1e6, { at: [0, .13, 0] }), c.cone(.24, .18, 0xc0392b, { at: [0, .35, 0], segs: 4, rot: [0, 45, 0] }));
      g.userData.d = Math.hypot(g.position.x - H.x, g.position.z - H.z); houses.push(g);
    }
    c.add('ciudad', ...houses);
    seis = document.createElement('canvas'); seis.width = 512; seis.height = 160; seisCtx = seis.getContext('2d'); seisTex = new THREE.CanvasTexture(seis); seisTex.encoding = THREE.sRGBEncoding;
    const sg = c.group([], { at: [2.0, 0, 1.3] });
    sg.add(c.box(.7, .3, .4, 0x34495e, { at: [0, .15, 0] }));
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), new THREE.MeshBasicMaterial({ map: seisTex, side: THREE.DoubleSide }));
    paper.position.set(0, .75, 0); sg.add(paper); c.add('sismografo', sg);
    sg.userData.d = Math.hypot(2.0 - H.x, 1.3 - H.z);
  },
  animate(t, api) {
    const s = t % T, P = api.parts;
    const grow = (o, R) => { o.visible = R > .05 && R < 6; o.scale.setScalar(Math.max(.01, R)); o.material.opacity = Math.max(0, .35 - R * .05); };
    grow(P.get('ondasp')[0], s * VP); grow(P.get('ondass')[0], Math.max(0, s - .2) * VS);
    const surfStart = Math.abs(H.y) / VS;
    P.get('superficiales').forEach((o, k) => { const R = Math.max(0, (s - surfStart - k * .35) * VR); o.visible = R > .05 && R < 4; o.scale.set(R, R, 1); });
    const shake = d => {
      const arrive = (v, d0) => s - Math.hypot(d0, Math.abs(H.y)) / v;
      const aP = arrive(VP, d), aS = arrive(VS, d), aR = s - surfStart - d / VR;
      return (aP > 0 && aP < 1.5 ? Math.sin(aP * 40) * .15 * (1 - aP / 1.5) : 0) + (aS > 0 && aS < 2 ? Math.sin(aS * 25) * .4 * (1 - aS / 2) : 0) + (aR > 0 && aR < 2.5 ? Math.sin(aR * 14) * 1 * (1 - aR / 2.5) : 0);
    };
    P.get('ciudad').forEach(g => { const k = shake(g.userData.d) / Math.max(1, g.userData.d * .5); g.rotation.z = k * .25; g.position.x = g.userData.base.x + k * .05; });
    const h = P.get('hipocentro')[0]; h.material.emissiveIntensity = s < .4 ? 2 : .6;
    // Sismograma
    if (s < lastT) { seisCtx.fillStyle = '#fffdf5'; seisCtx.fillRect(0, 0, 512, 160); }
    lastT = s;
    if (s < .02) { seisCtx.fillStyle = '#fffdf5'; seisCtx.fillRect(0, 0, 512, 160); seisCtx.fillStyle = '#555'; seisCtx.font = '18px sans-serif'; seisCtx.fillText('Sismograma', 8, 22); }
    const x = s / T * 512, d = P.get('sismografo')[0].userData.d, a = shake(d);
    seisCtx.strokeStyle = '#c0392b'; seisCtx.lineWidth = 2; seisCtx.beginPath(); seisCtx.moveTo(x - 1.5, seisCtx._y ?? 90); const yy = 90 - a * 55; seisCtx.lineTo(x, yy); seisCtx.stroke(); seisCtx._y = yy;
    const mark = (v, label) => { const at = Math.hypot(d, Math.abs(H.y)) / v; if (Math.abs(s - at) < .03) { seisCtx.fillStyle = '#1d3557'; seisCtx.font = 'bold 16px sans-serif'; seisCtx.fillText(label, x + 2, 150); } };
    mark(VP, 'P'); mark(VS, 'S'); if (Math.abs(s - (surfStart + d / VR)) < .03) { seisCtx.fillStyle = '#1d3557'; seisCtx.font = 'bold 16px sans-serif'; seisCtx.fillText('Superficiales', x + 2, 150); }
    seisTex.needsUpdate = true;
  },
  animateLabel: 'Sismo'
});
})();
