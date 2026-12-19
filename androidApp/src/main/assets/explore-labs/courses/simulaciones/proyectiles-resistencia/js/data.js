/*
 * Datos y contenidos del simulador de proyectiles con resistencia del aire.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.PROJECTILE_DATA = {
  limits: {
    v0: { min: 5, max: 80, step: 0.5, default: 25, unit: 'm/s' },
    angle: { min: 0, max: 90, step: 1, default: 45, unit: '°' },
    mass: { min: 0.1, max: 10, step: 0.1, default: 1.0, unit: 'kg' },
    drag: { min: 0, max: 2, step: 0.01, default: 0.1, unit: 'kg/m' }
  },

  presets: [
    {
      id: 'baseball',
      label: 'Béisbol',
      v0: 40,
      angle: 35,
      mass: 0.145,
      drag: 0.35,
      title: 'Béisbol: v₀=40 m/s, θ=35°, m=0.145 kg, k=0.35 kg/m'
    },
    {
      id: 'bala',
      label: 'Bala',
      v0: 300,
      angle: 5,
      mass: 0.008,
      drag: 0.5,
      title: 'Bala: v₀=300 m/s, θ=5°, m=0.008 kg, k=0.5 kg/m'
    },
    {
      id: 'bola_de_futbol',
      label: 'Fútbol',
      v0: 25,
      angle: 45,
      mass: 0.43,
      drag: 0.2,
      title: 'Fútbol: v₀=25 m/s, θ=45°, m=0.43 kg, k=0.2 kg/m'
    }
  ],

  theory: [
    {
      title: 'Movimiento parabólico sin resistencia',
      body: `
        <p>Sin resistencia del aire, el movimiento es parabólico:</p>
        <p class="formula-line">x(t) = v₀·cos θ · t</p>
        <p class="formula-line">y(t) = y₀ + v₀·sen θ · t - ½·g·t²</p>
        <p>El alcance es <strong>R = v₀²·sen(2θ)/g</strong> y la altura máxima es <strong>h = v₀²·sen²θ/(2g)</strong>.</p>
      `
    },
    {
      title: 'Resistencia del aire',
      body: `
        <p>Con resistencia del aire, la fuerza de arrastre se opone al movimiento:</p>
        <p class="formula-line">F_drag = -k·v·|v|</p>
        <p>donde <strong>k = ½·ρ·Cd·A</strong> es el coeficiente de arrastre, ρ es la densidad del aire, Cd es el coeficiente de arrastre y A es el área transversal.</p>
        <p>Las ecuaciones de movimiento son:</p>
        <p class="formula-line">m·dvₓ/dt = -k·vₓ·|v|</p>
        <p class="formula-line">m·dvᵧ/dt = -m·g - k·vᵧ·|v|</p>
      `
    },
    {
      title: 'Efecto de la resistencia',
      body: `
        <p>La resistencia del aire:</p>
        <ul>
          <li>Reduce el alcance del proyectil</li>
          <li>Reduce la altura máxima alcanzada</li>
          <li>Hace que la trayectoria sea asimétrica (el descenso es más empinado que el ascenso)</li>
          <li>El efecto es mayor para objetos ligeros y de gran superficie</li>
        </ul>
      `
    }
  ]
};
