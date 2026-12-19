/**
 * Base de Datos Científica - Fases de la Luna y Eclipses 3D
 * Desarrollado por JOHJNA
 */

const MOON_DATA = {
  orbitalParameters: {
    synodicMonth: 29.530589, // Período sinódico (días de fase a fase)
    siderealMonth: 27.321661, // Período sideral (revolución respecto a estrellas fijas)
    orbitalInclination: 5.145, // Grados respecto a la eclíptica
    axialTiltEarth: 23.439, // Inclinación axial terrestre
    meanDistance: 384400, // km Tierra-Luna
    perigee: 363300, // km
    apogee: 405500, // km
    moonRadius: 1737.4, // km
    earthRadius: 6371.0 // km
  },

  phases: [
    {
      id: 'nueva',
      name: 'Luna Nueva (Novilunio)',
      angleDeg: 0,
      dayApprox: 0.0,
      illumination: '0%',
      elongation: '0° (Conjunción con el Sol)',
      visibility: 'Invisible en el cielo nocturno; sale y se pone simultáneamente con el Sol (aprox. 06:00 a 18:00).',
      description: 'La Luna se encuentra alineada entre la Tierra y el Sol. Su hemisferio iluminado por la radiación solar está orientado en dirección contraria a nuestro planeta, presentando a los observadores terrestres únicamente su cara oscura no iluminada.',
      keyFact: 'Durante el novilunio sólo puede ocurrir un eclipse solar si la Luna además cruza uno de los nodos de su órbita inclinada.'
    },
    {
      id: 'creciente_concava',
      name: 'Luna Creciente Cóncava',
      angleDeg: 45,
      dayApprox: 3.7,
      illumination: '25%',
      elongation: '45° Este',
      visibility: 'Visible durante la tarde y el anochecer en el horizonte occidental.',
      description: 'A medida que la Luna avanza en su órbita en sentido antihorario, una pequeña porción del hemisferio diurno lunar comienza a ser visible desde la Tierra en forma de fino arco luminoso que apunta hacia el oeste.',
      keyFact: 'La parte oscura a menudo puede distinguirse tenuemente debido al "brillo de la Tierra" (albedo terrestre reflejado sobre la superficie lunar).'
    },
    {
      id: 'cuarto_creciente',
      name: 'Cuarto Creciente',
      angleDeg: 90,
      dayApprox: 7.4,
      illumination: '50%',
      elongation: '90° Este (Cuadratura Oriental)',
      visibility: 'Aparece hacia el mediodía, alcanza su punto más alto al atardecer y se pone hacia la medianoche.',
      description: 'El ángulo Sol-Tierra-Luna alcanza exactamente los 90°. Desde la Tierra observamos la mitad del disco iluminado (el lado derecho en el hemisferio norte, izquierdo en el sur). El terminador divide con nitidez la noche del día lunar.',
      keyFact: 'A pesar de llamarse "cuarto", vemos la mitad de la cara visible iluminada; el nombre refiere a que ha completado un cuarto (1/4) de su ciclo orbital completo.'
    },
    {
      id: 'gibosa_creciente',
      name: 'Luna Gibosa Creciente',
      angleDeg: 135,
      dayApprox: 11.1,
      illumination: '75%',
      elongation: '135° Este',
      visibility: 'Visible la mayor parte de la noche, saliendo a media tarde y poniéndose de madrugada.',
      description: 'Más de la mitad de la cara visible de la Luna refleja luz solar directa hacia la Tierra, mostrando una curvatura abombada ("gibosa") en expansión continua.',
      keyFact: 'La palabra "gibosa" proviene del latín gibbosus, que significa jorobado o convexo.'
    },
    {
      id: 'llena',
      name: 'Luna Llena (Plenilunio)',
      angleDeg: 180,
      dayApprox: 14.8,
      illumination: '100%',
      elongation: '180° (Oposición al Sol)',
      visibility: 'Visible durante toda la noche: emerge en el horizonte oriental justo cuando el Sol se oculta en el poniente.',
      description: 'La Tierra se sitúa geométricamente entre el Sol y la Luna. Todo el hemisferio lunar visible está iluminado por la luz solar directa. Al no proyectarse sombras en los cráteres centrales, se aprecian con detalle los sistemas radiales de eyección (como en el cráter Tycho).',
      keyFact: 'Durante el plenilunio puede producirse un eclipse lunar si la alineación coincide con los nodos orbitales.'
    },
    {
      id: 'gibosa_menguante',
      name: 'Luna Gibosa Menguante',
      angleDeg: 225,
      dayApprox: 18.5,
      illumination: '75%',
      elongation: '135° Oeste',
      visibility: 'Sale tras anochecer y permanece visible hasta primeras horas de la mañana.',
      description: 'Tras el plenilunio, la fracción iluminada observable comienza a decrecer de oeste a este. La sombra nocturna lunar invade gradualmente el borde occidental.',
      keyFact: 'Las mareas terrestres comienzan a perder amplitud a medida que nos alejamos de la alineación sizigia (marea viva).'
    },
    {
      id: 'cuarto_menguante',
      name: 'Cuarto Menguante',
      angleDeg: 270,
      dayApprox: 22.1,
      illumination: '50%',
      elongation: '90° Oeste (Cuadratura Occidental)',
      visibility: 'Sale a medianoche y se mantiene visible en el cielo matutino hasta el mediodía.',
      description: 'El ángulo Sol-Tierra-Luna vuelve a formar una cuadratura de 90°. La cara visible vuelve a mostrar exactamente la mitad de su disco iluminado, pero en el lado opuesto al cuarto creciente.',
      keyFact: 'En esta configuración y en cuarto creciente se producen las mareas muertas (mareas de menor amplitud, al contrarrestarse las fuerzas gravitatorias del Sol y la Luna).'
    },
    {
      id: 'menguante_concava',
      name: 'Luna Menguante Cóncava',
      angleDeg: 315,
      dayApprox: 25.8,
      illumination: '25%',
      elongation: '45° Oeste',
      visibility: 'Visible únicamente durante la madrugada antes del amanecer en el horizonte oriental.',
      description: 'Última porción observable del ciclo sinódico antes de volver al novilunio. La Luna forma un delgado cuerno brillante apuntando hacia el este, anunciando el cierre del mes lunar.',
      keyFact: 'En 3 a 4 días más, la Luna completará los 360° relativos al Sol e ingresará en una nueva fase de Luna Nueva.'
    }
  ],

  eclipses: {
    solar: {
      id: 'eclipse_solar',
      name: 'Eclipse Solar (Alineación en Nodo Lunar)',
      geometry: 'Sol — Luna — Tierra',
      phaseRequired: 'Luna Nueva (Novilunio en o muy cerca de un nodo orbital)',
      umbraWidth: '100 a 270 km de ancho sobre la superficie terrestre',
      durationMax: '7 minutos y 31 segundos de totalidad',
      description: 'La Luna se interpone directamente entre la Tierra y el disco solar. Debido a que el diámetro aparente de la Luna (~0.5°) es casi idéntico al del Sol desde la Tierra, el cono de umbra lunar llega a proyectarse sobre la corteza terrestre, sumiendo una estrecha franja en oscuridad diurna total y revelando la corona solar.',
      keyFact: 'La Luna es 400 veces más pequeña que el Sol, pero está 400 veces más cerca de la Tierra. Esta colosal coincidencia cósmica permite los eclipses solares totales.'
    },
    lunar: {
      id: 'eclipse_lunar',
      name: 'Eclipse Lunar (Luna de Sangre)',
      geometry: 'Sol — Tierra — Luna',
      phaseRequired: 'Luna Llena (Plenilunio en o muy cerca de un nodo orbital)',
      umbraDiameter: 'Aprox. 9,200 km de diámetro a la distancia orbital lunar (2.6 veces el diámetro de la Luna)',
      durationMax: 'Hasta 1 hora y 47 minutos de totalidad',
      description: 'La Tierra se interpone entre el Sol y la Luna llena, proyectando un inmenso cono de sombra en el espacio. Al sumergirse la Luna en la umbra terrestre, no queda completamente negra: la atmósfera terrestre refracta y dispersa las longitudes de onda azules (dispersión de Rayleigh) permitiendo sólo el paso de luz roja/anaranjada ("todos los atardeceres y amaneceres del mundo reflejados sobre la Luna").',
      keyFact: 'A diferencia de los eclipses solares, un eclipse lunar puede contemplarse desde cualquier punto del hemisferio nocturno de la Tierra sin necesidad de filtros ni protección ocular.'
    }
  },

  structures: {
    sol: {
      id: 'sol',
      name: 'El Sol (Fuente de Radiación Paralela)',
      type: 'Estrella Enana Amarilla (G2V)',
      diameter: '1,392,700 km (109 diámetros terrestres)',
      distance: '149,600,000 km (1 Unidad Astronómica)',
      functions: [
        'Ilumina continuamente la mitad exacta (180°) de la esfera lunar y de la Tierra.',
        'Determina la dirección de los conos de umbra y penumbra en el espacio interplanetario.',
        'La luz solar llega a la Tierra y la Luna con rayos prácticamente paralelos debido a la gran distancia.'
      ],
      details: [
        { label: 'Temperatura Superficial', value: '5,500 °C (5,778 K)' },
        { label: 'Emisión Lumínica', value: '3.828 × 10²⁶ W' },
        { label: 'Diámetro Aparente', value: '31.6′ a 32.7′ de arco' }
      ],
      keyFact: 'La mitad de la Luna SIEMPRE está iluminada por el Sol. Las fases no son causadas por sombras de la Tierra, sino por el ángulo variable desde el cual vemos esa mitad iluminada desde nuestra posición terrestre.'
    },
    tierra: {
      id: 'tierra',
      name: 'Planeta Tierra (Punto de Observación Geocéntrico)',
      type: 'Planeta Rocoso Telúrico',
      diameter: '12,742 km',
      functions: [
        'Centro de referencia geocéntrico desde el cual se observan las fases lunares.',
        'Eje de rotación inclinado a 23.44° que produce las estaciones astronómicas.',
        'Proyecta en el espacio un cono de umbra de ~1.4 millones de km de longitud, responsable de los eclipses lunares.'
      ],
      details: [
        { label: 'Inclinación Axial', value: '23.44°' },
        { label: 'Período de Rotación', value: '23 h 56 m 04 s (día sidéreo)' },
        { label: 'Albedo Medio', value: '0.30 (refleja el 30% de luz solar hacia la Luna)' }
      ],
      keyFact: 'Los observadores situados en el hemisferio norte ven crecer la Luna hacia la izquierda (forma de "D"), mientras que en el hemisferio sur crece hacia la derecha (forma de "C").'
    },
    luna: {
      id: 'luna',
      name: 'La Luna (Satélite Natural)',
      type: 'Satélite Natural Rocoso en Rotación Síncrona',
      diameter: '3,474.8 km (0.27 veces la Tierra)',
      functions: [
        'Orbita la Tierra en sentido antihorario a una velocidad media de 1.022 km/s.',
        'Se encuentra en rotación síncrona ("acoplamiento de marea"): tarda exactamente lo mismo en girar sobre su eje que en completar una órbita (27.32 días).',
        'Debido al acoplamiento de marea, la cara visible es siempre la misma; la cara oculta nunca es visible desde la superficie terrestre.'
      ],
      details: [
        { label: 'Período Orbital Sidéreo', value: '27.32 días' },
        { label: 'Período Orbital Sinódico', value: '29.53 días' },
        { label: 'Masa Relativa', value: '1/81 de la masa de la Tierra (0.0123 M⊕)' },
        { label: 'Albedo', value: '0.12 (superficie oscura de regolito basáltico)' }
      ],
      keyFact: 'La Luna no tiene "lado oscuro" permanente: durante la Luna Nueva, la cara oculta de la Luna está completamente iluminada por el Sol al 100%.'
    },
    orbita_lunar: {
      id: 'orbita_lunar',
      name: 'Órbita Lunar e Inclinación de 5.14°',
      type: 'Elipse Kepleriana Trazada en el Espacio',
      inclination: '5.145° respecto al plano de la eclíptica',
      functions: [
        'Explica por qué NO ocurren eclipses en cada Luna Nueva y Luna Llena.',
        'La mayor parte de los meses, la Luna Nueva pasa por encima o por debajo del disco solar.',
        'Del mismo modo, en Luna Llena, la Luna pasa por encima o por debajo del cono de sombra de la Tierra.'
      ],
      details: [
        { label: 'Inclinación', value: '5° 08′ 43″ (5.145°)' },
        { label: 'Excentricidad Orbital', value: '0.0549 (órbita ligeramente elíptica)' },
        { label: 'Precesión de Nodos', value: '18.61 años (ciclo de saros y temporadas de eclipses)' }
      ],
      keyFact: 'Si la órbita de la Luna estuviera en el mismo plano que la eclíptica terrestre (inclinación 0°), tendríamos exactamente 2 eclipses cada mes: uno solar cada luna nueva y uno lunar cada luna llena.'
    },
    linea_nodos: {
      id: 'linea_nodos',
      name: 'Línea de Nodos Orbitales',
      type: 'Intersección Geométrica de Planos',
      functions: [
        'Intersección entre el plano orbital lunar y el plano orbital de la Tierra (eclíptica).',
        'Posee dos puntos críticos: el Nodo Ascendente () y el Nodo Descendente ().',
        'Los eclipses SÓLO pueden suceder cuando la Luna se encuentra a menos de ~18.5° de un nodo durante la fase de sizigia (luna nueva o llena).'
      ],
      details: [
        { label: 'Nodo Ascendente', value: 'Cruce de sur a norte de la eclíptica' },
        { label: 'Nodo Descendente', value: 'Cruce de norte a sur de la eclíptica' },
        { label: 'Temporada de Eclipses', value: 'Ocurre cada 173.3 días (aprox. 6 meses)' }
      ],
      keyFact: 'La línea de nodos rota lentamente en el espacio completando una vuelta cada 18.6 años. Esto causa que las fechas de los eclipses retrocedan progresivamente a lo largo de los años.'
    },
    sombra_tierra: {
      id: 'sombra_tierra',
      name: 'Conos de Umbra y Penumbra Terrestre',
      type: 'Proyección Óptica Cónica en el Espacio',
      functions: [
        'Umbra: Cono de sombra total donde la Tierra bloquea íntegramente la radiación solar directa.',
        'Penumbra: Región cónica divergente donde sólo una fracción del disco solar está oculta por la Tierra.',
        'Cuando la Luna cruza la umbra terrestre ocurre un eclipse lunar parcial o total.'
      ],
      details: [
        { label: 'Longitud de la Umbra', value: '1,384,000 km' },
        { label: 'Ancho de la Umbra en la Luna', value: '~9,200 km (~2.6 diámetros lunares)' },
        { label: 'Luz Refractada', value: 'Rojiza (dispersión atmosférica de Rayleigh)' }
      ],
      keyFact: 'En un eclipse penumbral, la Luna apenas se oscurece sutilmente, siendo casi imperceptible a simple vista para observadores desprevenidos.'
    },
    sombra_luna: {
      id: 'sombra_luna',
      name: 'Cono de Umbra Lunar sobre la Tierra',
      type: 'Sombra Proyectada en Eclipse Solar',
      functions: [
        'La Luna proyecta su cono de umbra hacia la Tierra.',
        'Al ser el cono muy estrecho en su ápice, la franja de totalidad sobre la Tierra mide generalmente menos de 200 km de ancho.',
        'La zona rodeada por la penumbra lunar experimenta un eclipse solar parcial.'
      ],
      details: [
        { label: 'Longitud de Umbra Lunar', value: '373,000 a 379,000 km' },
        { label: 'Velocidad de la Sombra', value: '1,700 a 8,000 km/h sobre la Tierra' },
        { label: 'Zona de Totalidad', value: 'Franja muy estrecha de hasta 270 km' }
      ],
      keyFact: 'Si la Luna está en el apogeo (punto más lejano de su órbita), su umbra no llega a tocar la Tierra: se observa entonces un eclipse solar anular ("anillo de fuego").'
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MOON_DATA;
}
