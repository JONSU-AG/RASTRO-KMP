/* Ciclo de Calvin dibujado por RASTRO (MIT): el carbono entra como CO₂, se fija, se reduce y sale como G3P. */
(() => {
const K = ProcessKit, C = [200, 152], R = 92;
const at = k => [C[0] + R * Math.cos(-Math.PI / 2 + k * Math.PI / 3), C[1] + R * Math.sin(-Math.PI / 2 + k * Math.PI / 3)];
const N = [['co2_rubp', 'CO₂ y RuBP', 'El CO₂ del aire entra al estroma del cloroplasto y se une a la ribulosa-1,5-bisfosfato (RuBP), un azúcar de cinco carbonos.'],
  ['rubisco', 'Fijación por RuBisCO', 'RuBisCO incorpora CO₂ a la RuBP. El compuesto formado se divide y origina moléculas de 3-fosfoglicerato.'],
  ['pga', '3-fosfoglicerato', 'Molécula de tres carbonos que se forma tras la fijación. Todavía no es un azúcar: debe reducirse.'],
  ['reduccion', 'Reducción con ATP y NADPH', 'El ATP aporta energía y el NADPH aporta poder reductor para transformar el 3-fosfoglicerato en gliceraldehído-3-fosfato (G3P).'],
  ['g3p', 'G3P', 'Una parte del G3P sale del ciclo para formar glucosa, sacarosa y almidón. El resto se usa para regenerar RuBP.'],
  ['regeneracion', 'Regeneración de RuBP', 'Reorganiza los compuestos de carbono y consume ATP para recuperar la RuBP que recibe el CO₂. Así el ciclo continúa.']];
const colors = ['#d8ecff', '#c9f0d5', '#fff1c2', '#ffd9c2', '#f2d7ef', '#dfe3ff'];
K.start({
  title: 'Ciclo de Calvin', subtitle: 'Fase oscura de la fotosíntesis · toca un paso',
  intro: 'En el estroma del cloroplasto, el CO₂ se fija y se convierte en azúcar usando el ATP y el NADPH de las reacciones luminosas. Por cada molécula de G3P que sale, el ciclo debe dar tres vueltas.',
  svg: () => {
    let s = `<ellipse cx="200" cy="152" rx="185" ry="140" fill="#e4f4dc" stroke="#6aa84f" stroke-width="3"/>
      <text x="40" y="40" font-size="11" font-weight="800" fill="#3d7a2c" font-family="system-ui">Estroma del cloroplasto</text>`;
    // flechas del ciclo entre pasos consecutivos (arcos)
    for (let k = 0; k < 6; k++) {
      const a0 = -Math.PI / 2 + k * Math.PI / 3 + .32, a1 = -Math.PI / 2 + (k + 1) * Math.PI / 3 - .32;
      s += K.flow(`M${C[0] + R * Math.cos(a0)},${C[1] + R * Math.sin(a0)} A${R},${R} 0 0 1 ${C[0] + R * Math.cos(a1)},${C[1] + R * Math.sin(a1)}`, '#3d7a2c', { dots: 2, dur: 2.2, dot: '#f2b400' });
    }
    s += K.flow('M200,6 L200,40', '#55667a', { dots: 2, dot: '#9aa7b8' }) + K.label(232, 22, 'CO₂', { size: 12 });
    s += K.flow(`M${at(4)[0] - 40},${at(4)[1] + 18} L28,262`, '#a54fa0', { dots: 2, dot: '#e3a3d6' }) + K.label(52, 276, 'Azúcares', { size: 11, color: '#7a2f78' });
    s += K.flow('M392,150 L330,150', '#e07b00', { dots: 3, dot: '#ffd36e' }) + K.label(372, 132, 'ATP y NADPH', { size: 9.5, max: 9, color: '#a85c00' });
    s += K.label(200, 152, 'Ciclo de Calvin', { size: 13, color: '#3d7a2c', max: 9 });
    N.forEach(([id, name], k) => { const [x, y] = at(k); s += K.node(id, x, y, 96, 40, name, colors[k], { step: k }); });
    return K.svg(s, '#f6f8fc');
  },
  nodes: N.map(([id, name, info], k) => [id, name, info, at(k)])
});
})();
