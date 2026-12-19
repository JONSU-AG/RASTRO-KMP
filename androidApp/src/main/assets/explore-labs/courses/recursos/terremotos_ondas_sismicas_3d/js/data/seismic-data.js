/**
 * seismic-data.js
 * Base de datos sismológica y geofísica: hipocentro, epicentro, fallas tectónicas,
 * mecánica ondulatoria (Ondas P, S, Rayleigh, Love), sismograma y
 * diferenciación rigurosa entre Magnitud (energía) e Intensidad (daño).
 */

const SEISMIC_DATA = {
  focalConcepts: {
    hypocenter: {
      name: 'Hipocentro (Foco Sísmico)',
      depthTypes: 'Superficial (<70 km), Intermedio (70–300 km), Profundo (>300 km)',
      desc: 'Punto exacto en el interior de la corteza o manto superior donde se inicia la ruptura súbita por falla geológica y la liberación de la energía elástica acumulada en forma de frentes de onda sísmica esféricos.'
    },
    epicenter: {
      name: 'Epicentro',
      projection: 'Ortogonal vertical a 90° sobre la superficie',
      desc: 'Punto de la superficie terrestre situado en la vertical exacta sobre el hipocentro. Es generalmente el lugar de la superficie más cercano al foco, donde las ondas sísmicas emergen primero y suelen registrarse las mayores aceleraciones del suelo.'
    }
  },

  faultTypes: [
    {
      id: 'normal',
      name: 'Falla Normal (Distensiva / Extensional)',
      stress: 'Tensión / Extensión cortical',
      movement: 'El bloque de techo desciende respecto al bloque de muro.',
      tectonicContext: 'Rifts continentales, dorsales oceánicas y cuencas en extensión (ej. Rift de África Oriental, Basin and Range).'
    },
    {
      id: 'reverse',
      name: 'Falla Inversa / Cabalgamiento (Compresiva)',
      stress: 'Compresión tectónica',
      movement: 'El bloque de techo asciende sobre el bloque de muro superponiéndose.',
      tectonicContext: 'Zonas de subducción y orógenos colisionales. Origina los megaterremotos más colosales del planeta (ej. Valdivia 1960 Mw 9.5, Tohoku 2011 Mw 9.1, Fosa de Perú-Chile).'
    },
    {
      id: 'strike_slip',
      name: 'Falla de Desgarre / Rumbo (Transcurrente)',
      stress: 'Cizallamiento horizontal lateral',
      movement: 'Los bloques se deslizan horizontalmente uno junto al otro de forma dextral o sinestral.',
      tectonicContext: 'Bordes de placa transformantes (ej. Falla de San Andrés en California, Falla del Norte de Anatolia en Turquía).'
    }
  ],

  waveTypes: [
    {
      id: 'p_wave',
      name: 'Ondas P (Primarias / Longitudinales / Compresionales)',
      category: 'Onda de Cuerpo (Volumétrica)',
      speed: '6.0 – 8.0 km/s en corteza (hasta 13.5 km/s en manto inferior)',
      motion: 'Compresión y dilatación longitudinal en la misma dirección de propagación (paralela: ∥).',
      media: 'Sólidos, líquidos y gases (se transmiten en el agua y el aire como ondas acústicas).',
      sismogramArrival: 'Primer tren de ondas registrado; frecuencia alta y amplitud moderada.',
      details: 'Modifican el volumen del medio sin alterar permanentemente su forma geométrica. Producen un sonido sordo subterráneo previo a la sacudida.'
    },
    {
      id: 's_wave',
      name: 'Ondas S (Secundarias / Transversales / De Cizalla)',
      category: 'Onda de Cuerpo (Volumétrica)',
      speed: '3.5 – 4.5 km/s (~60% de la velocidad de las ondas P)',
      motion: 'Cizalla transversal: las partículas oscilan perpendicularmente a la dirección de avance (arriba-abajo o lateral: ⟂).',
      media: 'SOLO SÓLIDOS (Incapaces de propagarse en líquidos y gases al carecer estos de módulo de cizalla: μ = 0).',
      sismogramArrival: 'Segundo arribo; sacudida lateral de mayor amplitud que las ondas P.',
      details: 'El hecho de que las ondas S no atraviesen el núcleo externo de la Tierra (zona de sombra S entre 104° y 180°) fue el descubrimiento fundamental con el que Inge Lehmann y Richard Oldham demostraron que el núcleo externo es líquido.'
    },
    {
      id: 'rayleigh_wave',
      name: 'Ondas Rayleigh',
      category: 'Onda Superficial (Guiada por la superficie libre)',
      speed: '2.0 – 4.0 km/s (más lentas que P y S)',
      motion: 'Movimiento elíptico retrógrado en el plano vertical (similar a las olas del mar).',
      media: 'Confinada a la superficie terrestre libre (su amplitud decae exponencialmente con la profundidad).',
      sismogramArrival: 'Tercer arribo; ondas de muy largo período y máxima amplitud vertical.',
      details: 'Produce el característico movimiento ondulante del suelo en superficie ("el suelo se mueve como olas"), causando graves daños en estructuras no sismorresistentes.'
    },
    {
      id: 'love_wave',
      name: 'Ondas Love',
      category: 'Onda Superficial (Guiada)',
      speed: '2.5 – 4.2 km/s',
      motion: 'Movimiento horizontal de cizalla puro paralelo a la superficie terrestre (perpendicular a la propagación).',
      media: 'Requiere una capa superficial de menor velocidad sobre un semiespacio más rígido.',
      sismogramArrival: 'Aparece ligeramente antes que las ondas Rayleigh en el tren superficial.',
      details: 'Es la onda sísmica más destructiva para los cimientos de los edificios, ya que somete a las columnas a violentas fuerzas horizontales de torsión cortante.'
    }
  ],

  magnitudeVsIntensity: {
    title: 'Diferenciación Fundamental: Magnitud vs. Intensidad',
    magnitude: {
      name: 'Magnitud Sísmica (Mw / Richter)',
      type: 'Medida Cuantitativa, Física e Instrumental',
      property: 'Energía elástica total liberada en el hipocentro.',
      valueType: 'Valor ÚNICO para cada evento (ej. Mw = 7.8). No varía con la distancia.',
      scale: 'Escala logarítmica de Magnitud de Momento (Mw). Cada grado multiplica la amplitud x10 y la energía liberada x31.6 ($10^{1.5} \\approx 31.62$). Un sismo M7 libera ~1.000 veces más energía que un M5.',
      instrument: 'Sismómetros de banda ancha calibrados.'
    },
    intensity: {
      name: 'Intensidad Sísmica (Mercalli Modificada - MMI)',
      type: 'Medida Cualitativa y de Aceleración Local',
      property: 'Efectos destructivos, percepción de la población y aceleración del terreno en un lugar específico de la superficie.',
      valueType: 'MÚLTIPLES valores variables geográficamente (máxima en el epicentro, decreciente hacia la periferia).',
      scale: 'Escala de Mercalli Modificada (MMI) expresada en números romanos del I (no sentido) al XII (destrucción catastrófica total). Depende de la distancia focal, calidad del suelo (efecto de sitio/licuefacción) y tipo de construcción.',
      instrument: 'Acelerógrafos y encuestas macrosísmicas de daños estructurales.'
    }
  },

  quiz: [
    {
      id: 'eq1',
      question: '¿Cuál es la diferencia física exacta entre el Hipocentro y el Epicentro de un terremoto?',
      options: [
        'El hipocentro está en la atmósfera y el epicentro en el agua.',
        'El hipocentro es el foco subterráneo en la litosfera donde se inicia la ruptura de la falla, mientras que el epicentro es su proyección vertical ortogonal sobre la superficie terrestre.',
        'El hipocentro mide la intensidad y el epicentro mide la magnitud.',
        'Son términos idénticos que significan exactamente lo mismo.'
      ],
      correctIndex: 1,
      explanation: 'El hipocentro (o foco) es el punto interior de la corteza donde se produce la fractura y liberación de energía elástica; el epicentro es el punto de la superficie directamente encima del hipocentro.'
    },
    {
      id: 'eq2',
      question: '¿Por qué las ondas S (secundarias) no pueden propagarse a través del núcleo externo de la Tierra ni a través de masas de agua?',
      options: [
        'Porque viajan demasiado rápido y se evaporan.',
        'Porque son ondas de cizalla transversal que requieren rigidez elástica (módulo de cizalla μ > 0); los líquidos y fluidos no tienen rigidez de cizallamiento y no pueden sostener deformaciones transversales.',
        'Porque la temperatura del núcleo apaga su campo magnético.',
        'Porque la gravedad en el centro de la Tierra anula todas las ondas transversales.'
      ],
      correctIndex: 1,
      explanation: 'Los fluidos carecen de módulo de rigidez elástica al cizallamiento (μ = 0). Las ondas S, al ser ondas transversales de corte, no pueden viajar en fluidos, lo que permitió demostrar científicamente que el núcleo externo terrestre es líquido.'
    },
    {
      id: 'eq3',
      question: 'En un sismograma, ¿cuál es el orden cronológico de llegada de los distintos trenes de ondas?',
      options: [
        'Primero llegan las ondas superficiales, luego las S y finalmente las P.',
        'Primero arriban las ondas P (las más rápidas: 6–8 km/s), luego las ondas S (3.5–4.5 km/s) y finalmente las ondas superficiales (Rayleigh y Love, más lentas pero de máxima amplitud).',
        'Todas las ondas viajan a la velocidad de la luz y llegan exactamente en el mismo milisegundo.',
        'Las ondas de Love siempre llegan primero porque vuelan por el aire.'
      ],
      correctIndex: 1,
      explanation: 'Debido a sus diferentes velocidades elásticas en la roca, el sismógrafo registra primero las ondas compresionales P (primarias), tras un intervalo de tiempo llegan las ondas de cizalla S (secundarias), y por último las ondas superficiales de mayor amplitud.'
    },
    {
      id: 'eq4',
      question: '¿Cómo permite el intervalo de tiempo S - P (diferencia entre la llegada de la onda S y la onda P) localizar la distancia al epicentro?',
      options: [
        'Contando las réplicas posteriores durante una semana.',
        'A mayor distancia del sismo, mayor es el desfase temporal entre la rápida onda P y la más lenta onda S (las dromocrónicas permiten calcular la distancia exacta conociendo las velocidades del medio: D ≈ Δt · 8 km/s).',
        'Midiendo la temperatura de la roca al llegar la onda S.',
        'Calculando la altura de las montañas cercanas.'
      ],
      correctIndex: 1,
      explanation: 'Como la onda P viaja casi al doble de velocidad que la onda S, cuanto más lejos esté el epicentro de la estación sismológica, más tiempo tardará la onda S en alcanzarla tras la llegada de la P. Con tres estaciones se traza una triangulación exacta del epicentro.'
    },
    {
      id: 'eq5',
      question: '¿Por qué es un error científico común decir "un terremoto de intensidad 8.2 en la escala de Richter"?',
      options: [
        'Porque Richter solo medía terremotos en la Luna.',
        'Porque la escala de Richter (o magnitud de momento Mw) mide MAGNITUD (energía liberada única), mientras que la INTENSIDAD se mide con la escala de Mercalli (MMI, en números romanos del I al XII) y varía según el daño local y la distancia.',
        'Porque los terremotos no se pueden medir con números.',
        'Porque la intensidad siempre es un número negativo.'
      ],
      correctIndex: 1,
      explanation: 'La Magnitud es una propiedad intrínseca única del sismo (energía liberada en el foco, expresada en números arábigos decimales). La Intensidad (Mercalli, I-XII) mide el impacto destructivo local, variando de un barrio o ciudad a otro según el suelo y la distancia.'
    }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SEISMIC_DATA };
}
