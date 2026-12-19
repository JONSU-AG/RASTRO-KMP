/* Inducción electromagnética (Faraday y Lenz): un imán entra y sale de una bobina y el galvanómetro marca la corriente inducida.
 * Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
let magnet = null, needle = null, arrows = [], readout = null;
const xOf = t => -1.8 + 1.1 * (1 - Math.cos(t * 1.1));      // el imán va y vuelve: de −1,8 a 0,4 (entra en la bobina)
Rastro3D.start({
  title: 'Inducción electromagnética',
  subtitle: 'Imán, bobina y galvanómetro · mira la aguja',
  intro: 'Cuando el campo magnético que atraviesa una bobina cambia, aparece en ella una corriente inducida. Si el imán se queda quieto, no hay corriente aunque esté dentro.',
  view: { theta: 0, phi: 76, zoom: 4.3 },
  guide: window.INDUCCION_GUIDE,
  explode: false, focus: false,
  animateLabel: 'Mover el imán',
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT).',
  parts: [
    { id: 'iman', name: 'Imán', info: 'Al acercarlo o alejarlo cambia el flujo magnético dentro de la bobina. Más rápido = más corriente.', fact: 'Ley de Faraday: ε = −N · ΔΦ / Δt.' },
    { id: 'bobina', name: 'Bobina', info: 'Alambre enrollado en N espiras. Con más espiras, la fuerza electromotriz inducida es mayor.' },
    { id: 'galvanometro', name: 'Galvanómetro', info: 'Mide corrientes pequeñas. La aguja se desvía a un lado cuando el imán entra y al otro cuando sale.' },
    { id: 'corriente_inducida', name: 'Corriente inducida', info: 'Su sentido se opone al cambio que la produce (ley de Lenz): al acercar el norte, la bobina forma un norte que lo repele.', fact: 'Si el imán está quieto la corriente es cero.' },
    { id: 'lineas_campo', name: 'Líneas de campo', info: 'Campo del imán que atraviesa las espiras. El flujo magnético Φ = B · A · cos θ.' },
    { id: 'cables', name: 'Cables', info: 'Cierran el circuito entre la bobina y el galvanómetro.' }
  ],
  build(c) {
    const hel = []; for (let i = 0; i <= 500; i++) { const t = i / 500, a = t * 12 * 2 * Math.PI; hel.push(new THREE.Vector3(.2 + 2.2 * t, .6 * Math.cos(a), .6 * Math.sin(a))); }
    c.add('bobina', c.tube(hel, .05, 0xc87533, { segs: 800, radial: 8, metal: .6, rough: .3 }));
    // imán con sus líneas (se mueven juntos)
    magnet = c.group([c.box(.75, .34, .34, 0xe5484d, { at: [.375, 0, 0], outline: true }), c.box(.75, .34, .34, 0x3d6ee8, { at: [-.375, 0, 0], outline: true })]);
    c.add('iman', magnet);
    const lines = c.group([]);
    for (const L of [1.1, 1.6]) for (let k = 0; k < 4; k++) {
      const phi = k * Math.PI / 2, pts = [];
      for (let i = 0; i <= 30; i++) { const th = .35 + (Math.PI - .7) * i / 30, r = L * Math.sin(th) ** 2; pts.push(new THREE.Vector3(r * Math.cos(th), r * Math.sin(th) * Math.cos(phi), r * Math.sin(th) * Math.sin(phi))); }
      lines.add(c.tube(pts, .01, 0x5b8def, { radial: 5, opacity: .7 }));
    }
    c.add('lineas_campo', lines); magnet.userData.lines = lines;
    // galvanómetro
    const dial = c.cyl(.42, .42, .04, 0xf4f6f9, { rot: [90, 0, 0], at: [0, 0, .14], segs: 40 });
    needle = c.box(.035, .36, .02, 0xe5484d, { at: [0, .17, 0] }); const piv = c.group([needle], { at: [0, -.12, .18] });
    const scale = c.torus(.32, .012, 0x55667a, { arc: Math.PI * .7, rot: [0, 0, 36], at: [0, -.12, .17], rs: 4 });
    const galv = c.group([c.box(1.3, 1.0, .25, 0x2c3e57, { outline: true }), dial, scale, piv], { at: [1.3, -1.7, 0] });
    galv.userData.pivot = piv; c.add('galvanometro', galv);
    c.add('cables', c.tube([[.2, -.6, 0], [.2, -1.3, 0], [.7, -1.6, 0]], .025, 0x55667a, { radial: 6 }), c.tube([[2.4, -.6, 0], [2.4, -1.3, 0], [1.9, -1.6, 0]], .025, 0x55667a, { radial: 6 }));
    // flechas de corriente sobre la bobina
    for (let i = 0; i < 3; i++) { const a = c.cone(.08, .22, 0xf2b400, { glow: .8, at: [.7 + i * .6, .68, 0], rot: [90, 0, 0] }); c.add('corriente_inducida', a); arrows.push(a); }
    // lectura de la corriente en la hoja
    readout = document.createElement('p'); readout.className = 'hint'; readout.style.fontWeight = '700';
    setTimeout(() => document.querySelector('.sheet .row')?.before(readout), 0);
  },
  animate(t) {
    const x = xOf(t); magnet.position.x = x; magnet.userData.lines.position.x = x;
    const v = 1.1 * 1.1 * Math.sin(t * 1.1);   // velocidad exacta del imán (no depende de los cuadros por segundo)
    // la corriente depende de la rapidez y crece cerca de la bobina
    const near = Math.exp(-((x - .1) ** 2) * .9), I = Math.max(-1, Math.min(1, v * near * .9));
    needle.parent.rotation.z = -I * .9;
    arrows.forEach(a => { a.visible = Math.abs(I) > .05; a.rotation.x = I > 0 ? Math.PI / 2 : -Math.PI / 2; a.material.emissiveIntensity = .3 + Math.abs(I); });
    if (readout) readout.textContent = Math.abs(I) < .05 ? 'Corriente: casi cero (el flujo no cambia).' : I > 0 ? 'El imán entra: corriente en un sentido.' : 'El imán sale: corriente en sentido contrario.';
  }
});
})();
