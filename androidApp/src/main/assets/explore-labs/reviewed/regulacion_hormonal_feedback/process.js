/* Eje hipotálamo–hipófisis–tiroides dibujado por RASTRO (MIT), con su retroalimentación negativa. */
(() => {
const K = ProcessKit;
const P = { hipotalamo: [150, 42], hipofisis: [150, 112], tiroides: [150, 184], tejidos: [150, 258], feedback: [318, 150] };
const thyroid = `<path d="M118,184 c-8,-18 6,-26 18,-14 c6,6 22,6 28,0 c12,-12 26,-4 18,14 c-6,14 -22,14 -32,4 c-10,10 -26,10 -32,-4 Z" fill="#e59a8f" opacity=".35"/>`;
K.start({
  title: 'Regulación hormonal', subtitle: 'Eje tiroideo y retroalimentación negativa · toca un paso',
  intro: 'El hipotálamo y la hipófisis controlan a la tiroides. Cuando hay suficientes hormonas tiroideas en la sangre, ellas mismas frenan su producción: eso es la retroalimentación negativa.',
  svg: () => K.svg(`
    <path d="M90,20 C70,60 70,220 96,286" fill="none" stroke="#e5484d" stroke-width="10" opacity=".18"/><text x="40" y="160" font-size="10" font-weight="800" fill="#c0392b" font-family="system-ui" transform="rotate(-90 40 160)">sangre</text>
    ${thyroid}
    ${K.flow('M150,60 L150,92', '#7a5ab8', { dot: '#c7b2f0' })}${K.label(184, 77, 'TRH', { size: 11, color: '#7a5ab8' })}
    ${K.flow('M150,130 L150,164', '#2f86d6', { dot: '#8fc8ff' })}${K.label(184, 148, 'TSH', { size: 11, color: '#2f86d6' })}
    ${K.flow('M150,204 L150,238', '#e07b00', { dot: '#ffd36e' })}${K.label(188, 222, 'T₃ y T₄', { size: 11, color: '#a85c00' })}
    ${K.flow('M206,190 C270,188 300,176 310,170', '#c0392b', { dot: '#ff8a80' })}
    ${K.flow('M300,132 C270,80 240,46 210,42', '#c0392b', { dash: true, dot: '#ff8a80' })}${K.flow('M296,140 C256,124 226,116 210,114', '#c0392b', { dash: true, dot: '#ff8a80' })}
    ${K.label(262, 64, '− frena', { size: 11, color: '#c0392b' })}${K.label(244, 104, '− frena', { size: 11, color: '#c0392b' })}
    ${K.node('hipotalamo', ...P.hipotalamo, 132, 36, 'Hipotálamo: TRH', '#e6dcff', { step: 0 })}
    ${K.node('hipofisis', ...P.hipofisis, 132, 36, 'Adenohipófisis: TSH', '#d6e9ff', { step: 1 })}
    ${K.node('tiroides', ...P.tiroides, 132, 36, 'Tiroides: T₃ y T₄', '#ffd9c2', { step: 2 })}
    ${K.node('tejidos', ...P.tejidos, 150, 36, 'Acción en los tejidos', '#c9f0d5', { step: 3 })}
    ${K.node('feedback', ...P.feedback, 118, 46, 'Retroalimentación negativa', '#ffd6d1', { step: 4 })}`),
  nodes: [
    ['hipotalamo', 'Hipotálamo', 'Libera la hormona liberadora de tirotropina (TRH), que viaja hacia la adenohipófisis.', P.hipotalamo],
    ['hipofisis', 'Adenohipófisis', 'Estimulada por la TRH, secreta tirotropina (TSH) a la sangre.', P.hipofisis],
    ['tiroides', 'Tiroides', 'La TSH estimula a la tiroides a producir tiroxina (T₄) y triyodotironina (T₃), que necesitan yodo.', P.tiroides],
    ['tejidos', 'Acción en los tejidos', 'T₃ y T₄ aumentan el metabolismo, el consumo de oxígeno y la producción de calor, y son clave para el crecimiento y el desarrollo.', P.tejidos],
    ['feedback', 'Retroalimentación negativa', 'Cuando T₃ y T₄ suben, inhiben al hipotálamo y a la hipófisis: baja la TRH y la TSH, y con ello la producción tiroidea. Así el nivel se mantiene estable.', P.feedback]]
});
})();
