/*
 * Datos y contenidos del simulador de ondas mecánicas.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.SIM_DATA = {
  limits: {
    amplitude: { min: 0.1, max: 5, step: 0.1, default: 1.0, unit: 'm' },
    frequency: { min: 0.1, max: 5, step: 0.1, default: 1.0, unit: 'Hz' },
    velocity: { min: 0.5, max: 10, step: 0.1, default: 2.0, unit: 'm/s' }
  },

  presets: [
    {
      id: 'onda-corta',
      label: 'Onda corta',
      amplitude: 1.0,
      frequency: 3.0,
      velocity: 2.0,
      type: 'transverse',
      title: 'Alta frecuencia: longitud de onda corta.'
    },
    {
      id: 'onda-larga',
      label: 'Onda larga',
      amplitude: 1.5,
      frequency: 0.5,
      velocity: 4.0,
      type: 'transverse',
      title: 'Baja frecuencia: longitud de onda larga.'
    },
    {
      id: 'rapida',
      label: 'Onda rápida',
      amplitude: 1.0,
      frequency: 2.0,
      velocity: 8.0,
      type: 'transverse',
      title: 'Alta velocidad de propagación.'
    },
    {
      id: 'longitudinal',
      label: 'Longitudinal',
      amplitude: 1.5,
      frequency: 1.0,
      velocity: 2.0,
      type: 'longitudinal',
      title: 'Onda longitudinal: compresiones y rarefacciones.'
    }
  ],

  theory: [
    {
      title: 'Ondas transversales vs. longitudinales',
      body: `
        <p><strong>Transversal:</strong> el desplazamiento de las partículas es perpendicular a la dirección de propagación de la onda (como una cuerda).</p>
        <p><strong>Longitudinal:</strong> el desplazamiento de las partículas es paralelo a la dirección de propagación (como el sonido). Se forman compresiones y rarefacciones.</p>
        <p class="formula-line">En ambas: v = λ·f</p>
      `
    },
    {
      title: 'Movimiento del medio vs. propagación',
      body: `
        <p><strong>El medio no viaja con la onda.</strong> Cada partícula oscila alrededor de su posición de equilibrio y no se desplaza netamente en la dirección de la onda.</p>
        <p>Lo que se propaga es la <strong>perturbación</strong> (el estado de movimiento), no la materia.</p>
        <p>Esto se puede ver en la simulación: las partículas (puntos) suben y bajan (transversal) o se comprimen y separan (longitudinal) sin avanzar horizontalmente.</p>
      `
    },
    {
      title: 'Parámetros de la onda',
      body: `
        <p class="formula-line">λ = v / f &nbsp;&nbsp;·&nbsp;&nbsp; T = 1 / f</p>
        <p class="formula-line">ω = 2π·f = 2π / T &nbsp;&nbsp;·&nbsp;&nbsp; k = 2π / λ</p>
        <p class="formula-line">v = ω / k = λ·f</p>
        <p>La longitud de onda λ es la distancia entre dos puntos consecutivos en igual estado de vibración (por ejemplo, dos crestas).</p>
      `
    },
    {
      title: 'Ecuación de onda armónica',
      body: `
        <p>Una onda senoidal que se propaga hacia la derecha se describe con:</p>
        <p class="formula-line">y(x,t) = A·sen(kx − ωt)</p>
        <p>donde A es la amplitud, k el número de onda y ω la frecuencia angular. El signo menos indica propagación hacia +x.</p>
        <p>Para una onda longitudinal se usa la misma forma para el desplazamiento s(x,t) de las partículas a lo largo de x.</p>
      `
    }
  ]
};
