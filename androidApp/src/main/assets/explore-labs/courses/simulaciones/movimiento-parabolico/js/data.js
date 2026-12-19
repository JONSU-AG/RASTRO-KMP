/*
 * Datos y contenidos del simulador de movimiento parabólico.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.SIM_DATA = {
  gravity: 9.8,

  limits: {
    v0: { min: 1, max: 40, step: 0.5, default: 15, unit: 'm/s' },
    angle: { min: 0, max: 90, step: 1, default: 45, unit: '°' },
    g: { min: 0.5, max: 25, step: 0.1, default: 9.8, unit: 'm/s²' },
    y0: { min: 0, max: 30, step: 0.5, default: 0, unit: 'm' }
  },

  presets: [
    {
      id: 'estandar',
      label: 'Estándar',
      v0: 15,
      angle: 45,
      g: 9.8,
      y0: 0,
      title: 'Lanzamiento a 45° desde el suelo.'
    },
    {
      id: 'maximo-alcance',
      label: 'Alcance máximo',
      v0: 20,
      angle: 45,
      g: 9.8,
      y0: 0,
      title: 'Ángulo de 45° da el alcance horizontal máximo en suelo plano.'
    },
    {
      id: 'lanzamiento-vertical',
      label: 'Vertical',
      v0: 10,
      angle: 90,
      g: 9.8,
      y0: 0,
      title: 'Lanzamiento vertical: alcance cero, solo movimiento vertical.'
    },
    {
      id: 'lanzamiento-horizontal',
      label: 'Horizontal',
      v0: 15,
      angle: 0,
      g: 9.8,
      y0: 10,
      title: 'Lanzamiento horizontal desde una altura de 10 m.'
    },
    {
      id: 'luna',
      label: 'Luna',
      v0: 20,
      angle: 45,
      g: 1.62,
      y0: 0,
      title: 'Gravedad lunar: el proyectil viaja mucho más lejos y alto.'
    },
    {
      id: 'jupiter',
      label: 'Júpiter',
      v0: 15,
      angle: 45,
      g: 24.8,
      y0: 0,
      title: 'Gravedad de Júpiter: trayectoria mucho más comprimida.'
    }
  ],

  theory: [
    {
      title: 'Descomposición del movimiento',
      body: `
        <p>El movimiento parabólico (tiro oblicuo) se puede descomponer en dos movimientos rectilíneos independientes:</p>
        <p class="formula-line">Eje x (horizontal): MRU &nbsp;&nbsp;·&nbsp;&nbsp; Eje y (vertical): MRUA</p>
        <p>La velocidad horizontal <strong>vₓ = v₀·cos θ</strong> es constante porque no hay fuerzas en el eje horizontal (sin resistencia del aire).</p>
        <p>La velocidad vertical <strong>vᵧ = v₀·sen θ − g·t</strong> cambia linealmente por la gravedad.</p>
      `
    },
    {
      title: 'Posición en función del tiempo',
      body: `
        <p>La posición del proyectil en cualquier instante <em>t</em> se expresa con:</p>
        <p class="formula-line">x(t) = x₀ + v₀·cos θ · t</p>
        <p class="formula-line">y(t) = y₀ + v₀·sen θ · t − ½·g·t²</p>
        <p>El punto más alto se alcanza cuando vᵧ = 0, es decir, en <em>t = v₀·sen θ / g</em>.</p>
      `
    },
    {
      title: 'Altura máxima',
      body: `
        <p>La altura máxima se mide desde el punto de lanzamiento:</p>
        <p class="formula-line">Δh = (v₀·sen θ)² / (2·g)</p>
        <p>La altura absoluta desde el suelo es <strong>h<sub>máx</sub> = y₀ + Δh</strong>.</p>
        <p>Nota: si se lanza hacia abajo (ángulo negativo, no contemplado aquí), el concepto de "altura máxima" se aplica al punto de lanzamiento.</p>
      `
    },
    {
      title: 'Tiempo de vuelo y alcance',
      body: `
        <p>El tiempo de vuelo es el instante en que el proyectil vuelve a tocar el suelo (<strong>y = 0</strong>):</p>
        <p class="formula-line">0 = y₀ + v₀·sen θ · t − ½·g·t²</p>
        <p>Resolviendo la ecuación de segundo grado y tomando la raíz positiva:</p>
        <p class="formula-line">t<sub>vuelo</sub> = (v₀·sen θ + √((v₀·sen θ)² + 2·g·y₀)) / g</p>
        <p>El alcance horizontal es la posición x en ese instante:</p>
        <p class="formula-line">R = v₀·cos θ · t<sub>vuelo</sub></p>
      `
    },
    {
      title: 'Supuestos del modelo',
      body: `
        <p><strong>Sin resistencia del aire:</strong> la única fuerza es la gravedad, por lo que vₓ es constante.</p>
        <p><strong>Gravedad constante:</strong> g no varía con la altura (válido para alturas pequeñas respecto al radio terrestre).</p>
        <p><strong>Punto material:</strong> se ignora el tamaño y la rotación del proyectil.</p>
        <p><strong>Terreno plano:</strong> el suelo es horizontal y está en y = 0.</p>
      `
    }
  ]
};
