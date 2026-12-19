/* Herramientas de biotecnología dibujadas por RASTRO (MIT): plásmido, PCR, electroforesis y CRISPR-Cas9. */
(() => {
const K = ProcessKit;
const P = { plasmido: [100, 78], pcr: [300, 78], electroforesis: [100, 222], crispr: [300, 222] };
const strand = (x, y, w, c1, c2) => `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="${c1}" stroke-width="3"/><line x1="${x}" y1="${y + 6}" x2="${x + w}" y2="${y + 6}" stroke="${c2}" stroke-width="3"/>`;
K.start({
  title: 'Biotecnología', subtitle: 'Herramientas para trabajar con el ADN · toca una',
  intro: 'La biotecnología usa seres vivos o sus moléculas para obtener productos útiles. Con estas herramientas se copia, separa, corta e inserta ADN: por ejemplo, para producir insulina en bacterias.',
  svg: () => K.svg(`
    <line x1="200" y1="10" x2="200" y2="290" stroke="#d5dce6"/><line x1="10" y1="150" x2="390" y2="150" stroke="#d5dce6"/>
    <g data-part="plasmido" class="pk-node"><circle cx="100" cy="74" r="40" fill="none" stroke="#3d6ee8" stroke-width="8"/>
      <path d="M128,46 A40,40 0 0 1 140,74" fill="none" stroke="#e5484d" stroke-width="10"><animate attributeName="stroke-width" values="8;12;8" dur="1.6s" repeatCount="indefinite"/></path>
      ${K.label(160, 40, 'gen insertado', { size: 9, color: '#c0392b', max: 14 })}</g>
    <g data-part="pcr" class="pk-node">${strand(240, 40, 120, '#3d6ee8', '#2fb47e')}
      <g>${strand(240, 64, 120, '#3d6ee8', '#f2b400')}${strand(240, 88, 120, '#f2b400', '#2fb47e')}<animate attributeName="opacity" values="0;1;1;0" dur="3s" repeatCount="indefinite"/></g>
      ${K.label(300, 118, '1 → 2 → 4 → 8 copias', { size: 9.5, color: '#55667a', max: 30 })}
      <text x="372" y="56" font-size="9" fill="#c0392b" font-weight="800" font-family="system-ui">95 °C</text></g>
    <g data-part="electroforesis" class="pk-node"><rect x="40" y="172" width="120" height="98" rx="6" fill="#dfe9f5" stroke="#55667a" stroke-width="2"/>
      ${[60, 90, 120, 145].map(x => `<rect x="${x - 8}" y="176" width="16" height="6" fill="#55667a"/>`).join('')}
      ${[[60, 200], [60, 240], [90, 214], [120, 230], [120, 252], [145, 206]].map(([x, y], i) => `<rect x="${x - 9}" y="${y}" width="18" height="4" rx="2" fill="#7a5ab8"><animate attributeName="y" values="186;${y};${y}" dur="4s" begin="${i * .1}s" repeatCount="indefinite"/></rect>`).join('')}
      <text x="164" y="182" font-size="10" font-weight="800" fill="#2c3e57" font-family="system-ui">−</text><text x="164" y="268" font-size="10" font-weight="800" fill="#c0392b" font-family="system-ui">+</text></g>
    <g data-part="crispr" class="pk-node">${strand(230, 216, 60, '#3d6ee8', '#2fb47e')}<g>${strand(300, 216, 60, '#3d6ee8', '#2fb47e')}<animateTransform attributeName="transform" type="translate" values="0 0;8 0;0 0" dur="2s" repeatCount="indefinite"/></g>
      <ellipse cx="294" cy="219" rx="24" ry="22" fill="#9fd68a" opacity=".55" stroke="#3d7a2c" stroke-width="2"/><path d="M276,200 C284,192 304,192 312,200" fill="none" stroke="#e5484d" stroke-width="3"/>
      ${K.label(294, 254, 'Cas9 + ARN guía cortan aquí', { size: 9, color: '#3d7a2c', max: 30 })}</g>
    ${K.label(100, 140, 'Plásmido (vector)', { size: 11 })}${K.label(300, 140, 'PCR', { size: 11 })}${K.label(100, 286, 'Electroforesis', { size: 11 })}${K.label(300, 286, 'CRISPR-Cas9', { size: 11 })}`),
  nodes: [
    ['plasmido', 'Plásmido: vector de ADN', 'Pequeño ADN circular de las bacterias. Se le inserta un gen (por ejemplo, el de la insulina humana) y se introduce en una bacteria, que lo copia y produce la proteína.', P.plasmido],
    ['pcr', 'PCR: amplificación de ADN', 'Reacción en cadena de la polimerasa: ciclos de calentar (separar las hebras), enfriar (unir cebadores) y copiar con ADN polimerasa. Cada ciclo duplica el ADN.', P.pcr],
    ['electroforesis', 'Electroforesis: separación de fragmentos', 'El ADN tiene carga negativa: en un gel con corriente avanza hacia el polo positivo. Los fragmentos pequeños avanzan más. Se usa en pruebas de paternidad y forenses.', P.electroforesis],
    ['crispr', 'CRISPR-Cas9: corte dirigido', 'Un ARN guía lleva a la enzima Cas9 a una secuencia exacta del ADN, donde la corta. Al repararse el corte se puede desactivar o corregir un gen.', P.crispr]]
});
})();
