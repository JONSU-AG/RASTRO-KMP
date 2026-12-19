/* Guía ilustrada: modelo de Bohr del carbono (6 p, 6 n, 2 + 4 electrones). RASTRO (MIT). */
(() => {
  const C = [150, 150];
  let nuc = '', R = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(3);
  const pts = []; for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 6 + 11 * Math.sqrt((i + .5) / 12); pts.push([C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]); }
  const prot = pts.filter((_, i) => i % 2 === 0), neut = pts.filter((_, i) => i % 2 === 1);
  const ball = ([x, y], f, s) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${f}" stroke="${s}" stroke-width="1.3"/>`;
  const el = (r, a) => [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)];
  const eK = [0, Math.PI].map(a => el(55, a + .6)), eL = [0, 1, 2, 3].map(k => el(105, k * Math.PI / 2 + .3));
  const svg = `<rect width="300" height="300" fill="#f6f8fc"/>
  <g data-part="nivel_k"><circle cx="150" cy="150" r="55" fill="none" stroke="#5b8def" stroke-width="2.5"/></g>
  <g data-part="nivel_l"><circle cx="150" cy="150" r="105" fill="none" stroke="#8a6ee6" stroke-width="2.5"/></g>
  <g data-part="neutrones">${neut.map(p => ball(p, '#9aa7b8', '#4b5768')).join('')}</g>
  <g data-part="protones">${prot.map(p => ball(p, '#e5484d', '#8f1f24')).join('')}<text x="150" y="154" text-anchor="middle" font-size="0" fill="none">+</text></g>
  <g data-part="electrones">${eK.concat(eL).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6.5" fill="#2fb4ff" stroke="#0b5b8c" stroke-width="1.3"/><path d="M${(x - 3).toFixed(1)},${y.toFixed(1)} h6" stroke="#fff" stroke-width="1.6"/>`).join('')}</g>`;
  window.ATOMO_GUIDE = { viewBox: '0 0 300 300', svg, anchors: { protones: prot[2], neutrones: neut[1], electrones: eL[1], nivel_k: el(55, -1.2), nivel_l: el(105, 2.4) } };
})();
