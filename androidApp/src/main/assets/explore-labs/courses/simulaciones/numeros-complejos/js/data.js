/**
 * Datos del simulador de números complejos.
 */
window.COMPLEX_DATA = {
  limits: {
    z1r: { min: -10, max: 10, step: 0.1, default: 3 },
    z1i: { min: -10, max: 10, step: 0.1, default: 2 },
    z2r: { min: -10, max: 10, step: 0.1, default: -1 },
    z2i: { min: -10, max: 10, step: 0.1, default: 4 }
  },

  presets: [
    {
      id: 'unitarios',
      label: 'Unitarios',
      z1r: 1,
      z1i: 0,
      z2r: 0,
      z2i: 1,
      title: 'z₁ = 1, z₂ = i'
    },
    {
      id: 'reales',
      label: 'Reales',
      z1r: 3,
      v1y: 0,
      z2r: -2,
      z2y: 0,
      title: 'z₁ = 3, z₂ = -2 (números reales)'
    },
    {
      id: 'imaginarios',
      label: 'Imaginarios',
      z1r: 0,
      z1i: 2,
      z2r: 0,
      z2i: -3,
      title: 'z₁ = 2i, z₂ = -3i'
    }
  ],

  theory: [
    {
      title: 'Número complejo',
      body: `
        <p>Un número complejo tiene la forma <strong>z = a + bi</strong>, donde a es la parte real y b es la parte imaginaria, e i² = -1.</p>
        <p>Se representa en el plano de Argand con eje real (horizontal) y eje imaginario (vertical).</p>
      `
    },
    {
      title: 'Módulo y argumento',
      body: `
        <p>El módulo de z = a + bi es:</p>
        <p class="formula-line">|z| = √(a² + b²)</p>
        <p>El argumento (ángulo) es:</p>
        <p class="formula-line">arg(z) = arctan(b/a)</p>
      `
    },
    {
      title: 'Suma y resta',
      body: `
        <p class="formula-line">z₁ + z₂ = (a₁ + a₂) + (b₁ + b₂)i</p>
        <p class="formula-line">z₁ - z₂ = (a₁ - a₂) + (b₁ - b₂)i</p>
        <p>Geométricamente, la suma es el movimiento del segundo vector desde la punta del primero.</p>
      `
    },
    {
      title: 'Multiplicación',
      body: `
        <p class="formula-line">z₁ · z₂ = (a₁a₂ - b₁b₂) + (a₁b₂ + a₂b₁)i</p>
        <p>En forma polar: <strong>z₁·z₂ = r₁r₂·cis(θ₁ + θ₂)</strong></p>
        <p>El módulo se multiplica y los argumentos se suman.</p>
      `
    },
    {
      title: 'División',
      body: `
        <p class="formula-line">z₁ / z₂ = (z₁·conj(z₂)) / |z₂|²</p>
        <p>En forma polar: <strong>z₁/z₂ = (r₁/r₂)·cis(θ₁ - θ₂)</strong></p>
      `
    }
  ]
};
