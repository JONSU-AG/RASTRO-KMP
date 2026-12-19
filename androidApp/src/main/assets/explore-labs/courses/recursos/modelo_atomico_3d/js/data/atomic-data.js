/**
 * Datos científicos y fichas educativas para el Modelo Atómico Interactivo 3D
 * Desarrollado por JOHJNA - Visualización Científica Three.js / WebGL
 */

const ATOMIC_DATA = {
  presets: [
    {
      id: 'H',
      name: 'Hidrógeno',
      symbol: 'H',
      Z: 1,
      N: 0,
      electrons: 1,
      mass: '1.008 u',
      config: '1s¹',
      category: 'No metal',
      isotopes: [
        { name: 'Protio (¹H)', N: 0, abundance: '99.98%', stable: true },
        { name: 'Deuterio (²H)', N: 1, abundance: '0.015%', stable: true },
        { name: 'Tritio (³H)', N: 2, abundance: 'Trazas (radiactivo)', stable: false }
      ],
      ions: [
        { name: 'Átomo Neutro (H)', electrons: 1, charge: 0 },
        { name: 'Catión Hidrón (H⁺)', electrons: 0, charge: 1, desc: 'Protón desnudo, clave en química ácido-base' },
        { name: 'Anión Hidruro (H⁻)', electrons: 2, charge: -1, desc: 'Configuración de helio 1s²' }
      ]
    },
    {
      id: 'He',
      name: 'Helio',
      symbol: 'He',
      Z: 2,
      N: 2,
      electrons: 2,
      mass: '4.0026 u',
      config: '1s²',
      category: 'Gas noble',
      isotopes: [
        { name: 'Helio-4 (⁴He)', N: 2, abundance: '99.999%', stable: true },
        { name: 'Helio-3 (³He)', N: 1, abundance: '0.0001%', stable: true }
      ],
      ions: [
        { name: 'Átomo Neutro (He)', electrons: 2, charge: 0 },
        { name: 'Partícula Alfa (He²⁺)', electrons: 0, charge: 2, desc: 'Núcleo desnudo emitido en desintegración alfa' }
      ]
    },
    {
      id: 'Li',
      name: 'Litio',
      symbol: 'Li',
      Z: 3,
      N: 4,
      electrons: 3,
      mass: '6.94 u',
      config: '[He] 2s¹',
      category: 'Metal alcalino',
      isotopes: [
        { name: 'Litio-7 (⁷Li)', N: 4, abundance: '92.5%', stable: true },
        { name: 'Litio-6 (⁶Li)', N: 3, abundance: '7.5%', stable: true }
      ],
      ions: [
        { name: 'Átomo Neutro (Li)', electrons: 3, charge: 0 },
        { name: 'Catión Litio (Li⁺)', electrons: 2, charge: 1, desc: 'Capa cerrada de gas noble, base de baterías Li-ion' }
      ]
    },
    {
      id: 'C',
      name: 'Carbono',
      symbol: 'C',
      Z: 6,
      N: 6,
      electrons: 6,
      mass: '12.011 u',
      config: '1s² 2s² 2p²',
      category: 'No metal / Base orgánica',
      isotopes: [
        { name: 'Carbono-12 (¹²C)', N: 6, abundance: '98.93%', stable: true },
        { name: 'Carbono-13 (¹³C)', N: 7, abundance: '1.07%', stable: true },
        { name: 'Carbono-14 (¹⁴C)', N: 8, abundance: 'Trazas', stable: false, desc: 'Radiactivo, vida media de 5730 años (datación arqueológica)' }
      ],
      ions: [
        { name: 'Átomo Neutro (C)', electrons: 6, charge: 0 },
        { name: 'Carbocatión (C⁺)', electrons: 5, charge: 1, desc: 'Intermedio reactivo en química orgánica' }
      ]
    },
    {
      id: 'N',
      name: 'Nitrógeno',
      symbol: 'N',
      Z: 7,
      N: 7,
      electrons: 7,
      mass: '14.007 u',
      config: '1s² 2s² 2p³',
      category: 'No metal',
      isotopes: [
        { name: 'Nitrógeno-14 (¹⁴N)', N: 7, abundance: '99.63%', stable: true },
        { name: 'Nitrógeno-15 (¹⁵N)', N: 8, abundance: '0.37%', stable: true }
      ],
      ions: [
        { name: 'Átomo Neutro (N)', electrons: 7, charge: 0 },
        { name: 'Anión Nitruro (N³⁻)', electrons: 10, charge: -3, desc: 'Configuración estable de neón' }
      ]
    },
    {
      id: 'O',
      name: 'Oxígeno',
      symbol: 'O',
      Z: 8,
      N: 8,
      electrons: 8,
      mass: '15.999 u',
      config: '1s² 2s² 2p⁴',
      category: 'No metal / Calcógeno',
      isotopes: [
        { name: 'Oxígeno-16 (¹⁶O)', N: 8, abundance: '99.76%', stable: true },
        { name: 'Oxígeno-17 (¹⁷O)', N: 9, abundance: '0.04%', stable: true },
        { name: 'Oxígeno-18 (¹⁸O)', N: 10, abundance: '0.20%', stable: true }
      ],
      ions: [
        { name: 'Átomo Neutro (O)', electrons: 8, charge: 0 },
        { name: 'Anión Óxido (O²⁻)', electrons: 10, charge: -2, desc: 'Octeto completo de valencia [Ne]' }
      ]
    },
    {
      id: 'Na',
      name: 'Sodio',
      symbol: 'Na',
      Z: 11,
      N: 12,
      electrons: 11,
      mass: '22.990 u',
      config: '[Ne] 3s¹',
      category: 'Metal alcalino',
      isotopes: [
        { name: 'Sodio-23 (²³Na)', N: 12, abundance: '100%', stable: true }
      ],
      ions: [
        { name: 'Átomo Neutro (Na)', electrons: 11, charge: 0 },
        { name: 'Catión Sodio (Na⁺)', electrons: 10, charge: 1, desc: 'Pérdida del electrón 3s¹, catión osmótico fundamental' }
      ]
    },
    {
      id: 'Cl',
      name: 'Cloro',
      symbol: 'Cl',
      Z: 17,
      N: 18,
      electrons: 17,
      mass: '35.45 u',
      config: '[Ne] 3s² 3p⁵',
      category: 'Halógeno',
      isotopes: [
        { name: 'Cloro-35 (³⁵Cl)', N: 18, abundance: '75.77%', stable: true },
        { name: 'Cloro-37 (³⁷Cl)', N: 20, abundance: '24.23%', stable: true }
      ],
      ions: [
        { name: 'Átomo Neutro (Cl)', electrons: 17, charge: 0 },
        { name: 'Anión Cloruro (Cl⁻)', electrons: 18, charge: -1, desc: 'Ganancia de 1 e⁻ para completar capa de argón [Ar]' }
      ]
    }
  ],

  structures: {
    nucleo: {
      id: 'nucleo',
      name: 'Núcleo Atómico',
      subtitle: 'Centro de masa y carga positiva del átomo',
      description: 'Región central de extrema densidad (diámetro del orden de 10⁻¹⁵ m o 1 femtómetro). Concentra más del 99.9% de la masa total del átomo, mientras que el volumen total del átomo es unas 100,000 veces mayor, compuesto primordialmente de espacio vacío y densidad electrónica probabilística.',
      functions: [
        'Concentración de la masa atómica total en un volumen infinitesimal.',
        'Sede de los nucleones (protones y neutrones) cohesionados por la fuerza nuclear fuerte.',
        'Generador del campo coulombiano electrostático que confina a los electrones.'
      ],
      details: [
        { label: 'Densidad Nuclear', value: '~2.3 × 10¹⁷ kg/m³ (1 cm³ pesaría 230 millones de toneladas)' },
        { label: 'Fuerza Cohesiva', value: 'Interacción nuclear fuerte mediada por gluones/mesones' },
        { label: 'Escala de Tamaño', value: '1 a 10 fm (10⁻¹⁵ m)' }
      ],
      keyFact: 'Si el núcleo atómico tuviera el tamaño de una canica en el centro de un estadio de fútbol, los electrones más externos estarían en las gradas superiores del estadio.'
    },

    protones: {
      id: 'protones',
      name: 'Protones (p⁺)',
      subtitle: 'Bariones con carga eléctrica positiva fundamental',
      description: 'Partículas subatómicas compuestas por tres quarks de valencia (dos up y uno down: uud) unidos por gluones. Cada protón posee una carga elemental de +1e (+1.602 × 10⁻¹⁹ C). El número de protones define de forma unívoca el Número Atómico (Z) y la identidad química del elemento en la tabla periódica.',
      functions: [
        'Determinar la identidad química del elemento (Z).',
        'Atraer electrostáticamente a los electrones corticales según la Ley de Coulomb.',
        'Determinar la carga nuclear efectiva experimentada por los electrones de valencia.'
      ],
      details: [
        { label: 'Masa en Reposo', value: '1.6726 × 10⁻²⁷ kg (1.007276 u) ≈ 1836 veces la masa del electrón' },
        { label: 'Carga Eléctrica', value: '+1 e (+1.602176634 × 10⁻¹⁹ C)' },
        { label: 'Estructura Interna', value: 'Barión formado por quarks (uud)' }
      ],
      keyFact: 'Modificar el número de protones transmuta el átomo en un elemento químico completamente diferente.'
    },

    neutrones: {
      id: 'neutrones',
      name: 'Neutrones (n⁰)',
      subtitle: 'Bariones eléctricamente neutros del núcleo',
      description: 'Partículas subatómicas compuestas por tres quarks (uno up y dos down: udd). Al carecer de carga eléctrica neta, no experimentan repulsión electrostática. Su presencia es indispensable para amortiguar la repulsión coulombiana entre los protones mediante la atracción nuclear fuerte residual.',
      functions: [
        'Aportar masa y pegamento nuclear para estabilizar el núcleo atómico.',
        'Permitir la existencia de isótopos (átomos del mismo elemento con diferente masa atómica A = Z + N).',
        'Modular la estabilidad radioactiva: si la proporción N/Z se desequilibra, el núcleo decae por radiactividad.'
      ],
      details: [
        { label: 'Masa en Reposo', value: '1.6749 × 10⁻²⁷ kg (1.008665 u), ligeramente mayor al protón' },
        { label: 'Carga Eléctrica', value: '0 C (Neutro)' },
        { label: 'Neutrón Libre', value: 'Inestable fuera del núcleo: decae en protón + e⁻ + antineutrino (vida media ~14.7 min)' }
      ],
      keyFact: 'El carbono-12 y el carbono-14 tienen exactamente 6 protones y la misma reactividad química, pero el C-14 posee 8 neutrones, haciéndolo inestable y radiactivo.'
    },

    nube_cuantica: {
      id: 'nube_cuantica',
      name: 'Nube de Probabilidad Cuántica',
      subtitle: 'Modelo Cuántico Ondulatorio (Schrödinger - Born)',
      description: 'A diferencia de las órbitas planetarias clásicas, en la mecánica cuántica el electrón no sigue una trayectoria determinista conocida. Según el Principio de Incertidumbre de Heisenberg (Δx·Δp ≥ ℏ/2), el electrón se describe mediante una función de onda matemática ψ(r,θ,φ). La densidad de probabilidad de encontrar al electrón en un diferencial de volumen viene dada por |ψ|².',
      functions: [
        'Describir con exactitud física la distribución espacial probabilística de los electrones.',
        'Determinar la geometría de los orbitales atómicos (s, p, d, f) según los números cuánticos (n, l, m, s).',
        'Explicar la formación de enlaces por solapamiento de nubes electrónicas moleculares.'
      ],
      details: [
        { label: 'Ecuación Fundamental', value: 'Ecuación de onda de Schrödinger: Ĥψ = Eψ' },
        { label: 'Interpretación de Born', value: '|ψ(r)|² dV = probabilidad de localización' },
        { label: 'Límites Visuales', value: 'Superficie de contorno que encierra el 90% o 95% de la probabilidad' }
      ],
      keyFact: 'El electrón no "orbita" ni viaja en círculos; existe simultáneamente en un estado probabilístico deslocalizado alrededor del núcleo.'
    },

    orbital_1s: {
      id: 'orbital_1s',
      name: 'Orbital Atómico 1s',
      subtitle: 'Orbital basal esféricamente simétrico (n=1, l=0, m=0)',
      description: 'El orbital más cercano al núcleo y de menor energía potencial. Posee simetría esférica perfecta, lo que significa que la probabilidad de encontrar al electrón depende exclusivamente de la distancia radial r y no de la dirección angular. Puede alojar un máximo de 2 electrones con espines cuánticos antiparalelos (+1/2 y -1/2) según el Principio de Exclusión de Pauli.',
      functions: [
        'Alojamiento de los electrones del nivel fundamental de mínima energía.',
        'Máxima densidad de probabilidad en el origen radial r=0.',
        'Proveer el blindaje o apantallamiento inicial para niveles cuánticos superiores.'
      ],
      details: [
        { label: 'Números Cuánticos', value: 'n = 1 (principal), l = 0 (azimutal/momento), m = 0 (magnético)' },
        { label: 'Geometría Espacial', value: 'Esfera tridimensional concéntrica' },
        { label: 'Capacidad Máxima', value: '2 electrones (↑↓)' }
      ],
      keyFact: 'El radio de Bohr a₀ = 0.529 Å corresponde a la distancia donde la probabilidad radial de encontrar al electrón en el hidrógeno es máxima, no a una órbita rígida.'
    },

    orbitales_2p: {
      id: 'orbitales_2p',
      name: 'Orbitales Atómicos 2p (2px, 2py, 2pz)',
      subtitle: 'Orbitales bilobulados direccionales (n=2, l=1, m = -1, 0, +1)',
      description: 'Conjunto de tres orbitales atómicos degenerados en energía para átomos aislados. Cada orbital tiene forma bilobulada con un plano nodal en el núcleo donde la probabilidad de encontrar al electrón es estrictamente cero (|ψ|² = 0). Están orientados a 90° entre sí a lo largo de los ejes cartesianos X, Y y Z.',
      functions: [
        'Determinar la direccionalidad de los enlaces covalentes y la geometría molecular.',
        'Participar en la hibridación orbital sp, sp² y sp³ fundamental en el carbono orgánico.',
        'Alojamiento de hasta 6 electrones distribuidos según la Regla de Hund.'
      ],
      details: [
        { label: 'Orientaciones', value: '2px (horizontal), 2py (vertical), 2pz (profundidad)' },
        { label: 'Plano Nodal', value: 'Superficie donde ψ = 0 en el centro nuclear' },
        { label: 'Capacidad Total', value: '6 electrones (2 en cada uno de los 3 orbitales)' }
      ],
      keyFact: 'La forma de reloj de arena o doble lóbulo de los orbitales p es la razón directa por la cual moléculas como el agua o el metano adoptan ángulos espaciales fijos y definidos.'
    },

    electrones_valencia: {
      id: 'electrones_valencia',
      name: 'Electrones de Valencia e Iones',
      subtitle: 'Electrones de la capa externa y reactividad química',
      description: 'Los electrones que ocupan el nivel de energía cuántico principal más alto. Son los únicos que interactúan directamente con otros átomos. Cuando un átomo neutro cede electrones de valencia, la carga nuclear positiva predomina y se forma un **catión** (ion positivo); cuando capta electrones adicionales para completar su capa de valencia, se forma un **anión** (ion negativo).',
      functions: [
        'Participación en enlaces químicos (iónicos, covalentes, metálicos).',
        'Determinación de las propiedades periódicas y afinidad electrónica.',
        'Conducción eléctrica en sólidos y reactividad redox.'
      ],
      details: [
        { label: 'Regla del Octeto', value: 'Tendencia a completar 8 electrones de valencia (ns² np⁶)' },
        { label: 'Catión', value: 'Átomo con deficiencia de e⁻ (Carga neta positiva, p⁺ > e⁻)' },
        { label: 'Anión', value: 'Átomo con exceso de e⁻ (Carga neta negativa, e⁻ > p⁺)' }
      ],
      keyFact: 'El sodio neutro es un metal explosivo con 1 electrón de valencia; al perderlo y convertirse en Na⁺, se transforma en un ion inocuo y vital disuelto en nuestros fluidos corporales.'
    },

    niveles_energia_bohr: {
      id: 'niveles_energia_bohr',
      name: 'Niveles de Bohr vs Representación Cuántica',
      subtitle: 'Comparación epistemológica e histórica de modelos',
      description: 'El modelo atómico de Niels Bohr (1913) introdujo la genial hipótesis de que los electrones solo pueden ocupar niveles discretos de energía cuantizada (E_n = -13.6 eV / n²), explicando el espectro atómico del hidrógeno. Sin embargo, Bohr asumió incorrectamente que los electrones se mueven en órbitas circulares planas como pequeños planetas.\n\nLa física cuántica moderna (Schrödinger, Heisenberg, Dirac) demostró que el electrón no tiene trayectoria fija, sino una densidad probabilística tridimensional (orbital). El modelo de Bohr se conserva en la docencia exclusivamente como diagrama esquemático de niveles de energía, no como fotografía espacial real.',
      functions: [
        'Comprender la transición histórica de la física clásica a la mecánica cuántica.',
        'Visualizar la cuantización de niveles energéticos principales (K, L, M, N o n=1, 2, 3, 4).',
        'Explicar la emisión y absorción de fotones mediante saltos cuánticos (ΔE = hν).'
      ],
      details: [
        { label: 'Modelo de Bohr', value: 'Órbitas circulares planas (modelo histórico, físicamente superado)' },
        { label: 'Modelo Cuántico', value: 'Nubes tridimensionales de probabilidad |ψ|² (físicamente exacto)' },
        { label: 'Principio Clave', value: 'Dualidad onda-partícula de De Broglie e incertidumbre de Heisenberg' }
      ],
      keyFact: 'Presentar el átomo como un sistema solar en miniatura con círculos o elipses es una simplificación desactualizada desde 1926. El átomo real es una sinfonía ondulatoria tridimensional de probabilidad.'
    }
  },

  modelsComparison: [
    {
      year: '1803',
      scientist: 'John Dalton',
      name: 'Esfera Indivisible',
      concept: 'El átomo como una esfera sólida, homogénea, maciza e indestructible. Los elementos distintos difieren en masa y propiedades.',
      limitation: 'No explicaba la electricidad ni la existencia de partículas subatómicas.'
    },
    {
      year: '1897',
      scientist: 'J.J. Thomson',
      name: 'Pudín de Pasas',
      concept: 'Descubrimiento del electrón mediante tubos de rayos catódicos. El átomo es una masa esférica con carga positiva difusa y electrones incrustados.',
      limitation: 'Incapaz de explicar la dispersión de partículas alfa en el experimento de Rutherford.'
    },
    {
      year: '1911',
      scientist: 'Ernest Rutherford',
      name: 'Modelo Planetario Nuclear',
      concept: 'Descubrimiento del núcleo atómico. Masa y carga positiva concentradas en el centro diminuto; electrones girando alrededor en un inmenso espacio vacío.',
      limitation: 'Según el electromagnetismo clásico de Maxwell, una carga acelerada debería emitir radiación continuamente y colapsar en el núcleo en microsegundos.'
    },
    {
      year: '1913',
      scientist: 'Niels Bohr',
      name: 'Órbitas Cuantizadas',
      concept: 'Los electrones giran en órbitas circulares de radio y energía cuantizados fijos sin radiar energía. Emiten o absorben fotones solo al cambiar de órbita.',
      limitation: 'Solo funcionaba bien para el hidrógeno; no explicaba el efecto Zeeman ni la estructura fina de átomos multielectrónicos.'
    },
    {
      year: '1926',
      scientist: 'Schrödinger y Heisenberg',
      name: 'Mecánica Cuántica Ondulatoria',
      concept: 'El electrón es una onda de probabilidad descripta por la función ψ. Los orbitales son densidades tridimensionales de probabilidad (|ψ|²). No existen órbitas.',
      limitation: 'Modelo vigente y comprobado experimentalmente con máxima precisión cuántica.'
    }
  ]
};

if (typeof window !== 'undefined') {
  window.ATOMIC_DATA = ATOMIC_DATA;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ATOMIC_DATA;
}
