/* Fases de la Luna y eclipses: la luz llega del Sol (a la derecha) y la Luna siempre tiene iluminada la mitad que lo mira.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Distancias y tamaños sin escala. */
(() => {
const R = 3.1, groups = {}, PH = [
  ['nueva', 'Luna nueva', 'La Luna está entre la Tierra y el Sol: nos muestra su cara oscura y no se ve.'],
  ['creciente', 'Luna creciente', 'Se empieza a ver un borde iluminado que crece cada noche.'],
  ['cuarto_creciente', 'Cuarto creciente', 'Vemos iluminada la mitad del disco. Han pasado unos 7 días desde la luna nueva.'],
  ['gibosa_creciente', 'Gibosa creciente', 'Se ve iluminada más de la mitad y sigue creciendo.'],
  ['llena', 'Luna llena', 'La Tierra está entre el Sol y la Luna: vemos toda su cara iluminada. Unos 14–15 días después de la nueva.'],
  ['gibosa_menguante', 'Gibosa menguante', 'La parte iluminada empieza a disminuir.'],
  ['cuarto_menguante', 'Cuarto menguante', 'Otra vez se ve la mitad del disco, ahora del lado contrario.'],
  ['menguante', 'Luna menguante', 'Queda un borde fino antes de volver a la luna nueva. El ciclo completo dura unos 29,5 días.']];
Rastro3D.start({
  title: 'Fases de la Luna y eclipses',
  subtitle: 'La Luna alrededor de la Tierra · toca una posición',
  intro: 'La Luna no tiene luz propia: refleja la del Sol. Siempre tiene iluminada la mitad que mira al Sol; según dónde esté en su órbita, desde la Tierra vemos más o menos de esa mitad.',
  view: { theta: 30, phi: 50, zoom: 2.3 },
  guide: window.LUNA_GUIDE,
  explode: false, focus: false,
  lighting: { from: [10, 0, 0], ambient: .1, power: 2 },
  animate(t, api) { const e = groups.tierra; if (e) e.rotation.y = t * .6; }, animateLabel: 'Rotación',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Distancias y tamaños sin escala.',
  modes: {
    label: 'Ver', initial: 'fases', items: [
      { id: 'fases', name: 'Fases', title: 'Fases de la Luna', info: 'La Luna da una vuelta a la Tierra en unos 27 días, pero el ciclo de fases dura unos 29,5 días (mes sinódico). Siempre nos muestra la misma cara.' },
      { id: 'solar', name: 'Eclipse de Sol', title: 'Eclipse de Sol', info: 'En luna nueva, si la Luna se alinea exactamente entre el Sol y la Tierra, su sombra cae sobre la Tierra. Donde llega la sombra oscura (umbra) el eclipse es total.', fact: 'No ocurre cada mes porque la órbita lunar está inclinada unos 5° respecto a la de la Tierra.' },
      { id: 'lunar', name: 'Eclipse de Luna', title: 'Eclipse de Luna', info: 'En luna llena, si la Luna entra en la sombra de la Tierra, se oscurece. Se ve rojiza porque la atmósfera terrestre desvía hacia ella la luz roja.', fact: 'Se ve desde toda la mitad de la Tierra que es de noche en ese momento.' }],
    onChange(id) { groups.fases.visible = id === 'fases'; groups.solar.visible = id === 'solar'; groups.lunar.visible = id === 'lunar'; }
  },
  parts: [
    { id: 'sol', name: 'Luz del Sol', info: 'El Sol está muy lejos, a la derecha: sus rayos llegan casi paralelos a la Tierra y a la Luna.' },
    { id: 'tierra', name: 'Tierra', info: 'La mitad que mira al Sol es de día; la otra, de noche.' },
    ...PH.map(([id, name, info]) => ({ id, name, info })),
    { id: 'sombra', name: 'Sombra (umbra)', info: 'Cono de sombra total. En un eclipse de Sol es la sombra de la Luna; en uno de Luna, la de la Tierra.' },
    { id: 'luna_eclipse', name: 'Luna en el eclipse', info: 'Posición de la Luna en el eclipse: en luna nueva para el de Sol, en luna llena para el de Luna.' }
  ],
  build(c) {
    const grp = id => { const g = c.group([]); groups[id] = g; c.root.add(g); return g; };
    // rayos de luz y Sol lejano
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) c.add('sol', c.group([c.cyl(.015, .015, 1.6, 0xffd36e, { glow: .8, rot: [0, 0, 90], at: [6.2, -1.6 + i * .8, -1 + j * 2] }), c.cone(.06, .18, 0xffd36e, { glow: .8, rot: [0, 0, 90], at: [5.3, -1.6 + i * .8, -1 + j * 2] })]));
    // Tierra con continentes
    const s = c.sphere(.85, 0xffffff, { w: 64, h: 40, rough: .7 }), p = s.geometry.attributes.position, col = [], n = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i).normalize(); const hh = Rastro3D.fbm(n.x * 1.8 + 2, n.y * 1.8, n.z * 1.8 + 5, 5, 4), cc = new THREE.Color(Math.abs(n.y) > .88 ? 0xf2f6fa : hh > .08 ? 0x5f9b4c : 0x2f6db3).convertSRGBToLinear(); col.push(cc.r, cc.g, cc.b); }
    s.geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); s.material.vertexColors = true;
    const e = c.group([s]); groups.tierra = e; c.add('tierra', e);
    const moon = (at, color = 0xd9d6cc) => c.blob(.36, color, { noise: .04, seed: 3, at, rough: .9, outline: true });
    // fases: ocho posiciones en la órbita
    const gF = grp('fases');
    gF.add(c.deco(c.torus(R, .012, 0x56688a, { rot: [90, 0, 0], rs: 4, ts: 160, opacity: .7 })));
    PH.forEach(([id], k) => { const a = k * Math.PI / 4, m = moon([R * Math.cos(a), 0, -R * Math.sin(a)]); c.add(id, m); gF.add(m); });
    // eclipse de Sol: Luna entre Sol y Tierra con su sombra sobre la Tierra
    const gS = grp('solar'), mS = moon([2.2, 0, 0]); c.add('luna_eclipse', mS); gS.add(mS);
    const coneS = c.cone(.36, 1.4, 0x05070c, { opacity: .55, rot: [0, 0, 90], at: [1.3, 0, 0] }); c.add('sombra', coneS); gS.add(coneS);
    // eclipse de Luna: Luna dentro de la sombra de la Tierra (rojiza)
    const gL = grp('lunar'), mL = moon([-3.2, 0, 0], 0x9a4a32); c.add('luna_eclipse', mL); gL.add(mL);
    const coneL = c.cone(.85, 4.2, 0x05070c, { opacity: .45, rot: [0, 0, 90], at: [-2.1, 0, 0] }); c.add('sombra', coneL); gL.add(coneL);
  }
});
})();
