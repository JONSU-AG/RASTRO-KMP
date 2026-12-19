/* Guía ilustrada: las cuatro biomoléculas orgánicas, una por cuadro. RASTRO (MIT). */
(() => {
  const lbl = (x, y, t) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" font-weight="800" fill="#2c3e57" font-family="system-ui">${t}</text>`;
  const hex = (cx, cy, r) => [...Array(6)].map((_, i) => `${(cx + r * Math.cos(i * Math.PI / 3)).toFixed(1)},${(cy + r * Math.sin(i * Math.PI / 3)).toFixed(1)}`).join(' ');
  const zig = (x, y, n) => { let d = `M${x},${y}`; for (let i = 1; i <= n; i++) d += ` L${x + i * 12},${y + (i % 2 ? 6 : 0)}`; return d; };
  const aa = [...Array(7)].map((_, i) => [214 + i * 22, 70 + (i % 2 ? -10 : 10)]);
  let dna = '', bases = '';
  for (let i = 0; i <= 40; i++) { const y = 150 + i * 2.4, x1 = 280 + 30 * Math.sin(i * .3), x2 = 280 - 30 * Math.sin(i * .3); dna += `<circle cx="${x1.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#5a6b85"/><circle cx="${x2.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#5a6b85"/>`; if (i % 5 === 2) bases += `<line x1="${x1.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${['#e5484d', '#2fb47e', '#f2b400', '#3d6ee8'][i % 4]}" stroke-width="3"/>`; }
  const svg = `<rect width="380" height="260" fill="#f6f8fc"/><line x1="190" y1="14" x2="190" y2="250" stroke="#d5dce6"/><line x1="10" y1="132" x2="370" y2="132" stroke="#d5dce6"/>
  ${lbl(95, 28, 'Glúcido: glucosa')}${lbl(285, 28, 'Proteína: aminoácidos')}${lbl(95, 150, 'Lípido: triglicérido')}${lbl(285, 150, 'Ácido nucleico: ADN')}
  <g data-part="anillo_glucosa"><polygon points="${hex(95, 82, 30)}" fill="#ffe7a3" stroke="#a87b12" stroke-width="2.5"/><text x="125" y="86" font-size="11" font-weight="800" fill="#c0392b" font-family="system-ui">O</text></g>
  <g data-part="grupos_hidroxilo">${[[50, 64], [50, 100], [95, 124], [140, 100], [95, 42]].map(([x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="10" font-weight="800" fill="#c0392b" font-family="system-ui">OH</text>`).join('')}</g>
  <g data-part="enlaces_peptidicos">${aa.slice(1).map(([x, y], i) => `<line x1="${aa[i][0]}" y1="${aa[i][1]}" x2="${x}" y2="${y}" stroke="#7a5ab8" stroke-width="3"/>`).join('')}</g>
  <g data-part="aminoacidos">${aa.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" fill="${['#e5484d', '#3d6ee8', '#2fb47e', '#f2b400'][i % 4]}" stroke="#2c3e57" stroke-width="1.2"/>`).join('')}</g>
  <g data-part="glicerol"><rect x="22" y="168" width="22" height="66" rx="6" fill="#ffd0a8" stroke="#b56a2a" stroke-width="2"/></g>
  <g data-part="acidos_grasos">${[178, 200, 222].map(y => `<path d="${zig(46, y, 11)}" fill="none" stroke="#c9a24a" stroke-width="3" stroke-linejoin="round"/>`).join('')}</g>
  <g data-part="cadena_azucar_fosfato">${dna}</g>
  <g data-part="bases_nitrogenadas">${bases}</g>`;
  window.BIOMOLECULAS_GUIDE = { viewBox: '0 0 380 260', svg, anchors: { anillo_glucosa: [80, 82], grupos_hidroxilo: [50, 64], aminoacidos: [214, 80], enlaces_peptidicos: [247, 70], glicerol: [33, 200], acidos_grasos: [130, 205], cadena_azucar_fosfato: [310, 200], bases_nitrogenadas: [280, 175] } };
})();
