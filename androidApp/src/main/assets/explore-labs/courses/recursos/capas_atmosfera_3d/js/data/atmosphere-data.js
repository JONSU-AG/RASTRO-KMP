/**
 * Base de Datos Científica - Capas de la Atmósfera Terrestre
 * Desarrollado por JOHJNA
 */

const ATMOSPHERE_DATA = {
  general: {
    title: 'Estructura Térmica y Dinámica de la Atmósfera',
    totalMass: '5.15 × 10¹⁸ kg (aproximadamente una millonésima de la masa de la Tierra)',
    compositionDryAir: [
      { gas: 'Nitrógeno (N₂)', formula: 'N₂', pct: '78.084%' },
      { gas: 'Oxígeno (O₂)', formula: 'O₂', pct: '20.946%' },
      { gas: 'Argón (Ar)', formula: 'Ar', pct: '0.934%' },
      { gas: 'Dióxido de Carbono (CO₂)', formula: 'CO₂', pct: '~0.042% (420 ppm)' },
      { gas: 'Vapor de Agua (H₂O)', formula: 'H₂O', pct: '0% a 4% (altamente variable)' }
    ],
    temperatureProfilePoints: [
      { altKm: 0, tempC: 15 },
      { altKm: 11, tempC: -56.5 },
      { altKm: 20, tempC: -56.5 },
      { altKm: 32, tempC: -44.5 },
      { altKm: 47, tempC: -2.5 },
      { altKm: 51, tempC: -2.5 },
      { altKm: 71, tempC: -58.5 },
      { altKm: 85, tempC: -86.5 },
      { altKm: 100, tempC: -73.0 },
      { altKm: 150, tempC: 600.0 },
      { altKm: 300, tempC: 1200.0 },
      { altKm: 500, tempC: 1500.0 }
    ]
  },

  layers: [
    {
      id: 'troposfera',
      name: 'Troposfera',
      rangeKm: '0 a 12 km (hasta 18 km en ecuador, 8 km en polos)',
      boundaryName: 'Tropopausa (transición difusa)',
      tempRange: '+15 °C en superficie a -56.5 °C en la tropopausa',
      pressureRange: '1,013 hPa a ~200 hPa',
      massPercentage: '75% a 80% de la masa total de la atmósfera',
      vaporPercentage: 'Más del 99% del vapor de agua y aerosoles planetarios',
      gradient: '-6.5 °C por cada 1,000 metros de altitud (gradiente adiabático medio)',
      description: 'Capa inferior en contacto directo con la corteza y los océanos donde se sustenta la vida. Caracterizada por una intensa convección y turbulencia vertical que origina casi todos los fenómenos meteorológicos: nubes, lluvias, vientos, tormentas y frentes.',
      phenomena: [
        'Biosfera y respiración de seres vivos.',
        'Fenómenos meteorológicos: nubes, lluvia, nieve y tormentas convectivas.',
        'Vuelos de aviación comercial de pasajeros (crucero en el techo a 10-12 km).',
        'Circulación global de células de Hadley, Ferrel y polares.'
      ],
      details: [
        { label: 'Altitud', value: '0 a ~12 km' },
        { label: 'Temperatura Base/Tope', value: '+15 °C a -56.5 °C' },
        { label: 'Presión en el Tope', value: '~200 hPa (20% de superficie)' },
        { label: 'Gradiente Térmico', value: '-6.5 °C / km (Disminuye con altura)' }
      ],
      keyFact: 'En la troposfera la temperatura disminuye de manera constante con la altitud debido a que la atmósfera se calienta desde abajo hacia arriba, mediante el calor irradiado por la superficie de la Tierra.'
    },

    {
      id: 'estratosfera',
      name: 'Estratosfera',
      rangeKm: '~12 a 50 km',
      boundaryName: 'Estratopausa (transición difusa)',
      tempRange: '-56.5 °C en la base a ~0 °C en la estratopausa (Inversión Térmica)',
      pressureRange: '~200 hPa a 1 hPa',
      massPercentage: '~19% de la masa total de la atmósfera',
      vaporPercentage: 'Prácticamente nulo (< 5 ppm); aire extremadamente seco',
      gradient: 'Inversión térmica positiva: la temperatura aumenta con la altura',
      description: 'Capa caracterizada por una estratificación horizontal estable sin corrientes ascendentes violentas. Alberga la vital Capa de Ozono (O₃) entre los 20 y 35 km, la cual absorbe la radiación ultravioleta nociva del Sol (UV-B y UV-C), liberando calor e invirtiendo el gradiente térmico.',
      phenomena: [
        'Capa de Ozono (O₃): escudo biológico que absorbe radiación solar ultravioleta.',
        'Globos meteorológicos sonda para muestreo atmosférico (hasta 35-40 km).',
        'Vuelos supersónicos de investigación y aviones de gran altitud (U-2, SR-71).',
        'Nubes estratosféricas polares (nacacaradas) en regiones polares durante el invierno.'
      ],
      details: [
        { label: 'Altitud', value: '12 a 50 km' },
        { label: 'Temperatura Base/Tope', value: '-56.5 °C a ~0 °C (Aumenta)' },
        { label: 'Pico de Ozono (O₃)', value: 'Máxima concentración a 25-30 km' },
        { label: 'Presión en el Tope', value: '~1 hPa (0.1% de superficie)' }
      ],
      keyFact: 'La estratosfera está "al revés" térmicamente comparada con la troposfera: el aire más caliente está arriba y el más frío abajo, lo que impide corrientes verticales y proporciona vuelos extremadamente estables y sin turbulencias.'
    },

    {
      id: 'mesosfera',
      name: 'Mesosfera',
      rangeKm: '50 a 85 km',
      boundaryName: 'Mesopausa (transición difusa)',
      tempRange: '0 °C en la base a -90 °C / -100 °C en la mesopausa (Punto más frío)',
      pressureRange: '1 hPa a 0.01 hPa',
      massPercentage: '< 1% de la masa total de la atmósfera',
      vaporPercentage: 'Cantidades ínfimas de vapor atrapadas en cristales de hielo',
      gradient: 'Disminución térmica acelerada con la altura',
      description: 'La capa intermedia y la más fría de toda la envoltura planetaria, alcanzando temperaturas de hasta -100 °C en la mesopausa. Su densidad es suficiente para que los meteoroides que entran a decenas de kilómetros por segundo colisionen con las moléculas de gas, desintegrándose por fricción y calor en estelas luminosas ("estrellas fugaces").',
      phenomena: [
        'Desintegración meteórica: fricción que incinera millones de meteoroides cada día.',
        'Nubes noctilucentes (nubes mesosféricas polares de hielo brillante en el crepúsculo).',
        'Emisión de airglow (quimioluminiscencia nocturna por recombinación atómica).',
        'Fenómenos luminosos transitorios (duendes rojos / red sprites y chorros azules).'
      ],
      details: [
        { label: 'Altitud', value: '50 a 85 km' },
        { label: 'Temperatura Mínima', value: '-90 °C a -100 °C (El lugar más frío de la Tierra)' },
        { label: 'Presión en el Tope', value: '0.01 hPa (Una cienmilésima de la superficie)' },
        { label: 'Fenómeno Visual', value: 'Meteoros, bólidos y estrellas fugaces' }
      ],
      keyFact: 'La mesosfera es apodada la "ignorosfera" por los científicos espaciales: es demasiado alta para que vuelen aviones o globos, pero demasiado baja para que un satélite artificial pueda orbitar sin quemarse de inmediato.'
    },

    {
      id: 'termosfera',
      name: 'Termosfera (e Ionosfera)',
      rangeKm: '85 a 600 km',
      boundaryName: 'Termopausa (transición difusa)',
      tempRange: '-90 °C en la base a +1,200 °C / +1,800 °C (Temperatura cinética)',
      pressureRange: '10⁻³ hPa a 10⁻⁸ hPa',
      massPercentage: '< 0.01% de la masa total de la atmósfera',
      vaporPercentage: 'Cero absoluto de vapor',
      gradient: 'Aumento drástico de temperatura cinética por fotoionización solar',
      description: 'Capa de baja densidad donde la radiación solar extrema (rayos X y ultravioleta lejano) ioniza directamente los átomos de oxígeno y nitrógeno. Esto genera la Ionosfera y eleva la temperatura cinética molecular por encima de 1,500 °C. Sin embargo, debido a la bajísima densidad de partículas, un termómetro macroscópico registraría frío helado al no haber colisiones térmicas suficientes.',
      phenomena: [
        'Auroras boreales y australes producidas por la colisión de viento solar y la magnetosfera.',
        'Órbita baja terrestre (LEO): trayectoria de la Estación Espacial Internacional (ISS a ~415 km).',
        'Capa ionizada reflectora de telecomunicaciones por radio de onda corta (HF).',
        'Expansión térmica diurna/nocturna de la atmósfera superior según la actividad solar.'
      ],
      details: [
        { label: 'Altitud', value: '85 a ~600 km' },
        { label: 'Temperatura Cinética', value: '+1,200 °C a +1,800 °C (Moléculas hiperactivas)' },
        { label: 'Densidad Molecular', value: 'Trillones de veces menor que al nivel del mar' },
        { label: 'Objetos en Órbita', value: 'Estación Espacial Internacional (ISS, 408-420 km)' }
      ],
      keyFact: 'Aunque la temperatura cinemática de las moléculas en la termosfera supera los 1,500 °C, si un astronauta sacara la mano al espacio sentiría frío gélido, ya que las moléculas están tan separadas entre sí que casi no transmiten calor por contacto.'
    },

    {
      id: 'exosfera',
      name: 'Exosfera',
      rangeKm: '600 a 10,000 km',
      boundaryName: 'Frontera difusa con el medio interplanetario',
      tempRange: 'Indefinida macroscópicamente (~constante molecular)',
      pressureRange: '< 10⁻¹⁰ hPa (Vacío espacial)',
      massPercentage: 'Insignificante en masa, pero de volumen astronómico',
      vaporPercentage: 'Cero; dominada exclusivamente por átomos de Hidrógeno y Helio',
      gradient: 'Frontera abierta sin límite físico definido con el viento solar',
      description: 'Región más externa donde la atmósfera se difumina imperceptiblemente en el vacío interplanetario. El libre camino medio de los átomos (la distancia que viaja una partícula antes de chocar con otra) es de cientos de kilómetros. Los átomos ligeros de hidrógeno y helio que superan la velocidad de escape (11.2 km/s) escapan gradualmente al espacio exterior.',
      phenomena: [
        'Geocorona: tenue nube esférica de átomos de hidrógeno iluminados por luz solar.',
        'Satélites meteorológicos, de navegación (GPS/Galileo a 20,200 km) y geoestacionarios (GEO a 35,786 km).',
        'Escape atmosférico gravitatorio ("escape de Jeans") de gases ligeros.',
        'Límite difuso sin frontera física nítida con el plasma interplanetario.'
      ],
      details: [
        { label: 'Altitud', value: '600 a ~10,000 km' },
        { label: 'Gases Dominantes', value: 'Hidrógeno (H) y Helio (He) atómicos' },
        { label: 'Libre Camino Medio', value: '> 100 km entre colisiones moleculares' },
        { label: 'Satélites Orbitales', value: 'Constelaciones GPS (20,200 km) y Geoestacionarios (35,786 km)' }
      ],
      keyFact: 'La atmósfera terrestre no tiene un borde final sólido. Técnicamente, la tenue geocorona de hidrógeno de la exosfera se extiende hasta 630,000 kilómetros en el espacio, ¡mucho más allá de la órbita de la Luna!'
    }
  ],

  objects: {
    avion_comercial: {
      id: 'avion_comercial',
      name: 'Avión Comercial de Pasajeros',
      layer: 'Troposfera Superior (~10 a 12 km)',
      description: 'Vuela en el límite superior de la troposfera para maximizar la eficiencia de combustible (menor resistencia del aire) y evitar las tormentas turbulentas más severas de baja altitud.'
    },
    capa_ozono: {
      id: 'capa_ozono',
      name: 'Capa de Ozono (O₃)',
      layer: 'Estratosfera (~20 a 35 km)',
      description: 'Absorbe entre el 97% y el 99% de la radiación solar ultravioleta de alta frecuencia (UV-B y UV-C), protegiendo el ADN celular de toda la biósfera terrestre.'
    },
    globo_estratosferico: {
      id: 'globo_estratosferico',
      name: 'Globo Meteorológico / Estratosférico',
      layer: 'Estratosfera Media (~30 a 40 km)',
      description: 'Globo de helio/hidrógeno inflado con látex que asciende transportando radiosondas para medir presión, temperatura, humedad y vientos estratosféricos.'
    },
    meteoro: {
      id: 'meteoro',
      name: 'Meteoroide / Estrella Fugaz',
      layer: 'Mesosfera (~65 a 85 km)',
      description: 'Fragmento de roca espacial o polvo cometario que viaja a entre 11 y 72 km/s. La compresión ram del aire mesosférico calienta el gas circundante a más de 1,600 °C vaporizando la roca en una estela luminosa.'
    },
    aurora_boreal: {
      id: 'aurora_boreal',
      name: 'Aurora Polar (Boreal y Austral)',
      layer: 'Termosfera e Ionosfera (~100 a 300 km)',
      description: 'Partículas cargadas del viento solar canalizadas por el campo magnético terrestre colisionan con átomos de oxígeno (luz verde y roja) y nitrógeno (luz azul y violeta).'
    },
    estacion_espacial: {
      id: 'estacion_espacial',
      name: 'Estación Espacial Internacional (ISS)',
      layer: 'Termosfera Media (~408 a 420 km)',
      description: 'Laboratorio orbital tripulado que viaja a 27,600 km/h (da una vuelta a la Tierra cada 92 minutos). Aunque orbita en la termosfera, el rozamiento residual aún requiere reimpulsos periódicos.'
    },
    satelite_geo: {
      id: 'satelite_geo',
      name: 'Satélite de Telecomunicaciones',
      layer: 'Exosfera (~2,000 a 35,786 km)',
      description: 'Satélites de observación, navegación (GPS) y telecomunicaciones geoestacionarias en condiciones de vacío espacial interplanetario casi absoluto.'
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ATMOSPHERE_DATA;
}
