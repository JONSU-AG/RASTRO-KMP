/**
 * Base de Datos Científica de Enlaces Químicos y Geometría Molecular
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

const BONDS_DATA = {
  models: [
    {
      id: 'water',
      name: 'Agua (H₂O)',
      bondType: 'Covalente Polar',
      geometry: 'Angular (104.5°)',
      polarity: 'Polar (μ = 1.85 D)',
      formula: 'H₂O',
      deltaChi: 'Δχ = 1.24 (O: 3.44, H: 2.20)',
      description: 'Molécula compuesta por un átomo central de oxígeno unido covalentemente a dos átomos de hidrógeno. El oxígeno posee dos pares de electrones solitarios que repelen fuertemente a los pares enlazantes, comprimiendo el ángulo ideal tetraédrico de 109.5° a 104.5°.',
      keyFact: 'Debido a su alta polaridad y geometría angular, el agua forma redes de puentes de hidrógeno que permiten la existencia de agua líquida a temperatura ambiente y la vida tal como la conocemos.'
    },
    {
      id: 'nacl',
      name: 'Cloruro de Sodio (NaCl)',
      bondType: 'Iónico (Electrostático)',
      geometry: 'Red Cristalina Cúbica / Par Iónico',
      polarity: 'Iónico Puro (Transferencia de carga)',
      formula: 'Na⁺ Cl⁻',
      deltaChi: 'Δχ = 2.23 (Cl: 3.16, Na: 0.93)',
      description: 'El sodio (baja energía de ionización) cede completamente su único electrón de valencia 3s¹ al cloro (alta afinidad electrónica), completando ambos su octeto. La unión no es direccional, sino una intensa fuerza de atracción electrostática regida por la Ley de Coulomb entre iones opuestos.',
      keyFact: 'En estado sólido forma una red cristalina rígida que no conduce electricidad; al fundirse o disolverse en agua, los iones quedan libres y la disolución se vuelve un excelente conductor eléctrico.'
    },
    {
      id: 'methane',
      name: 'Metano (CH₄)',
      bondType: 'Covalente No Polar',
      geometry: 'Tetraédrica (109.5°)',
      polarity: 'Apolar (μ = 0 D)',
      formula: 'CH₄',
      deltaChi: 'Δχ = 0.35 (C: 2.55, H: 2.20)',
      description: 'El carbono central hibrida sus orbitales en cuatro orbitales equivalentes sp³ orientados hacia los vértices de un tetraedro regular con un ángulo de 109.5°. Los enlaces C-H son prácticamente apolares y la simetría geométrica perfecta cancela cualquier momento dipolar residual.',
      keyFact: 'El metano es el hidrocarburo más simple y el principal componente del gas natural. Al ser totalmente apolar, sus moléculas solo interactúan mediante débiles fuerzas de dispersión de London.'
    },
    {
      id: 'co2',
      name: 'Dióxido de Carbono (CO₂)',
      bondType: 'Covalente Doble Polar',
      geometry: 'Lineal (180°)',
      polarity: 'Apolar Global (μ = 0 D)',
      formula: 'O = C = O',
      deltaChi: 'Δχ = 0.89 por enlace C=O',
      description: 'El carbono central posee hibridación sp formando dos enlaces dobles (un enlace σ y un enlace π con cada oxígeno). Aunque cada enlace C=O es fuertemente polar por la alta electronegatividad del oxígeno, la geometría estrictamente lineal (180°) hace que los dos vectores dipolares apunten en sentidos exactamente opuestos, anulándose mutuamente.',
      keyFact: 'Demuestra el principio fundamental: una molécula puede tener enlaces individuales polares y sin embargo ser globalmente apolar debido a su simetría geométrica.'
    },
    {
      id: 'metallic',
      name: 'Enlace Metálico (Red de Cobre)',
      bondType: 'Metálico ("Mar de Electrones")',
      geometry: 'Red Cristalina Deslocalizada',
      polarity: 'No Polar / Conductor Plasmónico',
      formula: 'Cuⁿ⁺ + n·e⁻',
      deltaChi: 'Δχ = 0 (Elemento metálico puro)',
      description: 'Red tridimensional ordenada de cationes metálicos fijos inmersos en un fluido o "mar" de electrones de valencia totalmente deslocalizados que pueden fluir libremente por todo el sólido cristalino.',
      keyFact: 'Este modelo explica por qué los metales son excelentes conductores eléctricos y térmicos, y por qué son maleables: al golpearlos, los planos de cationes se deslizan sin romperse porque el mar de electrones se amolda y evita la repulsión de cargas.'
    }
  ],

  structures: {
    enlace_ionico: {
      id: 'enlace_ionico',
      name: 'Enlace Iónico',
      subtitle: 'Atracción electrostática por transferencia neta de electrones',
      description: 'Se produce típicamente entre un metal de baja electronegatividad y un no metal muy electronegativo (Δχ > 1.7). No consiste en electrones compartidos, sino en la transferencia completa de uno o más electrones para formar iones de cargas opuestas fuertemente atraídos según la Ley de Coulomb.',
      functions: [
        'Formación de compuestos iónicos estables con alta energía reticular.',
        'Puntos de ebullición y fusión elevados debido a la fuerza del campo electrostático.',
        'Carácter frágil y quebradizo: el desplazamiento de planos alinea cargas iguales provocando repulsión catastrófica.'
      ],
      details: [
        { label: 'Tipo de Fuerza', value: 'Electrostática omnidireccional (Coulomb)' },
        { label: 'Energía de Enlace', value: '400 - 4000 kJ/mol (energía reticular)' },
        { label: 'Solubilidad', value: 'Alta en disolventes polares (solvatación por agua)' }
      ],
      keyFact: 'No existen "moléculas de NaCl" aisladas en un cristal; cada catión Na⁺ está rodeado coordinadamente por 6 aniones Cl⁻ en una red octaédrica continua.'
    },

    enlace_covalente_polar: {
      id: 'enlace_covalente_polar',
      name: 'Enlace Covalente Polar',
      subtitle: 'Compartición asimétrica del par electrónico (0.4 < Δχ < 1.7)',
      description: 'Dos átomos comparten uno o más pares de electrones, pero el átomo más electronegativo atrae con mayor fuerza la densidad electrónica hacia sí. Esto genera una separación de cargas permanentes con densidades parciales positiva (δ⁺) y negativa (δ⁻).',
      functions: [
        'Generación de momentos dipolares permanentes en las moléculas.',
        'Habilitar interacciones intermoleculares dipolo-dipolo y puentes de hidrógeno.',
        'Determinar la solubilidad hidrofílica en medios acuosos.'
      ],
      details: [
        { label: 'Diferencia Electronegatividad', value: 'Típicamente entre 0.4 y 1.7 (escala Pauling)' },
        { label: 'Momento Dipolar de Enlace', value: 'μ = q · d (Debyes, D)' },
        { label: 'Direccionalidad', value: 'Estrictamente direccional según solapamiento de orbitales' }
      ],
      keyFact: 'En el enlace O-H del agua, el oxígeno acapara la mayor parte de la nube electrónica, dejando al núcleo del hidrógeno casi expuesto como una carga parcial positiva.'
    },

    enlace_covalente_apolar: {
      id: 'enlace_covalente_apolar',
      name: 'Enlace Covalente No Polar',
      subtitle: 'Compartición equitativa de electrones (Δχ < 0.4)',
      description: 'Los átomos enlazados poseen electronegatividades iguales o sumamente similares, por lo que la nube de electrones compartidos se distribuye de forma simétrica sin polos eléctricos permanentes.',
      functions: [
        'Unión estable y químicamente inerte en enlaces homonucleares (ej. C-C, C-H, O=O, N≡N).',
        'Comportamiento hidrofóbico y lipofílico en solventes no polares.',
        'Interacciones intermoleculares débiles regidas por fuerzas de dispersión de London.'
      ],
      details: [
        { label: 'Diferencia Electronegatividad', value: 'Δχ < 0.4' },
        { label: 'Momento Dipolar', value: 'μ ≈ 0 D' },
        { label: 'Tipo de Solapamiento', value: 'Frontal (enlace σ) o lateral (enlace π)' }
      ],
      keyFact: 'El enlace triple N≡N del nitrógeno molecular es covalente apolar y uno de los más fuertes de la química (945 kJ/mol), lo que hace al nitrógeno atmosférico casi inerte.'
    },

    enlace_metalico_mar: {
      id: 'enlace_metalico_mar',
      name: 'Enlace Metálico (Mar de Electrones)',
      subtitle: 'Deslocalización colectiva de electrones de valencia',
      description: 'Los átomos metálicos ceden sus electrones de valencia a un fondo común deslocalizado (modelo de Drude-Lorentz / teoría de bandas). Los cationes atómicos permanecen fijos en posiciones de red mientras los electrones se desplazan fluidamente como un gas electrónico cuántico.',
      functions: [
        'Conducción eléctrica sin resistencia de enlace localizado.',
        'Conducción térmica eficiente mediante transporte de electrones calientes.',
        'Ductilidad y maleabilidad extrema: absorción de esfuerzos mecánicos sin fractura.'
      ],
      details: [
        { label: 'Modelo Físico', value: 'Cationes inmersos en gas electrónico de Fermi' },
        { label: 'Conductividad Eléctrica', value: '10⁶ - 10⁸ S/m a 20°C' },
        { label: 'Deformabilidad', value: 'Permite trefilado en hilos delgados y laminado en hojas ultrafinas' }
      ],
      keyFact: 'Un solo gramo de oro puede estirarse en un alambre continuo de más de 2 kilómetros de longitud gracias a la elasticidad de su enlace metálico.'
    },

    geometria_molecular: {
      id: 'geometria_molecular',
      name: 'Geometría Molecular (Modelo VSEPR / TRPECV)',
      subtitle: 'Teoría de Repulsión de Pares de Electrones de la Capa de Valencia',
      description: 'La geometría tridimensional de una molécula está determinada por la repulsión electrostática entre los pares de electrones (tanto enlazantes como solitarios) que rodean al átomo central. Los pares se orientan en el espacio para minimizar la repulsión mutua.',
      functions: [
        'Predecir los ángulos de enlace exactos (180° lineal, 120° trigonal, 109.5° tetraédrico, 104.5° angular).',
        'Explicar el efecto de compresión angular producido por pares solitarios no enlazantes.',
        'Determinar la interacción estereoquímica con receptores biológicos y fármacos.'
      ],
      details: [
        { label: 'Jerarquía de Repulsión', value: 'Par solitario - Par solitario > Par solitario - Enlazante > Enlazante - Enlazante' },
        { label: 'Hibridaciones Típicas', value: 'sp (lineal), sp² (trigonal plana), sp³ (tetraédrica)' },
        { label: 'Ángulo del Agua', value: '104.5° (comprimido desde 109.5° por dos pares libres)' }
      ],
      keyFact: 'Si el agua tuviera geometría lineal de 180° como el CO₂, sus dipolos se anularían, sería un gas a temperatura ambiente y los océanos no existirían.'
    },

    vector_momento_dipolar: {
      id: 'vector_momento_dipolar',
      name: 'Momento Dipolar Molecular (μ)',
      subtitle: 'Suma vectorial de los dipolos de enlace individuales',
      description: 'El momento dipolar es una magnitud vectorial que mide la separación y magnitud de las cargas eléctricas en una molécula. Viene dado por el producto de la carga parcial por la distancia que las separa (μ = q · r). El momento dipolar neto es la resultante vectorial de todos los dipolos de enlace.',
      functions: [
        'Diferenciar moléculas polares (μ > 0) de apolares (μ = 0).',
        'Determinar la constante dieléctrica y capacidad solvente del medio.',
        'Permitir la absorción de microondas (calentamiento en hornos de microondas por rotación de dipolos de agua).'
      ],
      details: [
        { label: 'Unidad de Medida', value: 'Debye (1 D = 3.336 × 10⁻³⁰ C·m)' },
        { label: 'Condición de Apolaridad', value: 'Simetría molecular que hace que Σ μ_enlace = 0' },
        { label: 'Ejemplo Clave', value: 'CO₂ es apolar (180°), mientras que H₂O es polar (104.5°)' }
      ],
      keyFact: 'Los hornos microondas calientan la comida porque el campo electromagnético oscilante hace girar violentamente los momentos dipolares de las moléculas de agua, transformando energía en calor por fricción molecular.'
    },

    atomo_oxigeno: {
      id: 'atomo_oxigeno',
      name: 'Átomo de Oxígeno (O)',
      subtitle: 'Elemento altamente electronegativo (χ = 3.44)',
      description: 'Posee 8 protones y 6 electrones de valencia (2s² 2p⁴). Su gran afinidad electrónica atrae fuertemente los electrones compartidos en enlaces covalentes, acumulando una densidad de carga parcial negativa (δ⁻).',
      functions: ['Centro electronegativo en moléculas biológicas', 'Aceptor de electrones en respiración celular'],
      details: [{ label: 'Electronegatividad', value: '3.44' }, { label: 'Radio de Van der Waals', value: '152 pm' }],
      keyFact: 'Es el segundo elemento más electronegativo de la tabla periódica, superado solo por el flúor.'
    },

    atomo_hidrogeno: {
      id: 'atomo_hidrogeno',
      name: 'Átomo de Hidrógeno (H)',
      subtitle: 'Elemento más ligero (Z=1, χ = 2.20)',
      description: 'Posee un único protón y un electrón 1s¹. Al unirse a átomos electronegativos, pierde casi toda su densidad electrónica, convirtiéndose en un polo positivo (δ⁺) ideal para puentes de hidrógeno.',
      functions: ['Generador de puentes de hidrógeno', 'Unidad de transferencia de protones en química ácido-base'],
      details: [{ label: 'Electronegatividad', value: '2.20' }, { label: 'Radio Covalente', value: '31 pm' }],
      keyFact: 'En el agua, el núcleo de hidrógeno es prácticamente un protón desnudo que interactúa directamente con los pares libres del oxígeno vecino.'
    },

    atomo_sodio: {
      id: 'atomo_sodio',
      name: 'Ion Sodio (Na⁺)',
      subtitle: 'Catión metálico monovalente',
      description: 'Al ceder su electrón 3s¹, adquiere configuración de gas noble [Ne] y una carga neta de +1. Su radio iónico se contrae notablemente (102 pm frente a los 186 pm del átomo neutro).',
      functions: ['Catión extracelular predominante', 'Atracción electrostática con aniones haluro'],
      details: [{ label: 'Carga Neta', value: '+1 e' }, { label: 'Radio Iónico', value: '102 pm' }],
      keyFact: 'La pérdida de su electrón de valencia estabiliza su corteza electrónica haciéndolo químicamente inocuo.'
    },

    atomo_cloro: {
      id: 'atomo_cloro',
      name: 'Ion Cloruro (Cl⁻)',
      subtitle: 'Anión haluro monovalente',
      description: 'Al captar el electrón cedido por el sodio, completa su octeto adquiriendo la configuración del gas noble argón [Ar] y una carga neta de -1. Su nube electrónica se expande hasta 181 pm.',
      functions: ['Anión fisiológico principal', 'Equilibrio osmótico y ácido clorhídrico estomacal'],
      details: [{ label: 'Carga Neta', value: '-1 e' }, { label: 'Radio Iónico', value: '181 pm' }],
      keyFact: 'El ion cloruro es casi un 80% más grande en volumen que el catión sodio que tiene a su lado.'
    }
  }
};

if (typeof window !== 'undefined') {
  window.BONDS_DATA = BONDS_DATA;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = BONDS_DATA;
}
