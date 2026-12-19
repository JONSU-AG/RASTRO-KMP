/*
 * Datos y contenidos del simulador de vectores.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.VECTOR_DATA = {
  limits: {
    v1x: { min: -10, max: 10, step: 0.1, default: 3, unit: '' },
    v1y: { min: -10, max: 10, step: 0.1, default: 2, unit: '' },
    v2x: { min: -10, max: 10, step: 0.1, default: -1, unit: '' },
    v2y: { min: -10, max: 10, step: 0.1, default: 4, unit: '' },
    scale: { min: 0.5, max: 5, step: 0.1, default: 1, unit: '' }
  },

  presets: [
    {
      id: 'ortogonales',
      label: 'Ortogonales',
      v1x: 3,
      v1y: 0,
      v2x: 0,
      v2y: 3,
      scale: 1,
      title: 'Dos vectores ortogonales (ángulo 90°)'
    },
    {
      id: 'paralelos',
      label: 'Paralelos',
      v1x: 2,
      v1y: 2,
      v2x: 4,
      v2y: 4,
      scale: 1,
      title: 'Dos vectores paralelos (ángulo 0°)'
    },
    {
      id: 'opuestos',
      label: 'Opuestos',
      v1x: 3,
      v1y: 2,
      v2x: -3,
      v2y: -2,
      scale: 1,
      title: 'Dos vectores opuestos (ángulo 180°)'
    },
    {
      id: 'unitarios',
      label: 'Unitarios',
      v1x: 1,
      v1y: 0,
      v2x: 0,
      v2y: 1,
      scale: 2,
      title: 'Vectores unitarios en ejes X e Y'
    }
  ],

  theory: [
    {
      title: 'Vectores y componentes',
      body: `
        <p>Un vector en el plano se representa por sus componentes horizontales y verticales:</p>
        <p class="formula-line">v = (vₓ, vᵧ)</p>
        <p>La magnitud o módulo del vector se calcula con el teorema de Pitágoras:</p>
        <p class="formula-line">|v| = √(vₓ² + vᵧ²)</p>
        <p>La dirección se mide por el ángulo θ con respecto al eje X positivo:</p>
        <p class="formula-line">θ = arctan(vᵧ / vₓ)</p>
      `
    },
    {
      title: 'Suma y resta de vectores',
      body: `
        <p>La suma de dos vectores se realiza componente a componente:</p>
        <p class="formula-line">v₁ + v₂ = (v₁ₓ + v₂ₓ, v₁ᵧ + v₂ᵧ)</p>
        <p>Geométricamente, se coloca el origen del segundo vector en la punta del primero.</p>
        <p>La resta se define como:</p>
        <p class="formula-line">v₁ - v₂ = (v₁ₓ - v₂ₓ, v₁ᵧ - v₂ᵧ)</p>
      `
    },
    {
      title: 'Producto escalar',
      body: `
        <p>El producto escalar (punto) de dos vectores es un escalar:</p>
        <p class="formula-line">v₁ · v₂ = v₁ₓ·v₂ₓ + v₁ᵧ·v₂ᵧ = |v₁||v₂|cos θ</p>
        <p>Si el producto escalar es cero, los vectores son ortogonales (perpendiculares).</p>
        <p>El signo del producto escalar indica si el ángulo entre ellos es agudo (&gt;0) u obtuso (&lt;0).</p>
      `
    },
    {
      title: 'Producto vectorial',
      body: `
        <p>En 2D, el producto vectorial se reduce a un escalar que representa el área del paralelogramo:</p>
        <p class="formula-line">|v₁ × v₂| = |v₁||v₂|sin θ = |v₁ₓ·v₂ᵧ - v₁ᵧ·v₂ₓ|</p>
        <p>El signo indica el sentido de rotación de v₁ hacia v₂.</p>
      `
    },
    {
      title: 'Ángulo entre vectores',
      body: `
        <p>El ángulo entre dos vectores se obtiene del producto escalar:</p>
        <p class="formula-line">cos θ = (v₁ · v₂) / (|v₁||v₂|)</p>
        <p>θ = arccos((v₁ₓ·v₂ₓ + v₁ᵧ·v₂ᵧ) / (|v₁||v₂|))</p>
      `
    }
  ]
};
