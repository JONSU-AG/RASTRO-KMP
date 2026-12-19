/* Potencial de acción dibujado por RASTRO (MIT): curva de voltaje de la membrana y canales iónicos. */
(() => {
const K = ProcessKit;
// eje: x = tiempo (ms), y = voltaje (mV). −70 mV en reposo, umbral −55, pico +30, hiperpolarización −80.
const X = t => 46 + t * 62, Y = v => 150 - v * 1.45;
const pts = [[0, -70], [1, -70], [1.3, -62], [1.55, -55], [1.8, -20], [2.05, 30], [2.4, 10], [2.8, -40], [3.1, -70], [3.4, -80], [4.4, -74], [5.4, -70]];
let d = ''; pts.forEach(([t, v], i) => { d += `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(v).toFixed(1)} `; });
const P = { reposo: [X(.6), Y(-70)], umbral: [X(1.55), Y(-55)], canales_na: [X(1.7), Y(-34)], despolarizacion: [X(2.05), Y(30)], salida_k: [X(2.45), Y(8)], repolarizacion: [X(2.85), Y(-44)], hiperpolarizacion: [X(3.4), Y(-80)] };
const box = (id, x, y, text, color, step) => K.node(id, x, y, 98, 30, text, color, { step, size: 9.5 });
K.start({
  title: 'Potencial de acción', subtitle: 'El impulso nervioso en una neurona · toca una fase',
  intro: 'El impulso nervioso es un cambio rápido del voltaje de la membrana de la neurona. Lo producen canales que dejan entrar sodio (Na⁺) y luego salir potasio (K⁺). Dura unos 2 milisegundos.',
  svg: () => K.svg(`
    <line x1="46" y1="${Y(40)}" x2="46" y2="${Y(-90)}" stroke="#55667a" stroke-width="1.5"/><line x1="46" y1="${Y(-90)}" x2="390" y2="${Y(-90)}" stroke="#55667a" stroke-width="1.5"/>
    ${[30, 0, -55, -70].map(v => `<line x1="42" y1="${Y(v)}" x2="390" y2="${Y(v)}" stroke="${v === -55 ? '#e5484d' : '#c9d3df'}" stroke-dasharray="4 4"/><text x="38" y="${Y(v) + 3}" text-anchor="end" font-size="9" fill="#55667a" font-family="system-ui">${v}</text>`).join('')}
    <text x="10" y="18" font-size="9.5" font-weight="800" fill="#55667a" font-family="system-ui">mV</text><text x="388" y="${Y(-90) + 14}" text-anchor="end" font-size="9.5" font-weight="800" fill="#55667a" font-family="system-ui">tiempo (ms)</text>
    <text x="388" y="${Y(-55) - 4}" text-anchor="end" font-size="9" font-weight="800" fill="#e5484d" font-family="system-ui">umbral</text>
    <path id="apCurve" d="${d}" fill="none" stroke="#2f86d6" stroke-width="3.5" stroke-linejoin="round"/>
    <circle r="6.5" fill="#f2b400" stroke="#fff" stroke-width="2"><animateMotion dur="5s" repeatCount="indefinite"><mpath href="#apCurve"/></animateMotion></circle>
    ${K.label(110, 22, 'Entra Na⁺', { size: 10, color: '#c0392b' })}${K.label(300, 22, 'Sale K⁺', { size: 10, color: '#7a5ab8' })}
    ${box('reposo', X(.6), Y(-70) - 26, 'Reposo −70 mV', '#d6e9ff', 0)}
    ${box('umbral', X(1.1), Y(-55) - 40, 'Umbral −55 mV', '#ffd6d1', 1)}
    ${box('canales_na', X(1.0), Y(10), 'Se abren canales de Na⁺', '#ffe0c2', 2)}
    ${box('despolarizacion', X(2.05) + 70, Y(30) - 6, 'Despolarización +30', '#fff1c2', 3)}
    ${box('salida_k', X(2.6) + 82, Y(4), 'Cierra Na⁺ · sale K⁺', '#e6dcff', 4)}
    ${box('repolarizacion', X(2.85) + 80, Y(-40), 'Repolarización', '#c9f0d5', 5)}
    ${box('hiperpolarizacion', X(4.2), Y(-80) - 44, 'Hiperpolarización', '#dfe3ff', 6)}`),
  nodes: [
    ['reposo', 'Reposo', 'La membrana está polarizada a unos −70 mV: dentro hay más cargas negativas. La bomba de sodio y potasio saca 3 Na⁺ y mete 2 K⁺ gastando ATP.', P.reposo],
    ['umbral', 'Umbral', 'Un estímulo despolariza la membrana. Si llega a unos −55 mV (umbral) se dispara el potencial de acción completo: todo o nada.', P.umbral],
    ['canales_na', 'Apertura de canales de Na⁺', 'Se abren canales de sodio dependientes de voltaje y el Na⁺ entra en masa a la neurona.', P.canales_na],
    ['despolarizacion', 'Despolarización', 'La entrada de Na⁺ invierte la polaridad: el interior llega a unos +30 mV.', P.despolarizacion],
    ['salida_k', 'Inactivación de Na⁺ y salida de K⁺', 'Los canales de Na⁺ se inactivan y se abren los de K⁺: el potasio sale de la célula.', P.salida_k],
    ['repolarizacion', 'Repolarización', 'La salida de K⁺ devuelve el interior a valores negativos.', P.repolarizacion],
    ['hiperpolarizacion', 'Hiperpolarización y retorno al reposo', 'Los canales de K⁺ tardan en cerrarse y el voltaje baja por debajo de −70 mV. Luego la membrana vuelve al reposo. En este periodo es difícil generar otro impulso (periodo refractario).', P.hiperpolarizacion]]
});
})();
