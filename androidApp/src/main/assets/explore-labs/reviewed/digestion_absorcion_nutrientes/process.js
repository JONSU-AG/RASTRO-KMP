/* Absorción intestinal dibujada por RASTRO (MIT): una vellosidad con capilares y vaso quilífero. */
(() => {
const K = ProcessKit;
const P = { luz: [70, 50], epitelio: [150, 120], monosacaridos: [312, 60], capilares: [252, 196], lipidos: [312, 140], quilifero: [200, 250] };
const villus = 'M120,290 L120,110 C120,40 280,40 280,110 L280,290';
const cells = [...Array(9)].map((_, i) => { const a = Math.PI + i * Math.PI / 8, x = 200 + 80 * Math.cos(a), y = 110 + 70 * Math.sin(a); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="#8a5a3c"/>`; }).join('');
const mol = (x, y, shape, c) => shape === 'hex' ? `<polygon points="${x},${y - 5} ${x + 4},${y - 2} ${x + 4},${y + 3} ${x},${y + 5} ${x - 4},${y + 3} ${x - 4},${y - 2}" fill="${c}"/>` : `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
K.start({
  title: 'Absorción intestinal', subtitle: 'Una vellosidad del intestino delgado · toca una parte',
  intro: 'El intestino delgado tiene millones de vellosidades que multiplican su superficie. Los nutrientes digeridos atraviesan su epitelio: azúcares y aminoácidos pasan a la sangre; las grasas, a la linfa.',
  svg: () => K.svg(`
    <g data-part="luz" class="pk-node"><rect x="0" y="0" width="400" height="300" fill="#fff6e0"/></g>
    ${[[40, 90], [60, 140], [30, 200], [350, 230], [370, 120], [90, 30], [330, 30]].map(([x, y], i) => mol(x, y, i % 2 ? 'hex' : 'dot', i % 2 ? '#f2b400' : '#e5484d')).join('')}
    <g data-part="epitelio" class="pk-node"><path d="${villus}" fill="#f6c9b5" stroke="#b5654a" stroke-width="10" stroke-linejoin="round"/>${cells}</g>
    <g data-part="capilares" class="pk-node"><path d="M150,290 L150,130 C150,80 250,80 250,130 L250,290" fill="none" stroke="#c0392b" stroke-width="6"/>
      <path d="M150,150 L250,170 M150,190 L250,210 M150,230 L250,250" stroke="#c0392b" stroke-width="3" opacity=".8"/></g>
    <g data-part="quilifero" class="pk-node"><path d="M200,290 L200,120" stroke="#f2e08a" stroke-width="14" stroke-linecap="round"/><path d="M200,290 L200,120" stroke="#d6b730" stroke-width="2"/></g>
    ${K.flow('M300,70 C276,80 262,98 252,122', '#f2b400', { dot: '#f2b400', r: 4 })}${K.flow('M90,150 C112,156 128,160 150,166', '#e5484d', { dot: '#e5484d', r: 4 })}
    ${K.flow('M300,150 C260,150 230,150 206,152', '#d6b730', { dot: '#fff3a8', r: 4.5 })}
    ${K.flow('M150,270 L150,296', '#c0392b', { dots: 2, dot: '#ff8a80' })}${K.flow('M200,270 L200,296', '#d6b730', { dots: 2, dot: '#fff3a8' })}
    ${K.label(150, 292 - 8, '', {})}
    ${K.node('monosacaridos', ...P.monosacaridos, 116, 34, 'Monosacáridos y aminoácidos', '#fff1c2', { step: 2, size: 9.5 })}
    ${K.node('lipidos', ...P.lipidos, 116, 40, 'Lípidos: quilomicrones', '#fff6c2', { step: 4, size: 9.5 })}
    ${K.label(70, 48, 'Luz intestinal', { size: 11, color: '#8a6d00' })}${K.label(252, 214, 'capilar', { size: 9, color: '#c0392b' })}${K.label(200, 106, 'quilífero', { size: 9, color: '#8a6d00' })}`),
  nodes: [
    ['luz', 'Luz intestinal', 'Interior del intestino delgado, donde llegan los nutrientes ya digeridos por las enzimas: monosacáridos, aminoácidos, ácidos grasos y glicerol.', P.luz],
    ['epitelio', 'Epitelio de la vellosidad', 'Capa de células (enterocitos) con microvellosidades que absorben los nutrientes. Vellosidades y microvellosidades aumentan enormemente la superficie.', P.epitelio],
    ['monosacaridos', 'Monosacáridos y aminoácidos', 'Atraviesan el epitelio y pasan a los capilares sanguíneos.', P.monosacaridos],
    ['capilares', 'Capilares sanguíneos', 'Llevan azúcares y aminoácidos por la vena porta hasta el hígado, que los procesa y distribuye.', P.capilares],
    ['lipidos', 'Lípidos de cadena larga: quilomicrones', 'Dentro de los enterocitos los ácidos grasos se reensamblan y se envuelven en proteínas formando quilomicrones.', P.lipidos],
    ['quilifero', 'Vaso quilífero linfático', 'Vaso linfático central de la vellosidad. Recibe los quilomicrones, que llegan a la sangre más tarde por el sistema linfático.', P.quilifero]]
});
})();
