/**
 * Datos Matemáticos y Fórmulas de Geometría Espacial
 * Desarrollado por JOHJNA para RASTRO
 */

const GEOMETRY_DATA = {
  solids: {
    cube: {
      id: 'cube',
      name: 'Cubo (Hexaedro Regular)',
      category: 'Poliedro Regular / Prisma',
      description: 'Poliedro delimitado por seis caras cuadradas congruentes y perpendiculares entre sí.',
      formulaV: 'V = a^3',
      formulaAL: 'A_L = 4a^2',
      formulaAT: 'A_T = 6a^2',
      diagonal: 'd = a\\sqrt{3}',
      params: [
        { id: 'edge', name: 'Arista (a)', min: 1.0, max: 4.5, step: 0.1, default: 2.5, unit: 'cm' }
      ],
      netDescription: 'Desarrollo en cruz latina compuesto por 6 cuadrados idénticos formando una figura plana.'
    },

    prism: {
      id: 'prism',
      name: 'Prisma Hexagonal Regular',
      category: 'Prisma Recto',
      description: 'Poliedro con dos bases hexagonales regulares paralelas y seis caras laterales rectangulares.',
      formulaV: 'V = A_B \\cdot h = \\frac{3\\sqrt{3}}{2} a^2 h',
      formulaAL: 'A_L = 6a \\cdot h',
      formulaAT: 'A_T = A_L + 2A_B',
      params: [
        { id: 'side', name: 'Lado de la base (a)', min: 1.0, max: 3.0, step: 0.1, default: 1.8, unit: 'cm' },
        { id: 'height', name: 'Altura (h)', min: 1.5, max: 5.0, step: 0.1, default: 3.5, unit: 'cm' }
      ],
      netDescription: 'Banda continua de 6 rectángulos laterales flanqueada arriba y abajo por las dos bases hexagonales.'
    },

    pyramid: {
      id: 'pyramid',
      name: 'Pirámide Cuadrangular Regular',
      category: 'Pirámide',
      description: 'Poliedro con una base cuadrada y cuatro caras triangulares isósceles que convergen en el vértice o cúspide.',
      formulaV: 'V = \\frac{1}{3} A_B \\cdot h = \\frac{1}{3} a^2 h',
      formulaAL: 'A_L = 2a \\cdot ap',
      formulaAT: 'A_T = a^2 + 2a \\cdot ap',
      slantFormula: 'ap = \\sqrt{h^2 + (a/2)^2}',
      params: [
        { id: 'side', name: 'Lado de la base (a)', min: 1.2, max: 4.0, step: 0.1, default: 2.6, unit: 'cm' },
        { id: 'height', name: 'Altura (h)', min: 1.5, max: 5.0, step: 0.1, default: 3.6, unit: 'cm' }
      ],
      netDescription: 'Cuadrado central rodeado por 4 triángulos isósceles desplegados en forma de estrella.'
    },

    cylinder: {
      id: 'cylinder',
      name: 'Cilindro Circular Recto',
      category: 'Cuerpo de Revolución',
      description: 'Cuerpo redondo generado por la rotación de un rectángulo alrededor de uno de sus lados.',
      formulaV: 'V = \\pi r^2 h',
      formulaAL: 'A_L = 2\\pi r h',
      formulaAT: 'A_T = 2\\pi r (h + r)',
      params: [
        { id: 'radius', name: 'Radio (r)', min: 0.8, max: 3.0, step: 0.1, default: 1.6, unit: 'cm' },
        { id: 'height', name: 'Altura (h)', min: 1.5, max: 5.0, step: 0.1, default: 3.8, unit: 'cm' }
      ],
      netDescription: 'Rectángulo de longitud 2πr y altura h junto a dos círculos de radio r situados en bordes opuestos.'
    },

    cone: {
      id: 'cone',
      name: 'Cono Circular Recto',
      category: 'Cuerpo de Revolución',
      description: 'Cuerpo redondo generado por la revolución de un triángulo rectángulo alrededor de uno de sus catetos.',
      formulaV: 'V = \\frac{1}{3} \\pi r^2 h',
      formulaAL: 'A_L = \\pi r g',
      formulaAT: 'A_T = \\pi r (g + r)',
      slantFormula: 'g = \\sqrt{r^2 + h^2}',
      params: [
        { id: 'radius', name: 'Radio (r)', min: 0.8, max: 3.0, step: 0.1, default: 1.8, unit: 'cm' },
        { id: 'height', name: 'Altura (h)', min: 1.5, max: 5.0, step: 0.1, default: 3.8, unit: 'cm' }
      ],
      netDescription: 'Sector circular de radio igual a la generatriz g y ángulo θ = (r/g)·360°, unido al círculo basal de radio r.'
    },

    sphere: {
      id: 'sphere',
      name: 'Esfera',
      category: 'Cuerpo de Revolución',
      description: 'Superficie de revolución formada por el conjunto de todos los puntos del espacio equidistantes a un punto fijo llamado centro.',
      formulaV: 'V = \\frac{4}{3} \\pi r^3',
      formulaAT: 'A = 4\\pi r^2',
      params: [
        { id: 'radius', name: 'Radio (r)', min: 1.0, max: 3.5, step: 0.1, default: 2.2, unit: 'cm' }
      ],
      netDescription: 'Superficie no desarrollable en el plano euclídeo (teorema egregium de Gauss); representada mediante husos esféricos o proyección gajos.'
    },

    frustum_cone: {
      id: 'frustum_cone',
      name: 'Tronco de Cono (Cono Truncado)',
      category: 'Cuerpo Redondo Truncado',
      description: 'Sólido obtenido al cortar un cono recto mediante un plano paralelo a su base.',
      formulaV: 'V = \\frac{1}{3} \\pi h (R^2 + r^2 + R \\cdot r)',
      formulaAL: 'A_L = \\pi (R + r) g',
      formulaAT: 'A_T = A_L + \\pi R^2 + \\pi r^2',
      slantFormula: 'g = \\sqrt{h^2 + (R - r)^2}',
      params: [
        { id: 'radius_bottom', name: 'Radio Mayor (R)', min: 1.5, max: 3.5, step: 0.1, default: 2.4, unit: 'cm' },
        { id: 'radius_top', name: 'Radio Menor (r)', min: 0.5, max: 2.0, step: 0.1, default: 1.2, unit: 'cm' },
        { id: 'height', name: 'Altura (h)', min: 1.5, max: 4.5, step: 0.1, default: 3.2, unit: 'cm' }
      ],
      netDescription: 'Trapecio circular (corona circular recortada) junto a los dos círculos basales de radios R y r.'
    },

    frustum_pyramid: {
      id: 'frustum_pyramid',
      name: 'Tronco de Pirámide Cuadrangular',
      category: 'Poliedro Truncado',
      description: 'Sección de una pirámide regular comprendida entre su base y un plano paralelo a ella.',
      formulaV: 'V = \\frac{1}{3} h (A^2 + a^2 + A \\cdot a)',
      formulaAL: 'A_L = 2(A + a) \\cdot ap',
      formulaAT: 'A_T = A_L + A^2 + a^2',
      slantFormula: 'ap = \\sqrt{h^2 + ((A - a)/2)^2}',
      params: [
        { id: 'side_bottom', name: 'Lado Base Mayor (A)', min: 1.8, max: 4.0, step: 0.1, default: 3.0, unit: 'cm' },
        { id: 'side_top', name: 'Lado Base Menor (a)', min: 0.8, max: 2.2, step: 0.1, default: 1.5, unit: 'cm' },
        { id: 'height', name: 'Altura (h)', min: 1.5, max: 4.5, step: 0.1, default: 3.2, unit: 'cm' }
      ],
      netDescription: 'Base cuadrada mayor en el centro, flanqueada por 4 trapecios isósceles laterales y la base menor superior.'
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GEOMETRY_DATA;
}
