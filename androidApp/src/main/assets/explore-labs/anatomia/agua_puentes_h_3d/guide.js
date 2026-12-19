/* Guía ilustrada: moléculas de agua unidas por puentes de hidrógeno (RASTRO, MIT). */
(() => {
  const mol = (x, y, rot, main) => {
    const r = a => [x + 34 * Math.cos((rot + a) * Math.PI / 180), y + 34 * Math.sin((rot + a) * Math.PI / 180)];
    const [h1, h2] = [r(-52), r(52)];
    return `<g transform="translate(0 0)">
      ${main ? '<g data-part="covalente">' : '<g>'}<line x1="${x}" y1="${y}" x2="${h1[0]}" y2="${h1[1]}" stroke="#9aa7b8" stroke-width="7"/><line x1="${x}" y1="${y}" x2="${h2[0]}" y2="${h2[1]}" stroke="#9aa7b8" stroke-width="7"/></g>
      ${main ? '<g data-part="pares">' : '<g>'}<ellipse cx="${x - 22 * Math.cos(rot * Math.PI / 180)}" cy="${y - 22 * Math.sin(rot * Math.PI / 180)}" rx="12" ry="7" fill="#9bd0ff" opacity=".8" transform="rotate(${rot + 90} ${x - 22 * Math.cos(rot * Math.PI / 180)} ${y - 22 * Math.sin(rot * Math.PI / 180)})"/></g>
      ${main ? '<g data-part="oxigeno">' : '<g>'}<circle cx="${x}" cy="${y}" r="18" fill="#e5484d" stroke="#8f1f24" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" font-family="system-ui">δ−</text></g>
      ${main ? '<g data-part="hidrogeno">' : '<g>'}${[h1, h2].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="11" fill="#f2f4f7" stroke="#7d8796" stroke-width="2"/><text x="${a}" y="${b + 3}" text-anchor="middle" font-size="8" font-weight="800" fill="#3a3f47" font-family="system-ui">δ+</text>`).join('')}</g></g>`;
  };
  const svg = `<rect width="360" height="260" fill="#f6f8fc"/>
  <g data-part="puente"><line x1="196" y1="150" x2="236" y2="150" stroke="#2f86d6" stroke-width="3" stroke-dasharray="5 4"/><line x1="134" y1="96" x2="112" y2="70" stroke="#2f86d6" stroke-width="3" stroke-dasharray="5 4"/></g>
  ${mol(160, 130, 0, true)}${mol(262, 150, 180, false)}${mol(96, 52, 60, false)}
  <g data-part="angulo"><path d="M182,112 A28,28 0 0 1 182,148" fill="none" stroke="#e5a400" stroke-width="3"/><text x="214" y="122" font-size="11" font-weight="800" fill="#9a6a00" font-family="system-ui">104,5°</text></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.agua_puentes_h_3d = { viewBox: '0 0 360 260', svg, anchors: { oxigeno: [160, 130], hidrogeno: [181, 103], covalente: [170, 116], angulo: [200, 118], puente: [216, 150], pares: [138, 130] } };
})();
