/**
 * Base de Datos Científica - Volcán Interactivo 3D
 * Desarrollado por JOHJNA
 */

const VOLCANO_DATA = {
  general: {
    type: 'Estratovolcán Compuesto (Cónico)',
    composition: 'Andesita / Basalto / Dacita',
    temperatureMagma: '800 °C a 1,200 °C',
    temperatureLava: '700 °C a 1,150 °C',
    gases: 'Vapor de agua (H₂O ~70-90%), Dióxido de carbono (CO₂), Dióxido de azufre (SO₂), Ácido sulfhídrico (H₂S)'
  },

  magmaVsLava: {
    title: 'Diferencia Científica Fundamental: Magma vs Lava',
    magma: {
      name: 'Magma (Subterráneo Confinado)',
      definition: 'Roca fundida total o parcialmente que se localiza bajo la corteza terrestre en condiciones de confinamiento litostático extremo.',
      features: [
        'Conserva atrapados todos sus gases volátiles disueltos a alta presión (H₂O, CO₂, SO₂).',
        'Contiene cristales minerales suspendidos y fragmentos de roca encajante (xenolitos).',
        'Se almacena en cámaras magmáticas a profundidades de entre 2 y 30 kilómetros.',
        'Al enfriarse lentamente en profundidad genera rocas ígneas plutónicas (como el granito o gabro).'
      ]
    },
    lava: {
      name: 'Lava (Superficial Desgasificada)',
      definition: 'Magma que ha alcanzado la superficie de la Tierra a través de una chimenea volcánica, cráter o fisura tectónica.',
      features: [
        'Experimenta desgasificación masiva y violenta al liberarse súbitamente la presión confinante atmosférica.',
        'Fluye como líquido incandescente por las laderas del cono formando coladas efusivas.',
        'Se enfría y consolida rápidamente en contacto con el aire o agua, formando rocas ígneas volcánicas (como el basalto, andesita o riolita).',
        'Su velocidad de flujo varía desde metros por hora hasta decenas de km/h según su viscosidad y contenido de sílice.'
      ]
    }
  },

  structures: {
    cono_volcanico: {
      id: 'cono_volcanico',
      name: 'Cono Volcánico (Estratovolcán)',
      subtitle: 'Edificio geológico de acumulación estratificada',
      functions: [
        'Estructura orográfica cónica construida por erupciones sucesivas a lo largo de miles de años.',
        'Estratificación alternada: compuesto por capas sucesivas de coladas de lava solidificada y depósitos de piroclastos (tefra, lapilli y cenizas).',
        'Pendientes empinadas de 30° a 40° cerca de la cumbre sostenidas por la fricción interna de los materiales fragmentarios expulsados.'
      ],
      details: [
        { label: 'Estructura Interna', value: 'Estratificada (Capas alternas lava/tefra)' },
        { label: 'Tipo de Edificio', value: 'Estratovolcán compuesto' },
        { label: 'Pendiente Media', value: '25° a 35°' },
        { label: 'Ejemplos Mundiales', value: 'Vesubio, Fuji, Popocatépetl, Cotopaxi' }
      ],
      keyFact: 'Los estratovolcanes son los volcanes más imponentes y peligrosos del planeta, responsables de las erupciones explosivas más catastróficas de la historia humana.'
    },

    crater: {
      id: 'crater',
      name: 'Cráter Principal',
      subtitle: 'Boca de emisión y depresión terminal en la cumbre',
      functions: [
        'Depresión en forma de embudo o caldera localizada en la cima del cono volcánico.',
        'Punto de descompresión atmosférica por donde emergen la lava, las bombas volcánicas y las columnas de gas y ceniza.',
        'Modela continuamente su morfología mediante explosiones violentas y colapsos de sus paredes internas.'
      ],
      details: [
        { label: 'Morfología', value: 'Depresión circular cóncava' },
        { label: 'Mecanismo de Origen', value: 'Explosión de venteo y colapso gravitatorio' },
        { label: 'Diámetro Típico', value: '100 m a 1.5 km' },
        { label: 'Emanaciones', value: 'Gases fumarólicos y piroclastos' }
      ],
      keyFact: 'Cuando una cámara magmática se vacía rápidamente durante una colosal erupción, el cono puede colapsar sobre sí mismo originando una caldera volcánica de decenas de kilómetros de diámetro.'
    },

    chimenea_principal: {
      id: 'chimenea_principal',
      name: 'Chimenea Principal (Conducto Central)',
      subtitle: 'Conducto vertical de ascenso magmático',
      functions: [
        'Tubo cilíndrico o dique vertical que conecta la cámara magmática profunda con el cráter somital.',
        'Canal de transporte de masa y energía por donde asciende el magma impulsado por la flotabilidad boyante y la expansión de burbujas de gas.',
        'Sometido a presiones extremas; al cesar la actividad, el magma que solidifica en su interior forma un "pitón volcánico" (cuello volcánico).'
      ],
      details: [
        { label: 'Geometría', value: 'Conducto cilíndrico / tabular vertical' },
        { label: 'Gradiente de Presión', value: 'De alta presión litostática a presión atmosférica' },
        { label: 'Fenómeno Físico', value: 'Descompresión adiabática y nucleación de vesículas' },
        { label: 'Residuo Geológico', value: 'Cuello volcánico (Neck) tras erosión del cono' }
      ],
      keyFact: 'La velocidad de ascenso del magma por la chimenea durante una erupción pliniana puede superar los 100 metros por segundo (~360 km/h).'
    },

    camara_magmatica: {
      id: 'camara_magmatica',
      name: 'Cámara Magmática',
      subtitle: 'Depósito subterráneo de roca fundida',
      functions: [
        'Gran reservorio localizado en la corteza superior o media donde se acumula y diferencia el magma procedente del manto terrestre.',
        'Aquí el magma experimenta cristalización fraccionada, aumentando su contenido de sílice y concentrando gases disueltos.',
        'La sobrepresión por aporte de nuevo magma o exsolución de volátiles supera la resistencia de la roca encajante, detonando una erupción.'
      ],
      details: [
        { label: 'Profundidad Típica', value: '3 a 15 km bajo la superficie' },
        { label: 'Temperatura', value: '800 °C a 1,200 °C' },
        { label: 'Estado de la Materia', value: 'Magma líquido silicatado + cristales + gas' },
        { label: 'Presión Confinante', value: '1,000 a 4,000 atmósferas (100 a 400 MPa)' }
      ],
      keyFact: 'El magma NO es un lago subterráneo abierto permanente, sino una red porosa densa ("papilla cristalina" o mush magmático) donde los líquidos circulan entre cristales minerales.'
    },

    chimenea_secundaria: {
      id: 'chimenea_secundaria',
      name: 'Chimenea Secundaria y Cono Adventicio',
      subtitle: 'Conductos parásitos laterales y fisuras de flanco',
      functions: [
        'Ramificaciones laterales que se abren paso a través de fracturas en las paredes del edificio volcánico.',
        'Originan conos parásitos secundarios y fumarolas en las faldas del volcán.',
        'Disipan la presión de la chimenea central cuando esta queda bloqueada por un tapón de lava solidificada.'
      ],
      details: [
        { label: 'Tipo de Estructura', value: 'Dique lateral intrusivo / cono adventicio' },
        { label: 'Causa Mecánica', value: 'Fracturamiento por tensión cortical en flancos' },
        { label: 'Manifestación', value: 'Erupciones laterales y conos de escoria secundarios' }
      ],
      keyFact: 'Muchos volcanes gigantescos, como el monte Etna en Sicilia, poseen cientos de conos parásitos adventicios a lo largo de sus laderas.'
    },

    colada_lava: {
      id: 'colada_lava',
      name: 'Coladas de Lava',
      subtitle: 'Ríos de roca fundida en superficie desgasificada',
      functions: [
        'Manto de roca fundida que desborda del cráter o fisuras y avanza pendiente abajo por gravedad.',
        'Pierde calor activamente por radiación y convección con la atmósfera, formando una costra oscura superficial quebradiza.',
        'Morfologías características: lavas cordadas (pahoehoe, lisas y fluidas) o lavas en bloques (aa, rugosas y escoriáceas).'
      ],
      details: [
        { label: 'Temperatura en Superficie', value: '700 °C a 1,150 °C' },
        { label: 'Velocidad de Flujo', value: '0.5 km/h (lavas viscosas) hasta 40 km/h' },
        { label: 'Contenido de Sílice', value: '45% (básico/fluido) a 70% (ácido/viscoso)' },
        { label: 'Roca Resultante', value: 'Basalto, andesita o riolita' }
      ],
      keyFact: 'Aunque las coladas de lava arrasan toda infraestructura a su paso, rara vez causan víctimas mortales directas debido a su avance predecible y velocidad moderada que permite la evacuación.'
    },

    columna_ceniza: {
      id: 'columna_ceniza',
      name: 'Columna Eruptiva y Nube de Ceniza',
      subtitle: 'Pilar vertical convectivo de piroclastos y gases',
      functions: [
        'Mezcla turbulenta a chorro de gases volcánicos calientes, cenizas vítreas micrométricas y piedra pómez que asciende verticalmente.',
        'Se eleva por flotabilidad térmica en la atmósfera alcanzando de 10 a más de 40 kilómetros de altura (estratosfera).',
        'Al enfriarse, se dispersa horizontalmente en forma de "hongo" o paraguas volcánico transportado por vientos de gran altitud.'
      ],
      details: [
        { label: 'Altura de la Columna', value: '5 a 45 km de altitud' },
        { label: 'Componentes', value: 'Ceniza vítrea (<2 mm), vapor, CO₂, SO₂' },
        { label: 'Peligro Aeronáutico', value: 'Fundición de ceniza en turbinas de aviones a reacción' },
        { label: 'Impacto Climático', value: 'Aerosoles de SO₂ que reflejan luz solar y enfrían el clima' }
      ],
      keyFact: 'La erupción del volcán Tambora en 1815 inyectó tanta ceniza y aerosoles sulfatados a la estratosfera que causó el célebre "año sin verano" de 1816 en todo el hemisferio norte.'
    },

    bombas_volcanicas: {
      id: 'bombas_volcanicas',
      name: 'Bombas Volcánicas y Lapilli',
      subtitle: 'Proyectiles piroclásticos balísticos',
      functions: [
        'Fragmentos de roca fundida de más de 64 milímetros de diámetro expulsados violentamente al aire durante explosiones somitales.',
        'Adquieren formas aerodinámicas retorcidas o fusiformes (forma de huso o corteza de pan) mientras giran y se enfrían en pleno vuelo parabólico.',
        'Caen en las proximidades del cráter constituyendo un riesgo balístico letal en un radio de 2 a 5 km.'
      ],
      details: [
        { label: 'Tamaño', value: '> 64 mm de diámetro (lapilli: 2 a 64 mm)' },
        { label: 'Velocidad de Salida', value: '100 a 400 m/s (hasta Mach 1.2)' },
        { label: 'Trayectoria', value: 'Curvas balísticas parabólicas' },
        { label: 'Morfología', value: 'Fusiforme, corteza de pan, redondeada' }
      ],
      keyFact: 'Una bomba volcánica puede pesar decenas de toneladas y ser proyectada a varios kilómetros de distancia de la boca eruptiva.'
    },

    corte_estratigrafico: {
      id: 'corte_estratigrafico',
      name: 'Corte Transversal Estratificado',
      subtitle: 'Sección geológica de la anatomía volcánica',
      functions: [
        'Revela las capas alternas superpuestas de coladas de lava consolidadas y depósitos piroclásticos.',
        'Permite visualizar la conexión continua desde el reservorio magmático hasta la atmósfera.',
        'Muestra cómo cada ciclo eruptivo incrementa el volumen y la altitud del estratovolcán.'
      ],
      details: [
        { label: 'Capas Oscuras', value: 'Coladas de lava basáltica/andesítica densas' },
        { label: 'Capas Claras/Porosas', value: 'Depósitos de tefra, ceniza y toba volcánica' },
        { label: 'Intrusiones', value: 'Diques y sills magmáticos perpendiculares' }
      ],
      keyFact: 'Estudiando las capas del corte estratigráfico, los vulcanólogos pueden reconstruir con precisión la historia de erupciones del volcán durante los últimos 100,000 años.'
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = VOLCANO_DATA;
}
