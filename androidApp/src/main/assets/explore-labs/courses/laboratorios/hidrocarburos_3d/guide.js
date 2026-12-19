/* Guía ilustrada: fórmulas desarrolladas de etano, eteno, etino y benceno. RASTRO (MIT). */
(() => {
  const T = (x, y, t, c) => `<text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="${c}" font-family="system-ui">${t}</text>`;
  const C = (x, y) => T(x, y, 'C', '#2b2f36'), H = (x, y) => T(x, y, 'H', '#7d8796');
  const L = (x1, y1, x2, y2, k = 0) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#5b6573" stroke-width="2.2" transform="translate(0 ${k})"/>`;
  const lbl = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" font-weight="700" fill="#2c3e57" font-family="system-ui">${t}</text>`;
  // benceno
  const hex = [...Array(6)].map((_, i) => [300 + 34 * Math.cos(i * Math.PI / 3 + Math.PI / 6), 168 + 34 * Math.sin(i * Math.PI / 3 + Math.PI / 6)]);
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/>
  ${lbl(80, 28, 'Etano C₂H₆ (alcano)')}${lbl(290, 28, 'Eteno C₂H₄ (alqueno)')}${lbl(80, 140, 'Etino C₂H₂ (alquino)')}${lbl(300, 116, 'Benceno C₆H₆')}
  <g data-part="enlace_simple">${L(64, 70, 96, 70)}${L(52, 58, 52, 46)}${L(52, 82, 52, 94)}${L(108, 58, 108, 46)}${L(108, 82, 108, 94)}${L(40, 70, 30, 70)}${L(120, 70, 130, 70)}
    ${L(258, 58, 250, 50)}${L(258, 82, 250, 90)}${L(322, 58, 330, 50)}${L(322, 82, 330, 90)}${L(36, 190, 26, 190)}${L(124, 190, 134, 190)}</g>
  <g data-part="enlace_doble">${L(274, 70, 306, 70, -3)}${L(274, 70, 306, 70, 3)}</g>
  <g data-part="enlace_triple">${L(52, 190, 108, 190, -5)}${L(52, 190, 108, 190, 0)}${L(52, 190, 108, 190, 5)}</g>
  <g data-part="anillo_aromatico"><polygon points="${hex.map(p => p.join(',')).join(' ')}" fill="none" stroke="#5b6573" stroke-width="2.2"/><circle cx="300" cy="168" r="20" fill="none" stroke="#e5a400" stroke-width="2.5"/></g>
  <g data-part="carbonos">${C(52, 70)}${C(108, 70)}${C(264, 70)}${C(316, 70)}${C(40, 190)}${C(120, 190)}</g>
  <g data-part="hidrogenos">${H(52, 38)}${H(52, 102)}${H(108, 38)}${H(108, 102)}${H(22, 70)}${H(138, 70)}${H(244, 44)}${H(244, 96)}${H(336, 44)}${H(336, 96)}${H(18, 190)}${H(142, 190)}</g>`;
  window.HIDROCARBUROS_GUIDE = { viewBox: '0 0 380 260', svg, anchors: { enlace_simple: [80, 70], enlace_doble: [290, 67], enlace_triple: [80, 185], anillo_aromatico: [334, 168], carbonos: [264, 70], hidrogenos: [138, 70] } };
})();
