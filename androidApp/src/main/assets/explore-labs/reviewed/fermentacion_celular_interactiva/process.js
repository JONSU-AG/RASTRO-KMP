/* Fermentación dibujada por RASTRO (MIT): glucólisis y las rutas láctica y alcohólica que regeneran NAD⁺. */
(() => {
const K = ProcessKit;
const P = { glucosa: [200, 36], glucolisis: [200, 96], piruvato: [200, 156], lactato: [92, 222], etanol: [308, 222], nad: [200, 272] };
const glucose = `<polygon points="142,24 152,18 162,24 162,36 152,42 142,36" fill="#ffe7a3" stroke="#a87b12" stroke-width="1.5"/>`;
K.start({
  title: 'Fermentación', subtitle: 'Sin oxígeno · toca un paso',
  intro: 'Sin oxígeno, muchas células obtienen ATP solo con la glucólisis. Para que la glucólisis no se detenga necesitan recuperar NAD⁺: lo logran transformando el piruvato en lactato o en etanol y CO₂.',
  svg: () => K.svg(`
    <rect x="12" y="12" width="376" height="276" rx="26" fill="#fff6e8" stroke="#e0b070" stroke-width="2"/>
    <text x="26" y="32" font-size="10.5" font-weight="800" fill="#a8742a" font-family="system-ui">Citoplasma (sin O₂)</text>
    ${K.flow('M200,52 L200,78', '#55667a', { dots: 2, dot: '#f2b400' })}${K.flow('M200,114 L200,138', '#55667a', { dots: 2, dot: '#f2b400' })}
    ${K.flow('M170,172 C140,186 112,194 100,204', '#c0392b', { dots: 3, dot: '#ff8a80' })}${K.flow('M230,172 C260,186 288,194 300,204', '#2f86d6', { dots: 3, dot: '#8fc8ff' })}
    ${K.flow('M100,240 C120,262 150,270 168,272', '#7a5ab8', { dots: 2, dot: '#c7b2f0' })}${K.flow('M300,240 C280,262 250,270 232,272', '#7a5ab8', { dots: 2, dot: '#c7b2f0' })}
    ${K.flow('M140,272 C40,272 36,110 160,96', '#7a5ab8', { dash: true, dots: 2, dot: '#c7b2f0', dur: 3.4 })}
    ${K.label(262, 92, '2 ATP netos', { size: 10, color: '#a85c00' })}${K.label(345, 168, 'CO₂', { size: 11, color: '#2f86d6' })}
    ${K.node('glucosa', ...P.glucosa, 110, 30, 'Glucosa (6 C)', '#ffe7a3', { step: 0, icon: glucose })}
    ${K.node('glucolisis', ...P.glucolisis, 120, 34, 'Glucólisis', '#ffd9c2', { step: 1 })}
    ${K.node('piruvato', ...P.piruvato, 130, 34, '2 piruvatos (3 C)', '#fff1c2', { step: 2 })}
    ${K.node('lactato', ...P.lactato, 140, 38, 'Lactato: ruta láctica', '#ffd6d1', { step: 3 })}
    ${K.node('etanol', ...P.etanol, 150, 38, 'Etanol y CO₂: ruta alcohólica', '#d6e9ff', { step: 3 })}
    ${K.node('nad', ...P.nad, 120, 30, 'Regeneración de NAD⁺', '#e6dcff', { step: 4 })}`),
  nodes: [
    ['glucosa', 'Glucosa', 'Azúcar de seis carbonos que la célula usa como combustible.', P.glucosa],
    ['glucolisis', 'Glucólisis', 'Transforma una molécula de glucosa en dos piruvatos. Produce dos ATP netos y reduce NAD⁺ a NADH.', P.glucolisis],
    ['piruvato', 'Piruvato', 'Compuesto de tres carbonos que conecta la glucólisis con las rutas fermentativas. Su transformación permite regenerar NAD⁺.', P.piruvato],
    ['lactato', 'Fermentación láctica', 'El piruvato se reduce a lactato mientras el NADH se oxida a NAD⁺. No libera CO₂. Ocurre en músculos con poco oxígeno y en bacterias del yogur.', P.lactato],
    ['etanol', 'Fermentación alcohólica', 'El piruvato pierde CO₂ y forma acetaldehído, que se reduce a etanol regenerando NAD⁺. La realizan levaduras (pan, chicha, vino).', P.etanol],
    ['nad', 'Regeneración de NAD⁺', 'El NAD⁺ recuperado vuelve a la glucólisis y permite que siga produciendo ATP. Ese es el sentido de la fermentación.', P.nad]]
});
})();
