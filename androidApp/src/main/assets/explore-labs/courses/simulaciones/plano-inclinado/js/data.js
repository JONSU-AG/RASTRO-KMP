/*
 * Datos y contenidos del simulador de plano inclinado.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.SIM_DATA = {
  gravity: 9.8,
  planeLength: 8,          // longitud física del plano, en metros
  startFraction: 0.2,      // el bloque inicia al 20 % de la longitud, medido desde arriba
  impulseSpeed: 3,         // rapidez del impulso hacia arriba, en m/s

  limits: {
    angle: { min: 0, max: 60, step: 1, default: 30 },
    mass: { min: 1, max: 20, step: 0.5, default: 5 },
    muS: { min: 0, max: 1, step: 0.01, default: 0.5 },
    muK: { min: 0, max: 1, step: 0.01, default: 0.35 }
  },

  presets: [
    {
      id: 'desliza',
      label: 'Desliza',
      angle: 30,
      mass: 5,
      muS: 0.5,
      muK: 0.35,
      title: 'El peso paralelo supera la fricción estática máxima.'
    },
    {
      id: 'equilibrio',
      label: 'En equilibrio',
      angle: 20,
      mass: 5,
      muS: 0.6,
      muK: 0.45,
      title: 'La fricción estática alcanza para mantener el bloque quieto.'
    },
    {
      id: 'sin-rozamiento',
      label: 'Sin rozamiento',
      angle: 25,
      mass: 4,
      muS: 0,
      muK: 0,
      title: 'Solo la componente del peso acelera el bloque.'
    }
  ],

  theory: [
    {
      title: 'El peso y sus componentes',
      body: `
        <p>El peso es la fuerza con que la Tierra atrae al bloque. Siempre apunta verticalmente hacia abajo y su magnitud es <strong>P = m·g</strong>.</p>
        <p>Para estudiar el movimiento conviene girar los ejes: uno paralelo al plano y otro perpendicular a él. Así aparecen dos componentes del peso:</p>
        <p class="formula-line">P∥ = m·g·sen θ &nbsp;&nbsp;·&nbsp;&nbsp; P⊥ = m·g·cos θ</p>
        <p>La componente paralela tira del bloque hacia abajo del plano. La perpendicular lo presiona contra la superficie.</p>
      `
    },
    {
      title: 'La fuerza normal',
      body: `
        <p>La normal <strong>N</strong> es la fuerza que ejerce la superficie del plano, perpendicular a ella. Si no hay otras fuerzas perpendiculares al plano, su valor coincide con la componente perpendicular del peso:</p>
        <p class="formula-line">N = P⊥ = m·g·cos θ</p>
        <p>Por eso la normal no siempre es igual al peso: disminuye a medida que aumenta el ángulo de inclinación.</p>
      `
    },
    {
      title: 'Rozamiento estático y cinético',
      body: `
        <p><strong>Estático:</strong> actúa mientras el bloque está quieto. No vale siempre μ<sub>s</sub>·N: se ajusta desde 0 hasta un máximo <strong>f<sub>s,máx</sub> = μ<sub>s</sub>·N</strong> para intentar evitar el movimiento. Si la componente del peso supera ese máximo, el bloque comienza a deslizar.</p>
        <p><strong>Cinético:</strong> actúa mientras el bloque se mueve y se opone a la velocidad. Su valor es <strong>f<sub>k</sub> = μ<sub>k</sub>·N</strong>.</p>
        <p>En general μ<sub>k</sub> &lt; μ<sub>s</sub>. En este simulador se mantiene la condición μ<sub>k</sub> ≤ μ<sub>s</sub>.</p>
      `
    },
    {
      title: 'La aceleración en el plano',
      body: `
        <p>Tomando positivo el sentido hacia abajo del plano, la segunda ley de Newton permite escribir:</p>
        <p class="formula-line">m·a = P∥ − f</p>
        <p><strong>En reposo:</strong> a = 0 y la fricción estática iguala a P∥ (siempre que P∥ ≤ f<sub>s,máx</sub>).</p>
        <p><strong>Deslizando hacia abajo:</strong> a = g·(sen θ − μ<sub>k</sub>·cos θ).</p>
        <p><strong>Moviéndose hacia arriba:</strong> la gravedad y el rozamiento apuntan hacia abajo del plano, así que el bloque frena con a = g·(sen θ + μ<sub>k</sub>·cos θ).</p>
      `
    },
    {
      title: 'El ángulo crítico',
      body: `
        <p>Si el bloque está quieto, comenzará a deslizar cuando P∥ supere f<sub>s,máx</sub>. Igualando ambas expresiones se obtiene:</p>
        <p class="formula-line">tan θ<sub>c</sub> = μ<sub>s</sub> &nbsp;&nbsp;→&nbsp;&nbsp; θ<sub>c</sub> = arctan(μ<sub>s</sub>)</p>
        <p>Para ángulos menores que θ<sub>c</sub> la fricción estática puede sostener el bloque; para ángulos mayores, no.</p>
      `
    }
  ]
};
