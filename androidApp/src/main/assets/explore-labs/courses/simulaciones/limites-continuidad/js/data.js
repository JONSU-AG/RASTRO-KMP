/*
 * Datos y contenidos del simulador de límites y continuidad.
 */
window.LIMITS_DATA = {
  limits: {
    xVal: { min: -5, max: 5, step: 0.1, default: 0 }
  },

  functionTypes: [
    { id: 'linear', label: 'Lineal' },
    { id: 'quadratic', label: 'Cuadrática' },
    { id: 'removable', label: 'Removible' },
    { id: 'jump', label: 'Salto' },
    { id: 'asymptote', label: 'Asíntota' }
  ],

  presets: [
    { id: 'linear', label: 'Lineal', type: 'linear', xVal: 2, title: 'f(x) = x: continuo en todo ℝ' },
    { id: 'quadratic', label: 'Cuadrática', type: 'quadratic', xVal: 1, title: 'f(x) = x²: polinomio, continuo' },
    { id: 'removable', label: 'Removible', type: 'removable', xVal: 1, title: 'f(x) = (x²-1)/(x-1): discontinuidad removable en x=1' },
    { id: 'jump', label: 'Salto', type: 'jump', xVal: 0, title: 'f(x) = signo(x): salto en x=0' },
    { id: 'asymptote', label: 'Asíntota', type: 'asymptote', xVal: 0, title: 'f(x) = 1/x: asíntota en x=0' }
  ],

  theory: [
    {
      title: 'Definición de límite',
      body: `
        <p>El límite de una función f(x) cuando x se acerca a c es el valor L que f(x) se aproxima:</p>
        <p class="formula-line">lim(x→c) f(x) = L</p>
        <p>Esto significa que para cualquier ε > 0 existe un δ > 0 tal que si 0 < |x - c| < δ, entonces |f(x) - L| < ε.</p>
      `
    },
    {
      title: 'Límites laterales',
      body: `
        <p>El límite lateral izquierdo es:</p>
        <p class="formula-line">lim(x→c⁻) f(x) = L₁</p>
        <p>El límite lateral derecho es:</p>
        <p class="formula-line">lim(x→c⁺) f(x) = L₂</p>
        <p>El límite existe si y solo si L₁ = L₂.</p>
      `
    },
    {
      title: 'Continuidad',
      body: `
        <p>Una función es continua en c si:</p>
        <ol>
          <li>f(c) está definida</li>
          <li>lim(x→c) f(x) existe</li>
          <li>lim(x→c) f(x) = f(c)</li>
        </ul>
      `
    },
    {
      title: 'Tipos de discontinuidad',
      body: `
        <p><strong>Removible:</strong> El límite existe pero f(c) no está definida o f(c) ≠ lim(x→c) f(x).</p>
        <p><strong>Salto:</strong> Los límites laterales existen pero son diferentes.</p>
        <p><strong>Asíntota infinita:</strong> El límite tiende a ±∞.</p>
      `
    }
  ]
};
