/**
 * Datos Pedagógicos y Fórmulas de Secciones Cónicas
 * Desarrollado por JOHJNA para RASTRO
 */

const CONIC_DATA = {
  coneProperties: {
    semiApertureAlpha: 30, // Grados (α = 30° con el eje z vertical)
    generatorAngle: 60,    // Grados con el plano horizontal (90° - α)
    coneHeight: 4.5,
    coneBaseRadius: 2.6    // tan(30°) * 4.5 ≈ 2.598
  },

  sections: {
    circle: {
      id: 'circle',
      name: 'Circunferencia',
      eccentricity: 'e = 0',
      geometricCondition: 'Plano estrictamente perpendicular al eje del cono (inclinación β = 0°)',
      description: 'Curva cerrada generada cuando el plano de corte es horizontal y no pasa por el vértice. Todos los puntos equidistan del centro.',
      canonicalEquation: 'x^2 + y^2 = r^2',
      generalEquation: 'Ax^2 + Cy^2 + F = 0 \\quad (A = C > 0)',
      elements: 'Centro C(0,0), Radio r = |d| \\cdot \\tan(\\alpha)'
    },

    ellipse: {
      id: 'ellipse',
      name: 'Elipse',
      eccentricity: '0 < e < 1',
      geometricCondition: 'Ángulo del plano menor que el de las generatrices (0° < β < 60°)',
      description: 'Curva plana cerrada y ovalada que interseca todas las generatrices de una sola hoja del cono doble.',
      canonicalEquation: '\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1',
      generalEquation: 'Ax^2 + Cy^2 + Dx + Ey + F = 0 \\quad (A \\neq C, \\, AC > 0)',
      elements: 'Semieje mayor a, Semieje menor b, Focos F_1 y F_2 con distancia focal c = \\sqrt{a^2 - b^2}'
    },

    parabola: {
      id: 'parabola',
      name: 'Parábola',
      eccentricity: 'e = 1',
      geometricCondition: 'Plano exactamente paralelo a una generatriz del cono (β = 60° = 90° - α)',
      description: 'Curva abierta hacia el infinito que interseca una sola hoja del cono a lo largo de una dirección paralela a la generatriz.',
      canonicalEquation: 'y^2 = 4px \\quad \\text{ó} \\quad x^2 = 4py',
      generalEquation: 'Ax^2 + Dx + Ey + F = 0 \\quad (B^2 - 4AC = 0)',
      elements: 'Vértice V(0,0), Foco F(p, 0), Recta directriz x = -p'
    },

    hyperbola: {
      id: 'hyperbola',
      name: 'Hipérbola',
      eccentricity: 'e > 1',
      geometricCondition: 'Plano con mayor inclinación que las generatrices (60° < β ≤ 90°)',
      description: 'Curva abierta compuesta por dos ramas simétricas independientes, generada porque el plano corta AMBAS hojas del cono doble.',
      canonicalEquation: '\\frac{x^2}{a^2} - \\frac{y^2}{b^2} = 1',
      generalEquation: 'Ax^2 - Cy^2 + Dx + Ey + F = 0 \\quad (AC < 0)',
      elements: 'Dos ramas, Dos focos c = \\sqrt{a^2 + b^2}, Asíntotas y = \\pm \\frac{b}{a} x'
    },

    degenerate: {
      id: 'degenerate',
      name: 'Cónica Degenerada',
      eccentricity: 'Singular',
      geometricCondition: 'El plano pasa exactamente por el vértice del cono (distancia d = 0)',
      description: 'Casos límites singulares donde la cónica colapsa en un único punto (vértice), una sola recta generatriz o un par de rectas secantes.',
      canonicalEquation: 'x^2 + y^2 = 0 \\text{ (punto)} \\quad | \\quad x^2 - k^2 y^2 = 0 \\text{ (rectas)}',
      generalEquation: 'El discriminante del invariante cúbico es nulo (det = 0)',
      elements: 'Punto (vértice), Recta única tangente, o Dos rectas concurrentes'
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CONIC_DATA;
}
