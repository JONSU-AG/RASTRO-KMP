/**
 * seasons-data.js
 * Base de datos astronómica y geofísica sobre las Estaciones del Año,
 * oblicuidad de la eclíptica (inclinación axial de 23.44°), traslación orbital,
 * solsticios, equinoccios y desmitificación del perihelio/afelio.
 */

const SEASONS_DATA = {
  axialTilt: 23.44, // grados de inclinación axial respecto a la normal orbital
  eccentricity: 0.0167,
  orbitRadiusMean: 149.6, // millones de km (1 UA)
  perihelionDistance: 147.1, // millones de km (~3 de enero)
  aphelionDistance: 152.1, // millones de km (~4 de julio)

  events: {
    solsticeJune: {
      id: 'solsticeJune',
      name: 'Solsticio de Junio (~20 – 22 de junio)',
      orbitalAngleDeg: 90,
      subsolarLatitude: '+23.44° N (Trópico de Cáncer)',
      sunDeclination: 23.44,
      seasonNorth: 'Verano (Solsticio estival)',
      seasonSouth: 'Invierno (Solsticio hibernal)',
      daylightCharacteristics: {
        northPole: '24 horas de luz continua (Sol de medianoche polar)',
        arcticCircle: '24 horas de luz en el solsticio',
        midNorth45: '~15.5 horas de luz solar',
        equator: '12 horas de luz solar (constante todo el año)',
        midSouth45: '~8.8 horas de luz solar',
        antarcticCircle: '24 horas de noche continua (Noche polar)',
        southPole: 'Noche polar ininterrumpida'
      },
      insolationMechanics: 'El Polo Norte apunta en su ángulo máximo hacia el Sol. Los rayos solares inciden de forma perpendicular (cenit a 90°) sobre el Trópico de Cáncer, concentrando la mayor energía calorífica por metro cuadrado en el Hemisferio Norte.'
    },

    equinoxSept: {
      id: 'equinoxSept',
      name: 'Equinoccio de Septiembre (~22 – 23 de septiembre)',
      orbitalAngleDeg: 180,
      subsolarLatitude: '0° (Línea Ecuatorial)',
      sunDeclination: 0.0,
      seasonNorth: 'Otoño (Equinoccio otoñal)',
      seasonSouth: 'Primavera (Equinoccio primaveral)',
      daylightCharacteristics: {
        northPole: 'El Sol desciende y roza el horizonte (atardecer de 6 meses)',
        arcticCircle: '12 horas de luz, 12 horas de noche',
        midNorth45: '12 horas de luz solar exacta',
        equator: '12 horas de luz solar, Sol en el cenit a mediodía',
        midSouth45: '12 horas de luz solar exacta',
        antarcticCircle: '12 horas de luz, 12 horas de noche',
        southPole: 'El Sol asoma sobre el horizonte (amanecer de 6 meses)'
      },
      insolationMechanics: 'El eje terrestre no apunta hacia el Sol ni se aleja de él; la línea del terminador (frontera día/noche) pasa exactamente por los dos polos geográficos. Ambos hemisferios reciben exactamente el mismo flujo radiativo solar.'
    },

    solsticeDec: {
      id: 'solsticeDec',
      name: 'Solsticio de Diciembre (~21 – 22 de diciembre)',
      orbitalAngleDeg: 270,
      subsolarLatitude: '-23.44° S (Trópico de Capricornio)',
      sunDeclination: -23.44,
      seasonNorth: 'Invierno (Solsticio hibernal)',
      seasonSouth: 'Verano (Solsticio estival)',
      daylightCharacteristics: {
        northPole: 'Noche polar ininterrumpida (oscuridad total)',
        arcticCircle: '24 horas de noche en el solsticio',
        midNorth45: '~8.8 horas de luz solar (Sol muy bajo en el horizonte)',
        equator: '12 horas de luz solar',
        midSouth45: '~15.5 horas de luz solar',
        antarcticCircle: '24 horas de luz continua',
        southPole: '24 horas de luz continua (Día polar estival)'
      },
      insolationMechanics: 'El Polo Sur terrestre apunta hacia el Sol. Los rayos inciden perpendiculares en el Trópico de Capricornio. En el Hemisferio Norte, los rayos inciden con un ángulo muy oblicuo, dispersando la misma energía lumínica sobre una superficie mucho mayor y atravesando una capa de atmósfera más gruesa.'
    },

    equinoxMarch: {
      id: 'equinoxMarch',
      name: 'Equinoccio de Marzo (~20 – 21 de marzo)',
      orbitalAngleDeg: 0,
      subsolarLatitude: '0° (Línea Ecuatorial)',
      sunDeclination: 0.0,
      seasonNorth: 'Primavera (Equinoccio primaveral)',
      seasonSouth: 'Otoño (Equinoccio otoñal)',
      daylightCharacteristics: {
        northPole: 'Amanecer polar: inicia el periodo diurno de seis meses',
        arcticCircle: '12 horas de luz, 12 horas de noche',
        midNorth45: '12 horas de luz solar',
        equator: '12 horas de luz, Sol a 90° en el cenit cenital',
        midSouth45: '12 horas de luz solar',
        antarcticCircle: '12 horas de luz, 12 horas de noche',
        southPole: 'Ocaso polar: inicia la noche polar de seis meses'
      },
      insolationMechanics: 'El Sol cruza el ecuador celeste en dirección norte. La duración del día y la noche es idéntica (12 horas) en cada rincón del globo terráqueo.'
    }
  },

  mythDebunk: {
    title: 'Desmitificación Científica: ¿Por qué la distancia al Sol NO causa las estaciones?',
    points: [
      {
        concept: 'Contradicción del Perihelio en Invierno Boreal',
        detail: 'La Tierra alcanza su punto más cercano al Sol (Perihelio: ~147.1 millones de km) aproximadamente el 3 de enero de cada año. Si la cercanía al Sol provocara el calor del verano, TODO el planeta o al menos el Hemisferio Norte debería experimentar verano en enero. En cambio, ¡enero es el mes más gélido del invierno en Norteamérica, Europa y Asia!'
      },
      {
        concept: 'Contradicción del Afelio en Verano Boreal',
        detail: 'La Tierra está en su punto más distante del Sol (Afelio: ~152.1 millones de km) a principios de julio. Pese a estar 5 millones de kilómetros más lejos del Sol, el Hemisferio Norte disfruta de su estación más cálida (verano).'
      },
      {
        concept: 'Diferencia de Energía: Distancia vs Inclinación',
        detail: 'La órbita terrestre es casi un círculo perfecto (excentricidad apenas e = 0.0167). La variación de distancia entre perihelio y afelio solo modifica la irradiancia solar en un ~6.9%. En contraste, la inclinación de 23.44° altera la altura angular del Sol en 46.88° entre solsticios, modificando la densidad de energía solar incidente en más de un 200% según la ley del coseno de Lambert y variando el fotoperiodo de 0 a 24 horas.'
      },
      {
        concept: 'Simultaneidad Inversa entre Hemisferios',
        detail: 'Si la distancia al Sol gobernara las estaciones, ambos hemisferios tendrían verano e invierno al mismo tiempo. El hecho indiscutible de que cuando es verano en Madrid o Nueva York sea invierno en Buenos Aires o Sídney demuestra matemáticamente que la inclinación axial es la causa cardinal.'
      }
    ]
  },
  mythDebunking: null,

  latitudinalData: [
    { label: 'Polo Norte (90° N)', lat: 90, juneDay: '24 h', decDay: '0 h', juneAlt: '23.4°', decAlt: 'Bajo horizonte (-23.4°)' },
    { label: 'Círculo Polar Ártico (66.5° N)', lat: 66.5, juneDay: '24 h', decDay: '0 h', juneAlt: '46.9°', decAlt: '0.1° (al ras)' },
    { label: 'Latitud Media Norte (45° N - Madrid / NY)', lat: 45, juneDay: '15.5 h', decDay: '8.8 h', juneAlt: '68.4°', decAlt: '21.6°' },
    { label: 'Trópico de Cáncer (23.44° N)', lat: 23.44, juneDay: '13.5 h', decDay: '10.5 h', juneAlt: '90.0° (Cenit)', decAlt: '43.1°' },
    { label: 'Ecuador (0°)', lat: 0, juneDay: '12.0 h', decDay: '12.0 h', juneAlt: '66.6°', decAlt: '66.6°' },
    { label: 'Trópico de Capricornio (23.44° S)', lat: -23.44, juneDay: '10.5 h', decDay: '13.5 h', juneAlt: '43.1°', decAlt: '90.0° (Cenit)' },
    { label: 'Latitud Media Sur (45° S - Buenos Aires / Sídney)', lat: -45, juneDay: '8.8 h', decDay: '15.5 h', juneAlt: '21.6°', decAlt: '68.4°' },
    { label: 'Círculo Polar Antártico (66.5° S)', lat: -66.5, juneDay: '0 h', decDay: '24 h', juneAlt: '0.1°', decAlt: '46.9°' },
    { label: 'Polo Sur (90° S)', lat: -90, juneDay: '0 h', decDay: '24 h', juneAlt: 'Bajo horizonte', decAlt: '23.4°' }
  ],

  quiz: [
    {
      id: 'sq1',
      question: '¿Cuál es la causa física real de las estaciones del año en la Tierra?',
      options: [
        'La distancia variable entre la Tierra y el Sol provocada por la órbita elíptica.',
        'La inclinación fija del eje de rotación terrestre (23.44°) combinada con el movimiento de traslación alrededor del Sol.',
        'Las llamaradas solares periódicas que emite el Sol cada seis meses.',
        'La rotación de la Luna alrededor de la Tierra que bloquea parcialmente el calor.'
      ],
      correctIndex: 1,
      explanation: 'Las estaciones se deben a que el eje de rotación terrestre está inclinado 23.44° respecto al plano orbital. Al trasladarse, un hemisferio se inclina hacia el Sol durante medio año (verano) y se aleja durante el otro medio (invierno).'
    },
    {
      id: 'sq2',
      question: '¿En qué mes la Tierra se encuentra en el Perihelio (su distancia mínima al Sol)?',
      options: [
        'A principios de julio, cuando hace más calor en el planeta.',
        'A principios de enero (~147 millones de km), en pleno invierno del Hemisferio Norte.',
        'En el equinoccio de septiembre exactamente.',
        'En el solsticio de junio cuando los rayos caen perpendiculares en el trópico.'
      ],
      correctIndex: 1,
      explanation: 'La Tierra está en el perihelio (más cerca del Sol) hacia el 3 de enero, lo que demuestra empíricamente que la distancia al Sol no determina las estaciones, pues el Hemisferio Norte se encuentra en invierno.'
    },
    {
      id: 'sq3',
      question: 'Durante el Solsticio de Junio (~21 de junio), ¿sobre qué paralelo geográfico inciden los rayos solares de forma exactamente perpendicular (en el cenit a 90°)?',
      options: [
        'Sobre la Línea Ecuatorial (0°).',
        'Sobre el Trópico de Cáncer (23.44° N).',
        'Sobre el Trópico de Capricornio (23.44° S).',
        'Sobre el Polo Norte geográfico (90° N).'
      ],
      correctIndex: 1,
      explanation: 'En el solsticio de junio, la declinación solar es de +23.44°, por lo que el Sol se ubica en el cenit justo sobre el Trópico de Cáncer, marcando el día más largo del año en el Hemisferio Norte.'
    },
    {
      id: 'sq4',
      question: '¿Qué fenómeno astronómico ocurre en ambos equinoccios (marzo y septiembre)?',
      options: [
        'El Sol nunca se oculta en ningún lugar del planeta durante 48 horas.',
        'El terminador día/noche pasa por ambos polos y el día y la noche duran exactamente 12 horas en prácticamente todo el mundo.',
        'El Hemisferio Sur recibe el triple de radiación que el Hemisferio Norte.',
        'La Luna y el Sol se alinean produciendo un eclipse solar total obligatorio.'
      ],
      correctIndex: 1,
      explanation: 'En los equinoccios, los rayos solares caen perpendiculares sobre el ecuador y el círculo de iluminación corta exactamente a todos los paralelos por la mitad, produciendo 12 horas de luz y 12 de oscuridad en todo el planeta.'
    },
    {
      id: 'sq5',
      question: '¿Por qué los rayos solares oblicuos en invierno calientan mucho menos que los rayos casi perpendiculares en verano?',
      options: [
        'Porque en invierno los rayos viajan más despacio a través del vacío del espacio.',
        'Por la Ley del Coseno: al incidir inclinados, la misma cantidad de energía solar se esparce sobre una superficie mayor y atraviesa una capa atmosférica más densa.',
        'Porque el eje de la Tierra gira en sentido opuesto en invierno.',
        'Porque el Sol disminuye su temperatura nuclear durante los meses de invierno boreal.'
      ],
      correctIndex: 1,
      explanation: 'Cuando el Sol está bajo, un haz de luz de 1 metro de ancho se proyecta sobre varios metros cuadrados de terreno, reduciendo drásticamente la densidad de vatios por metro cuadrado. Además, recorre más atmósfera perdiendo calor por absorción y dispersión.'
    }
  ]
};
SEASONS_DATA.mythDebunking = SEASONS_DATA.mythDebunk;

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SEASONS_DATA };
SEASONS_DATA.mythDebunking = SEASONS_DATA.mythDebunk;
}
