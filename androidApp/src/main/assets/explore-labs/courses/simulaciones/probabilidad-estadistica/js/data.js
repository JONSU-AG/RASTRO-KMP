/*
 * Datos y contenidos del simulador de probabilidad y estadística.
 */
window.PROB_DATA = {
  limits: {
    nTrials: { min: 10, max: 10000, step: 10, default: 100 }
  },

  experimentTypes: [
    { id: 'coin', label: 'Moneda' },
    { id: 'dice', label: 'Dado' }
  ],

  presets: [
    { id: 'coin100', label: '100 lanzamientos', type: 'coin', nTrials: 100, title: '100 lanzamientos de moneda' },
    { id: 'coin1000', label: '1000 lanzamientos', type: 'coin', nTrials: 1000, title: '1000 lanzamientos de moneda' },
    { id: 'dice100', label: '100 lanzamientos de dado', type: 'dice', nTrials: 100, title: '100 lanzamientos de dado' },
    { id: 'dice1000', label: '1000 lanzamientos de dado', type: 'dice', nTrials: 1000, title: '1000 lanzamientos de dado' }
  ],

  theory: [
    {
      title: 'Probabilidad clásica',
      body: `
        <p>La probabilidad de un evento A es:</p>
        <p class="formula-line">P(A) = n(A) / n(Ω)</p>
        <p>donde n(A) es el número de casos favorables y n(Ω) el número de casos posibles.</p>
      `
    },
    {
      title: 'Frecuencia relativa',
      body: `
        <p>La frecuencia relativa de un evento es el número de veces que ocurre dividido por el número total de ensayos:</p>
        <p class="formula-line">f(A) = n(A) / n</p>
        <p>Según la ley de los grandes números, la frecuencia relativa se acerca a la probabilidad teórica cuando n → ∞.</p>
      `
    },
    {
      title: 'Distribución binomial',
      body: `
        <p>Para n ensayos independientes con probabilidad p de éxito:</p>
        <p class="formula-line">P(X = k) = C(n, k) · pᵏ · (1-p)ⁿ⁻ᵏ</p>
        <p>Donde C(n, k) es el coeficiente binomial.</p>
      `
    },
    {
      title: 'Valor esperado y varianza',
      body: `
        <p class="formula-line">E[X] = Σ xᵢ · pᵢ</p>
        <p class="formula-line">Var(X) = E[X²] - (E[X])²</p>
        <p>Para una moneda justa: E[X] = 0.5, Var(X) = 0.25.</p>
      `
    }
  ]
};
