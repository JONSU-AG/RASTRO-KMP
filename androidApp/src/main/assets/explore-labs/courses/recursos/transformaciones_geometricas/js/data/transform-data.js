/**
 * Datos Matemáticos y Fórmulas Matriciales de Transformaciones Geométricas
 * Desarrollado por JOHJNA para RASTRO
 */

const TRANSFORM_DATA = {
  transforms: {
    translation: {
      id: 'translation',
      name: 'Traslación',
      category: 'Isometría Directa (Movimiento Rígido)',
      formula: '\\begin{pmatrix} x\' \\\\ y\' \\end{pmatrix} = \\begin{pmatrix} x \\\\ y \\end{pmatrix} + \\begin{pmatrix} t_x \\\\ t_y \\end{pmatrix}',
      matrixText: '[x\', y\'] = [x + tx, y + ty]',
      invariants: 'Conserva distancias, ángulos, orientación y áreas (figuras congruentes).',
      description: 'Desplazamiento de todos los puntos del plano en una dirección y distancia constante fijada por el vector v = (tx, ty).'
    },

    rotation: {
      id: 'rotation',
      name: 'Rotación (Giro)',
      category: 'Isometría Directa (Movimiento Rígido)',
      formula: '\\begin{pmatrix} x\' \\\\ y\' \\end{pmatrix} = \\begin{pmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{pmatrix} \\begin{pmatrix} x \\\\ y \\end{pmatrix}',
      matrixText: 'M = [[cos θ, -sen θ], [sen θ, cos θ]]',
      invariants: 'Conserva distancias, ángulos, áreas y orientación respecto al centro de giro.',
      description: 'Giro de cada punto alrededor de un centro fijo C(x₀, y₀) en un ángulo orientado θ (positivo en sentido antihorario).'
    },

    reflection: {
      id: 'reflection',
      name: 'Reflexión (Simetría Axial)',
      category: 'Isometría Inversa',
      axes: [
        { id: 'x_axis', name: 'Eje X (y = 0)', formula: '[x\' = x, y\' = -y]', matrix: '[[1, 0], [0, -1]]' },
        { id: 'y_axis', name: 'Eje Y (x = 0)', formula: '[x\' = -x, y\' = y]', matrix: '[[-1, 0], [0, 1]]' },
        { id: 'diag_pos', name: 'Recta y = x', formula: '[x\' = y, y\' = x]', matrix: '[[0, 1], [1, 0]]' },
        { id: 'diag_neg', name: 'Recta y = -x', formula: '[x\' = -y, y\' = -x]', matrix: '[[0, -1], [-1, 0]]' },
        { id: 'origin', name: 'Simetría Central (Origen 0,0)', formula: '[x\' = -x, y\' = -y]', matrix: '[[-1, 0], [0, -1]]' }
      ],
      invariants: 'Conserva distancias y áreas, pero INVIERTE la orientación de la figura (quiralidad o efecto espejo).',
      description: 'Transformación donde cada punto y su imagen están a la misma distancia de un eje de simetría sobre una perpendicular común.'
    },

    homothety: {
      id: 'homothety',
      name: 'Homotecia (Dilatación / Escalamiento)',
      category: 'Transformación de Semejanza',
      formula: '\\vec{OA\'} = k \\cdot \\vec{OA} \\implies \\begin{pmatrix} x\' \\\\ y\' \\end{pmatrix} = k \\begin{pmatrix} x \\\\ y \\end{pmatrix}',
      matrixText: 'M = [[k, 0], [0, k]]',
      invariants: 'Conserva ángulos y forma (figuras semejantes). Las longitudes se multiplican por |k| y las áreas por k².',
      description: 'Ampliación o reducción geométrica a partir de un centro O(x₀, y₀) mediante una razón de homotecia k ≠ 0.'
    },

    composition: {
      id: 'composition',
      name: 'Composición de Transformaciones',
      category: 'Transformación Compuesta',
      formula: '(T_2 \\circ T_1)(P) = T_2(T_1(P)) \\implies M_{total} = M_2 \\cdot M_1',
      matrixText: 'M_comp = M_2 × M_1',
      invariants: 'El resultado depende del orden: la composición de transformaciones en general NO es conmutativa (T₂ ∘ T₁ ≠ T₁ ∘ T₂).',
      description: 'Aplicación sucesiva de dos o más transformaciones geométricas sobre la misma figura.'
    }
  },

  defaultFigures: {
    triangle: {
      name: 'Triángulo Escaleno ABC',
      vertices: [
        { label: 'A', x: 1, y: 1 },
        { label: 'B', x: 4, y: 1 },
        { label: 'C', x: 2, y: 4 }
      ]
    },
    quad: {
      name: 'Cuadrilátero ABCD',
      vertices: [
        { label: 'A', x: 1, y: 1 },
        { label: 'B', x: 3, y: 1 },
        { label: 'C', x: 4, y: 3 },
        { label: 'D', x: 1, y: 4 }
      ]
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TRANSFORM_DATA;
}
