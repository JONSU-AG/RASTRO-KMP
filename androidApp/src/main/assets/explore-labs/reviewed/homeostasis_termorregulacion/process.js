/* Termorregulación dibujada por RASTRO (MIT): circuito de retroalimentación negativa que mantiene unos 37 °C. */
(() => {
const K = ProcessKit;
const P = { cambio: [200, 34], receptores: [334, 120], hipotalamo: [200, 150], calor: [80, 236], frio: [320, 236], balance: [200, 278] };
const thermo = `<g transform="translate(130 22)"><rect x="-4" y="-2" width="8" height="22" rx="4" fill="#fff" stroke="#55667a"/><circle cy="22" r="6" fill="#e5484d"/><rect x="-2" y="6" width="4" height="14" fill="#e5484d"><animate attributeName="height" values="14;6;14" dur="4s" repeatCount="indefinite"/><animate attributeName="y" values="6;14;6" dur="4s" repeatCount="indefinite"/></rect></g>`;
const drops = [0, 1, 2].map(i => `<circle cx="${40 + i * 14}" cy="200" r="3" fill="#2f86d6"><animate attributeName="cy" values="196;214" dur="1.2s" begin="${i * .4}s" repeatCount="indefinite"/></circle>`).join('');
K.start({
  title: 'Termorregulación', subtitle: 'Homeostasis de la temperatura · toca un paso',
  intro: 'El cuerpo mantiene su temperatura cerca de 37 °C. Si sube o baja, los receptores avisan al hipotálamo, que activa respuestas para devolverla a su valor normal: es una retroalimentación negativa.',
  svg: () => K.svg(`${thermo}${drops}
    ${K.flow('M262,40 C310,52 330,80 334,100', '#e07b00', { dot: '#ffd36e' })}
    ${K.flow('M300,128 C270,140 260,146 260,148', '#7a5ab8', { dot: '#c7b2f0' })}
    ${K.flow('M150,166 C120,190 100,206 92,218', '#c0392b', { dot: '#ff8a80' })}${K.flow('M250,166 C280,190 300,206 308,218', '#2f86d6', { dot: '#8fc8ff' })}
    ${K.flow('M110,254 C140,270 150,276 140,278', '#3d7a2c', { dot: '#9fd68a' })}${K.flow('M290,254 C260,270 250,276 260,278', '#3d7a2c', { dot: '#9fd68a' })}
    ${K.flow('M130,282 C20,280 30,60 136,36', '#3d7a2c', { dash: true, dot: '#9fd68a', dur: 4 })}
    ${K.label(40, 160, 'corrige el cambio', { size: 9, color: '#3d7a2c', max: 10 })}
    ${K.node('cambio', ...P.cambio, 130, 30, 'Cambio de temperatura', '#fff1c2', { step: 0 })}
    ${K.node('receptores', ...P.receptores, 104, 32, 'Termorreceptores', '#ffe0c2', { step: 1 })}
    ${K.node('hipotalamo', ...P.hipotalamo, 130, 34, 'Integración hipotalámica', '#e6dcff', { step: 2 })}
    ${K.node('calor', ...P.calor, 134, 40, 'Calor: sudoración y vasodilatación', '#ffd6d1', { step: 3, size: 9.5 })}
    ${K.node('frio', ...P.frio, 134, 40, 'Frío: vasoconstricción y escalofríos', '#d6e9ff', { step: 3, size: 9.5 })}
    ${K.node('balance', ...P.balance, 134, 28, 'Ajuste del balance térmico', '#c9f0d5', { step: 4 })}`),
  nodes: [
    ['cambio', 'Cambio de temperatura', 'El ejercicio, el clima o la fiebre alejan la temperatura corporal de su valor normal (unos 37 °C).', P.cambio],
    ['receptores', 'Termorreceptores', 'Receptores de la piel y del propio hipotálamo detectan el cambio y envían la información.', P.receptores],
    ['hipotalamo', 'Integración hipotalámica', 'El hipotálamo funciona como termostato: compara con el valor de referencia y ordena una respuesta.', P.hipotalamo],
    ['calor', 'Respuesta al calor', 'Sudoración (el sudor al evaporarse enfría) y vasodilatación de la piel (sale más calor). Menor actividad metabólica.', P.calor],
    ['frio', 'Respuesta al frío', 'Vasoconstricción de la piel (se pierde menos calor), escalofríos (contracciones musculares que producen calor) y piel de gallina.', P.frio],
    ['balance', 'Ajuste del balance térmico', 'Al volver la temperatura a su valor normal, las respuestas se detienen: el efecto corrige al estímulo (retroalimentación negativa).', P.balance]]
});
})();
