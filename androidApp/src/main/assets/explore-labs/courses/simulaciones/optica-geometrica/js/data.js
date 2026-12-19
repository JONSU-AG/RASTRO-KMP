/*
 * Datos y contenidos del simulador de óptica geométrica.
 * Sin dependencias: se carga como script clásico antes de physics.js y app.js.
 */
window.OPTICS_DATA = {
  limits: {
    focal: { min: 2, max: 50, step: 1, default: 10, unit: 'cm' },
    object: { min: 5, max: 80, step: 1, default: 30, unit: 'cm' },
    objH: { min: 1, max: 20, step: 0.5, default: 5, unit: 'cm' },
    n1: { min: 1.00, max: 2.50, step: 0.01, default: 1.00 },
    n2: { min: 1.00, max: 2.50, step: 0.01, default: 1.33 },
    angle: { min: 0, max: 80, step: 1, default: 30, unit: '°' }
  },

  elements: [
    { id: 'plane-mirror', label: 'Espejo plano', type: 'mirror', f: null },
    { id: 'concave-mirror', label: 'Espejo cóncavo', type: 'mirror', f: 10 },
    { id: 'convex-mirror', label: 'Espejo convexo', type: 'mirror', f: -10 },
    { id: 'convex-lens', label: 'Lente convergente', type: 'lens', f: 10 },
    { id: 'concave-lens', label: 'Lente divergente', type: 'lens', f: -10 },
    { id: 'interface', label: 'Interfaz refractiva', type: 'interface', f: null }
  ],

  presets: [
    {
      id: 'espejo-concavo-real',
      label: 'Espejo cóncavo: imagen real',
      element: 'concave-mirror',
      focal: 10,
      object: 25,
      objH: 5,
      n1: 1.00,
      n2: 1.00,
      angle: 0,
      title: 'Objeto más allá del foco: imagen real e invertida.'
    },
    {
      id: 'espejo-concavo-virtual',
      label: 'Espejo cóncavo: imagen virtual',
      element: 'concave-mirror',
      focal: 10,
      object: 5,
      objH: 5,
      n1: 1.00,
      n2: 1.00,
      angle: 0,
      title: 'Objeto dentro del foco: imagen virtual y aumentada.'
    },
    {
      id: 'lente-convergente',
      label: 'Lente convergente',
      element: 'convex-lens',
      focal: 15,
      object: 30,
      objH: 4,
      n1: 1.00,
      n2: 1.00,
      angle: 0,
      title: 'Objeto a dos distancias focales: imagen real, invertida y de igual tamaño.'
    },
    {
      id: 'lente-divergente',
      label: 'Lente divergente',
      element: 'concave-lens',
      focal: -15,
      object: 20,
      objH: 4,
      n1: 1.00,
      n2: 1.00,
      angle: 0,
      title: 'Imagen virtual siempre.'
    },
    {
      id: 'refraccion-agua',
      label: 'Refracción aire-agua',
      element: 'interface',
      focal: 0,
      object: 0,
      objH: 0,
      n1: 1.00,
      n2: 1.33,
      angle: 40,
      title: 'Luz pasando de aire a agua (n₁=1,00, n₂=1,33).'
    },
    {
      id: 'refraccion-vidrio',
      label: 'Refracción aire-vidrio',
      element: 'interface',
      focal: 0,
      object: 0,
      objH: 0,
      n1: 1.00,
      n2: 1.50,
      angle: 30,
      title: 'Luz pasando de aire a vidrio (n₁=1,00, n₂=1,50).'
    }
  ],

  theory: [
    {
      title: 'Reflexión de la luz',
      body: `
        <p>Cuando un rayo de luz incide sobre una superficie reflectante, el ángulo de incidencia es igual al ángulo de reflexión:</p>
        <p class="formula-line">θᵢ = θᵣ</p>
        <p>Ambos ángulos se miden respecto a la normal (perpendicular a la superficie en el punto de incidencia).</p>
      `
    },
    {
      title: 'Refracción y Ley de Snell',
      body: `
        <p>Cuando la luz pasa de un medio a otro con distinto índice refractivo, su dirección cambia:</p>
        <p class="formula-line">n₁·sen θ₁ = n₂·sen θ₂</p>
        <p>Si n₂ > n₁, el rayo se acerca a la normal. Si n₂ < n₁, se aleja de la normal.</p>
      `
    },
    {
      title: 'Espejos esféricos',
      body: `
        <p>Para un espejo esférico con distancia focal f y un objeto a distancia u:</p>
        <p class="formula-line">1/f = 1/u + 1/v</p>
        <p>donde v es la distancia de la imagen. El aumento es M = -v/u.</p>
        <p>f > 0: espejo cóncavo · f < 0: espejo convexo · f = ∞: espejo plano.</p>
      `
    },
    {
      title: 'Lentes delgadas',
      body: `
        <p>Para una lente delgada con distancia focal f:</p>
        <p class="formula-line">1/f = 1/u + 1/v</p>
        <p>f > 0: lente convergente · f < 0: lente divergente.</p>
        <p>El aumento M = -v/u indica el tamaño y orientación de la imagen.</p>
      `
    },
    {
      title: 'Ángulo crítico y reflexión total',
      body: `
        <p>Cuando la luz pasa de un medio más denso a uno menos denso (n₁ > n₂), existe un ángulo crítico:</p>
        <p class="formula-line">sen θc = n₂ / n₁</p>
        <p>Si θ₁ > θc, ocurre reflexión total interna y no hay rayo refractado.</p>
      `
    },
    {
      title: 'Tipos de imagen',
      body: `
        <p><strong>Imagen real:</strong> los rayos convergen realmente. Se puede proyectar en una pantalla. v > 0.</p>
        <p><strong>Imagen virtual:</strong> los rayos parecen divergir desde un punto. No se puede proyectar. v < 0.</p>
        <p>M > 0: imagen erecta · M < 0: imagen invertida · |M| > 1: aumentada · |M| < 1: reducida.</p>
      `
    }
  ]
};
