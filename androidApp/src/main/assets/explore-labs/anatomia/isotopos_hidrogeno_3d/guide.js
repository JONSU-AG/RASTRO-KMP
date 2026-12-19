/* Guía ilustrada: protio, deuterio y tritio (RASTRO, MIT). Mismo número de protones, distinto de neutrones. */
(() => {
  const p = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#e5484d" stroke="#8f1f24" stroke-width="1.5"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="system-ui">+</text>`;
  const n = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#9aa7b8" stroke="#4b5768" stroke-width="1.5"/>`;
  const atom = (cx, id, name, sym, nn) => {
    const ns = nn === 0 ? '' : nn === 1 ? n(cx + 10, 130) : n(cx + 10, 124) + n(cx + 2, 140);
    return `<g data-part="${id}"><circle cx="${cx}" cy="130" r="58" fill="#eef4fb" stroke="#5b8def" stroke-width="2" stroke-dasharray="4 4"/>
      <text x="${cx}" y="56" text-anchor="middle" font-size="12" font-weight="800" fill="#2c3e57" font-family="system-ui">${name}</text><text x="${cx}" y="214" text-anchor="middle" font-size="13" font-weight="800" fill="#2c3e57" font-family="system-ui">${sym}</text></g>
      <g data-part="neutrones">${ns}</g><g data-part="protones">${p(cx - (nn ? 8 : 0), 130)}</g>
      <g data-part="electrones"><circle r="6" fill="#2fb4ff" stroke="#0b5b8c" stroke-width="1.5"><animateMotion dur="3s" repeatCount="indefinite" path="M${cx + 58},130 A58,58 0 1 1 ${cx - 58},130 A58,58 0 1 1 ${cx + 58},130"/></circle></g>`;
  };
  const svg = `<rect width="400" height="240" fill="#f6f8fc"/>${atom(72, 'protio', 'Protio', '¹H', 0)}${atom(200, 'deuterio', 'Deuterio', '²H (D)', 1)}${atom(328, 'tritio', 'Tritio', '³H (T)', 2)}`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.isotopos_hidrogeno_3d = { viewBox: '0 0 400 240', svg, anchors: { protio: [72, 80], deuterio: [200, 80], tritio: [328, 80], protones: [192, 130], neutrones: [210, 130], electrones: [258, 130] } };
})();
