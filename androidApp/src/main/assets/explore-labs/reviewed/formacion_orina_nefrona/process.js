/* Nefrona dibujada por RASTRO (MIT): el filtrado recorre el túbulo y se convierte en orina. */
(() => {
const K = ProcessKit;
const tube = 'M86,92 C120,96 128,70 150,76 C176,82 160,112 186,114 C206,116 214,104 222,110 L222,236 C222,262 252,262 252,236 L252,124 C252,104 270,96 290,104 C312,112 300,138 322,140 L340,140 L340,282';
const P = { glomerulo: [70, 92], proximal: [160, 90], descendente: [222, 190], ascendente: [252, 180], distal: [300, 118], colector: [340, 230] };
const seg = (id, d, color, w = 9) => `<g data-part="${id}" class="pk-node"><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/></g>`;
const tag = (x, y, t, c) => K.label(x, y, t, { size: 9.5, color: c, max: 12 });
K.start({
  title: 'Formación de la orina', subtitle: 'Recorrido del filtrado en la nefrona · toca un tramo',
  intro: 'Cada riñón tiene alrededor de un millón de nefronas. En ellas la sangre se filtra, el cuerpo recupera lo que necesita (reabsorción) y elimina lo que sobra (secreción). Lo que queda es la orina.',
  svg: () => K.svg(`
    <rect x="0" y="0" width="400" height="168" fill="#fbf1e6"/><rect x="0" y="168" width="400" height="132" fill="#f4e2d0"/>
    <text x="8" y="160" font-size="9" font-weight="800" fill="#a87b52" font-family="system-ui">CORTEZA</text><text x="8" y="292" font-size="9" font-weight="800" fill="#a87b52" font-family="system-ui">MÉDULA</text>
    <g data-part="glomerulo" class="pk-node"><circle cx="66" cy="92" r="26" fill="#fde2e2" stroke="#b56a6a" stroke-width="3"/>
      <path d="M50,84 c8,-10 14,4 20,-4 c6,-8 14,6 8,12 c-6,8 -16,0 -22,8 c-6,6 -12,-6 -6,-16" fill="none" stroke="#e5484d" stroke-width="3.5"/>
      <path d="M30,70 L52,82 M30,110 L52,98" stroke="#c0392b" stroke-width="4"/></g>
    ${seg('proximal', 'M86,92 C120,96 128,70 150,76 C176,82 160,112 186,114 C206,116 214,104 222,110', '#f2b84b')}
    ${seg('descendente', 'M222,110 L222,236 C222,250 230,256 237,258', '#5aa5e6')}
    ${seg('ascendente', 'M237,258 C246,256 252,248 252,236 L252,124', '#7fc48a')}
    ${seg('distal', 'M252,124 C252,104 270,96 290,104 C312,112 300,138 322,140 L340,140', '#e3a3d6')}
    ${seg('colector', 'M340,140 L340,282', '#b39ad9', 12)}
    <path id="nfFlow" d="${tube}" fill="none" stroke="none"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle r="3.4" fill="#f2d33a" stroke="#8a6d00" stroke-width=".8"><animateMotion dur="7s" begin="${-i * 7 / 6}s" repeatCount="indefinite"><mpath href="#nfFlow"/></animateMotion></circle>`).join('')}
    ${K.flow('M150,70 C150,40 170,30 190,30', '#c0392b', { dots: 2, dot: '#ff8a80' })}${tag(212, 26, 'reabsorbe agua, glucosa y sales', '#c0392b')}
    ${K.flow('M212,170 L182,170', '#2f86d6', { dots: 2, dot: '#8fc8ff' })}${tag(170, 186, 'sale agua', '#1d5fa0')}
    ${K.flow('M262,190 L292,190', '#3d7a2c', { dots: 2, dot: '#9fd68a' })}${tag(304, 204, 'salen sales', '#3d7a2c')}
    ${tag(368, 270, 'orina', '#6b4fa0')}${tag(60, 132, 'filtración', '#b56a6a')}`),
  nodes: [
    ['glomerulo', 'Glomérulo y cápsula de Bowman', 'Ovillo de capilares rodeado por la cápsula de Bowman. Por la presión de la sangre pasan agua, sales, glucosa y urea (filtración). Las células y las proteínas grandes no pasan.', P.glomerulo],
    ['proximal', 'Túbulo contorneado proximal', 'Aquí se reabsorbe la mayor parte del filtrado: casi toda la glucosa y los aminoácidos y gran parte del agua y del sodio vuelven a la sangre.', P.proximal],
    ['descendente', 'Asa de Henle descendente', 'Permeable al agua: el agua sale hacia la médula, que es muy salada, y el filtrado se concentra.', P.descendente],
    ['ascendente', 'Asa de Henle ascendente', 'Impermeable al agua; aquí salen sales (Na⁺ y Cl⁻), lo que mantiene salada la médula.', P.ascendente],
    ['distal', 'Túbulo contorneado distal', 'Ajuste fino: reabsorbe sodio por acción de la aldosterona y secreta potasio e hidrógeno.', P.distal],
    ['colector', 'Conducto colector', 'Recibe el líquido de varias nefronas. La hormona antidiurética (ADH) decide cuánta agua más se recupera; lo que queda es la orina, que va a la pelvis renal.', P.colector]]
});
})();
