/**
 * Base de Datos Científica - Ciclo Hidrológico del Agua 3D
 * Desarrollado por JOHJNA
 */

const WATER_CYCLE_DATA = {
  general: {
    title: 'Ciclo Hidrológico Global',
    totalWaterEarth: '1,386 millones de km³',
    solarEnergyPower: 'Aproximadamente el 23% de toda la radiación solar incidente impulsa el ciclo del agua.',
    distribution: [
      { category: 'Océanos y Mares', percentage: '96.5%', type: 'Agua Salada' },
      { category: 'Glaciares y Casquetes Polares', percentage: '68.7% del agua dulce', type: 'Agua Dulce Sólida' },
      { category: 'Acuíferos Subterráneos', percentage: '30.1% del agua dulce', type: 'Agua Dulce Líquida' },
      { category: 'Lagos, Ríos y Humedad del Suelo', percentage: '1.2% del agua dulce', type: 'Agua Dulce Superficial' }
    ]
  },

  processes: {
    evaporacion: {
      id: 'evaporacion',
      name: 'Evaporación',
      subtitle: 'Transformación de agua líquida en vapor impulsada por energía solar',
      mechanism: 'Líquido → Gas (Requiere calor latente de vaporización: ~2.45 × 10⁶ J/kg)',
      functions: [
        'La radiación solar calienta la superficie de los océanos, lagos y ríos, suministrando energía cinética a las moléculas de H₂O para vencer la tensión superficial.',
        'Aproximadamente el 86% de toda la evaporación global se origina en los océanos del planeta.',
        'Purifica naturalmente el agua: las sales minerales, solutos y sedimentos quedan en el océano, elevándose únicamente vapor de agua dulce puro.'
      ],
      details: [
        { label: 'Origen Principal', value: 'Océanos cálidos (86%) y cuerpos de agua dulce (14%)' },
        { label: 'Volumen Anual', value: '~434,000 km³ evaporados desde los océanos cada año' },
        { label: 'Energía Requerida', value: '2,260 kJ por cada kilogramo de agua evaporada' },
        { label: 'Papel Termodinámico', value: 'Regulación térmica global y transporte de calor hacia latitudes altas' }
      ],
      keyFact: 'La evaporación oceánica actúa como el gigantesco sistema de desalinización y enfriamiento natural de la Tierra.'
    },

    transpiracion: {
      id: 'transpiracion',
      name: 'Transpiración (Evapotranspiración)',
      subtitle: 'Liberación de vapor de agua por la cubierta vegetal',
      mechanism: 'Absorción radicular → Transporte por xilema → Emisión estomática a la atmósfera',
      functions: [
        'Las raíces de árboles y plantas absorben agua líquida con nutrientes disueltos desde el suelo.',
        'Menos del 5% del agua absorbida se retiene en los tejidos para fotosíntesis; más del 95% se transfiere a la atmósfera como vapor a través de los estomas microscópicos de las hojas.',
        'En los continentes, la evapotranspiración (evaporación del suelo + transpiración vegetal) representa el aporte dominante de humedad atmosférica continental.'
      ],
      details: [
        { label: 'Órgano Emisor', value: 'Estomas de las hojas regulados por células oclusivas' },
        { label: 'Aporte Continental', value: '~10% de toda la humedad atmosférica terrestre' },
        { label: 'Ejemplo Ecológico', value: 'Un roble maduro puede transpirar más de 150,000 litros de agua al año' },
        { label: 'Fenómeno Regional', value: 'Ríos voladores en la cuenca del Amazonas' }
      ],
      keyFact: 'La selva amazónica produce sus propios "ríos voladores": corrientes aéreas de vapor de agua transpirado que transportan más agua que el propio río Amazonas en superficie.'
    },

    condensacion: {
      id: 'condensacion',
      name: 'Condensación',
      subtitle: 'Formación de gotas microscópicas de nubes y nieblas',
      mechanism: 'Gas → Líquido (Liberación de calor latente hacia la atmósfera circundante)',
      functions: [
        'A medida que el aire húmedo y cálido asciende, se expande y enfría adiabáticamente por la menor presión barométrica en altitud.',
        'Al alcanzar el punto de rocío (100% de humedad relativa), el vapor se condensa alrededor de núcleos de condensación microscópicos (aerosoles salinos marinos, polvo mineral o polen).',
        'Origina las nubes (cumulonimbus, estratos, cirros) y la niebla, liberando enormes cantidades de calor latente que alimentan tormentas y ciclones.'
      ],
      details: [
        { label: 'Condición Física', value: 'Alcanzar el punto de rocío y presencia de núcleos de condensación' },
        { label: 'Tamaño de Gotitas', value: '10 a 20 micrómetros (0.01 a 0.02 mm de diámetro)' },
        { label: 'Liberación Térmica', value: 'Calor latente liberado impulsa la convección atmosférica' },
        { label: 'Forma Visible', value: 'Nubes cumuliformes, estratiformes y cirriformes' }
      ],
      keyFact: 'Una nube cúmulo típica de tamaño mediano contiene aproximadamente 500 toneladas métricas de agua líquida suspendida por corrientes de aire ascendente.'
    },

    precipitacion: {
      id: 'precipitacion',
      name: 'Precipitación',
      subtitle: 'Retorno de agua líquida o sólida a la superficie terrestre',
      mechanism: 'Gravedad > Fuerza de sustentación aerodinámica de las corrientes ascendentes',
      functions: [
        'Las diminutas gotitas de agua de la nube colisionan y coalescen entre sí millones de veces, aumentando su masa hasta que el peso vence la resistencia del aire.',
        'Se manifiesta en diversas formas según el perfil térmico vertical: lluvia líquida, llovizna, nieve (cristales hexagonales de hielo), granizo o aguanieve.',
        'Aproximadamente el 78% de la precipitación global cae directamente sobre los océanos y el 22% sobre las masas continentales.'
      ],
      details: [
        { label: 'Mecanismo de Crecimiento', value: 'Coalescencia y proceso de Bergeron-Findeisen (hielo-vapor)' },
        { label: 'Tipos Principales', value: 'Lluvia, nieve en cumbres montañosas, granizo y rocío' },
        { label: 'Velocidad Terminal', value: '1 a 9 m/s para gotas de lluvia de 0.5 a 5 mm' },
        { label: 'Volumen Global', value: '~505,000 km³ de agua precipitada anualmente' }
      ],
      keyFact: 'Se necesitan aproximadamente un millón de gotitas de nube microscópicas unidas para formar una sola gota de lluvia común de 2 milímetros.'
    },

    infiltracion: {
      id: 'infiltracion',
      name: 'Infiltración y Percolación',
      subtitle: 'Penetración y filtración del agua hacia el subsuelo',
      mechanism: 'Gravedad + Fuerzas capilares a través de poros y fracturas del suelo',
      functions: [
        'Proceso por el cual el agua precipitada que llega al terreno empapa la superficie y penetra verticalmente en el perfil edáfico.',
        'La percolación profunda transporta el agua a través de la zona no saturada (vadosa) hasta alcanzar la zona freática saturada.',
        'Recarga los acuíferos subterráneos, almacena agua a largo plazo y permite la purificación natural del agua mediante filtración a través de arenas y gravas.'
      ],
      details: [
        { label: 'Factores Reguladores', value: 'Permeabilidad del suelo, pendiente, cobertura vegetal y saturación previa' },
        { label: 'Zona Destino', value: 'Acuíferos libres y confinados en el basamento rocoso' },
        { label: 'Velocidad de Flujo', value: 'Desde centímetros por día hasta varios metros por año' },
        { label: 'Límite Superior', value: 'Nivel freático (Water table)' }
      ],
      keyFact: 'Más del 30% de toda el agua dulce del planeta se encuentra oculta bajo nuestros pies en acuíferos subterráneos, constituyendo la principal fuente de agua potable para más de 2,000 millones de personas.'
    },

    escorrentia: {
      id: 'escorrentia',
      name: 'Escorrentía Superficial',
      subtitle: 'Flujo de agua superficial hacia valles, ríos y océanos',
      mechanism: 'Flujo por gradiente gravitatorio cuando la tasa de precipitación supera la infiltración',
      functions: [
        'El agua de lluvia y el deshielo de glaciares que no logra infiltrarse en el suelo drena superficialmente por gravedad.',
        'Se organiza en arroyos de cabecera, torrentes de montaña y ríos principales que forman cuencas hidrográficas.',
        'Modela el paisaje mediante erosión de cañones y valles fluviales, transportando sedimentos y nutrientes minerales esenciales hacia los ecosistemas marinos.'
      ],
      details: [
        { label: 'Causa Hidrológica', value: 'Saturación del suelo o superación de la capacidad de infiltración' },
        { label: 'Morfología Asociada', value: 'Red dendrítica de ríos, deltas, estuarios y meandros' },
        { label: 'Caudal de Retorno', value: 'Devuelve cerca de 40,000 km³ de agua al océano anualmente' },
        { label: 'Erosión Geológica', value: 'Transporte de sedimentos clásticos y sales disueltas' }
      ],
      keyFact: 'La escorrentía transporta las sales minerales erosionadas de las rocas terrestres hacia los océanos, explicando por qué el mar es salado tras miles de millones de años de ciclo hidrológico.'
    },

    almacenamiento: {
      id: 'almacenamiento',
      name: 'Almacenamiento Hidrológico (Reservorios)',
      subtitle: 'Retención de agua en reservorios superficiales y subterráneos',
      mechanism: 'Depósito continuo con tiempos de residencia variables (días a milenios)',
      functions: [
        'Océanos: Contienen el 96.5% del agua global con un tiempo medio de residencia de ~3,000 años.',
        'Glaciares y Nieve: Reservorio criosférico con tiempo de residencia de décadas a cientos de miles de años.',
        'Acuíferos Subterráneos: Reservorio freático que suministra flujo base constante a ríos y humedales incluso durante sequías prolongadas.',
        'Lagos y Ríos: Reservorios de agua dulce superficial de renovación rápida (días a semanas).'
      ],
      details: [
        { label: 'Tiempo Residencia Océano', value: '~3,000 a 4,000 años' },
        { label: 'Tiempo Residencia Glaciares', value: '10 a 100,000 años' },
        { label: 'Tiempo Residencia Atmósfera', value: 'Apenas 9 días (rápido reciclaje continuo)' },
        { label: 'Tiempo Residencia Acuíferos', value: 'Semanas a miles de años (aguas fósiles)' }
      ],
      keyFact: 'El agua que bebes hoy estuvo en la Tierra en la era de los dinosaurios; es exactamente la misma masa de agua que lleva reciclándose más de 4,000 millones de años.'
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = WATER_CYCLE_DATA;
}
