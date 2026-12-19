/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Base de Datos Científica: Hidrocarburos 3D
 * Datos moleculares, coordenadas atómicas tridimensionales, órdenes de enlace e hibridación
 */

window.HYDROCARBONS_DATA = {
  categories: [
    { id: 'alcanos', name: 'Alcanos (Enlaces Simples σ, sp³)' },
    { id: 'alquenos', name: 'Alquenos (Enlace Doble σ + π, sp²)' },
    { id: 'alquinos', name: 'Alquinos (Enlace Triple σ + 2π, sp)' },
    { id: 'ciclicos', name: 'Hidrocarburos Cíclicos (Alifáticos)' },
    { id: 'aromaticos', name: 'Hidrocarburos Aromáticos (Resonancia π)' },
    { id: 'isomeros', name: 'Isomería Estructural y Geométrica' }
  ],

  molecules: {
    // ----------------- ALCANOS -----------------
    'metano': {
      id: 'metano',
      name: 'Metano',
      iupac: 'Metano',
      formula: 'CH₄',
      semiFormula: 'CH₄',
      molarMass: '16.04 g/mol',
      category: 'alcanos',
      hybridization: 'sp³ (Tetraédrica)',
      bondAngle: '109.5°',
      bondLengthCC: 'N/A',
      bondLengthCH: '1.09 Å',
      tagline: 'El hidrocarburo alcano más simple y componente principal del gas natural.',
      description: 'El metano es la molécula orgánica fundamental. El átomo de carbono central presenta hibridación orbital sp³, formando cuatro orbitales híbridos dirigidos hacia los cuatro vértices de un tetraedro regular perfecto con ángulos de enlace H-C-H de exactamente 109.5°. Todos los enlaces son de tipo sigma (σ) por solapamiento frontal sp³-1s.',
      functionalProperties: [
        'Geometría: Tetraédrica no polar (momento dipolar neto μ = 0 D)',
        'Combustión: CH₄ + 2 O₂ → CO₂ + 2 H₂O + 891 kJ/mol',
        'Estado estándar: Gas incoloro e inodoro a 25 °C y 1 atm',
        'Efecto invernadero: Potencial de calentamiento global ~28 veces superior al CO₂ a 100 años'
      ],
      atoms: [
        { id: 'C1', elem: 'C', x: 0, y: 0, z: 0, name: 'Carbono central (sp³)' },
        { id: 'H1', elem: 'H', x: 0.628, y: 0.628, z: 0.628, name: 'Hidrógeno 1' },
        { id: 'H2', elem: 'H', x: -0.628, y: -0.628, z: 0.628, name: 'Hidrógeno 2' },
        { id: 'H3', elem: 'H', x: -0.628, y: 0.628, z: -0.628, name: 'Hidrógeno 3' },
        { id: 'H4', elem: 'H', x: 0.628, y: -0.628, z: -0.628, name: 'Hidrógeno 4' }
      ],
      bonds: [
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C1', v: 'H2', order: 1 },
        { u: 'C1', v: 'H3', order: 1 },
        { u: 'C1', v: 'H4', order: 1 }
      ]
    },

    'etano': {
      id: 'etano',
      name: 'Etano',
      iupac: 'Etano',
      formula: 'C₂H₆',
      semiFormula: 'CH₃-CH₃',
      molarMass: '30.07 g/mol',
      category: 'alcanos',
      hybridization: 'sp³ (Tetraédrica)',
      bondAngle: '109.5°',
      bondLengthCC: '1.54 Å',
      bondLengthCH: '1.09 Å',
      tagline: 'Alcano de dos carbonos con enlace simple C-C y conformación escalonada.',
      description: 'El etano posee dos centros de carbono con hibridación sp³ unidos por un enlace covalente simple sigma (σ) C-C de longitud 1.54 Å. La molécula experimenta rotación interna alrededor del eje C-C, siendo la conformación escalonada (anti/staggered) la más estable energéticamente al minimizar la repulsión torsional entre pares electrónicos de enlaces C-H contiguos.',
      functionalProperties: [
        'Conformación: Escalonada más estable que eclipsada por 12.5 kJ/mol',
        'Rotación libre: Barrera torsional baja a temperatura ambiente',
        'Uso petroquímico: Craqueo térmico para producir etileno (eteno)'
      ],
      atoms: [
        { id: 'C1', elem: 'C', x: -0.77, y: 0, z: 0, name: 'Carbono 1 (sp³)' },
        { id: 'C2', elem: 'C', x: 0.77, y: 0, z: 0, name: 'Carbono 2 (sp³)' },
        // H en C1
        { id: 'H1', elem: 'H', x: -1.16, y: 1.02, z: 0, name: 'Hidrógeno C1-a' },
        { id: 'H2', elem: 'H', x: -1.16, y: -0.51, z: 0.89, name: 'Hidrógeno C1-b' },
        { id: 'H3', elem: 'H', x: -1.16, y: -0.51, z: -0.89, name: 'Hidrógeno C1-c' },
        // H en C2 (escalonados, 60 grados de desfase)
        { id: 'H4', elem: 'H', x: 1.16, y: -1.02, z: 0, name: 'Hidrógeno C2-a' },
        { id: 'H5', elem: 'H', x: 1.16, y: 0.51, z: -0.89, name: 'Hidrógeno C2-b' },
        { id: 'H6', elem: 'H', x: 1.16, y: 0.51, z: 0.89, name: 'Hidrógeno C2-c' }
      ],
      bonds: [
        { u: 'C1', v: 'C2', order: 1 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C1', v: 'H2', order: 1 },
        { u: 'C1', v: 'H3', order: 1 },
        { u: 'C2', v: 'H4', order: 1 },
        { u: 'C2', v: 'H5', order: 1 },
        { u: 'C2', v: 'H6', order: 1 }
      ]
    },

    'propano': {
      id: 'propano',
      name: 'Propano',
      iupac: 'Propano',
      formula: 'C₃H₈',
      semiFormula: 'CH₃-CH₂-CH₃',
      molarMass: '44.10 g/mol',
      category: 'alcanos',
      hybridization: 'sp³ (Cadena en zigzag)',
      bondAngle: '111.7° (C-C-C)',
      bondLengthCC: '1.53 Å',
      bondLengthCH: '1.09 Å',
      tagline: 'Alcano de cadena abierta en zigzag, combustible GLP doméstico e industrial.',
      description: 'El propano posee un esqueleto de 3 átomos de carbono sp³ organizados en una geometría angular en zigzag. El ángulo de enlace C-C-C se abre ligeramente hasta los 111.7° debido a la repulsión estérica entre los dos grupos metilo terminales (-CH₃).',
      functionalProperties: [
        'Uso principal: Gas Licuado de Petróleo (GLP) transportable bajo presión moderada',
        'Reactividad: Baja a temperatura ambiente; sufre halogenación radicalaria',
        'Punto de ebullición: -42 °C'
      ],
      atoms: [
        { id: 'C1', elem: 'C', x: -1.26, y: -0.42, z: 0, name: 'Carbono 1 (-CH₃)' },
        { id: 'C2', elem: 'C', x: 0, y: 0.42, z: 0, name: 'Carbono 2 (-CH₂-)' },
        { id: 'C3', elem: 'C', x: 1.26, y: -0.42, z: 0, name: 'Carbono 3 (-CH₃)' },
        // H en C2
        { id: 'H1', elem: 'H', x: 0, y: 1.05, z: 0.89, name: 'Hidrógeno C2-a' },
        { id: 'H2', elem: 'H', x: 0, y: 1.05, z: -0.89, name: 'Hidrógeno C2-b' },
        // H en C1
        { id: 'H3', elem: 'H', x: -1.26, y: -1.05, z: -0.89, name: 'Hidrógeno C1-a' },
        { id: 'H4', elem: 'H', x: -1.26, y: -1.05, z: 0.89, name: 'Hidrógeno C1-b' },
        { id: 'H5', elem: 'H', x: -2.15, y: 0.22, z: 0, name: 'Hidrógeno C1-c' },
        // H en C3
        { id: 'H6', elem: 'H', x: 1.26, y: -1.05, z: -0.89, name: 'Hidrógeno C3-a' },
        { id: 'H7', elem: 'H', x: 1.26, y: -1.05, z: 0.89, name: 'Hidrógeno C3-b' },
        { id: 'H8', elem: 'H', x: 2.15, y: 0.22, z: 0, name: 'Hidrógeno C3-c' }
      ],
      bonds: [
        { u: 'C1', v: 'C2', order: 1 },
        { u: 'C2', v: 'C3', order: 1 },
        { u: 'C2', v: 'H1', order: 1 },
        { u: 'C2', v: 'H2', order: 1 },
        { u: 'C1', v: 'H3', order: 1 },
        { u: 'C1', v: 'H4', order: 1 },
        { u: 'C1', v: 'H5', order: 1 },
        { u: 'C3', v: 'H6', order: 1 },
        { u: 'C3', v: 'H7', order: 1 },
        { u: 'C3', v: 'H8', order: 1 }
      ]
    },

    'butano': {
      id: 'butano',
      name: 'n-Butano',
      iupac: 'Butano',
      formula: 'C₄H₁₀',
      semiFormula: 'CH₃-CH₂-CH₂-CH₃',
      molarMass: '58.12 g/mol',
      category: 'isomeros',
      hybridization: 'sp³ (Cadena lineal en zigzag)',
      bondAngle: '109.5°',
      bondLengthCC: '1.53 Å',
      bondLengthCH: '1.09 Å',
      tagline: 'Alcano lineal de 4 carbonos; isómero estructural de cadena del isobutano.',
      description: 'El n-butano es un hidrocarburo alifático saturado de cadena no ramificada. En su conformación más estable anti-periplanar, los cuatro carbonos forman una cadena extendida en zigzag con ángulos de enlace tetraédricos de 109.5°. Posee la misma fórmula condensada C₄H₁₀ que el isobutano, pero distinta secuencia de enlaces.',
      functionalProperties: [
        'Isomería: Isómero constitucional de cadena del 2-metilpropano',
        'Punto de ebullición: -0.5 °C (más alto que el isobutano debido a mayor área superficial y fuerzas de London)',
        'Uso: Combustible para encendedores domésticos y propelente de aerosoles'
      ],
      atoms: [
        { id: 'C1', elem: 'C', x: -1.90, y: -0.45, z: 0, name: 'Carbono 1 (-CH₃)' },
        { id: 'C2', elem: 'C', x: -0.63, y: 0.42, z: 0, name: 'Carbono 2 (-CH₂-)' },
        { id: 'C3', elem: 'C', x: 0.63, y: -0.42, z: 0, name: 'Carbono 3 (-CH₂-)' },
        { id: 'C4', elem: 'C', x: 1.90, y: 0.45, z: 0, name: 'Carbono 4 (-CH₃)' },
        // H en C2
        { id: 'H1', elem: 'H', x: -0.63, y: 1.05, z: 0.89, name: 'Hidrógeno C2-a' },
        { id: 'H2', elem: 'H', x: -0.63, y: 1.05, z: -0.89, name: 'Hidrógeno C2-b' },
        // H en C3
        { id: 'H3', elem: 'H', x: 0.63, y: -1.05, z: 0.89, name: 'Hidrógeno C3-a' },
        { id: 'H4', elem: 'H', x: 0.63, y: -1.05, z: -0.89, name: 'Hidrógeno C3-b' },
        // H en C1
        { id: 'H5', elem: 'H', x: -1.90, y: -1.08, z: -0.89, name: 'Hidrógeno C1-a' },
        { id: 'H6', elem: 'H', x: -1.90, y: -1.08, z: 0.89, name: 'Hidrógeno C1-b' },
        { id: 'H7', elem: 'H', x: -2.78, y: 0.20, z: 0, name: 'Hidrógeno C1-c' },
        // H en C4
        { id: 'H8', elem: 'H', x: 1.90, y: 1.08, z: -0.89, name: 'Hidrógeno C4-a' },
        { id: 'H9', elem: 'H', x: 1.90, y: 1.08, z: 0.89, name: 'Hidrógeno C4-b' },
        { id: 'H10', elem: 'H', x: 2.78, y: -0.20, z: 0, name: 'Hidrógeno C4-c' }
      ],
      bonds: [
        { u: 'C1', v: 'C2', order: 1 },
        { u: 'C2', v: 'C3', order: 1 },
        { u: 'C3', v: 'C4', order: 1 },
        { u: 'C2', v: 'H1', order: 1 },
        { u: 'C2', v: 'H2', order: 1 },
        { u: 'C3', v: 'H3', order: 1 },
        { u: 'C3', v: 'H4', order: 1 },
        { u: 'C1', v: 'H5', order: 1 },
        { u: 'C1', v: 'H6', order: 1 },
        { u: 'C1', v: 'H7', order: 1 },
        { u: 'C4', v: 'H8', order: 1 },
        { u: 'C4', v: 'H9', order: 1 },
        { u: 'C4', v: 'H10', order: 1 }
      ]
    },

    'isobutano': {
      id: 'isobutano',
      name: 'Isobutano',
      iupac: '2-Metilpropano',
      formula: 'C₄H₁₀',
      semiFormula: 'CH(CH₃)₃',
      molarMass: '58.12 g/mol',
      category: 'isomeros',
      hybridization: 'sp³ (Cadena ramificada)',
      bondAngle: '109.5°',
      bondLengthCC: '1.53 Å',
      bondLengthCH: '1.09 Å',
      tagline: 'Isómero ramificado del butano con menor punto de ebullición por menor superficie de contacto.',
      description: 'El isobutano (2-metilpropano) es un isómero constitucional o estructural del n-butano. Presenta un carbono central terciario (sp³) unido a tres grupos metilo periféricos en disposición simétrica piramidal y a un solo átomo de hidrógeno. Su estructura más esférica y compacta reduce las fuerzas intermoleculares de van der Waals.',
      functionalProperties: [
        'Isomería: Isómero de cadena de C₄H₁₀',
        'Punto de ebullición: -11.7 °C (11.2 °C inferior al n-butano por su forma compacta)',
        'Aplicación: Refrigerante ecológico R-600a libre de CFCs'
      ],
      atoms: [
        { id: 'C2', elem: 'C', x: 0, y: 0.25, z: 0, name: 'Carbono central C2 (terciario sp³)' },
        { id: 'H_C2', elem: 'H', x: 0, y: 1.34, z: 0, name: 'Hidrógeno terciario C2' },
        { id: 'C1', elem: 'C', x: -1.35, y: -0.45, z: 0, name: 'Carbono 1 (-CH₃)' },
        { id: 'C3', elem: 'C', x: 1.35, y: -0.45, z: 0, name: 'Carbono 3 (-CH₃)' },
        { id: 'C4', elem: 'C', x: 0, y: -0.45, z: 1.35, name: 'Carbono 4 (-CH₃ rama)' },
        // H en C1
        { id: 'H1', elem: 'H', x: -1.35, y: -1.54, z: 0, name: 'H en C1-a' },
        { id: 'H2', elem: 'H', x: -1.90, y: -0.15, z: 0.89, name: 'H en C1-b' },
        { id: 'H3', elem: 'H', x: -1.90, y: -0.15, z: -0.89, name: 'H en C1-c' },
        // H en C3
        { id: 'H4', elem: 'H', x: 1.35, y: -1.54, z: 0, name: 'H en C3-a' },
        { id: 'H5', elem: 'H', x: 1.90, y: -0.15, z: 0.89, name: 'H en C3-b' },
        { id: 'H6', elem: 'H', x: 1.90, y: -0.15, z: -0.89, name: 'H en C3-c' },
        // H en C4
        { id: 'H7', elem: 'H', x: 0, y: -1.54, z: 1.35, name: 'H en C4-a' },
        { id: 'H8', elem: 'H', x: 0.89, y: -0.15, z: 1.90, name: 'H en C4-b' },
        { id: 'H9', elem: 'H', x: -0.89, y: -0.15, z: 1.90, name: 'H en C4-c' }
      ],
      bonds: [
        { u: 'C2', v: 'H_C2', order: 1 },
        { u: 'C2', v: 'C1', order: 1 },
        { u: 'C2', v: 'C3', order: 1 },
        { u: 'C2', v: 'C4', order: 1 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C1', v: 'H2', order: 1 },
        { u: 'C1', v: 'H3', order: 1 },
        { u: 'C3', v: 'H4', order: 1 },
        { u: 'C3', v: 'H5', order: 1 },
        { u: 'C3', v: 'H6', order: 1 },
        { u: 'C4', v: 'H7', order: 1 },
        { u: 'C4', v: 'H8', order: 1 },
        { u: 'C4', v: 'H9', order: 1 }
      ]
    },

    // ----------------- ALQUENOS -----------------
    'eteno': {
      id: 'eteno',
      name: 'Eteno (Etileno)',
      iupac: 'Eteno',
      formula: 'C₂H₄',
      semiFormula: 'CH₂=CH₂',
      molarMass: '28.05 g/mol',
      category: 'alquenos',
      hybridization: 'sp² (Trigonal Plana)',
      bondAngle: '121.3° (H-C=C) / 117.4° (H-C-H)',
      bondLengthCC: '1.34 Å (Doble C=C)',
      bondLengthCH: '1.08 Å',
      tagline: 'Alqueno fundamental con enlace doble C=C (σ + π), plano e indeformable.',
      description: 'El eteno posee dos carbonos con hibridación sp² coplanares. El doble enlace C=C consiste en un enlace frontal sigma (σ) por solapamiento sp²-sp² y un enlace pi (π) formado por el solapamiento lateral de dos orbitales 2p_z no hibridados perpendicular al plano molecular. Esta densidad π impide la rotación libre a temperatura ambiente.',
      functionalProperties: [
        'Rigidez: La rotación sobre el doble enlace requiere romper el enlace π (~264 kJ/mol)',
        'Reactividad: Muy propenso a reacciones de adición electrofílica en el enlace π',
        'Biología: Fitohormona gaseosa que estimula la maduración de frutos y senescencia foliar',
        'Industria: Monómero principal en la síntesis del polietileno (plásticos)'
      ],
      atoms: [
        { id: 'C1', elem: 'C', x: -0.67, y: 0, z: 0, name: 'Carbono 1 (sp²)' },
        { id: 'C2', elem: 'C', x: 0.67, y: 0, z: 0, name: 'Carbono 2 (sp²)' },
        { id: 'H1', elem: 'H', x: -1.23, y: 0.92, z: 0, name: 'Hidrógeno C1-a' },
        { id: 'H2', elem: 'H', x: -1.23, y: -0.92, z: 0, name: 'Hidrógeno C1-b' },
        { id: 'H3', elem: 'H', x: 1.23, y: 0.92, z: 0, name: 'Hidrógeno C2-a' },
        { id: 'H4', elem: 'H', x: 1.23, y: -0.92, z: 0, name: 'Hidrógeno C2-b' }
      ],
      bonds: [
        { u: 'C1', v: 'C2', order: 2 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C1', v: 'H2', order: 1 },
        { u: 'C2', v: 'H3', order: 1 },
        { u: 'C2', v: 'H4', order: 1 }
      ]
    },

    // ----------------- ALQUINOS -----------------
    'etino': {
      id: 'etino',
      name: 'Etino (Acetileno)',
      iupac: 'Etino',
      formula: 'C₂H₂',
      semiFormula: 'CH≡CH',
      molarMass: '26.04 g/mol',
      category: 'alquinos',
      hybridization: 'sp (Lineal)',
      bondAngle: '180°',
      bondLengthCC: '1.20 Å (Triple C≡C)',
      bondLengthCH: '1.06 Å',
      tagline: 'Alquino lineal con enlace triple C≡C (1σ + 2π), de altísima densidad energética.',
      description: 'El etino presenta dos carbonos con hibridación sp alineados colinealmente a 180°. El enlace triple C≡C (1.20 Å) consta de un enlace sigma central sp-sp y dos enlaces pi (π_y y π_z) mutuamente perpendiculares, conformando una vaina cilíndrica de densidad electrónica que envuelve el eje internuclear.',
      functionalProperties: [
        'Geometría: Perfectamente lineal (180°)',
        'Acidez: El hidrógeno terminal es inusualmente ácido (pKa ≈ 25) debido al 50% de carácter s en el orbital híbrido sp del carbono',
        'Llama oxiacetilénica: Arde con oxígeno puro alcanzando temperaturas de más de 3300 °C para corte y soldadura metálica'
      ],
      atoms: [
        { id: 'C1', elem: 'C', x: -0.60, y: 0, z: 0, name: 'Carbono 1 (sp lineal)' },
        { id: 'C2', elem: 'C', x: 0.60, y: 0, z: 0, name: 'Carbono 2 (sp lineal)' },
        { id: 'H1', elem: 'H', x: -1.66, y: 0, z: 0, name: 'Hidrógeno acetilénico 1' },
        { id: 'H2', elem: 'H', x: 1.66, y: 0, z: 0, name: 'Hidrógeno acetilénico 2' }
      ],
      bonds: [
        { u: 'C1', v: 'C2', order: 3 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C2', v: 'H2', order: 1 }
      ]
    },

    // ----------------- CÍCLICOS -----------------
    'ciclohexano': {
      id: 'ciclohexano',
      name: 'Ciclohexano (Conformación Silla)',
      iupac: 'Ciclohexano',
      formula: 'C₆H₁₂',
      semiFormula: '(CH₂)₆',
      molarMass: '84.16 g/mol',
      category: 'ciclicos',
      hybridization: 'sp³ (Conformación de Silla)',
      bondAngle: '109.5° (libre de tensión angular)',
      bondLengthCC: '1.54 Å',
      bondLengthCH: '1.09 Å',
      tagline: 'Anillo alifático de 6 miembros en conformación de silla libre de tensión angular y torsional.',
      description: 'A diferencia de una estructura plana imaginaria con ángulos de 120°, el ciclohexano adopta tridimensionalmente una conformación de silla no planar. Esto permite que todos los ángulos C-C-C sean exactamente de 109.5° (sin tensión de Baeyer) y que todos los enlaces C-H estén en conformación escalonada (sin tensión torsional de Pitzer). Presenta 6 hidrógenos axiales (verticales) y 6 hidrógenos ecuatoriales (en el plano medio del anillo).',
      functionalProperties: [
        'Conformación silla: Posee energía de deformación nula (cero tensión de anillo)',
        'Inversión de anillo (Ring Flip): Transición rápida silla-bote-silla donde los sustituyentes axiales pasan a ser ecuatoriales',
        'Solvente: Hidrocarburo apolar de uso ubicuo en síntesis orgánica'
      ],
      atoms: [
        // 6 Carbonos en conformación de silla alternante (z = +0.24 y -0.24)
        { id: 'C1', elem: 'C', x: 1.40, y: 0, z: 0.24, name: 'C1 (ecuatorial/axial)' },
        { id: 'C2', elem: 'C', x: 0.70, y: 1.21, z: -0.24, name: 'C2' },
        { id: 'C3', elem: 'C', x: -0.70, y: 1.21, z: 0.24, name: 'C3' },
        { id: 'C4', elem: 'C', x: -1.40, y: 0, z: -0.24, name: 'C4' },
        { id: 'C5', elem: 'C', x: -0.70, y: -1.21, z: 0.24, name: 'C5' },
        { id: 'C6', elem: 'C', x: 0.70, y: -1.21, z: -0.24, name: 'C6' },
        // Hidrógenos axiales (apuntan perpendicularmente al plano)
        { id: 'H1_ax', elem: 'H', x: 1.40, y: 0, z: 1.33, name: 'H axial en C1 (arriba)' },
        { id: 'H2_ax', elem: 'H', x: 0.70, y: 1.21, z: -1.33, name: 'H axial en C2 (abajo)' },
        { id: 'H3_ax', elem: 'H', x: -0.70, y: 1.21, z: 1.33, name: 'H axial en C3 (arriba)' },
        { id: 'H4_ax', elem: 'H', x: -1.40, y: 0, z: -1.33, name: 'H axial en C4 (abajo)' },
        { id: 'H5_ax', elem: 'H', x: -0.70, y: -1.21, z: 1.33, name: 'H axial en C5 (arriba)' },
        { id: 'H6_ax', elem: 'H', x: 0.70, y: -1.21, z: -1.33, name: 'H axial en C6 (abajo)' },
        // Hidrógenos ecuatoriales (apuntan hacia afuera del perímetro)
        { id: 'H1_eq', elem: 'H', x: 2.38, y: 0, z: -0.12, name: 'H ecuatorial en C1' },
        { id: 'H2_eq', elem: 'H', x: 1.19, y: 2.06, z: 0.12, name: 'H ecuatorial en C2' },
        { id: 'H3_eq', elem: 'H', x: -1.19, y: 2.06, z: -0.12, name: 'H ecuatorial en C3' },
        { id: 'H4_eq', elem: 'H', x: -2.38, y: 0, z: 0.12, name: 'H ecuatorial en C4' },
        { id: 'H5_eq', elem: 'H', x: -1.19, y: -2.06, z: -0.12, name: 'H ecuatorial en C5' },
        { id: 'H6_eq', elem: 'H', x: 1.19, y: -2.06, z: 0.12, name: 'H ecuatorial en C6' }
      ],
      bonds: [
        { u: 'C1', v: 'C2', order: 1 },
        { u: 'C2', v: 'C3', order: 1 },
        { u: 'C3', v: 'C4', order: 1 },
        { u: 'C4', v: 'C5', order: 1 },
        { u: 'C5', v: 'C6', order: 1 },
        { u: 'C6', v: 'C1', order: 1 },
        { u: 'C1', v: 'H1_ax', order: 1 },
        { u: 'C2', v: 'H2_ax', order: 1 },
        { u: 'C3', v: 'H3_ax', order: 1 },
        { u: 'C4', v: 'H4_ax', order: 1 },
        { u: 'C5', v: 'H5_ax', order: 1 },
        { u: 'C6', v: 'H6_ax', order: 1 },
        { u: 'C1', v: 'H1_eq', order: 1 },
        { u: 'C2', v: 'H2_eq', order: 1 },
        { u: 'C3', v: 'H3_eq', order: 1 },
        { u: 'C4', v: 'H4_eq', order: 1 },
        { u: 'C5', v: 'H5_eq', order: 1 },
        { u: 'C6', v: 'H6_eq', order: 1 }
      ]
    },

    // ----------------- AROMÁTICOS -----------------
    'benceno': {
      id: 'benceno',
      name: 'Benceno',
      iupac: '1,3,5-Ciclohexatrieno (Aromático)',
      formula: 'C₆H₆',
      semiFormula: 'C₆H₆',
      molarMass: '78.11 g/mol',
      category: 'aromaticos',
      hybridization: 'sp² (Anillo Plano Aromático)',
      bondAngle: '120°',
      bondLengthCC: '1.39 Å (Intermedio entre simple y doble)',
      bondLengthCH: '1.08 Å',
      tagline: 'Anillo aromático plano con deslocalización electrónica cíclica (6 electrones π según regla de Hückel 4n+2).',
      description: 'El benceno es el arquetipo de los compuestos aromáticos. Los 6 carbonos con hibridación sp² forman un hexágono plano regular con longitudes de enlace C-C exactamente idénticas (1.39 Å), intermedias entre un enlace simple C-C (1.54 Å) y uno doble C=C (1.34 Å). Los 6 orbitales p_z solapan continuamente por encima y por debajo del anillo, formando una nube toroidal deslocalizada con extraordinaria estabilidad de resonancia (150 kJ/mol).',
      functionalProperties: [
        'Aromaticidad: Cumple la regla de Hückel (4n + 2 = 6 electrones π con n=1)',
        'Reactividad: Prefiere la sustitución electrofílica aromática (SEAr) sobre la adición, conservando intacta su estabilidad aromática',
        'Representación química: Híbrido de resonancia de las estructuras de Kekulé'
      ],
      hasAromaticRing: true,
      atoms: [
        // Hexágono plano regular de radio r = 1.39
        { id: 'C1', elem: 'C', x: 1.39, y: 0, z: 0, name: 'Carbono aromático 1 (sp²)' },
        { id: 'C2', elem: 'C', x: 0.695, y: 1.204, z: 0, name: 'Carbono aromático 2 (sp²)' },
        { id: 'C3', elem: 'C', x: -0.695, y: 1.204, z: 0, name: 'Carbono aromático 3 (sp²)' },
        { id: 'C4', elem: 'C', x: -1.39, y: 0, z: 0, name: 'Carbono aromático 4 (sp²)' },
        { id: 'C5', elem: 'C', x: -0.695, y: -1.204, z: 0, name: 'Carbono aromático 5 (sp²)' },
        { id: 'C6', elem: 'C', x: 0.695, y: -1.204, z: 0, name: 'Carbono aromático 6 (sp²)' },
        // Hidrógenos radiales a radio r = 2.47
        { id: 'H1', elem: 'H', x: 2.47, y: 0, z: 0, name: 'Hidrógeno aromático 1' },
        { id: 'H2', elem: 'H', x: 1.235, y: 2.14, z: 0, name: 'Hidrógeno aromático 2' },
        { id: 'H3', elem: 'H', x: -1.235, y: 2.14, z: 0, name: 'Hidrógeno aromático 3' },
        { id: 'H4', elem: 'H', x: -2.47, y: 0, z: 0, name: 'Hidrógeno aromático 4' },
        { id: 'H5', elem: 'H', x: -1.235, y: -2.14, z: 0, name: 'Hidrógeno aromático 5' },
        { id: 'H6', elem: 'H', x: 1.235, y: -2.14, z: 0, name: 'Hidrógeno aromático 6' }
      ],
      bonds: [
        // Enlaces conjugados resonantes (orden 1.5)
        { u: 'C1', v: 'C2', order: 2 },
        { u: 'C2', v: 'C3', order: 1 },
        { u: 'C3', v: 'C4', order: 2 },
        { u: 'C4', v: 'C5', order: 1 },
        { u: 'C5', v: 'C6', order: 2 },
        { u: 'C6', v: 'C1', order: 1 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C2', v: 'H2', order: 1 },
        { u: 'C3', v: 'H3', order: 1 },
        { u: 'C4', v: 'H4', order: 1 },
        { u: 'C5', v: 'H5', order: 1 },
        { u: 'C6', v: 'H6', order: 1 }
      ]
    },

    // ----------------- ISOMERÍA CIS / TRANS -----------------
    'cis_2_buteno': {
      id: 'cis_2_buteno',
      name: 'cis-2-Buteno',
      iupac: '(2Z)-But-2-eno',
      formula: 'C₄H₈',
      semiFormula: 'CH₃-CH=CH-CH₃ (cis)',
      molarMass: '56.11 g/mol',
      category: 'isomeros',
      hybridization: 'sp² en C2 y C3; sp³ en C1 y C4',
      bondAngle: '120° (alqueno) / 109.5° (metilos)',
      bondLengthCC: '1.34 Å (C=C) / 1.51 Å (C-C)',
      bondLengthCH: '1.09 Å',
      tagline: 'Isómero geométrico cis (Z) con ambos grupos metilo en el mismo lado del doble enlace.',
      description: 'El cis-2-buteno es un estereoisómero geométrico donde los dos sustituyentes metilo (-CH₃) se encuentran situados hacia el mismo lado del plano del doble enlace C=C (configuración Z de zusammen). Esta orientación genera una ligera repulsión estérica entre los metilos y un momento dipolar neto permanente (μ = 0.25 D), elevando su punto de ebullición respecto al isómero trans.',
      functionalProperties: [
        'Isomería: Isómero geométrico o diastereómero del trans-2-buteno',
        'Polaridad: Ligeramente polar (μ = 0.25 D) por no cancelarse los vectores dipolares de los enlaces C(sp³)-C(sp²)',
        'Punto de ebullición: +3.7 °C (más alto que el trans debido a su momento dipolar)'
      ],
      atoms: [
        { id: 'C2', elem: 'C', x: -0.67, y: -0.20, z: 0, name: 'C2 alquénico (sp²)' },
        { id: 'C3', elem: 'C', x: 0.67, y: -0.20, z: 0, name: 'C3 alquénico (sp²)' },
        { id: 'H_C2', elem: 'H', x: -1.22, y: -1.14, z: 0, name: 'H en C2 (abajo)' },
        { id: 'H_C3', elem: 'H', x: 1.22, y: -1.14, z: 0, name: 'H en C3 (abajo)' },
        // Ambos metilos arriba (cis)
        { id: 'C1', elem: 'C', x: -1.50, y: 1.05, z: 0, name: 'C1 metilo (-CH₃ arriba)' },
        { id: 'C4', elem: 'C', x: 1.50, y: 1.05, z: 0, name: 'C4 metilo (-CH₃ arriba)' },
        // H en C1
        { id: 'H1', elem: 'H', x: -2.55, y: 0.77, z: 0, name: 'H en C1-a' },
        { id: 'H2', elem: 'H', x: -1.33, y: 1.68, z: 0.89, name: 'H en C1-b' },
        { id: 'H3', elem: 'H', x: -1.33, y: 1.68, z: -0.89, name: 'H en C1-c' },
        // H en C4
        { id: 'H4', elem: 'H', x: 2.55, y: 0.77, z: 0, name: 'H en C4-a' },
        { id: 'H5', elem: 'H', x: 1.33, y: 1.68, z: 0.89, name: 'H en C4-b' },
        { id: 'H6', elem: 'H', x: 1.33, y: 1.68, z: -0.89, name: 'H en C4-c' }
      ],
      bonds: [
        { u: 'C2', v: 'C3', order: 2 },
        { u: 'C2', v: 'H_C2', order: 1 },
        { u: 'C3', v: 'H_C3', order: 1 },
        { u: 'C2', v: 'C1', order: 1 },
        { u: 'C3', v: 'C4', order: 1 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C1', v: 'H2', order: 1 },
        { u: 'C1', v: 'H3', order: 1 },
        { u: 'C4', v: 'H4', order: 1 },
        { u: 'C4', v: 'H5', order: 1 },
        { u: 'C4', v: 'H6', order: 1 }
      ]
    },

    'trans_2_buteno': {
      id: 'trans_2_buteno',
      name: 'trans-2-Buteno',
      iupac: '(2E)-But-2-eno',
      formula: 'C₄H₈',
      semiFormula: 'CH₃-CH=CH-CH₃ (trans)',
      molarMass: '56.11 g/mol',
      category: 'isomeros',
      hybridization: 'sp² en C2 y C3; sp³ en C1 y C4',
      bondAngle: '120° (alqueno) / 109.5° (metilos)',
      bondLengthCC: '1.34 Å (C=C) / 1.51 Å (C-C)',
      bondLengthCH: '1.09 Å',
      tagline: 'Isómero geométrico trans (E) con grupos metilo en lados opuestos del doble enlace.',
      description: 'El trans-2-buteno posee los dos grupos metilo en lados opuestos del eje del doble enlace C=C (configuración E de entgegen). Esta disposición lineal escalonada elimina el impedimento estérico mutuo entre los metilos y genera un centro de inversión de simetría con momento dipolar neto exactamente nulo (μ = 0 D).',
      functionalProperties: [
        'Estabilidad termodinámica: Es ~4.2 kJ/mol más estable que el cis-2-buteno por menor tensión estérica',
        'Polaridad: Estrictamente apolar (μ = 0 D) por cancelación de los dipolos de enlace opuestos',
        'Punto de ebullición: +0.9 °C (inferior al cis por menor polaridad)',
        'Punto de fusión: -105.5 °C (significativamente superior al cis debido a mejor empaquetamiento en la red cristalina)'
      ],
      atoms: [
        { id: 'C2', elem: 'C', x: -0.67, y: 0, z: 0, name: 'C2 alquénico (sp²)' },
        { id: 'C3', elem: 'C', x: 0.67, y: 0, z: 0, name: 'C3 alquénico (sp²)' },
        { id: 'H_C2', elem: 'H', x: -0.67, y: -1.08, z: 0, name: 'H en C2 (abajo)' },
        { id: 'H_C3', elem: 'H', x: 0.67, y: 1.08, z: 0, name: 'H en C3 (arriba)' },
        // Metilo C1 arriba a la izquierda, C4 abajo a la derecha (trans)
        { id: 'C1', elem: 'C', x: -1.85, y: 0.90, z: 0, name: 'C1 metilo (-CH₃ arriba)' },
        { id: 'C4', elem: 'C', x: 1.85, y: -0.90, z: 0, name: 'C4 metilo (-CH₃ abajo)' },
        // H en C1
        { id: 'H1', elem: 'H', x: -2.80, y: 0.38, z: 0, name: 'H en C1-a' },
        { id: 'H2', elem: 'H', x: -1.82, y: 1.54, z: 0.89, name: 'H en C1-b' },
        { id: 'H3', elem: 'H', x: -1.82, y: 1.54, z: -0.89, name: 'H en C1-c' },
        // H en C4
        { id: 'H4', elem: 'H', x: 2.80, y: -0.38, z: 0, name: 'H en C4-a' },
        { id: 'H5', elem: 'H', x: 1.82, y: -1.54, z: 0.89, name: 'H en C4-b' },
        { id: 'H6', elem: 'H', x: 1.82, y: -1.54, z: -0.89, name: 'H en C4-c' }
      ],
      bonds: [
        { u: 'C2', v: 'C3', order: 2 },
        { u: 'C2', v: 'H_C2', order: 1 },
        { u: 'C3', v: 'H_C3', order: 1 },
        { u: 'C2', v: 'C1', order: 1 },
        { u: 'C3', v: 'C4', order: 1 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C1', v: 'H2', order: 1 },
        { u: 'C1', v: 'H3', order: 1 },
        { u: 'C4', v: 'H4', order: 1 },
        { u: 'C4', v: 'H5', order: 1 },
        { u: 'C4', v: 'H6', order: 1 }
      ]
    }
  },

  elements: {
    'C': {
      symbol: 'C',
      name: 'Carbono',
      atomicNumber: 6,
      mass: '12.011 u',
      color: 0x334155, // Gris pizarra oscuro CPK
      selectedColor: 0x38bdf8,
      radiusBall: 0.38,
      radiusSpace: 0.70,
      valency: 4,
      desc: 'Elemento tetravalente base de la química orgánica; capaz de concatenarse en cadenas y anillos estables mediante enlaces σ y π.'
    },
    'H': {
      symbol: 'H',
      name: 'Hidrógeno',
      atomicNumber: 1,
      mass: '1.008 u',
      color: 0xf1f5f9, // Blanco / gris perla CPK
      selectedColor: 0x67e8f9,
      radiusBall: 0.22,
      radiusSpace: 0.46,
      valency: 1,
      desc: 'El elemento más abundante del universo; en hidrocarburos satura las valencias del carbono mediante enlaces covalentes simples.'
    }
  }
};

