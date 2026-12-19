/*
 * Datos y contenidos del simulador de funciones matemáticas.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.FUNC_DATA = {
  limits: {
    coefA: { min: -10, max: 10, step: 0.1, default: 1, unit: '' },
    coefB: { min: -10, max: 10, step: 0.1, default: 0, unit: '' },
    coefC: { min: -10, max: 10, step: 0.1, default: 0, unit: '' },
    coefD: { min: -10, max: 10, step: 0.1, default: 0, unit: '' }
  },

  functionTypes: [
    { id: 'linear', label: 'Lineal', formula: 'f(x) = a·x + b' },
    { id: 'quadratic', label: 'Cuadrática', formula: 'f(x) = a·x² + b·x + c' },
    { id: 'exponential', label: 'Exponencial', formula: 'f(x) = a·b^x + c' },
    { id: 'logarithmic', label: 'Logarítmica', formula: 'f(x) = a·log(x−d) + c' },
    { id: 'sine', label: 'Seno', formula: 'f(x) = a·sin(b·(x−d)) + c' },
    { id: 'cosine', label: 'Coseno', formula: 'f(x) = a·cos(b·(x−d)) + c' }
  ],

  presets: [
    {
      id: 'lineal-simple',
      label: 'Lineal simple',
      type: 'linear',
      a: 2,
      b: 1,
      c: 0,
      d: 0,
      title: 'f(x) = 2x + 1: pendiente 2, ordenada al origen 1.'
    },
    {
      id: 'parabola',
      label: 'Parábola',
      type: 'quadratic',
      a: 1,
      b: 0,
      c: 0,
      d: 0,
      title: 'f(x) = x²: parábola con vértice en el origen.'
    },
    {
      id: 'exp-crecimiento',
      label: 'Crecimiento exponencial',
      type: 'exponential',
      a: 1,
      b: 2,
      c: 0,
      d: 0,
      title: 'f(x) = 2^x: crecimiento exponencial rápido.'
    },
    {
      id: 'log-simple',
      label: 'Logarítmica simple',
      type: 'logarithmic',
      a: 1,
      b: 1,
      c: 0,
      d: 0,
      title: 'f(x) = log(x): función logarítmica base 10.'
    },
    {
      id: 'seno',
      label: 'Onda senoidal',
      type: 'sine',
      a: 2,
      b: 1,
      c: 0,
      d: 0,
      title: 'f(x) = 2·sin(x): amplitud 2, período 2π.'
    }
  ],

  theory: [
    {
      title: 'Función lineal',
      body: `
        <p>La función lineal tiene la forma:</p>
        <p class="formula-line">f(x) = a·x + b</p>
        <p>donde <strong>a</strong> es la pendiente (inclinación) y <strong>b</strong> es la ordenada al origen.</p>
        <p>Su gráfica es una línea recta. El dominio es ℝ. Si a ≠ 0, el rango es ℝ; si a = 0, la función es constante y su rango es {b}.</p>
      `
    },
    {
      title: 'Función cuadrática',
      body: `
        <p>La función cuadrática tiene la forma:</p>
        <p class="formula-line">f(x) = a·x² + b·x + c</p>
        <p>donde <strong>a ≠ 0</strong>. Su gráfica es una parábola.</p>
        <p>Si a > 0, la parábola abre hacia arriba y tiene un mínimo. Si a < 0, abre hacia abajo y tiene un máximo.</p>
        <p>El vértice está en x = −b/(2a). Las raíces se calculan con la fórmula general:</p>
        <p class="formula-line">x = (−b ± √(b² − 4ac)) / (2a)</p>
      `
    },
    {
      title: 'Función exponencial',
      body: `
        <p>La función exponencial tiene la forma:</p>
        <p class="formula-line">f(x) = a·b^x + c</p>
        <p>donde b > 0 y b ≠ 1. Es una función que crece (si b > 1) o decrece (si 0 < b < 1) muy rápidamente.</p>
        <p>Su dominio es ℝ y su rango es (c, ∞) si a > 0, o (−∞, c) si a < 0.</p>
        <p>Tiene una asíntota horizontal en y = c.</p>
      `
    },
    {
      title: 'Función logarítmica',
      body: `
        <p>La función logarítmica tiene la forma:</p>
        <p class="formula-line">f(x) = a·log(x − d) + c</p>
        <p>Es la inversa de la función exponencial. Su dominio es (d, ∞) y su rango es ℝ.</p>
        <p>Tiene una asíntota vertical en x = d. Crecen lentamente para valores grandes de x.</p>
      `
    },
    {
      title: 'Funciones trigonométricas',
      body: `
        <p>La función seno tiene la forma:</p>
        <p class="formula-line">f(x) = a·sin(b(x − d)) + c</p>
        <p>donde:</p>
        <ul>
          <li><strong>a</strong> es la amplitud (altura máxima desde la línea media)</li>
          <li><strong>b</strong> afecta al periodo: T = 2π / |b|</li>
          <li><strong>c</strong> es el desplazamiento vertical (línea media)</li>
          <li><strong>d</strong> es el desplazamiento horizontal (fase)</li>
        </ul>
        <p>El dominio es ℝ y el rango es [c − |a|, c + |a|].</p>
      `
    },
    {
      title: 'Transformaciones de funciones',
      body: `
        <p>La forma general de transformación es:</p>
        <p class="formula-line">g(x) = a·f(b(x − d)) + c</p>
        <p>donde cada parámetro produce un efecto específico:</p>
        <ul>
          <li><strong>a:</strong> estiramiento/compresión vertical y reflexión sobre el eje x si a < 0</li>
          <li><strong>b:</strong> estiramiento/compresión horizontal y reflexión sobre el eje y si b < 0</li>
          <li><strong>c:</strong> desplazamiento vertical (hacia arriba si c > 0)</li>
          <li><strong>d:</strong> desplazamiento horizontal (hacia la derecha si d > 0)</li>
        </ul>
      `
    }
  ]
};
