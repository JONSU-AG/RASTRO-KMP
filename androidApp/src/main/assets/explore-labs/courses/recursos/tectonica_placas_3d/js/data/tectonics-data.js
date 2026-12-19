/**
 * Base de Datos Científica de Tectónica de Placas
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

const TECTONICS_DATA = {
  boundaries: [
    {
      id: 'convergent',
      name: 'Límite Convergente (Subducción y Orogénesis)',
      motion: 'Convergencia y Destrucción de Litosfera (→ ←)',
      geology: 'Fosa abisal, cordillera montañosa y arco volcánico continental',
      seismicity: 'Megasismos someros a profundos (hasta 700 km en plano de Benioff)',
      volcanism: 'Vulcanismo explosivo andesítico/dacítico de arco',
      examples: 'Cordillera de los Andes (Placa de Nazca bajo Sudamericana), Islas de Japón',
      description: 'La placa litosférica oceánica más densa se subduce bajo la placa continental más ligera. El agua atrapada en los sedimentos oceánicos reduce el punto de fusión del manto superior, generando magma que asciende y forma volcanes y altas cordilleras.',
      keyFact: 'Todos los terremotos de magnitud superior a 9.0 registrados en la historia humana han ocurrido en zonas de subducción de límites convergentes.'
    },
    {
      id: 'divergent',
      name: 'Límite Divergente (Dorsal Centro-Oceánica)',
      motion: 'Separación y Creación de Nueva Corteza (← →)',
      geology: 'Dorsal submarina, valle de rift central y fallas normales',
      seismicity: 'Sismos frecuentes y someros de baja a moderada magnitud',
      volcanism: 'Vulcanismo basáltico submarino efusivo (lavas almohadilladas)',
      examples: 'Dorsal Mesoatlántica, Rift de África Oriental, Dorsal del Pacífico Oriental',
      description: 'Dos placas se separan impulsadas por corrientes ascendentes del manto. La descompresión produce la fusión parcial de peridotitas, emergiendo magma basáltico que solidifica continuamente en el rift central, renovando los fondos oceánicos.',
      keyFact: 'La red mundial de dorsales oceánicas submarinas mide más de 65,000 kilómetros de longitud, constituyendo la cadena montañosa continua más larga del planeta Tierra.'
    },
    {
      id: 'transform',
      name: 'Límite Transformante (Falla de Desgarre)',
      motion: 'Deslizamiento Lateral Conservativo (⇄)',
      geology: 'Zona de cizalla, valles de falla lineales y escarpes laterales',
      seismicity: 'Sismos superficiales de alta energía destructiva',
      volcanism: 'Prácticamente nulo (no hay ascenso ni fusión de manto)',
      examples: 'Falla de San Andrés (California), Falla del Norte de Anatolia (Turquía)',
      description: 'Dos placas se deslizan horizontalmente una junto a la otra a lo largo de una falla de desgarre. Al no haber compresión vertical ni apertura, no se crea ni destruye litosfera, pero la fricción acumula inmensas deformaciones elásticas que se liberan en terremotos destructivos.',
      keyFact: 'En la falla de San Andrés, la Placa del Pacífico se desplaza hacia el noroeste unos 3 a 5 centímetros cada año respecto a la Placa Norteamericana, la misma velocidad a la que crecen las uñas humanas.'
    }
  ],

  structures: {
    placa_oceanica: {
      id: 'placa_oceanica',
      name: 'Placa Litosférica Oceánica',
      subtitle: 'Litosfera delgada, densa y fría (~3.0 g/cm³)',
      thickness: '5 a 10 km de corteza basáltica + 60 a 90 km de manto litosférico',
      composition: 'Basaltos en superficie, diques gabroides y peridotitas serpentinizadas en la base',
      functions: [
        'Formar los fondos marinos de las cuencas oceánicas mundiales.',
        'Enfriarse y densificarse con la edad hasta volverse gravitatoriamente inestable y subducir.',
        'Transportar agua ligada en minerales hidratados hacia las profundidades del manto.'
      ],
      details: [
        { label: 'Densidad Media', value: '3.0 g/cm³ (más pesada que la continental)' },
        { label: 'Edad Máxima', value: '~200 millones de años (se recicla constantemente)' },
        { label: 'Roca Predominante', value: 'Basalto y Gabro' }
      ],
      keyFact: 'No existe corteza oceánica en los océanos actuales con más de 200 millones de años: toda acaba reciclándose en las zonas de subducción.'
    },

    placa_continental: {
      id: 'placa_continental',
      name: 'Placa Litosférica Continental',
      subtitle: 'Litosfera gruesa, boyante y ligera (~2.7 g/cm³)',
      thickness: '30 a 70 km de corteza + manto litosférico (hasta 200 km en cratones)',
      composition: 'Rocas félsicas ricas en sílice y aluminio (granitos, gneises, andesitas)',
      functions: [
        'Sustentar las masas emergidas terrestres y plataformas continentales.',
        'Resistir la subducción debido a su baja densidad (flotabilidad isostática).',
        'Preservar el registro geológico de miles de millones de años de historia terrestre.'
      ],
      details: [
        { label: 'Densidad Media', value: '2.7 g/cm³ (muy ligera, no subduce)' },
        { label: 'Edad Máxima', value: 'Hasta 4,000 millones de años (cratón de Acasta)' },
        { label: 'Roca Predominante', value: 'Granito y rocas metamórficas félsicas' }
      ],
      keyFact: 'Al ser demasiado boyante para hundirse en el manto, la corteza continental actúa como una "balsa geológica" perpetua que acumula orógenos y fósiles de eras remotas.'
    },

    zona_subduccion: {
      id: 'zona_subduccion',
      name: 'Zona de Subducción y Plano de Benioff',
      subtitle: 'Plano inclinado donde la losa oceánica penetra en el manto',
      thickness: 'Zona de cizalla de varios kilómetros de espesor',
      composition: 'Losa oceánica fría hidratada hundiéndose en peridotita astenosférica',
      functions: [
        'Reciclaje de litosfera hacia el manto profundo.',
        'Fricción mecánica colosal que bloquea la interfase hasta romperse en megaterremotos.',
        'Liberación de fluidos supercríticos (H₂O) que inducen la fusión parcial del manto superior.'
      ],
      details: [
        { label: 'Ángulo de Inclinación', value: 'Desde 15° (subducción plana) hasta 80° (subducción empinada)' },
        { label: 'Profundidad de Sismos', value: 'De 0 a 700 km (tope térmico de ruptura elástica)' },
        { label: 'Mecanismo Térmico', value: 'Tirón de losa (Slab Pull), principal motor de la tectónica' }
      ],
      keyFact: 'El "tirón de losa" (el peso de la placa fría y densa hundiéndose por gravedad) es la fuerza motriz principal que arrastra a todas las placas tectónicas sobre la superficie terrestre.'
    },

    fosa_oceanica: {
      id: 'fosa_oceanica',
      name: 'Fosa Oceánica Abisal',
      subtitle: 'Trinchera submarina ultraprofunda en el punto de flexión de la placa',
      thickness: 'Valles de 50 a 100 km de ancho y miles de km de longitud',
      composition: 'Fondos abisales con sedimentos turbidíticos y cuña de acreción',
      functions: [
        'Constituir las mayores profundidades batimétricas de la hidrosfera.',
        'Punto de entrada geométrica de la placa subducente.',
        'Acumulación y raspado de sedimentos en prismas de acreción.'
      ],
      details: [
        { label: 'Profundidad Máxima', value: '10,994 metros en la Fosa de las Marianas (Abismo Challenger)' },
        { label: 'Presión Hidrostática', value: '>1,100 atmósferas en el fondo' },
        { label: 'Morfología', value: 'Perfil en V asimétrico con pendiente más abrupta hacia el continente' }
      ],
      keyFact: 'Si colocáramos el Monte Everest (8,848 m) en el fondo de la Fosa de las Marianas, su cima aún quedaría sumergida a más de 2 kilómetros bajo la superficie del mar.'
    },

    arco_volcanico: {
      id: 'arco_volcanico',
      name: 'Arco Volcánico y Cámara Magmática',
      subtitle: 'Edificios volcánicos continentales o arcos de islas',
      thickness: 'Volcanes cónicos de 2,000 a 6,000 m de altitud',
      composition: 'Magmas calcoalcalinos ricos en sílice, gases disueltos y vapor de agua',
      functions: [
        'Evacuar el magma generado por la fusión inducida por fluidos en la cuña del manto.',
        'Construir cordilleras montañosas continentales mediante adición magmática.',
        'Liberar gases volcánicos (CO₂, H₂O, SO₂) a la atmósfera.'
      ],
      details: [
        { label: 'Tipo de Erupciones', value: 'Plinianas y estrombolianas altamente explosivas' },
        { label: 'Temperatura Magmática', value: '800 a 1,100 °C' },
        { label: 'Distancia a la Fosa', value: 'Típicamente 100 a 250 km tierra adentro' }
      ],
      keyFact: 'El Cinturón de Fuego del Pacífico concentra más del 75% de los volcanes activos del mundo debido a las múltiples zonas de subducción convergente que lo rodean.'
    },

    dorsal_oceanica: {
      id: 'dorsal_oceanica',
      name: 'Dorsal Oceánica y Valle de Rift',
      subtitle: 'Centro de expansión del fondo marino y creación de corteza',
      thickness: 'Elevaciones submarinas de 2,000 a 3,000 m sobre las llanuras abisales',
      composition: 'Basaltos toleíticos de dorsal oceánica (MORB) y chimeneas hidrotermales',
      functions: [
        'Generar entre 2 y 20 centímetros de nueva corteza oceánica cada año.',
        'Fumarolas negras hidrotermales que albergan ecosistemas basados en quimiosíntesis.',
        'Disipar el calor interno del manto mediante hidrotermalismo submarino.'
      ],
      details: [
        { label: 'Tasa de Expansión', value: '2 cm/año (Atlántico) a 16 cm/año (Pacífico)' },
        { label: 'Valle de Rift Central', value: 'Fosa tectónica de 25 a 50 km de ancho' },
        { label: 'Temperatura Hidrotermal', value: 'Fumarolas de hasta 400 °C ricas en sulfuros metálicos' }
      ],
      keyFact: 'En las fumarolas de las dorsales oceánicas prosperan comunidades de gusanos de tubo gigantes y cangrejos albinos que no dependen de la luz solar, viviendo de bacterias que comen azufre volcánico.'
    },

    foco_sismico: {
      id: 'foco_sismico',
      name: 'Foco Sísmico (Hipocentro)',
      subtitle: 'Punto de ruptura mecánica de la falla y origen del terremoto',
      thickness: 'Zona de fractura elástica instantánea',
      composition: 'Ruptura y liberación súbita de tensiones tectónicas acumuladas',
      functions: [
        'Liberación violenta de energía elástica en forma de ondas sísmicas P, S y superficiales.',
        'Generación de fallas geológicas con desplazamientos cosísmicos.',
        'Potencial desencadenamiento de tsunamis si la ruptura deforma el fondo marino.'
      ],
      details: [
        { label: 'Hipocentro', value: 'Punto en profundidad donde se inicia la fractura' },
        { label: 'Epicentro', value: 'Punto en la superficie verticalmente encima del hipocentro' },
        { label: 'Escala Sísmica', value: 'Magnitud de Momento (Mw), escala logarítmica de energía' }
      ],
      keyFact: 'Un aumento de 1 grado en la escala de magnitud sísmica representa una liberación de energía aproximadamente 32 veces mayor.'
    },

    falla_transformante: {
      id: 'falla_transformante',
      name: 'Falla Transformante y Zona de Cizalla',
      subtitle: 'Falla geológica vertical de desplazamiento lateral horizontal',
      thickness: 'Zona de falla de cientos de metros a varios kilómetros de ancho',
      composition: 'Milonitas y brechas de falla trituradas por la fricción tectónica',
      functions: [
        'Conectar segmentos de dorsales o acomodar el movimiento diferencial entre placas.',
        'Desplazar horizontalmente ríos, carreteras y cercas a lo largo de décadas.',
        'Almacenar energía elástica por adherencia friccional (bloqueo asísmico).'
      ],
      details: [
        { label: 'Cinemática', value: 'Dextral (giro a la derecha) o Sinistral (giro a la izquierda)' },
        { label: 'Profundidad de Bloqueo', value: '10 a 20 km (base sismogénica frágil)' },
        { label: 'Intervalo de Recurrencia', value: 'Sismos mayores cada 100 a 300 años' }
      ],
      keyFact: 'En el terremoto de San Francisco de 1906, los dos lados de la falla de San Andrés se deslizaron de golpe hasta 6 metros en pocos segundos, rompiendo carreteras y tuberías de agua.'
    }
  }
};

if (typeof window !== 'undefined') {
  window.TECTONICS_DATA = TECTONICS_DATA;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TECTONICS_DATA;
}
