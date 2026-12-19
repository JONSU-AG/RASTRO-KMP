/* Clasificación celular dibujada por RASTRO (MIT): procariotas y eucariotas con sus rasgos. */
(() => {
const K = ProcessKit;
const P = { celulas: [200, 32], procariotas: [100, 102], eucariotas: [300, 102], bacterias: [52, 196], arqueas: [148, 196], nucleo: [256, 196], vegetales: [348, 196] };
const bact = (x, y, c) => `<g transform="translate(${x} ${y})"><rect x="-22" y="-11" width="44" height="22" rx="11" fill="${c}" stroke="#2c3e57" stroke-width="2"/><path d="M-12,-2 c6,-6 10,6 18,0" fill="none" stroke="#2c3e57" stroke-width="1.4"/><path d="M22,0 c8,-6 12,6 20,-2" fill="none" stroke="#2c3e57" stroke-width="1.4"><animate attributeName="d" values="M22,0 c8,-6 12,6 20,-2;M22,0 c8,6 12,-6 20,2;M22,0 c8,-6 12,6 20,-2" dur="1s" repeatCount="indefinite"/></path></g>`;
const euk = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="26" ry="20" fill="#ffe7cf" stroke="#2c3e57" stroke-width="2"/><circle cx="-4" cy="0" r="8" fill="#8e6bd8"/><ellipse cx="14" cy="8" rx="6" ry="3" fill="#e8604c"/></g>`;
const plant = (x, y) => `<g transform="translate(${x} ${y})"><rect x="-26" y="-20" width="52" height="40" rx="5" fill="#cdeab4" stroke="#3d7a2c" stroke-width="3"/><rect x="-6" y="-12" width="26" height="24" rx="6" fill="#a8d8f0"/><ellipse cx="-16" cy="-8" rx="6" ry="3.5" fill="#3f9b3a"/><ellipse cx="-14" cy="10" rx="6" ry="3.5" fill="#3f9b3a"/><circle cx="-14" cy="1" r="4" fill="#8e6bd8"/></g>`;
K.start({
  title: 'Clasificación de los seres vivos', subtitle: 'Procariotas y eucariotas · toca un grupo',
  intro: 'Todos los seres vivos están formados por células. Según tengan o no un núcleo rodeado de membrana, se dividen en procariotas (bacterias y arqueas) y eucariotas (protistas, hongos, plantas y animales).',
  svg: () => K.svg(`
    ${K.flow('M170,44 C130,60 110,74 104,84', '#55667a')}${K.flow('M230,44 C270,60 290,74 296,84', '#55667a')}
    ${K.flow('M86,120 C70,140 60,160 56,172', '#55667a', { dots: 2 })}${K.flow('M114,120 C130,140 140,160 144,172', '#55667a', { dots: 2 })}
    ${K.flow('M286,120 C270,140 262,160 258,172', '#55667a', { dots: 2 })}${K.flow('M314,120 C330,140 340,160 344,172', '#55667a', { dots: 2 })}
    ${bact(52, 252, '#9fd0ff')}${bact(148, 252, '#ffd36e')}${euk(256, 254)}${plant(348, 254)}
    ${K.node('celulas', ...P.celulas, 110, 28, 'Células', '#e6dcff', { step: 0 })}
    ${K.node('procariotas', ...P.procariotas, 140, 34, 'Procariotas: sin núcleo', '#d6e9ff', { step: 1 })}
    ${K.node('eucariotas', ...P.eucariotas, 140, 34, 'Eucariotas: con núcleo', '#ffe7cf', { step: 1 })}
    ${K.node('bacterias', ...P.bacterias, 90, 40, 'Bacterias: peptidoglicano', '#d6e9ff', { step: 2, size: 9 })}
    ${K.node('arqueas', ...P.arqueas, 90, 40, 'Arqueas: sin peptidoglicano', '#fff1c2', { step: 2, size: 9 })}
    ${K.node('nucleo', ...P.nucleo, 92, 40, 'Núcleo con membrana', '#ffe7cf', { step: 2, size: 9 })}
    ${K.node('vegetales', ...P.vegetales, 92, 40, 'Vegetales: pared y cloroplastos', '#cdeab4', { step: 3, size: 9 })}`),
  nodes: [
    ['celulas', 'Células', 'Unidad básica de todo ser vivo. Todas tienen membrana, citoplasma, ribosomas y ADN.', P.celulas],
    ['procariotas', 'Procariotas', 'Células sin núcleo: su ADN está libre en el citoplasma (nucleoide). Son pequeñas y no tienen organelos con membrana.', P.procariotas],
    ['eucariotas', 'Eucariotas', 'Células con núcleo rodeado por membrana y organelos membranosos (mitocondrias, retículo, Golgi). Forman protistas, hongos, plantas y animales.', P.eucariotas],
    ['bacterias', 'Bacterias: peptidoglicano', 'Su pared celular contiene peptidoglicano. Muchas tienen flagelos y plásmidos.', P.bacterias],
    ['arqueas', 'Arqueas: sin peptidoglicano', 'Procariotas sin peptidoglicano en su pared y con lípidos de membrana distintos. Muchas viven en ambientes extremos (calor, sal).', P.arqueas],
    ['nucleo', 'Núcleo delimitado por membrana', 'La envoltura nuclear separa el ADN del citoplasma: es el rasgo que define a los eucariotas.', P.nucleo],
    ['vegetales', 'Vegetales: pared y cloroplastos', 'Las células vegetales tienen pared de celulosa, cloroplastos para la fotosíntesis y una gran vacuola central.', P.vegetales]]
});
})();
