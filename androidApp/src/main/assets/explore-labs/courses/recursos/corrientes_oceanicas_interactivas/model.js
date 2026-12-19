/* Corrientes oceánicas en un globo: cálidas (rojas) y frías (azules), la de Humboldt frente al Perú y lo que cambia con El Niño.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. Trazos aproximados. */
(() => {
const { L, PERU } = window.RASTRO_LAND, R = 2;
const P = (lat, lon, r = R) => { const phi = (lon + 180) / 360 * Math.PI * 2, th = (90 - lat) / 180 * Math.PI; return new THREE.Vector3(-Math.cos(phi) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(phi) * Math.sin(th) * r); };
const flows = [], tubes = {}; let ninoPatch = null, mode = 'todas';
Rastro3D.start({
  title: 'Corrientes oceánicas',
  subtitle: 'Cálidas y frías · la de Humboldt frente al Perú',
  intro: 'Las corrientes son ríos de agua dentro del océano, movidos por el viento, la rotación de la Tierra y las diferencias de temperatura y salinidad. Las cálidas vienen del ecuador; las frías, de los polos o del fondo.',
  view: { theta: 15, phi: 96, zoom: 3.7 },
  guide: window.CORRIENTES_GUIDE,
  explode: false, focus: false,
  animate(t) { flows.forEach(f => { const k = (t * .06 + f.k) % 1; f.m.position.copy(f.curve.getPointAt(k)); }); if (ninoPatch) ninoPatch.material.opacity = mode === 'nino' ? .5 + .15 * Math.sin(t * 2) : 0; },
  animateLabel: 'Movimiento',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Trazos de las corrientes aproximados.',
  modes: {
    label: 'Ver', initial: 'todas', items: [
      { id: 'todas', name: 'Todas', title: 'Corrientes del mundo', info: 'Rojo: corrientes cálidas (llevan agua del ecuador hacia los polos). Azul: corrientes frías (de los polos hacia el ecuador). Juntas reparten el calor del planeta.' },
      { id: 'calidas', name: 'Cálidas', title: 'Corrientes cálidas', info: 'Templan el clima de las costas que bañan y traen lluvias. Ejemplo: la del Golfo hace que Europa occidental sea más templada.' },
      { id: 'frias', name: 'Frías', title: 'Corrientes frías', info: 'Enfrían el aire de la costa y hacen que llueva poco: por eso hay desiertos costeros como el de Atacama y la costa peruana.' },
      { id: 'nino', name: 'El Niño', title: 'Fenómeno El Niño', info: 'Los vientos alisios se debilitan, aguas cálidas del Pacífico central llegan a la costa peruana y frenan el afloramiento: baja la anchoveta y hay lluvias intensas en el norte del Perú.', fact: 'Lo contrario, con aguas más frías de lo normal, es La Niña.' }],
    onChange(id) {
      mode = id;
      for (const [k, list] of Object.entries(tubes)) {
        const warm = k === 'calidas' || k === 'ecuatoriales' || k === 'contracorriente';
        const on = id === 'todas' || (id === 'calidas' && warm) || (id === 'frias' && !warm) || id === 'nino';
        list.forEach(o => { o.visible = on; });
      }
      // con El Niño la corriente de Humboldt y el afloramiento se debilitan
      (tubes.humboldt || []).forEach(o => o.scale.setScalar(id === 'nino' ? .6 : 1));
    }
  },
  parts: [
    { id: 'humboldt', name: 'Corriente de Humboldt', info: 'Corriente fría que sube desde el sur pegada a la costa del Perú y Chile. Enfría el aire costero, por eso casi no llueve en la costa peruana.', fact: 'También se llama Corriente Peruana.' },
    { id: 'afloramiento', name: 'Afloramiento', info: 'Los vientos alejan el agua superficial de la costa y sube agua fría y profunda cargada de nutrientes. Alimenta al plancton y a la anchoveta: el mar peruano es uno de los más productivos del mundo.' },
    { id: 'peru', name: 'Perú', info: 'Su costa desértica, su clima templado y su gran riqueza pesquera dependen de la corriente de Humboldt.' },
    { id: 'frias', name: 'Otras corrientes frías', info: 'California, Canarias, Benguela, Labrador y Oyashio: bajan de latitudes altas o suben del fondo por la costa oeste de los continentes.' },
    { id: 'calidas', name: 'Corrientes cálidas', info: 'Golfo, Kuroshio, Brasil, Agujas y Australiana del este: llevan agua tibia del ecuador hacia los polos por la costa este de los continentes.' },
    { id: 'ecuatoriales', name: 'Corrientes ecuatoriales', info: 'Empujadas por los vientos alisios, cruzan el océano de este a oeste cerca del ecuador.' },
    { id: 'contracorriente', name: 'Contracorriente ecuatorial', info: 'Fluye de oeste a este entre las ecuatoriales. Durante El Niño se refuerza y trae agua cálida hacia Sudamérica.' },
    { id: 'circumpolar', name: 'Circumpolar antártica', info: 'La corriente más grande: rodea la Antártida de oeste a este sin chocar con ningún continente.' }
  ],
  build(c) {
    // textura del planeta (océano y continentes)
    const cv = document.createElement('canvas'); cv.width = 2048; cv.height = 1024; const g = cv.getContext('2d');
    g.fillStyle = '#2b6fae'; g.fillRect(0, 0, 2048, 1024);
    const X = lon => (lon + 180) / 360 * 2048, Y = lat => (90 - lat) / 180 * 1024;
    const poly = (pts, fill) => { g.beginPath(); pts.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = '#6b5a3a'; g.lineWidth = 2; g.stroke(); };
    for (const pts of Object.values(L)) poly(pts, '#d8c99a');
    poly(PERU, '#e5b54a'); g.fillStyle = '#eef3f6'; g.fillRect(0, Y(-66), 2048, 1024 - Y(-66)); g.fillRect(0, 0, 2048, Y(84));
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const earth = c.mesh(new THREE.SphereGeometry(R, 96, 64), 0xffffff, { material: new THREE.MeshStandardMaterial({ map: tex, roughness: .85 }) });
    Object.assign(earth.material.userData, { baseOpacity: 1, baseTransparent: false, baseEmissive: earth.material.emissive.clone(), baseEI: 0 });
    c.deco(earth);
    c.add('peru', c.sphere(.07, 0xe5b54a, { glow: .5, at: P(-9.5, -75, R + .03).toArray() }));
    // corrientes: tubo sobre la superficie y gotas que avanzan en su sentido
    window.RASTRO_CURRENTS.forEach(([id, , warm, pts], n) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([lo, la]) => P(la, lo, R + .035)));
      const col = warm ? 0xe5484d : 0x2f86d6, w = id === 'humboldt' ? .035 : .022;
      const tube = c.tube(curve.getPoints(Math.max(24, pts.length * 12)), w, col, { glow: .35, radial: 6 });
      c.add(id, tube); (tubes[id] = tubes[id] || []).push(tube);
      const steps = id === 'circumpolar' ? 8 : 3;
      for (let i = 0; i < steps; i++) { const m = c.sphere(w * 1.9, 0xffffff, { glow: .6, w: 12, h: 8 }); m.userData.flow = true; c.add(id, m); tubes[id].push(m); flows.push({ m, curve, k: i / steps + n * .07 }); }
    });
    // afloramiento frente al Perú y mancha cálida de El Niño
    for (let i = 0; i < 3; i++) c.add('afloramiento', c.cone(.05, .14, 0x2fb47e, { glow: .5, at: P(-6 - i * 5, -81 - i, R + .06).toArray() }));
    ninoPatch = c.mesh(new THREE.SphereGeometry(R + .02, 48, 24, 1.396, .42, 1.43, .35), 0xff8a3d, { opacity: 0, double: true, glow: .6 });
    c.deco(ninoPatch);
  }
});
})();
