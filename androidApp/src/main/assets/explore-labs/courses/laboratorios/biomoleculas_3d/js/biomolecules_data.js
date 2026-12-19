/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Base de Datos Científica: Biomoléculas 3D
 * Carbohidratos, Lípidos, Proteínas, Aminoácidos, Enlaces Peptídicos, Polisacáridos y Fosfolípidos
 */

window.BIOMOLECULES_DATA = {
  classes: [
    { id: 'carbohidratos', name: 'Carbohidratos (Glúcidos)' },
    { id: 'lipidos', name: 'Lípidos (Grasas y Membranas)' },
    { id: 'proteinas', name: 'Proteínas y Aminoácidos' }
  ],

  elements: {
    'C': { symbol: 'C', name: 'Carbono', color: 0x334155, radiusBall: 0.36, radiusSpace: 0.68 },
    'H': { symbol: 'H', name: 'Hidrógeno', color: 0xf1f5f9, radiusBall: 0.20, radiusSpace: 0.44 },
    'O': { symbol: 'O', name: 'Oxígeno', color: 0xef4444, radiusBall: 0.32, radiusSpace: 0.60 },
    'N': { symbol: 'N', name: 'Nitrógeno', color: 0x3b82f6, radiusBall: 0.34, radiusSpace: 0.64 },
    'P': { symbol: 'P', name: 'Fósforo', color: 0xf59e0b, radiusBall: 0.40, radiusSpace: 0.74 }
  },

  molecules: {
    // ----------------- CARBOHIDRATOS -----------------
    'glucosa': {
      id: 'glucosa',
      name: 'α-D-Glucosa (Glucopiranosa)',
      class: 'carbohidratos',
      subclass: 'Monosacárido (Aldohexosa)',
      formula: 'C₆H₁₂O₆',
      molarMass: '180.16 g/mol',
      keyLink: 'Carbono Anomérico C1 (hemiacetal)',
      biologicalFunction: 'Combustible metabólico celular primario de la glucólisis y respiración celular; sustrato para la síntesis de glucógeno y almidón.',
      description: 'La D-glucosa adopta en solución acuosa una estructura cíclica de anillo piranósico de 6 miembros (5 átomos de carbono y 1 de oxígeno) en conformación termodinámica de silla. En el anómero α, el grupo hidroxilo (-OH) del carbono anomérico C1 se orienta en posición axial (hacia abajo), mientras que los hidroxilos de C2, C3 y C4 se encuentran en posición ecuatorial más estable.',
      functionalFeatures: [
        'Anillo piranósico: Formado por ataque nucleofílico intramolecular del -OH del C5 sobre el carbonilo aldehído C1',
        'Isomería anomérica: Anómero α (axial, 36%) en equilibrio con anómero β (ecuatorial, 64%) mediante mutarrotación',
        'Poder reductor: El carbono anomérico libre reacciona positivamente con los reactivos de Fehling y Benedict'
      ],
      atoms: [
        // Anillo de 5 C + 1 O en conformación de silla
        { id: 'C1', elem: 'C', x: 1.25, y: -0.20, z: 0.25, name: 'C1 Anomérico' },
        { id: 'C2', elem: 'C', x: 0.65, y: -1.25, z: -0.25, name: 'C2' },
        { id: 'C3', elem: 'C', x: -0.75, y: -1.15, z: 0.25, name: 'C3' },
        { id: 'C4', elem: 'C', x: -1.35, y: 0.15, z: -0.25, name: 'C4' },
        { id: 'C5', elem: 'C', x: -0.65, y: 1.25, z: 0.25, name: 'C5' },
        { id: 'O5', elem: 'O', x: 0.75, y: 1.05, z: -0.20, name: 'Oxígeno endocíclico (O5)' },
        // Grupo hidroximetilo en C5 (-CH2OH, ecuatorial arriba)
        { id: 'C6', elem: 'C', x: -1.30, y: 2.50, z: 0.05, name: 'C6 (-CH₂OH)' },
        { id: 'O6', elem: 'O', x: -1.05, y: 3.35, z: 1.15, name: 'Oxígeno en C6 (O6)' },
        // Grupos hidroxilo en el anillo
        { id: 'O1', elem: 'O', x: 2.35, y: -0.40, z: -0.55, name: 'Hidroxilo anomérico C1 (-OH axial)' },
        { id: 'O2', elem: 'O', x: 1.15, y: -2.45, z: 0.35, name: 'Hidroxilo C2 (-OH ecuatorial)' },
        { id: 'O3', elem: 'O', x: -1.40, y: -2.15, z: -0.55, name: 'Hidroxilo C3 (-OH ecuatorial)' },
        { id: 'O4', elem: 'O', x: -2.60, y: 0.30, z: 0.35, name: 'Hidroxilo C4 (-OH ecuatorial)' },
        // Hidrógenos clave
        { id: 'H1', elem: 'H', x: 1.45, y: -0.25, z: 1.30, name: 'H en C1' },
        { id: 'H2', elem: 'H', x: 0.70, y: -1.25, z: -1.32, name: 'H en C2' },
        { id: 'H3', elem: 'H', x: -0.75, y: -1.15, z: 1.32, name: 'H en C3' },
        { id: 'H4', elem: 'H', x: -1.40, y: 0.15, z: -1.32, name: 'H en C4' },
        { id: 'H5', elem: 'H', x: -0.65, y: 1.25, z: 1.32, name: 'H en C5' }
      ],
      bonds: [
        { u: 'C1', v: 'C2', order: 1 },
        { u: 'C2', v: 'C3', order: 1 },
        { u: 'C3', v: 'C4', order: 1 },
        { u: 'C4', v: 'C5', order: 1 },
        { u: 'C5', v: 'O5', order: 1 },
        { u: 'O5', v: 'C1', order: 1 },
        { u: 'C5', v: 'C6', order: 1 },
        { u: 'C6', v: 'O6', order: 1 },
        { u: 'C1', v: 'O1', order: 1 },
        { u: 'C2', v: 'O2', order: 1 },
        { u: 'C3', v: 'O3', order: 1 },
        { u: 'C4', v: 'O4', order: 1 },
        { u: 'C1', v: 'H1', order: 1 },
        { u: 'C2', v: 'H2', order: 1 },
        { u: 'C3', v: 'H3', order: 1 },
        { u: 'C4', v: 'H4', order: 1 },
        { u: 'C5', v: 'H5', order: 1 }
      ]
    },

    'polisacarido': {
      id: 'polisacarido',
      name: 'Polisacárido: Fragmento de Almidón / Amilosa',
      class: 'carbohidratos',
      subclass: 'Polisacárido Homogéneo de Reserva',
      formula: '(C₆H₁₀O₅)ₙ [Trisacárido]',
      molarMass: '> 500,000 g/mol',
      keyLink: 'Enlace O-Glicosídico α(1→4)',
      biologicalFunction: 'Almacenamiento energético en células vegetales (plastidios y amiloplastos) y análogo al glucógeno en animales.',
      description: 'La amilosa es un polímero lineal de residuos de D-glucosa unidos covalentemente mediante enlaces O-glicosídicos α(1→4). El enlace α(1→4) genera una curvatura regular en el esqueleto molecular que induce el plegamiento espontáneo en una hélice regular tridimensional con 6 residuos por vuelta, en cuyo interior hidrofóbico se aloja el yodo molecular (base de la prueba tintorial de Lugol).',
      functionalFeatures: [
        'Enlace O-glicosídico α(1→4): Formado entre el C1 anomérico de una glucosa y el C4 hidroxilo de la siguiente, con liberación de H₂O',
        'Conformación helicoidal: Estabilizada por puentes de hidrógeno intramoleculares entre el -OH de C2 de un residuo y el -OH de C3 del contiguo',
        'Digestibilidad: Hidrolizado enzimáticamente por la α-amilasa salival y pancreática'
      ],
      atoms: [
        // Unidad 1 (Izquierda)
        { id: 'U1_C1', elem: 'C', x: -3.2, y: 0.1, z: 0.2, name: 'Glucosa 1: C1' },
        { id: 'U1_C2', elem: 'C', x: -3.7, y: -0.9, z: -0.3, name: 'Glucosa 1: C2' },
        { id: 'U1_C3', elem: 'C', x: -4.9, y: -0.8, z: 0.2, name: 'Glucosa 1: C3' },
        { id: 'U1_C4', elem: 'C', x: -5.4, y: 0.4, z: -0.3, name: 'Glucosa 1: C4' },
        { id: 'U1_C5', elem: 'C', x: -4.8, y: 1.4, z: 0.2, name: 'Glucosa 1: C5' },
        { id: 'U1_O5', elem: 'O', x: -3.6, y: 1.2, z: -0.2, name: 'Glucosa 1: O5' },
        { id: 'U1_C6', elem: 'C', x: -5.3, y: 2.6, z: 0.1, name: 'Glucosa 1: C6' },
        { id: 'U1_O6', elem: 'O', x: -5.1, y: 3.3, z: 1.1, name: 'Glucosa 1: O6' },
        { id: 'U1_O2', elem: 'O', x: -3.3, y: -2.0, z: 0.3, name: 'Glucosa 1: O2' },
        { id: 'U1_O3', elem: 'O', x: -5.5, y: -1.7, z: -0.5, name: 'Glucosa 1: O3' },

        // ENLACE GLICOSÍDICO 1: O-puente entre U1_C1 y U2_C4
        { id: 'GLY_O1', elem: 'O', x: -2.0, y: 0.0, z: -0.4, name: 'Enlace α(1→4) Glicosídico 1' },

        // Unidad 2 (Centro)
        { id: 'U2_C1', elem: 'C', x: 0.6, y: 0.1, z: 0.2, name: 'Glucosa 2: C1' },
        { id: 'U2_C2', elem: 'C', x: 0.1, y: -0.9, z: -0.3, name: 'Glucosa 2: C2' },
        { id: 'U2_C3', elem: 'C', x: -1.1, y: -0.8, z: 0.2, name: 'Glucosa 2: C3' },
        { id: 'U2_C4', elem: 'C', x: -0.9, y: 0.4, z: -0.3, name: 'Glucosa 2: C4' },
        { id: 'U2_C5', elem: 'C', x: -0.3, y: 1.4, z: 0.2, name: 'Glucosa 2: C5' },
        { id: 'U2_O5', elem: 'O', x: 0.7, y: 1.2, z: -0.2, name: 'Glucosa 2: O5' },
        { id: 'U2_C6', elem: 'C', x: -0.7, y: 2.6, z: 0.1, name: 'Glucosa 2: C6' },
        { id: 'U2_O6', elem: 'O', x: -0.4, y: 3.3, z: 1.1, name: 'Glucosa 2: O6' },
        { id: 'U2_O2', elem: 'O', x: 0.4, y: -2.0, z: 0.3, name: 'Glucosa 2: O2' },
        { id: 'U2_O3', elem: 'O', x: -1.6, y: -1.7, z: -0.5, name: 'Glucosa 2: O3' },

        // ENLACE GLICOSÍDICO 2: O-puente entre U2_C1 y U3_C4
        { id: 'GLY_O2', elem: 'O', x: 1.8, y: 0.0, z: -0.4, name: 'Enlace α(1→4) Glicosídico 2' },

        // Unidad 3 (Derecha)
        { id: 'U3_C1', elem: 'C', x: 4.4, y: 0.1, z: 0.2, name: 'Glucosa 3: C1' },
        { id: 'U3_C2', elem: 'C', x: 3.9, y: -0.9, z: -0.3, name: 'Glucosa 3: C2' },
        { id: 'U3_C3', elem: 'C', x: 2.7, y: -0.8, z: 0.2, name: 'Glucosa 3: C3' },
        { id: 'U3_C4', elem: 'C', x: 2.9, y: 0.4, z: -0.3, name: 'Glucosa 3: C4' },
        { id: 'U3_C5', elem: 'C', x: 3.5, y: 1.4, z: 0.2, name: 'Glucosa 3: C5' },
        { id: 'U3_O5', elem: 'O', x: 4.5, y: 1.2, z: -0.2, name: 'Glucosa 3: O5' },
        { id: 'U3_C6', elem: 'C', x: 3.1, y: 2.6, z: 0.1, name: 'Glucosa 3: C6' },
        { id: 'U3_O6', elem: 'O', x: 3.3, y: 3.3, z: 1.1, name: 'Glucosa 3: O6' },
        { id: 'U3_O1', elem: 'O', x: 5.4, y: -0.1, z: -0.4, name: 'Extremo reductor O1' }
      ],
      bonds: [
        // U1 Anillo
        { u: 'U1_C1', v: 'U1_C2', order: 1 },
        { u: 'U1_C2', v: 'U1_C3', order: 1 },
        { u: 'U1_C3', v: 'U1_C4', order: 1 },
        { u: 'U1_C4', v: 'U1_C5', order: 1 },
        { u: 'U1_C5', v: 'U1_O5', order: 1 },
        { u: 'U1_O5', v: 'U1_C1', order: 1 },
        { u: 'U1_C5', v: 'U1_C6', order: 1 },
        { u: 'U1_C6', v: 'U1_O6', order: 1 },
        { u: 'U1_C2', v: 'U1_O2', order: 1 },
        { u: 'U1_C3', v: 'U1_O3', order: 1 },
        // Enlace 1
        { u: 'U1_C1', v: 'GLY_O1', order: 1 },
        { u: 'GLY_O1', v: 'U2_C4', order: 1 },
        // U2 Anillo
        { u: 'U2_C1', v: 'U2_C2', order: 1 },
        { u: 'U2_C2', v: 'U2_C3', order: 1 },
        { u: 'U2_C3', v: 'U2_C4', order: 1 },
        { u: 'U2_C4', v: 'U2_C5', order: 1 },
        { u: 'U2_C5', v: 'U2_O5', order: 1 },
        { u: 'U2_O5', v: 'U2_C1', order: 1 },
        { u: 'U2_C5', v: 'U2_C6', order: 1 },
        { u: 'U2_C6', v: 'U2_O6', order: 1 },
        { u: 'U2_C2', v: 'U2_O2', order: 1 },
        { u: 'U2_C3', v: 'U2_O3', order: 1 },
        // Enlace 2
        { u: 'U2_C1', v: 'GLY_O2', order: 1 },
        { u: 'GLY_O2', v: 'U3_C4', order: 1 },
        // U3 Anillo
        { u: 'U3_C1', v: 'U3_C2', order: 1 },
        { u: 'U3_C2', v: 'U3_C3', order: 1 },
        { u: 'U3_C3', v: 'U3_C4', order: 1 },
        { u: 'U3_C4', v: 'U3_C5', order: 1 },
        { u: 'U3_C5', v: 'U3_O5', order: 1 },
        { u: 'U3_O5', v: 'U3_C1', order: 1 },
        { u: 'U3_C5', v: 'U3_C6', order: 1 },
        { u: 'U3_C6', v: 'U3_O6', order: 1 },
        { u: 'U3_C1', v: 'U3_O1', order: 1 }
      ]
    },

    // ----------------- PROTEÍNAS Y AMINOÁCIDOS -----------------
    'aminoacido': {
      id: 'aminoacido',
      name: 'L-Alanina (Aminoácido Canónico)',
      class: 'proteinas',
      subclass: 'Monómero Peptídico / Aminoácido Alifático',
      formula: 'C₃H₇NO₂',
      molarMass: '89.09 g/mol',
      keyLink: 'Carbono Quiral α (Cα)',
      biologicalFunction: 'Uno de los 20 aminoácidos proteagénicos estándar; interviene en el ciclo glucosa-alanina del metabolismo muscular y hepático.',
      description: 'La alanina posee la arquitectura universal de los aminoácidos: un carbono central tetraédrico quiral (Cα) unido simultáneamente a un grupo amino (-NH₂ básico), un grupo carboxilo (-COOH ácido), un átomo de hidrógeno (-H) y una cadena lateral o grupo R específico (en este caso un grupo metilo apolar -CH₃). A pH fisiológico (7.4) existe predominantemente como zwitterion (+H₃N-CH(CH₃)-COO⁻).',
      functionalFeatures: [
        'Centro quiral Cα: Configuración absoluta L en todas las proteínas ribosomales',
        'Zwitterion dipolar: Grupo amino protonado (-NH₃⁺) y carboxilato desprotonado (-COO⁻)',
        'Cadena lateral R: Grupo metilo hidrofóbico (-CH₃) que suele empaquetarse en el núcleo interno de las proteínas globulares'
      ],
      atoms: [
        { id: 'CA', elem: 'C', x: 0, y: 0.1, z: 0, name: 'Carbono alfa (Cα quiral)' },
        { id: 'HA', elem: 'H', x: 0, y: 0.1, z: 1.1, name: 'Hidrógeno en Cα' },
        // Grupo Amino (-NH2) a la izquierda
        { id: 'N', elem: 'N', x: -1.35, y: -0.45, z: 0, name: 'Nitrógeno amino (-NH₂)' },
        { id: 'HN1', elem: 'H', x: -1.5, y: -1.35, z: 0.4, name: 'Hidrógeno amino 1' },
        { id: 'HN2', elem: 'H', x: -1.5, y: -0.5, z: -0.95, name: 'Hidrógeno amino 2' },
        // Grupo Carboxilo (-COOH) a la derecha
        { id: 'C_CARB', elem: 'C', x: 1.25, y: -0.7, z: 0, name: 'Carbono carbonilo (-COOH)' },
        { id: 'O_DBL', elem: 'O', x: 1.35, y: -1.9, z: 0.1, name: 'Oxígeno carbonílico (=O)' },
        { id: 'O_OH', elem: 'O', x: 2.35, y: 0.05, z: -0.15, name: 'Oxígeno hidroxilo (-OH)' },
        { id: 'H_OH', elem: 'H', x: 3.1, y: -0.5, z: -0.15, name: 'Hidrógeno ácido (-OH)' },
        // Cadena lateral R (-CH3 metilo) arriba
        { id: 'CB', elem: 'C', x: 0.05, y: 1.6, z: 0, name: 'Carbono beta Cβ (Grupo R: -CH₃)' },
        { id: 'HB1', elem: 'H', x: 1.05, y: 2.0, z: 0, name: 'Hidrógeno R 1' },
        { id: 'HB2', elem: 'H', x: -0.45, y: 2.0, z: 0.9, name: 'Hidrógeno R 2' },
        { id: 'HB3', elem: 'H', x: -0.45, y: 2.0, z: -0.9, name: 'Hidrógeno R 3' }
      ],
      bonds: [
        { u: 'CA', v: 'HA', order: 1 },
        { u: 'CA', v: 'N', order: 1 },
        { u: 'N', v: 'HN1', order: 1 },
        { u: 'N', v: 'HN2', order: 1 },
        { u: 'CA', v: 'C_CARB', order: 1 },
        { u: 'C_CARB', v: 'O_DBL', order: 2 },
        { u: 'C_CARB', v: 'O_OH', order: 1 },
        { u: 'O_OH', v: 'H_OH', order: 1 },
        { u: 'CA', v: 'CB', order: 1 },
        { u: 'CB', v: 'HB1', order: 1 },
        { u: 'CB', v: 'HB2', order: 1 },
        { u: 'CB', v: 'HB3', order: 1 }
      ]
    },

    'enlace_peptidico': {
      id: 'enlace_peptidico',
      name: 'Dipéptido: Enlace Peptídico (Alanil-Glicina)',
      class: 'proteinas',
      subclass: 'Condensación Peptídica',
      formula: 'C₅H₁₀N₂O₃',
      molarMass: '146.15 g/mol',
      keyLink: 'Enlace Amida C-N (-CO-NH-) con resonancia planar',
      biologicalFunction: 'Unión covalente fundamental que enlaza monómeros de aminoácidos para constituir la estructura primaria de péptidos y proteínas.',
      description: 'El enlace peptídico se genera mediante una reacción de condensación o deshidratación entre el grupo carboxilo (-COOH) de un primer aminoácido (Alanina) y el grupo amino (-NH₂) del segundo (Glicina), liberando una molécula de agua (H₂O). El enlace C-N amida resultante presenta un 40% de carácter de doble enlace debido a la resonancia electrónica con el oxígeno carbonílico (longitud C-N de 1.32 Å, menor que un enlace C-N simple de 1.47 Å). Por ello, la unidad peptídica es estrictamente rígida y coplanar, impidiendo la rotación libre en el eje C-N.',
      functionalFeatures: [
        'Geometría coplanar: Los 6 átomos (Cα1, C, O, N, H, Cα2) se encuentran en un mismo plano rígido',
        'Configuración trans: Casi exclusivamente trans (ángulos diedros ω ≈ 180°) para evitar choque estérico entre las cadenas laterales',
        'Grados de libertad: La conformación de la cadena polipeptídica depende únicamente de las rotaciones en los enlaces Cα-N (ángulo phi φ) y Cα-C (ángulo psi ψ)'
      ],
      atoms: [
        // Residuo 1: Alanina
        { id: 'N1', elem: 'N', x: -3.2, y: -0.2, z: 0.1, name: 'Extremo N-terminal (-NH₂)' },
        { id: 'H1N_a', elem: 'H', x: -3.8, y: -0.9, z: 0.4, name: 'H N-terminal 1' },
        { id: 'H1N_b', elem: 'H', x: -3.4, y: 0.6, z: 0.6, name: 'H N-terminal 2' },
        { id: 'CA1', elem: 'C', x: -1.8, y: -0.5, z: 0, name: 'Cα1 (Alanina)' },
        { id: 'CB1', elem: 'C', x: -1.7, y: -2.0, z: -0.2, name: 'Cβ (Metilo de Alanina)' },
        // ÁTOMOS DEL ENLACE PEPTÍDICO (PLANAR)
        { id: 'C_PEP', elem: 'C', x: -0.8, y: 0.4, z: 0, name: 'Carbonilo Peptídico (C=O)' },
        { id: 'O_PEP', elem: 'O', x: -0.9, y: 1.6, z: 0.2, name: 'Oxígeno Peptídico (=O)' },
        { id: 'N_PEP', elem: 'N', x: 0.45, y: -0.1, z: -0.2, name: 'Nitrógeno Peptídico (-NH-)' },
        { id: 'H_PEP', elem: 'H', x: 0.55, y: -1.1, z: -0.3, name: 'Hidrógeno Peptídico (-NH-)' },
        // Residuo 2: Glicina
        { id: 'CA2', elem: 'C', x: 1.6, y: 0.7, z: 0, name: 'Cα2 (Glicina, sin cadena lateral)' },
        { id: 'H2A_a', elem: 'H', x: 1.5, y: 1.4, z: -0.8, name: 'H en Cα2-a' },
        { id: 'H2A_b', elem: 'H', x: 1.6, y: 1.3, z: 0.9, name: 'H en Cα2-b' },
        { id: 'C2_CARB', elem: 'C', x: 2.9, y: -0.1, z: 0, name: 'Extremo C-terminal (-COOH)' },
        { id: 'O2_DBL', elem: 'O', x: 3.1, y: -1.3, z: -0.1, name: 'Oxígeno carbonílico terminal' },
        { id: 'O2_OH', elem: 'O', x: 3.9, y: 0.7, z: 0.2, name: 'Hidroxilo terminal (-OH)' }
      ],
      bonds: [
        { u: 'N1', v: 'H1N_a', order: 1 },
        { u: 'N1', v: 'H1N_b', order: 1 },
        { u: 'N1', v: 'CA1', order: 1 },
        { u: 'CA1', v: 'CB1', order: 1 },
        { u: 'CA1', v: 'C_PEP', order: 1 },
        // ENLACE PEPTÍDICO C=O y C-N (con carácter parcial de doble enlace)
        { u: 'C_PEP', v: 'O_PEP', order: 2 },
        { u: 'C_PEP', v: 'N_PEP', order: 2 }, // Representado como orden 2 para simbolizar el carácter parcial de doble enlace resonante
        { u: 'N_PEP', v: 'H_PEP', order: 1 },
        { u: 'N_PEP', v: 'CA2', order: 1 },
        { u: 'CA2', v: 'H2A_a', order: 1 },
        { u: 'CA2', v: 'H2A_b', order: 1 },
        { u: 'CA2', v: 'C2_CARB', order: 1 },
        { u: 'C2_CARB', v: 'O2_DBL', order: 2 },
        { u: 'C2_CARB', v: 'O2_OH', order: 1 }
      ]
    },

    'proteina_helice': {
      id: 'proteina_helice',
      name: 'Estructura Secundaria: Alfa-Hélice (α-Helix)',
      class: 'proteinas',
      subclass: 'Estructura Secundaria Proteica Regular',
      formula: 'Polipéptido Helicoidal',
      molarMass: 'Variable (> 1 kDa)',
      keyLink: 'Puentes de Hidrógeno Intracadena (i → i+4)',
      biologicalFunction: 'Patrón estructural de plegamiento secundario ubicuo en proteínas globulares y transmembranales (canales iónicos, receptores GPCR).',
      description: 'La hélice alfa es un patrón geométrico helicoidal dextrógiro descubierto por Linus Pauling. Presenta 3.6 residuos de aminoácidos por vuelta y un paso de rosca de 5.4 Å (1.5 Å de traslación por residuo). Está estabilizada por una red continua de puentes de hidrógeno paralelos al eje cilíndrico, establecidos entre el grupo carbonilo C=O del residuo i y el grupo amina N-H del residuo i+4. Todas las cadenas laterales R se proyectan radialmente hacia el exterior de la hélice.',
      functionalFeatures: [
        'Parámetros Pauling: 3.6 residuos/vuelta, paso de rosca = 5.4 Å',
        'Puentes de hidrógeno continuos: C=O(i) ··· H-N(i+4) óptimamente alineados a ~2.8 Å de distancia O···N',
        'Cadenas laterales externas: Evitan impedimentos estéricos con el núcleo helicoidal',
        'Momento dipolar macroscópico: La alineación uniforme de los dipolos de enlace peptídico genera un dipolo de hélice (+ en N-terminal, - en C-terminal)'
      ],
      isHelicalProtein: true,
      atoms: [
        // Coordenadas cilíndricas convertidas para 10 residuos en alfa hélice (r = 2.3 Å, paso = 1.5 Å por residuo, 100° por residuo)
        // Residuo 1
        { id: 'H_CA1', elem: 'C', x: 2.1, y: -4.0, z: 0.0, name: 'Cα Residuo 1' },
        { id: 'H_CO1', elem: 'O', x: 1.6, y: -3.5, z: 1.0, name: 'C=O Residuo 1' },
        // Residuo 2
        { id: 'H_CA2', elem: 'C', x: 0.36, y: -2.5, z: 2.07, name: 'Cα Residuo 2' },
        { id: 'H_CO2', elem: 'O', x: -0.5, y: -2.0, z: 2.2, name: 'C=O Residuo 2' },
        // Residuo 3
        { id: 'H_CA3', elem: 'C', x: -1.82, y: -1.0, z: 1.05, name: 'Cα Residuo 3' },
        { id: 'H_CO3', elem: 'O', x: -2.2, y: -0.5, z: 0.0, name: 'C=O Residuo 3' },
        // Residuo 4
        { id: 'H_CA4', elem: 'C', x: -1.82, y: 0.5, z: -1.05, name: 'Cα Residuo 4' },
        { id: 'H_CO4', elem: 'O', x: -1.4, y: 1.0, z: -2.0, name: 'C=O Residuo 4' },
        // Residuo 5 (recibe puente H de residuo 1)
        { id: 'H_CA5', elem: 'C', x: 0.36, y: 2.0, z: -2.07, name: 'Cα Residuo 5' },
        { id: 'H_NH5', elem: 'N', x: 1.2, y: 1.6, z: -1.4, name: 'N-H Residuo 5' },
        // Residuo 6 (recibe puente H de residuo 2)
        { id: 'H_CA6', elem: 'C', x: 2.1, y: 3.5, z: 0.0, name: 'Cα Residuo 6' },
        { id: 'H_NH6', elem: 'N', x: 1.5, y: 3.1, z: 1.2, name: 'N-H Residuo 6' }
      ],
      bonds: [
        { u: 'H_CA1', v: 'H_CO1', order: 2 },
        { u: 'H_CA1', v: 'H_CA2', order: 1 },
        { u: 'H_CA2', v: 'H_CO2', order: 2 },
        { u: 'H_CA2', v: 'H_CA3', order: 1 },
        { u: 'H_CA3', v: 'H_CO3', order: 2 },
        { u: 'H_CA3', v: 'H_CA4', order: 1 },
        { u: 'H_CA4', v: 'H_CO4', order: 2 },
        { u: 'H_CA4', v: 'H_CA5', order: 1 },
        { u: 'H_CA5', v: 'H_NH5', order: 1 },
        { u: 'H_CA5', v: 'H_CA6', order: 1 },
        { u: 'H_CA6', v: 'H_NH6', order: 1 },
        // Puentes de hidrógeno ilustrativos (i -> i+4)
        { u: 'H_CO1', v: 'H_NH5', order: 1, isHydrogenBond: true },
        { u: 'H_CO2', v: 'H_NH6', order: 1, isHydrogenBond: true }
      ]
    },

    // ----------------- LÍPIDOS -----------------
    'fosfolipido': {
      id: 'fosfolipido',
      name: 'Fosfolípido (Fosfatidilcolina)',
      class: 'lipidos',
      subclass: 'Glicerofosfolípido Anfipático de Membrana',
      formula: 'C₄₂H₈₂NO₈P',
      molarMass: '760.08 g/mol',
      keyLink: 'Esterificación Glicerol + Éster Fosfórico',
      biologicalFunction: 'Componente estructural principal de las bicapas lipídicas en todas las membranas celulares biológicas.',
      description: 'El fosfolípido es la molécula anfipática fundamental de la vida celular. Consta de una cabeza polar hidrofílica (grupo colina cargado positivamente unido a un grupo fosfato cargado negativamente y este al glicerol) y dos colas apolares hidrofóbicas hidrocarbonadas de ácidos grasos. La cola 1 es saturada (cadena extendida rígida), mientras que la cola 2 es insaturada (ácido oleico con un doble enlace cis que genera un ángulo/codo de ~30°, impidiendo el empaquetamiento compacto y manteniendo la fluidez de la membrana celular).',
      functionalFeatures: [
        'Anfipatía perfecta: Cabeza polar en contacto con el agua y colas hidrofóbicas enfrentadas en el interior de la bicapa',
        'Codo cis insaturado: Clave homeostática para evitar la cristalización y mantener la fluidez de membrana a bajas temperaturas',
        'Autoensamblaje espontáneo: Forma liposomas, micelas y bicapas laminares cerradas en medio acuoso'
      ],
      atoms: [
        // CABEZA POLAR (Colina + Fosfato + Glicerol)
        { id: 'N_CHOL', elem: 'N', x: 0, y: 4.8, z: 0, name: 'Colina: Nitrógeno cuaternario (-N⁺(CH₃)₃)' },
        { id: 'C_CHOL1', elem: 'C', x: 0, y: 3.6, z: 0, name: 'Colina: C1' },
        { id: 'P_PHOS', elem: 'P', x: 0, y: 2.2, z: 0, name: 'Fosfato: Fósforo central (PO₄⁻)' },
        { id: 'O_P1', elem: 'O', x: 1.1, y: 2.4, z: 0.4, name: 'Fosfato: Oxígeno ionizado (=O)' },
        { id: 'O_P2', elem: 'O', x: -1.1, y: 2.4, z: -0.4, name: 'Fosfato: Oxígeno ionizado (-O⁻)' },
        { id: 'O_GLYC', elem: 'O', x: 0, y: 1.1, z: 0, name: 'Oxígeno puente Glicerol-Fosfato' },
        // Esqueleto de Glicerol
        { id: 'C_G3', elem: 'C', x: 0, y: 0.1, z: 0, name: 'Glicerol C3' },
        { id: 'C_G2', elem: 'C', x: 0.8, y: -0.6, z: 0, name: 'Glicerol C2' },
        { id: 'C_G1', elem: 'C', x: -0.8, y: -0.6, z: 0, name: 'Glicerol C1' },
        // Ésteres
        { id: 'O_EST1', elem: 'O', x: -0.9, y: -1.6, z: 0, name: 'Éster Cola 1 (Saturada)' },
        { id: 'O_EST2', elem: 'O', x: 0.9, y: -1.6, z: 0, name: 'Éster Cola 2 (Insaturada)' },
        // COLA 1: Cadena saturada (Recta)
        { id: 'T1_C1', elem: 'C', x: -1.1, y: -2.4, z: 0.2, name: 'Cola 1: C1' },
        { id: 'T1_C2', elem: 'C', x: -0.9, y: -3.2, z: -0.2, name: 'Cola 1: C2' },
        { id: 'T1_C3', elem: 'C', x: -1.1, y: -4.0, z: 0.2, name: 'Cola 1: C3' },
        { id: 'T1_C4', elem: 'C', x: -0.9, y: -4.8, z: -0.2, name: 'Cola 1: C4' },
        { id: 'T1_C5', elem: 'C', x: -1.1, y: -5.6, z: 0.2, name: 'Cola 1: C5' },
        // COLA 2: Cadena insaturada con codo cis
        { id: 'T2_C1', elem: 'C', x: 1.1, y: -2.4, z: -0.2, name: 'Cola 2: C1' },
        { id: 'T2_C2', elem: 'C', x: 1.3, y: -3.2, z: 0.2, name: 'Cola 2: C2' },
        { id: 'T2_C3', elem: 'C', x: 1.9, y: -3.8, z: 0.6, name: 'Cola 2: C3 (Doble enlace cis)' },
        { id: 'T2_C4', elem: 'C', x: 2.8, y: -4.3, z: 0.8, name: 'Cola 2: C4 (Codo acodado ~30°)' },
        { id: 'T2_C5', elem: 'C', x: 3.5, y: -5.0, z: 1.1, name: 'Cola 2: C5 terminal flexionado' }
      ],
      bonds: [
        { u: 'N_CHOL', v: 'C_CHOL1', order: 1 },
        { u: 'C_CHOL1', v: 'P_PHOS', order: 1 },
        { u: 'P_PHOS', v: 'O_P1', order: 2 },
        { u: 'P_PHOS', v: 'O_P2', order: 1 },
        { u: 'P_PHOS', v: 'O_GLYC', order: 1 },
        { u: 'O_GLYC', v: 'C_G3', order: 1 },
        { u: 'C_G3', v: 'C_G2', order: 1 },
        { u: 'C_G3', v: 'C_G1', order: 1 },
        { u: 'C_G1', v: 'O_EST1', order: 1 },
        { u: 'C_G2', v: 'O_EST2', order: 1 },
        // Cola 1 enlaces
        { u: 'O_EST1', v: 'T1_C1', order: 1 },
        { u: 'T1_C1', v: 'T1_C2', order: 1 },
        { u: 'T1_C2', v: 'T1_C3', order: 1 },
        { u: 'T1_C3', v: 'T1_C4', order: 1 },
        { u: 'T1_C4', v: 'T1_C5', order: 1 },
        // Cola 2 enlaces con doble enlace cis
        { u: 'O_EST2', v: 'T2_C1', order: 1 },
        { u: 'T2_C1', v: 'T2_C2', order: 1 },
        { u: 'T2_C2', v: 'T2_C3', order: 2 }, // Doble enlace cis
        { u: 'T2_C3', v: 'T2_C4', order: 1 },
        { u: 'T2_C4', v: 'T2_C5', order: 1 }
      ]
    },

    'triglicerido': {
      id: 'triglicerido',
      name: 'Triglicérido (Triacilglicerol)',
      class: 'lipidos',
      subclass: 'Lípido Neutro de Reserva Energética',
      formula: 'C₅₅H₉₈O₆',
      molarMass: '855.38 g/mol',
      keyLink: '3 Enlaces Éster (-COO-)',
      biologicalFunction: 'Principal almacén energético concentrado del tejido adiposo; provee 9 kcal/g (más del doble que carbohidratos o proteínas).',
      description: 'El triglicérido está formado por una molécula de glicerol (propan-1,2,3-triol) cuyos tres grupos hidroxilo están esterificados por tres cadenas de ácidos grasos de longitud media o larga. Al no poseer grupos iónicos o polares libres, es una molécula completamente hidrofóbica y apolar, que se empaqueta en gotas lipídicas anhidras en el citoplasma de los adipocitos sin retener agua.',
      functionalFeatures: [
        'Reserva calórica anhidra: Almacena energía químicamente muy reducida sin peso hídrico añadido',
        'Aislamiento térmico y mecánico: Capa subcutánea que amortigua impactos y protege del frío',
        'Lipólisis hormonal: Hidrolizado por lipasas sensibles a hormonas (glucagón/adrenalina) liberando glicerol y ácidos grasos libres'
      ],
      atoms: [
        // Glicerol
        { id: 'TG_G1', elem: 'C', x: -1.2, y: 1.0, z: 0, name: 'Glicerol C1' },
        { id: 'TG_G2', elem: 'C', x: 0, y: 1.0, z: 0, name: 'Glicerol C2' },
        { id: 'TG_G3', elem: 'C', x: 1.2, y: 1.0, z: 0, name: 'Glicerol C3' },
        // 3 Enlaces Éster
        { id: 'TG_OE1', elem: 'O', x: -1.2, y: 0.1, z: 0, name: 'Oxígeno éster 1' },
        { id: 'TG_OE2', elem: 'O', x: 0, y: 0.1, z: 0, name: 'Oxígeno éster 2' },
        { id: 'TG_OE3', elem: 'O', x: 1.2, y: 0.1, z: 0, name: 'Oxígeno éster 3' },
        { id: 'TG_C1_C', elem: 'C', x: -1.2, y: -0.7, z: 0, name: 'Carbonilo acilo 1' },
        { id: 'TG_C2_C', elem: 'C', x: 0, y: -0.7, z: 0, name: 'Carbonilo acilo 2' },
        { id: 'TG_C3_C', elem: 'C', x: 1.2, y: -0.7, z: 0, name: 'Carbonilo acilo 3' },
        { id: 'TG_O1_DBL', elem: 'O', x: -2.1, y: -0.7, z: 0, name: 'Oxígeno =O 1' },
        { id: 'TG_O2_DBL', elem: 'O', x: -0.9, y: -0.7, z: 0.6, name: 'Oxígeno =O 2' },
        { id: 'TG_O3_DBL', elem: 'O', x: 2.1, y: -0.7, z: 0, name: 'Oxígeno =O 3' },
        // Cadena 1
        { id: 'TG_1_C1', elem: 'C', x: -1.2, y: -1.7, z: 0.2, name: 'Cadena 1: C1' },
        { id: 'TG_1_C2', elem: 'C', x: -1.5, y: -2.6, z: -0.2, name: 'Cadena 1: C2' },
        { id: 'TG_1_C3', elem: 'C', x: -1.2, y: -3.5, z: 0.2, name: 'Cadena 1: C3' },
        // Cadena 2
        { id: 'TG_2_C1', elem: 'C', x: 0, y: -1.7, z: 0.2, name: 'Cadena 2: C1' },
        { id: 'TG_2_C2', elem: 'C', x: 0.3, y: -2.6, z: -0.2, name: 'Cadena 2: C2' },
        { id: 'TG_2_C3', elem: 'C', x: 0, y: -3.5, z: 0.2, name: 'Cadena 2: C3' },
        // Cadena 3
        { id: 'TG_3_C1', elem: 'C', x: 1.2, y: -1.7, z: 0.2, name: 'Cadena 3: C1' },
        { id: 'TG_3_C2', elem: 'C', x: 1.5, y: -2.6, z: -0.2, name: 'Cadena 3: C2' },
        { id: 'TG_3_C3', elem: 'C', x: 1.2, y: -3.5, z: 0.2, name: 'Cadena 3: C3' }
      ],
      bonds: [
        { u: 'TG_G1', v: 'TG_G2', order: 1 },
        { u: 'TG_G2', v: 'TG_G3', order: 1 },
        { u: 'TG_G1', v: 'TG_OE1', order: 1 },
        { u: 'TG_G2', v: 'TG_OE2', order: 1 },
        { u: 'TG_G3', v: 'TG_OE3', order: 1 },
        { u: 'TG_OE1', v: 'TG_C1_C', order: 1 },
        { u: 'TG_OE2', v: 'TG_C2_C', order: 1 },
        { u: 'TG_OE3', v: 'TG_C3_C', order: 1 },
        { u: 'TG_C1_C', v: 'TG_O1_DBL', order: 2 },
        { u: 'TG_C2_C', v: 'TG_O2_DBL', order: 2 },
        { u: 'TG_C3_C', v: 'TG_O3_DBL', order: 2 },
        // Cadenas
        { u: 'TG_C1_C', v: 'TG_1_C1', order: 1 },
        { u: 'TG_1_C1', v: 'TG_1_C2', order: 1 },
        { u: 'TG_1_C2', v: 'TG_1_C3', order: 1 },
        { u: 'TG_C2_C', v: 'TG_2_C1', order: 1 },
        { u: 'TG_2_C1', v: 'TG_2_C2', order: 1 },
        { u: 'TG_2_C2', v: 'TG_2_C3', order: 1 },
        { u: 'TG_C3_C', v: 'TG_3_C1', order: 1 },
        { u: 'TG_3_C1', v: 'TG_3_C2', order: 1 },
        { u: 'TG_3_C2', v: 'TG_3_C3', order: 1 }
      ]
    }
  }
};

