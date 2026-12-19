/**
 * currents-data.js
 * Base de datos oceanográfica: corrientes superficiales cálidas y frías,
 * giros oceánicos, transporte de Ekman, efecto de Coriolis,
 * afloramiento de la Corriente de Humboldt y variaciones estacionales / ENSO.
 */

const CURRENTS_DATA = {
  currents: [
    {
      id: 'gulfstream',
      name: 'Corriente del Golfo (Gulf Stream)',
      type: 'warm',
      ocean: 'Océano Atlántico Norte',
      speed: '2.0 – 2.5 m/s (~9 km/h)',
      flowRate: '30 – 150 Sv (1 Sverdrup = 1.000.000 m³/s)',
      temperature: '25°C – 28°C en el Caribe; ~15°C en latitud media',
      description: 'Poderosa corriente cálida que transporta inmensas cantidades de energía térmica desde el Golfo de México hasta el Atlántico Norte y Europa occidental. Es responsable de que puertos europeos en latitudes de 50°–60° N (como Londres o Bergen) no se congelen en invierno, a diferencia de la misma latitud en Labrador o Siberia.'
    },
    {
      id: 'humboldt',
      name: 'Corriente de Humboldt (del Perú)',
      type: 'cold',
      ocean: 'Océano Pacífico Sur Oriental',
      speed: '0.2 – 0.5 m/s',
      flowRate: '12 – 15 Sv',
      temperature: '14°C – 18°C (anómalamente fría para su latitud subtropical)',
      description: 'Corriente fría subantártica que bordea Chile y Perú hacia el norte. Impulsada por vientos alisios y el transporte de Ekman mar adentro, genera el sistema de afloramiento costero más productivo del planeta, sustentando cerca del 18-20% de las capturas pesqueras marinas mundiales y modelando el clima árido del desierto de Atacama.'
    },
    {
      id: 'kuroshio',
      name: 'Corriente de Kuroshio (Marea Negra)',
      type: 'warm',
      ocean: 'Océano Pacífico Norte Occidental',
      speed: '1.5 – 2.0 m/s',
      flowRate: '50 – 65 Sv',
      temperature: '20°C – 26°C',
      description: 'El análogo pacífico de la Corriente del Golfo. Fluye hacia el norte a lo largo de las costas de Taiwán y Japón, transportando aguas cálidas y altamente salinas que moderan el clima japonés y alimentan sistemas de tifones tropicales.'
    },
    {
      id: 'benguela',
      name: 'Corriente de Benguela',
      type: 'cold',
      ocean: 'Océano Atlántico Sur Oriental',
      speed: '0.2 – 0.4 m/s',
      flowRate: '15 – 20 Sv',
      temperature: '10°C – 16°C',
      description: 'Corriente fría del extremo suroccidental africano (Sudáfrica y Namibia). Produce un intenso afloramiento de nutrientes que fertiliza el ecosistema marino y estabiliza la extrema aridez costera del desierto de Namib.'
    },
    {
      id: 'brazil',
      name: 'Corriente del Brasil',
      type: 'warm',
      ocean: 'Océano Atlántico Sur Occidental',
      speed: '0.5 – 1.0 m/s',
      flowRate: '10 – 15 Sv',
      temperature: '22°C – 26°C',
      description: 'Flujo cálido hacia el sur generado por la bifurcación de la Corriente Ecuatorial del Sur en el cabo de San Roque. Al converger con la corriente fría de Malvinas genera una zona frontal de mezcla de altísima riqueza biológica.'
    },
    {
      id: 'california',
      name: 'Corriente de California',
      type: 'cold',
      ocean: 'Océano Pacífico Norte Oriental',
      speed: '0.2 – 0.4 m/s',
      flowRate: '10 – 12 Sv',
      temperature: '12°C – 16°C',
      description: 'Aguas frías subárticas que descienden desde Columbia Británica hacia Baja California, amortiguando las temperaturas de la costa californiana y provocando las características nieblas costeras estivales de San Francisco.'
    },
    {
      id: 'canaries',
      name: 'Corriente de las Canarias',
      type: 'cold',
      ocean: 'Océano Atlántico Norte Oriental',
      speed: '0.1 – 0.3 m/s',
      flowRate: '10 – 15 Sv',
      temperature: '15°C – 20°C',
      description: 'Rama oriental del Giro del Atlántico Norte que fluye hacia el sur bordeando la península ibérica y el noroeste de África, contribuyendo a la estabilidad atmosférica del desierto del Sáhara.'
    },
    {
      id: 'antarctic_circumpolar',
      name: 'Corriente Circumpolar Antártica (Deriva del Viento del Oeste)',
      type: 'cold',
      ocean: 'Océano Austral (circumpolar)',
      speed: '0.2 – 1.0 m/s',
      flowRate: '130 – 150 Sv (la más caudalosa de la Tierra)',
      temperature: '-1°C – 4°C',
      description: 'Única corriente que circunnavega todo el globo terráqueo sin interrupción continental, conectando los océanos Atlántico, Pacífico e Índico. Aísla térmicamente a la Antártida, permitiendo la existencia de su colosal casquete glaciar.'
    },
    {
      id: 'labrador',
      name: 'Corriente de Labrador',
      type: 'cold',
      ocean: 'Océano Atlántico Noroccidental',
      speed: '0.3 – 0.6 m/s',
      flowRate: '8 – 11 Sv',
      temperature: '-1°C – 4°C',
      description: 'Corriente gélida que fluye hacia el sur desde el Ártico bordeando Terranova. Al chocar con la cálida Corriente del Golfo en los Grandes Bancos, genera densos bancos de niebla permanentes y transporta icebergs.'
    },
    {
      id: 'agulhas',
      name: 'Corriente de las Agujas (Agulhas)',
      type: 'warm',
      ocean: 'Océano Índico Suroccidental',
      speed: '2.0 m/s',
      flowRate: '70 – 95 Sv',
      temperature: '24°C – 28°C',
      description: 'Corriente de borde occidental estrecha y rápida que desciende por la costa oriental africana, retroflexionando en el cabo de las Agujas y arrojando anillos cálidos hacia el Atlántico Sur.'
    }
  ],

  gyres: [
    { name: 'Giro del Atlántico Norte', direction: 'Horario (Clockwise)', ocean: 'Atlántico', currents: ['Golfo', 'Atlántico Norte', 'Canarias', 'Ecuatorial Norte'] },
    { name: 'Giro del Atlántico Sur', direction: 'Antihorario (Counter-clockwise)', ocean: 'Atlántico', currents: ['Brasil', 'Atlántico Sur', 'Benguela', 'Ecuatorial Sur'] },
    { name: 'Giro del Pacífico Norte', direction: 'Horario (Clockwise)', ocean: 'Pacífico', currents: ['Kuroshio', 'Pacífico Norte', 'California', 'Ecuatorial Norte'] },
    { name: 'Giro del Pacífico Sur', direction: 'Antihorario (Counter-clockwise)', ocean: 'Pacífico', currents: ['Ecuatorial Sur', 'Australia Oriental', 'Deriva del Oeste', 'Humboldt'] },
    { name: 'Giro del Océano Índico', direction: 'Antihorario (Counter-clockwise)', ocean: 'Índico', currents: ['Ecuatorial Sur', 'Agujas', 'Deriva del Oeste', 'Australia Occidental'] }
  ],

  upwellingMechanisms: {
    title: 'Mecánica del Afloramiento Costero (Upwelling)',
    steps: [
      { step: 1, title: 'Vientos Alisios Paralelos a la Costa', desc: 'Vientos dominantes soplan hacia el ecuador a lo largo del litoral (hacia el norte en Chile y Perú).' },
      { step: 2, title: 'Transporte de Ekman hacia Mar Abierto', desc: 'Por efecto de Coriolis, el movimiento neto de la columna de agua se desvía 90° a la izquierda del viento en el Hemisferio Sur (hacia el oeste, alejándose de la costa).' },
      { step: 3, title: 'Divergencia y Succión Vertical', desc: 'El alejamiento de las aguas superficiales crea un déficit de masa de agua en la franja costera.' },
      { step: 4, title: 'Ascenso de Aguas Profundas Ricas en Nutrientes', desc: 'Aguas profundas (100–300 m) gélidas y cargadas de nitratos, fosfatos y silicatos ascienden a la zona fótica iluminada.' },
      { step: 5, title: 'Floración de Fitoplancton y Productividad', desc: 'La abundancia de luz y nutrientes desata una explosión fotosintética que alimenta al zooplancton, la anchoveta, aves guaneras y lobos marinos.' }
    ]
  },

  climateVariationsENSO: {
    title: 'Patrones Generales vs Variaciones Estacionales / ENSO',
    phases: [
      {
        name: 'Patrón General Neutro (Condiciones Normales)',
        desc: 'Vientos alisios vigorosos empujan las aguas cálidas superficiales hacia Indonesia y Australia (Piscina Cálida Occidental). En Sudamérica, la termoclina está muy cerca de la superficie (~20 m) y el afloramiento de Humboldt opera a pleno rendimiento, garantizando aguas frías, clima árido en la costa y pesca abundante.'
      },
      {
        name: 'El Niño (Fase Cálida Anómala)',
        desc: 'Los vientos alisios se debilitan o invierten. Ondas de Kelvin oceánicas transportan aguas cálidas hacia el este. La termoclina en Perú se hunde a más de 100 m de profundidad; el afloramiento solo recircula agua cálida sin nutrientes. Cesa la floración fitoplanctónica, colapsa la pesca de anchoveta y se producen lluvias catastróficas e inundaciones en el litoral desértico sudamericano.'
      },
      {
        name: 'La Niña (Fase Fría Extrema)',
        desc: 'Los vientos alisios se intensifican fuertemente. El afloramiento de Humboldt se vuelve hiperactivo, con anomalías térmicas negativas (aguas aún más frías que lo normal en la costa). Se refuerza la aridez en Perú y Chile y aumentan las lluvias en el Pacífico occidental.'
      }
    ]
  },

  quiz: [
    {
      id: 'ocq1',
      question: '¿Cuál es la causa primaria que pone en movimiento las corrientes oceánicas superficiales en el planeta?',
      options: [
        'La atracción gravitatoria de la Luna durante las mareas vivas.',
        'Los vientos dominantes planetarios (alisios y vientos del oeste) combinados con la rotación terrestre y el Efecto de Coriolis.',
        'La evaporación exclusiva en el ecuador que crea un vacío de agua.',
        'Las erupciones volcánicas submarinas en las dorsales oceánicas.'
      ],
      correctIndex: 1,
      explanation: 'Las corrientes superficiales son impulsadas por la fricción del viento sobre la superficie del mar (vientos alisios en los trópicos y westerlies en latitudes templadas), cuyos patrones son desviados por el Efecto de Coriolis formando los grandes giros oceánicos.'
    },
    {
      id: 'ocq2',
      question: '¿En qué sentido rotan los grandes giros subtropicales en el Hemisferio Norte y en el Hemisferio Sur?',
      options: [
        'En sentido horario en ambos hemisferios.',
        'En sentido horario en el Hemisferio Norte y antihorario en el Hemisferio Sur debido al Efecto de Coriolis.',
        'En sentido antihorario en el Hemisferio Norte y horario en el Hemisferio Sur.',
        'No rotan; se desplazan en línea recta de polo a polo.'
      ],
      correctIndex: 1,
      explanation: 'El Efecto de Coriolis desvía los fluidos hacia la derecha en el Hemisferio Norte (provocando giros en sentido horario) y hacia la izquierda en el Hemisferio Sur (provocando giros en sentido antihorario).'
    },
    {
      id: 'ocq3',
      question: '¿Por qué la Corriente de Humboldt hace que la costa de Perú y Chile sea extraordinariamente rica en recursos pesqueros?',
      options: [
        'Porque sus aguas son muy calientes y aceleran la reproducción de corales tropicales.',
        'Porque el transporte de Ekman empuja el agua superficial hacia mar abierto, provocando el afloramiento (upwelling) de aguas profundas frías cargadas de nitratos y fosfatos que alimentan al fitoplancton.',
        'Porque transporta peces desde el Océano Atlántico a través del Estrecho de Magallanes.',
        'Porque carece de depredadores marinos como tiburones y cetáceos.'
      ],
      correctIndex: 1,
      explanation: 'El afloramiento costero de Humboldt extrae aguas profundas ricas en nutrientes minerales que fertilizan la zona fótica marina, convirtiendo este ecosistema en el área pesquera más productiva del mundo.'
    },
    {
      id: 'ocq4',
      question: '¿Qué ocurre con la Corriente de Humboldt y el afloramiento costero durante el evento de El Niño (ENSO)?',
      options: [
        'El afloramiento se intensifica diez veces y el mar se congela.',
        'Los vientos alisios se debilitan, las aguas cálidas invaden la costa sudamericana, la termoclina se profundiza y el afloramiento de nutrientes colapsa.',
        'La corriente de Humboldt invierte su curso y fluye hacia la Antártida.',
        'No ocurre ningún cambio porque las corrientes oceánicas son inmunes a los vientos.'
      ],
      correctIndex: 1,
      explanation: 'Durante El Niño, el debilitamiento de los vientos alisios permite que la piscina cálida del Pacífico occidental avance hacia el este; la termoclina se hunde y las aguas profundas no logran fertilizar la superficie, colapsando la pesca y generando lluvias anómalas.'
    },
    {
      id: 'ocq5',
      question: '¿Qué función climática de escala planetaria cumple la Corriente del Golfo en el Océano Atlántico?',
      options: [
        'Enfría el Caribe provocando tormentas de nieve en México.',
        'Transporta colosales volúmenes de calor tropical hacia el Atlántico Norte y Europa, manteniendo inviernos templados en puertos como Londres o Bergen que estarían congelados por su latitud.',
        'Detiene el movimiento de rotación de la Tierra.',
        'Drena el agua del Océano Ártico hacia el mar Mediterráneo.'
      ],
      correctIndex: 1,
      explanation: 'La Corriente del Golfo transporta calor tropical hacia el noreste atlántico, liberando energía térmica que modera el clima europeo en 5° a 10° C respecto a latitudes equivalentes en Norteamérica o Asia.'
    }
  ]
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CURRENTS_DATA };
}
