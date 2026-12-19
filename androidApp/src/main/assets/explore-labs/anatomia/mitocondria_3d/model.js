/* Mitocondria en corte longitudinal. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['mitocondria_3d'],
  title: 'Mitocondria',
  subtitle: 'Corte longitudinal · toca una parte',
  intro: 'La mitocondria es la «central energética» de la célula: en sus membranas y su matriz se completa la respiración aeróbica.',
  view: { theta: 18, phi: 70, zoom: 3.12 },
  parts: [
    { id: 'externa', name: 'Membrana externa', info: 'Lisa y permeable a moléculas pequeñas gracias a proteínas llamadas porinas.' },
    { id: 'interna', name: 'Membrana interna', info: 'Muy plegada y poco permeable. En ella están la cadena de transporte de electrones y la ATP sintasa.' },
    { id: 'crestas', name: 'Crestas mitocondriales', info: 'Pliegues de la membrana interna que aumentan la superficie para fabricar más ATP.' },
    { id: 'espacio', name: 'Espacio intermembranoso', info: 'Zona entre las dos membranas donde se acumulan protones (H⁺) bombeados por la cadena respiratoria.' },
    { id: 'matriz', name: 'Matriz mitocondrial', info: 'Interior gelatinoso donde ocurre el ciclo de Krebs y la oxidación de los ácidos grasos.' },
    { id: 'adn', name: 'ADN mitocondrial', info: 'ADN circular propio, heredado por vía materna. Apoya la teoría endosimbiótica.' },
    { id: 'ribosomas', name: 'Ribosomas mitocondriales', info: 'Ribosomas pequeños, parecidos a los de las bacterias, que fabrican algunas proteínas propias.' },
    { id: 'atpsintasa', name: 'ATP sintasa', info: 'Enzima de la membrana interna que usa el regreso de los H⁺ para unir ADP + P y formar ATP.' }
  ],
  build(c) {
    const shell = (r, len, color, o) => {
      const prof = [], half = len / 2;
      for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(.0001, Math.cos(a) * r), -half + Math.sin(a) * r)); }
      for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(.0001, Math.cos(a) * r), half + Math.sin(a) * r)); }
      return c.mesh(new THREE.LatheGeometry(prof, 64, Math.PI / 2, Math.PI), color, { double: true, rot: [0, 0, 90], ...o });
    };
    c.add('externa', shell(1.3, 3.4, 0xe8604c, { rough: .5 }));
    c.add('espacio', shell(1.22, 3.4, 0xffd6c9, { opacity: .25 }));
    c.add('interna', shell(1.12, 3.3, 0xf39c82, { rough: .5 }));
    c.add('matriz', shell(1.05, 3.2, 0xffe9c2, { opacity: .5 }));
    for (let i = 0; i < 7; i++) {
      const x = -1.9 + i * .63, h = .75 + (i % 2) * .15;
      const fold = c.box(.12, h * 2, .05, 0xf28c6c, { at: [x, (i % 2 ? .25 : -.25), -.02], rot: [0, 0, 0] });
      fold.geometry = new THREE.CylinderGeometry(.07, .07, h * 1.6, 12, 1, false, 0, Math.PI); fold.rotation.set(Math.PI / 2, 0, 0); fold.position.set(x, (i % 2 ? .3 : -.3), -.15);
      fold.scale.set(1, 1, 1.4); c.add('crestas', fold);
      for (let k = 0; k < 4; k++) c.add('atpsintasa', c.sphere(.045, 0x8e44ad, { w: 8, h: 6, at: [x + .09, (i % 2 ? .3 : -.3) + (k - 1.5) * .25, -.2] }));
    }
    const pts = []; for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2; pts.push([.9 + Math.cos(a) * .18, -.55 + Math.sin(a) * .12, -.3]); }
    c.add('adn', c.tube(pts, .025, 0x2f6fd8, { closed: true }));
    const r = c.rand(8);
    for (let i = 0; i < 26; i++) c.add('ribosomas', c.sphere(.035, 0x3d2b66, { w: 6, h: 5, at: [(r() - .5) * 3.4, (r() - .5) * 1.4, -r() * .7] }));
  }
});
