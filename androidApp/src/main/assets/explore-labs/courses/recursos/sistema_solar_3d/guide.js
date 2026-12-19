/* Guía ilustrada del Sistema Solar: el Sol y los planetas en orden, con órbitas. RASTRO (MIT). Sin escala de distancias. */
(() => {
  const P = [['mercurio', 92, 4, '#a8a29b'], ['venus', 116, 7, '#e3c07a'], ['tierra', 142, 7.5, '#3f86d6'], ['marte', 166, 5, '#c8553a'],
    ['jupiter', 222, 17, '#d9a36b'], ['saturno', 276, 14, '#e2c787'], ['urano', 322, 10, '#8fd3dd'], ['neptuno', 360, 10, '#4a6fd1']];
  const orbit = x => `<path d="M${x},40 A${x - 20},210 0 0 1 ${x},260" fill="none" stroke="#c9d6e8" stroke-width="1" stroke-dasharray="3 4" opacity=".7"/>`;
  let s = `<rect x="0" y="0" width="390" height="300" fill="#0f1730"/>`;
  const R = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(9);
  for (let i = 0; i < 70; i++) s += `<circle cx="${(R() * 390).toFixed(1)}" cy="${(R() * 300).toFixed(1)}" r="${(R() * .9 + .2).toFixed(2)}" fill="#fff" opacity="${(.3 + R() * .6).toFixed(2)}"/>`;
  s += P.map(([, x]) => orbit(x)).join('');
  s += `<g data-part="sol"><circle cx="-40" cy="150" r="96" fill="#ffcf4a"/><circle cx="-40" cy="150" r="86" fill="#ffe27a"/></g>`;
  let belt = ''; for (let i = 0; i < 46; i++) belt += `<circle cx="${(192 + R() * 10).toFixed(1)}" cy="${(48 + R() * 204).toFixed(1)}" r="${(.8 + R()).toFixed(1)}" fill="#a39684"/>`;
  s += `<g data-part="cinturon">${belt}</g>`;
  for (const [id, x, r, c] of P) {
    s += `<g data-part="${id}"><circle cx="${x}" cy="150" r="${r}" fill="${c}" stroke="#0b1020" stroke-width="1.2"/>`;
    if (id === 'saturno') s += `<ellipse cx="${x}" cy="150" rx="${r * 1.9}" ry="${r * .45}" fill="none" stroke="#cdb57c" stroke-width="2.5"/>`;
    if (id === 'tierra') s += `<circle cx="${x + 10}" cy="140" r="2" fill="#ddd"/>`;
    s += `</g>`;
  }
  const anchors = { sol: [40, 150], cinturon: [196, 70] }; P.forEach(([id, x]) => { anchors[id] = [x, 150]; });
  window.SISTEMA_SOLAR_GUIDE = { viewBox: '0 0 390 300', svg: s, anchors };
})();
