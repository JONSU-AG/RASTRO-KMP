/**
 * Base de Datos Científica de la Estructura Interna de la Tierra
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

const EARTH_DATA = {
  layers: {
    corteza: {
      id: 'corteza',
      name: 'Corteza Terrestre',
      subtitle: 'Capa superficial rocosa rígida (Continental y Oceánica)',
      depth: '0 a 70 km (media de 35 km continental, 7 km oceánica)',
      thickness: '5 a 70 km (<1% del volumen de la Tierra)',
      physicalState: 'Sólido rígido y quebradizo',
      temperature: 'Superficie hasta ~400 °C en la base',
      pressure: '1 atm en superficie hasta ~1 GPa en la base',
      composition: 'Silicatos de aluminio (corteza continental granítica / SIAL) y silicatos de magnesio (corteza oceánica basáltica / SIMA)',
      description: 'La piel exterior más delgada de la geosfera donde se desarrolla la biosfera y los ciclos geológicos superficiales. Está dividida dinámicamente en placas litosféricas rígidas que flotan sobre el manto superior.',
      seismicBehavior: 'Ondas P viajan a ~6.0 km/s; ondas S a ~3.5 km/s. Sufre un incremento brusco en la discontinuidad de Mohorovičić.',
      keyFact: 'Aunque sobre la corteza continental habitamos todos los seres terrestres, representa menos del 1% del volumen total del planeta: equivale a la cáscara de una manzana.'
    },

    litosfera: {
      id: 'litosfera',
      name: 'Litosfera',
      subtitle: 'Capa mecánica externa rígida fragmentada en placas tectónicas',
      depth: '0 a 100 - 150 km',
      thickness: '100 km promedio',
      physicalState: 'Sólido elástico quebradizo',
      temperature: '0 a 1,200 °C',
      pressure: 'Hasta ~3 GPa',
      composition: 'Comprende la corteza total más la porción superior rígida del manto (manto litosférico)',
      description: 'Unidad mecánica fundamental de la tectónica de placas. Su comportamiento rígido hace que se fracture formando fallas, sismos y fosas oceánicas bajo esfuerzos tectónicos.',
      seismicBehavior: 'Transmisión eficiente de ondas elásticas de alta frecuencia sin atenuación plástica.',
      keyFact: 'Las placas tectónicas no son solo de corteza, sino bloques litosféricos enteros de 100 km de espesor que se desplazan sobre la astenosfera caliente.'
    },

    astenosfera: {
      id: 'astenosfera',
      name: 'Astenosfera (Manto Superior Dúctil)',
      subtitle: 'Zona de baja velocidad sísmica y comportamiento plástico',
      depth: '100 a 350 - 410 km',
      thickness: '~250 km',
      physicalState: 'Sólido plástico deformable con 1-2% de fusión parcial',
      temperature: '1,300 a 1,600 °C',
      pressure: '3 a 14 GPa',
      composition: 'Peridotita de olivino, piroxeno y granate sometida a alta presión',
      description: 'Capa viscosa y deformable del manto superior sobre la cual se deslizan horizontalmente las placas litosféricas. Las lentas corrientes de convección térmica en su interior transportan el calor interno del planeta.',
      seismicBehavior: 'Zona de Baja Velocidad (ZBV): ligera desaceleración de las ondas sísmicas P y S debido a la plasticidad y fusión parcial intergranular.',
      keyFact: 'A pesar de fluir y tener corrientes de convección, la astenosfera es sólida en más de un 98%; su comportamiento fluido solo se manifiesta en escalas de millones de años.'
    },

    manto: {
      id: 'manto',
      name: 'Manto Terrestre (Superior e Inferior)',
      subtitle: 'La mayor capa por volumen y masa de la Tierra (Mesosfera profunda)',
      depth: '35 a 2,890 km',
      thickness: '~2,855 km (84% del volumen y 67% de la masa del planeta)',
      physicalState: 'Sólido rocoso plástico a altas presiones',
      temperature: '1,000 °C (tope) a 3,700 °C (base en la capa D")',
      pressure: '1 GPa a 136 GPa en el límite con el núcleo',
      composition: 'Silicatos ferro-magnésicos densos: bridgmanita (MgSiO₃), periclasa y peridotita',
      description: 'Capa rocosa colosal que se extiende desde la discontinuidad de Moho hasta la discontinuidad de Gutenberg. La circulación convectiva lenta del manto actúa como el motor térmico principal de la deriva continental y el vulcanismo de punto caliente.',
      seismicBehavior: 'Velocidad de ondas P asciende de 8 a 13.7 km/s; ondas S de 4.5 a 7.3 km/s debido al aumento de densidad y rigidez con la profundidad.',
      keyFact: 'En la base del manto inferior (capa D", a 2,900 km) se originan las colosales plumas térmicas ascendentes que alimentan los supervolcanes y los puntos calientes de Hawái e Islandia.'
    },

    discontinuidad_moho: {
      id: 'discontinuidad_moho',
      name: 'Discontinuidad de Mohorovičić (Moho)',
      subtitle: 'Frontera composicional entre la corteza y el manto terrestre',
      depth: '5 a 10 km bajo océanos, 30 a 70 km bajo continentes',
      thickness: 'Transición estrecha de 0.2 a 3 km',
      physicalState: 'Límite sismológico y petrológico',
      temperature: '400 a 700 °C',
      pressure: '1 a 2 GPa',
      composition: 'Cambio de rocas basálticas/graníticas a peridotitas ultrabásicas',
      description: 'Descubierta en 1909 por el sismólogo croata Andrija Mohorovičić al observar una duplicación de ondas sísmicas refractadas en sismos someros.',
      seismicBehavior: 'Salto repentino en la velocidad de las ondas P de ~6.5 km/s a >8.0 km/s.',
      keyFact: 'El proyecto soviético del Pozo Superprofundo de Kola intentó alcanzar el Moho perforando más de 12,262 metros en la corteza continental durante dos décadas.'
    },

    discontinuidad_gutenberg: {
      id: 'discontinuidad_gutenberg',
      name: 'Discontinuidad de Gutenberg (Límite Manto-Núcleo)',
      subtitle: 'Frontera física y química más drástica del interior terrestre',
      depth: '2,890 km',
      thickness: 'Transición abrupta (<5 km)',
      physicalState: 'Límite entre silicatos sólidos del manto y aleación metálica líquida del núcleo',
      temperature: 'Aproximadamente 3,800 a 4,000 °C',
      pressure: '~136 GPa (1.36 millones de atmósferas)',
      composition: 'Paso de manto rocoso (Mg-Fe-Si-O) a hierro-níquel metálico fundido',
      description: 'Identificada en 1914 por Beno Gutenberg. Provoca una gigantesca "zona de sombra" sísmica para las ondas sísmicas superficiales.',
      seismicBehavior: 'Las ondas transversales S caen bruscamente a velocidad CERO (no se propagan en líquidos) y las ondas P sufren una fuerte refracción y caída de 13.7 a 8.1 km/s.',
      keyFact: 'La anulación de las ondas S a los 2,900 km de profundidad fue la prueba física concluyente de que el núcleo externo de la Tierra es un líquido fundido.'
    },

    nucleo_externo: {
      id: 'nucleo_externo',
      name: 'Núcleo Externo',
      subtitle: 'Capa metálica líquida generadora del campo magnético (Geodinamo)',
      depth: '2,890 a 5,150 km',
      thickness: '~2,260 km (30% de la masa terrestre)',
      physicalState: 'Líquido metálico de baja viscosidad (similar al agua a alta presión)',
      temperature: '4,000 °C a 5,500 °C',
      pressure: '136 GPa a 330 GPa (1.36 a 3.3 millones de atmósferas)',
      composition: '85% Hierro, 5% Níquel, 10% elementos ligeros (Azufre, Oxígeno, Silicio)',
      description: 'Masa metálica líquida en constante ebullición convectiva combinada con la rotación de Coriolis de la Tierra. Este movimiento de metal conductor genera las corrientes eléctricas que originan el campo magnético terrestre (efecto dínamo auto-sustentado).',
      seismicBehavior: 'Velocidad de ondas P aumenta de 8.1 a 10.3 km/s. Las ondas S no pueden transmitirse a través de él.',
      keyFact: 'Sin el núcleo externo líquido y su geodinamo, la Tierra no tendría magnetosfera protectora y el viento solar habría barrido la atmósfera y los océanos, esterilizando la vida como en Marte.'
    },

    discontinuidad_lehmann: {
      id: 'discontinuidad_lehmann',
      name: 'Discontinuidad de Lehmann',
      subtitle: 'Frontera de transición de fase líquida a sólida en el núcleo',
      depth: '5,150 km',
      thickness: 'Transición de cristalización metálica (~100 km)',
      physicalState: 'Límite líquido-sólido',
      temperature: 'Aproximadamente 5,500 °C',
      pressure: '~330 GPa',
      composition: 'Separación dendrítica de hierro puro en fase sólida',
      description: 'Descubierta en 1936 por la sismóloga danesa Inge Lehmann al analizar ondas sísmicas P débiles reflejadas que cruzaban el centro de la zona de sombra.',
      seismicBehavior: 'Las ondas P aumentan abruptamente su velocidad de 10.3 a 11.2 km/s y se detectan nuevamente ondas S convertidas en el núcleo interno sólido.',
      keyFact: 'Inge Lehmann demostró que la Tierra tenía un "núcleo dentro del núcleo" trabajando con registros sismográficos en papel y cálculos matemáticos a mano.'
    },

    nucleo_interno: {
      id: 'nucleo_interno',
      name: 'Núcleo Interno',
      subtitle: 'Esfera central sólida de hierro-níquel a temperatura similar al Sol',
      depth: '5,150 km al centro de la Tierra (6,371 km)',
      thickness: 'Radio de 1,220 km (70% del radio de la Luna)',
      physicalState: 'Sólido metálico cristalino (red hexagonal compacta hcp)',
      temperature: '5,500 °C a 6,000 °C (tan caliente como la fotosfera solar)',
      pressure: '330 GPa a 364 GPa (3.6 millones de veces la presión atmosférica)',
      composition: 'Aleación cristalina de 96% Hierro y 4% Níquel con trazas de metales pesados (Au, Pt)',
      description: 'El corazón hiperdenso del planeta. A pesar de encontrarse a temperaturas superiores al punto de fusión normal del hierro, la inconcebible presión colosal del peso de toda la Tierra fuerza a los átomos de hierro a permanecer solidificados en una estructura cristalina ultra-compacta.',
      seismicBehavior: 'Ondas P viajan a ~11.2 km/s y reaparecen ondas S refractadas a ~3.7 km/s (confirmando su estado sólido). Presenta anisotropía sísmica (viajan más rápido en dirección norte-sur).',
      keyFact: 'El núcleo interno crece lentamente unos 0.5 a 1 milímetro cada año a medida que el planeta se enfría y el hierro líquido del núcleo externo cristaliza sobre su superficie.'
    }
  }
};

if (typeof window !== 'undefined') {
  window.EARTH_DATA = EARTH_DATA;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EARTH_DATA;
}
