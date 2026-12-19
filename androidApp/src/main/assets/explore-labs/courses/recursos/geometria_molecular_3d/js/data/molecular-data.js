/**
 * Base de Datos Científica - Geometría Molecular y Teoría RPECV (VSEPR)
 * Desarrollado por JOHJNA
 */

const MOLECULAR_DATA = {
  vseprTheory: {
    title: 'Teoría de Repulsión de Pares de Electrones de la Capa de Valencia (RPECV / VSEPR)',
    developedBy: 'Ronald Gillespie y Ronald Nyholm (1957)',
    corePrinciple: 'Los pares de electrones de valencia (tanto enlazantes como solitarios o no compartidos) que rodean a un átomo central se repelen electrostáticamente entre sí. La molécula adopta la geometría tridimensional que maximiza la distancia angular entre estos pares, minimizando la energía de repulsión.',
    repulsionHierarchy: 'Par Solitario - Par Solitario (LP-LP) > Par Solitario - Par Enlazante (LP-BP) > Par Enlazante - Par Enlazante (BP-BP)',
    notationFormula: 'Notación AXmEn: A = Átomo central, Xm = m átomos enlazados (pares enlazantes), En = n pares de electrones solitarios (no compartidos).',
    stericNumber: 'Número Estérico (NE) = m + n. Determina la geometría electrónica fundamental.'
  },

  geometries: [
    {
      id: 'lineal',
      name: 'Geometría Lineal',
      vseprFormula: 'AX₂ (o AX₂E₃)',
      exampleFormula: 'CO₂ (Dióxido de Carbono)',
      stericNumber: 2,
      bondingPairs: 2,
      lonePairs: 0,
      idealAngle: '180°',
      hybridization: 'sp',
      centralAtom: { name: 'Carbono', symbol: 'C', color: 0x334155, radius: 0.65 },
      surroundingAtoms: [
        { name: 'Oxígeno', symbol: 'O', color: 0xef4444, radius: 0.55, pos: [2.6, 0, 0] },
        { name: 'Oxígeno', symbol: 'O', color: 0xef4444, radius: 0.55, pos: [-2.6, 0, 0] }
      ],
      bonds: [
        { from: [0, 0, 0], to: [2.6, 0, 0], type: 'double' },
        { from: [0, 0, 0], to: [-2.6, 0, 0], type: 'double' }
      ],
      lonePairLobes: [],
      polarity: 'Apolar (μ = 0 D) — Los momentos dipolares C=O se cancelan vectorialmente',
      description: 'Los dos pares de electrones se sitúan en extremos opuestos del átomo central formando una línea recta a 180° para reducir al mínimo su repulsión mutua.',
      keyFact: 'Aunque los enlaces C=O son polares, la simetría lineal perfecta a 180° anula por completo el momento dipolar resultante.'
    },

    {
      id: 'angular',
      name: 'Geometría Angular (Curvada)',
      vseprFormula: 'AX₂E₂ (o AX₂E)',
      exampleFormula: 'H₂O (Agua)',
      stericNumber: 4,
      bondingPairs: 2,
      lonePairs: 2,
      idealAngle: '104.5° (comprimido desde 109.5°)',
      hybridization: 'sp³',
      centralAtom: { name: 'Oxígeno', symbol: 'O', color: 0xef4444, radius: 0.70 },
      surroundingAtoms: [
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [1.8 * Math.sin((104.5 * Math.PI) / 360), -1.8 * Math.cos((104.5 * Math.PI) / 360), 0] },
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [-1.8 * Math.sin((104.5 * Math.PI) / 360), -1.8 * Math.cos((104.5 * Math.PI) / 360), 0] }
      ],
      bonds: [
        { from: [0, 0, 0], to: [1.8 * Math.sin((104.5 * Math.PI) / 360), -1.8 * Math.cos((104.5 * Math.PI) / 360), 0], type: 'single' },
        { from: [0, 0, 0], to: [-1.8 * Math.sin((104.5 * Math.PI) / 360), -1.8 * Math.cos((104.5 * Math.PI) / 360), 0], type: 'single' }
      ],
      lonePairLobes: [
        { dir: [0, 1.4, 1.4], label: 'Par Solitario 1' },
        { dir: [0, 1.4, -1.4], label: 'Par Solitario 2' }
      ],
      polarity: 'Fuertemente Polar (μ = 1.85 D) — Momento dipolar neto hacia el oxígeno',
      description: 'El átomo de oxígeno posee 4 pares de electrones en geometría electrónica tetraédrica. Los 2 pares solitarios ejercen mayor repulsión que los enlazantes, comprimiendo el ángulo H-O-H de 109.5° a 104.5°.',
      keyFact: 'Sin esta geometría angular de 104.5° debida a los pares solitarios, el agua sería apolar, no formaría puentes de hidrógeno y la vida en la Tierra sería termodinámicamente imposible.'
    },

    {
      id: 'trigonal_plana',
      name: 'Geometría Trigonal Plana',
      vseprFormula: 'AX₃',
      exampleFormula: 'BF₃ (Trifluoruro de Boro)',
      stericNumber: 3,
      bondingPairs: 3,
      lonePairs: 0,
      idealAngle: '120°',
      hybridization: 'sp²',
      centralAtom: { name: 'Boro', symbol: 'B', color: 0xf472b6, radius: 0.65 },
      surroundingAtoms: [
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [0, 2.3, 0] },
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [2.3 * Math.cos(-Math.PI / 6), -2.3 * Math.sin(Math.PI / 6), 0] },
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [-2.3 * Math.cos(-Math.PI / 6), -2.3 * Math.sin(Math.PI / 6), 0] }
      ],
      bonds: [
        { from: [0, 0, 0], to: [0, 2.3, 0], type: 'single' },
        { from: [0, 0, 0], to: [2.3 * Math.cos(-Math.PI / 6), -2.3 * Math.sin(Math.PI / 6), 0], type: 'single' },
        { from: [0, 0, 0], to: [-2.3 * Math.cos(-Math.PI / 6), -2.3 * Math.sin(Math.PI / 6), 0], type: 'single' }
      ],
      lonePairLobes: [],
      polarity: 'Apolar (μ = 0 D) — Simetría plana equilateral trigonal',
      description: 'Los tres enlaces se disponen en un plano coplanar apuntando hacia los vértices de un triángulo equilátero con ángulos exactos de 120°.',
      keyFact: 'El átomo central de boro en el BF₃ es deficiente en electrones: sólo posee 6 electrones en su capa externa, constituyendo una excepción al octeto (ácido de Lewis clásico).'
    },

    {
      id: 'piramidal_trigonal',
      name: 'Geometría Piramidal Trigonal',
      vseprFormula: 'AX₃E',
      exampleFormula: 'NH₃ (Amoníaco)',
      stericNumber: 4,
      bondingPairs: 3,
      lonePairs: 1,
      idealAngle: '107° (comprimido desde 109.5°)',
      hybridization: 'sp³',
      centralAtom: { name: 'Nitrógeno', symbol: 'N', color: 0x3b82f6, radius: 0.68 },
      surroundingAtoms: [
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [1.7 * Math.cos(0), -0.7, 1.7 * Math.sin(0)] },
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [1.7 * Math.cos((2 * Math.PI) / 3), -0.7, 1.7 * Math.sin((2 * Math.PI) / 3)] },
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [1.7 * Math.cos((4 * Math.PI) / 3), -0.7, 1.7 * Math.sin((4 * Math.PI) / 3)] }
      ],
      bonds: [
        { from: [0, 0.3, 0], to: [1.7 * Math.cos(0), -0.7, 1.7 * Math.sin(0)], type: 'single' },
        { from: [0, 0.3, 0], to: [1.7 * Math.cos((2 * Math.PI) / 3), -0.7, 1.7 * Math.sin((2 * Math.PI) / 3)], type: 'single' },
        { from: [0, 0.3, 0], to: [1.7 * Math.cos((4 * Math.PI) / 3), -0.7, 1.7 * Math.sin((4 * Math.PI) / 3)], type: 'single' }
      ],
      lonePairLobes: [
        { dir: [0, 1.8, 0], label: 'Par Solitario en Vértice Superior' }
      ],
      polarity: 'Polar (μ = 1.47 D) — Dipolo neto hacia el nitrógeno',
      description: 'El nitrógeno posee 4 pares electrónicos (3 enlazantes y 1 solitario en el vértice superior). El par solitario repele hacia abajo a los tres enlaces N-H, cerrando el ángulo a 107°.',
      keyFact: 'La molécula de amoníaco experimenta "inversión piramidal" rápida a temperatura ambiente: el nitrógeno oscila a través del plano de los tres hidrógenos como un paraguas azotado por el viento.'
    },

    {
      id: 'tetraedrica',
      name: 'Geometría Tetraédrica',
      vseprFormula: 'AX₄',
      exampleFormula: 'CH₄ (Metano)',
      stericNumber: 4,
      bondingPairs: 4,
      lonePairs: 0,
      idealAngle: '109.5°',
      hybridization: 'sp³',
      centralAtom: { name: 'Carbono', symbol: 'C', color: 0x334155, radius: 0.68 },
      surroundingAtoms: [
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [0, 2.1, 0] },
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [1.98, -0.7, 0] },
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [-0.99, -0.7, 1.71] },
        { name: 'Hidrógeno', symbol: 'H', color: 0xf8fafc, radius: 0.40, pos: [-0.99, -0.7, -1.71] }
      ],
      bonds: [
        { from: [0, 0, 0], to: [0, 2.1, 0], type: 'single' },
        { from: [0, 0, 0], to: [1.98, -0.7, 0], type: 'single' },
        { from: [0, 0, 0], to: [-0.99, -0.7, 1.71], type: 'single' },
        { from: [0, 0, 0], to: [-0.99, -0.7, -1.71], type: 'single' }
      ],
      lonePairLobes: [],
      polarity: 'Apolar (μ = 0 D) — Simetría tetraédrica perfecta',
      description: 'Los cuatro enlaces C-H se dirigen hacia los cuatro vértices de un tetraedro regular regular, logrando la máxima separación angular tridimensional posible de 109.5°.',
      keyFact: 'El ángulo de 109.5° es el ángulo de enlace más frecuente en la química orgánica y constituye el bloque angular de la estructura del diamante y del ADN.'
    },

    {
      id: 'bipiramidal_trigonal',
      name: 'Geometría Bipiramidal Trigonal',
      vseprFormula: 'AX₅',
      exampleFormula: 'PCl₅ (Pentacloruro de Fósforo)',
      stericNumber: 5,
      bondingPairs: 5,
      lonePairs: 0,
      idealAngle: '90° (axial-ecuatorial), 120° (ecuatorial-ecuatorial), 180° (axial-axial)',
      hybridization: 'sp³d',
      centralAtom: { name: 'Fósforo', symbol: 'P', color: 0xf97316, radius: 0.72 },
      surroundingAtoms: [
        // Átomos axiales (arriba y abajo)
        { name: 'Cloro (Axial)', symbol: 'Cl', color: 0x22c55e, radius: 0.55, pos: [0, 2.5, 0] },
        { name: 'Cloro (Axial)', symbol: 'Cl', color: 0x22c55e, radius: 0.55, pos: [0, -2.5, 0] },
        // Átomos ecuatoriales (en el plano ecuatorial a 120°)
        { name: 'Cloro (Ecuatorial)', symbol: 'Cl', color: 0x22c55e, radius: 0.55, pos: [2.3, 0, 0] },
        { name: 'Cloro (Ecuatorial)', symbol: 'Cl', color: 0x22c55e, radius: 0.55, pos: [2.3 * Math.cos((2 * Math.PI) / 3), 0, 2.3 * Math.sin((2 * Math.PI) / 3)] },
        { name: 'Cloro (Ecuatorial)', symbol: 'Cl', color: 0x22c55e, radius: 0.55, pos: [2.3 * Math.cos((4 * Math.PI) / 3), 0, 2.3 * Math.sin((4 * Math.PI) / 3)] }
      ],
      bonds: [
        { from: [0, 0, 0], to: [0, 2.5, 0], type: 'single' },
        { from: [0, 0, 0], to: [0, -2.5, 0], type: 'single' },
        { from: [0, 0, 0], to: [2.3, 0, 0], type: 'single' },
        { from: [0, 0, 0], to: [2.3 * Math.cos((2 * Math.PI) / 3), 0, 2.3 * Math.sin((2 * Math.PI) / 3)], type: 'single' },
        { from: [0, 0, 0], to: [2.3 * Math.cos((4 * Math.PI) / 3), 0, 2.3 * Math.sin((4 * Math.PI) / 3)], type: 'single' }
      ],
      lonePairLobes: [],
      polarity: 'Apolar (μ = 0 D) — Compensación simétrica axial y ecuatorial',
      description: 'El átomo central expande su octeto a 10 electrones alojando 5 pares de electrones en dos tipos de posiciones no equivalentes: 3 ecuatoriales (120°) y 2 axiales (90° respecto al ecuador).',
      keyFact: 'Las posiciones axiales sufren mayor repulsión que las ecuatoriales, por lo que los enlaces P-Cl axiales son ligeramente más largos (214 pm) que los ecuatoriales (202 pm).'
    },

    {
      id: 'octaedrica',
      name: 'Geometría Octaédrica',
      vseprFormula: 'AX₆',
      exampleFormula: 'SF₆ (Hexafluoruro de Azufre)',
      stericNumber: 6,
      bondingPairs: 6,
      lonePairs: 0,
      idealAngle: '90° y 180°',
      hybridization: 'sp³d²',
      centralAtom: { name: 'Azufre', symbol: 'S', color: 0xeab308, radius: 0.75 },
      surroundingAtoms: [
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [2.3, 0, 0] },
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [-2.3, 0, 0] },
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [0, 2.3, 0] },
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [0, -2.3, 0] },
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [0, 0, 2.3] },
        { name: 'Flúor', symbol: 'F', color: 0x4ade80, radius: 0.52, pos: [0, 0, -2.3] }
      ],
      bonds: [
        { from: [0, 0, 0], to: [2.3, 0, 0], type: 'single' },
        { from: [0, 0, 0], to: [-2.3, 0, 0], type: 'single' },
        { from: [0, 0, 0], to: [0, 2.3, 0], type: 'single' },
        { from: [0, 0, 0], to: [0, -2.3, 0], type: 'single' },
        { from: [0, 0, 0], to: [0, 0, 2.3], type: 'single' },
        { from: [0, 0, 0], to: [0, 0, -2.3], type: 'single' }
      ],
      lonePairLobes: [],
      polarity: 'Apolar (μ = 0 D) — Simetría octaédrica centro-simétrica',
      description: 'El átomo central aloja 12 electrones de valencia en 6 pares enlazantes orientados hacia los 6 vértices de un octaedro regular (o una bipirámide de base cuadrada), con ángulos mutuos de 90° y 180°.',
      keyFact: 'Debido a la extrema simetría y al blindaje esférico de los 6 átomos de flúor sobre el azufre, el SF₆ es químicamente inerte, no tóxico y se utiliza como aislante dieléctrico de alta tensión en subestaciones eléctricas.'
    }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MOLECULAR_DATA;
}
