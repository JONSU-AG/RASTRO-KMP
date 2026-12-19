/* Parásitos dibujados por RASTRO (MIT): cuatro estructuras para reconocer, con un poco de movimiento. */
(() => {
const K = ProcessKit;
const P = { plasmodium: [100, 78], taenia: [300, 78], ascaris: [100, 222], trypanosoma: [300, 222] };
const rbc = (x, y, ring) => `<g transform="translate(${x} ${y})"><ellipse rx="22" ry="20" fill="#f08a8a" stroke="#b54a4a" stroke-width="1.5"/>${ring ? '<circle cx="5" cy="-3" r="7" fill="none" stroke="#6b2a7a" stroke-width="3"/><circle cx="10" cy="-6" r="2.6" fill="#6b2a7a"/>' : ''}</g>`;
K.start({
  title: 'Parásitos', subtitle: 'Estructuras para reconocerlos · toca uno',
  intro: 'Los parásitos viven a costa de un hospedero. Reconocer sus estructuras ayuda a identificarlos: algunos son protozoos de una sola célula y otros, gusanos.',
  svg: () => K.svg(`
    <line x1="200" y1="10" x2="200" y2="290" stroke="#d5dce6"/><line x1="10" y1="150" x2="390" y2="150" stroke="#d5dce6"/>
    <g data-part="plasmodium" class="pk-node">${rbc(60, 70, true)}${rbc(110, 52, false)}${rbc(140, 96, true)}${rbc(84, 112, true)}
      <circle cx="160" cy="40" r="4" fill="#6b2a7a"><animate attributeName="cx" values="160;130;160" dur="5s" repeatCount="indefinite"/></circle></g>
    <g data-part="taenia" class="pk-node"><g transform="translate(300 70)"><ellipse rx="26" ry="22" fill="#f4e6c8" stroke="#a88a5a" stroke-width="2"/>
      ${[[-12, 4], [12, 4], [-8, -10], [8, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#e2c99a" stroke="#8a6d3a" stroke-width="1.5"/>`).join('')}
      ${[...Array(10)].map((_, i) => { const a = -Math.PI / 2 + (i - 4.5) * .2; return `<path d="M${(24 * Math.cos(a)).toFixed(1)},${(-14 + 10 * Math.sin(a)).toFixed(1)} l${(6 * Math.cos(a)).toFixed(1)},${(6 * Math.sin(a)).toFixed(1)}" stroke="#5a4a2a" stroke-width="2"/>`; }).join('')}
      <path d="M-8,20 v14 h16 v-14 M-12,36 h24 v12 h-24 Z M-14,50 h28 v14 h-28 Z" fill="#f4e6c8" stroke="#a88a5a" stroke-width="1.5"/></g></g>
    <g data-part="ascaris" class="pk-node"><path d="M30,240 C70,190 110,260 150,214 C164,198 176,196 184,202" fill="none" stroke="#e8c4b0" stroke-width="14" stroke-linecap="round">
      <animate attributeName="d" values="M30,240 C70,190 110,260 150,214 C164,198 176,196 184,202;M30,226 C70,260 110,196 150,222 C164,230 176,214 184,202;M30,240 C70,190 110,260 150,214 C164,198 176,196 184,202" dur="4s" repeatCount="indefinite"/></path>
      <circle cx="186" cy="200" r="3" fill="#a86a50"/><circle cx="190" cy="206" r="3" fill="#a86a50"/><circle cx="182" cy="207" r="3" fill="#a86a50"/></g>
    <g data-part="trypanosoma" class="pk-node"><g transform="translate(300 222)"><g><path d="M-60,4 C-40,-14 20,-16 46,-2 C26,12 -30,18 -60,4 Z" fill="#c9b3ef" stroke="#6b4fa0" stroke-width="2"/>
      <path d="M-50,2 C-30,-12 10,-14 40,-2" fill="none" stroke="#6b4fa0" stroke-width="1.5" stroke-dasharray="3 3"/>
      <path d="M46,-2 C60,-8 70,4 84,-4" fill="none" stroke="#6b4fa0" stroke-width="2"/><ellipse cx="0" cy="0" rx="9" ry="6" fill="#4b2fa8"/><circle cx="-40" cy="4" r="4" fill="#1c1240"/>
      <animateTransform attributeName="transform" type="translate" values="0 0;8 -3;0 0" dur="1.6s" repeatCount="indefinite"/></g></g></g>
    ${K.label(100, 140, 'Plasmodium', { size: 11 })}${K.label(300, 140, 'Taenia solium', { size: 11 })}${K.label(100, 284, 'Ascaris lumbricoides', { size: 11, max: 24 })}${K.label(300, 284, 'Trypanosoma cruzi', { size: 11, max: 24 })}
    ${K.label(300, 252, 'núcleo · cinetoplasto · flagelo', { size: 8.5, color: '#6b4fa0', max: 40, weight: 600 })}`),
  nodes: [
    ['plasmodium', 'Plasmodium: merozoítos en eritrocitos', 'Protozoo que causa la malaria. Lo transmite la picadura del mosquito Anopheles hembra. Dentro de los glóbulos rojos se ve como un anillo; al multiplicarse los rompe y causa fiebre periódica.', P.plasmodium],
    ['taenia', 'Taenia solium: escólex y ventosas', 'Gusano plano (platelminto) del intestino humano. Su cabeza o escólex tiene 4 ventosas y una corona de ganchos para fijarse. Se adquiere al comer carne de cerdo mal cocida con quistes; sus huevos pueden causar cisticercosis.', P.taenia],
    ['ascaris', 'Ascaris: cuerpo cilíndrico y labios', 'Gusano redondo (nematodo) que vive en el intestino. Su boca tiene tres labios. Se contagia al ingerir huevos en agua o alimentos contaminados.', P.ascaris],
    ['trypanosoma', 'Trypanosoma cruzi: núcleo y cinetoplasto', 'Protozoo flagelado que causa la enfermedad de Chagas. Lo transmite la chinche triatomina («chirimacha»). Tiene núcleo, cinetoplasto (ADN de su mitocondria) y un flagelo con membrana ondulante.', P.trypanosoma]]
});
})();
