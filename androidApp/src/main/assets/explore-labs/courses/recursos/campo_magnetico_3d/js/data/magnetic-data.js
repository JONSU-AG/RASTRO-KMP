/**
 * Datos Científicos y Modelos Físicos de Campo Magnético
 * Desarrollado por JOHJNA para RASTRO
 */

const MAGNETIC_DATA = {
  generalInfo: {
    title: 'Campo Magnético e Interacciones Electromagnéticas 3D',
    natureOfField: 'Campo vectorial B (medido en Teslas, T) generado por cargas eléctricas en movimiento y momentos magnéticos intrínsecos (espín).',
    divergenceRule: 'Ley de Gauss del Magnetismo (∇ · B = 0): No existen monopolos magnéticos aislados en la naturaleza clásica. Las líneas de campo son siempre cerradas y continuas sobre sí mismas.',
    scientificCaveat: 'Las líneas de fuerza o líneas de campo magnético son herramientas pedagógicas y modelos geométricos ideales creados por Michael Faraday, NO filamentos u objetos físicos materiales. El vector inducción magnética B es tangente a la línea en cada punto del espacio, y la densidad superficial de líneas representa la intensidad relativa del campo.'
  },

  configurations: [
    {
      id: 'iman_barra',
      name: 'Imán de Barra (Dipolo Magnético)',
      symbol: 'Dipolo B',
      description: 'Un imán permanente posee un momento dipolar magnético neto m debido a la alineación ferromagnética de los momentos magnéticos orbitales y de espín electrónico en los dominios de Weiss.',
      source: 'Dipolo ferromagnético permanente con polos Norte y Sur diferenciados.',
      equation: 'B(r) = (μ₀ / 4π) · [3(m · r̂)r̂ - m] / r³',
      fieldDirection: 'En el espacio exterior las líneas divergen del polo Norte e ingresan al polo Sur. En el interior del imán, las líneas continúan de Sur a Norte, cerrando bucles continuos (∇ · B = 0).',
      compassBehavior: 'La punta norte de una aguja imantada (brújula) apunta en la dirección exacta del vector B local, alineándose tangencialmente a las líneas de campo.',
      parameters: {
        dipoleMoment: 'm = 2.5 A·m²',
        poleSeparation: 'L = 3.6 cm',
        surfaceField: 'B_polo ≈ 0.25 T'
      },
      keyFact: 'Si cortas un imán de barra por la mitad, no obtienes un polo Norte y un polo Sur separados, sino dos imanes completos más pequeños, cada uno con su propio polo Norte y Sur.'
    },

    {
      id: 'conductor_rectilineo',
      name: 'Conductor Rectilíneo (Ley de Biot-Savart)',
      symbol: 'Biot-Savart I',
      description: 'Una corriente eléctrica rectilínea estacionaria I genera un campo magnético perpendicular cuyas líneas forman circunferencias concéntricas alrededor del conductor en planos perpendiculares al hilo.',
      source: 'Flujo continuo de portadores de carga eléctrica (electrones libres en el metal).',
      equation: 'B(r) = (μ₀ · I) / (2π · r)',
      fieldDirection: 'Regla de la mano derecha: Si el pulgar de la mano derecha apunta en el sentido de la corriente I convencional (+Z), los cuatro dedos flexionados indican el sentido de circulación del campo magnético B.',
      compassBehavior: 'Al colocar la brújula en cualquier punto alrededor del cable, su aguja se orienta perpendicular al radio conductor, siguiendo el anillo azimutal del campo.',
      parameters: {
        current: 'I = 15 A',
        permeability: 'μ₀ = 4π × 10⁻⁷ T·m/A',
        radialDecay: 'B ∝ 1/r (decae inversamente proporcional a la distancia)'
      },
      keyFact: 'Este fenómeno fue descubierto experimentalmente por Hans Christian Ørsted en 1820 al observar que una corriente eléctrica desviaba la aguja de una brújula cercana, unificando la electricidad y el magnetismo.'
    },

    {
      id: 'solenoide',
      name: 'Solenoide (Bobina Helicoidal)',
      symbol: 'Solenoide N',
      description: 'Un arrollamiento helicoidal de N espiras conductoras atravesado por una corriente I. La superposición de los campos magnéticos de cada espira genera un campo intenso y prácticamente uniforme en su interior.',
      source: 'Superposición constructiva de N espiras circulares coaxiales.',
      equation: 'B_interior ≈ μ₀ · (N / L) · I = μ₀ · n · I',
      fieldDirection: 'Dentro del solenoide, las líneas de campo son casi paralelas al eje longitudinal y altamente homogéneas. En el exterior, el campo se expande asemejándose exactamente al campo dipolar de un imán de barra.',
      compassBehavior: 'Dentro del núcleo de la bobina, la brújula se orienta en paralelo al eje axial; al exterior, se curva siguiendo los lazos de retorno.',
      parameters: {
        turns: 'N = 250 espiras',
        length: 'L = 12 cm',
        current: 'I = 4.0 A',
        interiorField: 'B_int ≈ 10.5 mT (altamente uniforme)'
      },
      keyFact: 'Los solenoides son el principio de funcionamiento de los electroimanes industriales, relés, inyectores de combustible y los potentes imanes superconductores de los equipos de Resonancia Magnética (RMN).'
    }
  ],

  compassDetails: {
    title: 'Brújula Magnética Interactiva',
    mechanism: 'Una pequeña aguja ferromagnética suspendida sobre un pivote de baja fricción libre de girar en el plano. La aguja se alinea de forma espontánea con la resultante vectorial del campo magnético local B(r).',
    magneticMoment: 'm_aguja = 0.05 A·m²',
    torqueEquation: 'τ = m_aguja × B (el torque anula su valor cuando m_aguja es paralela a B).'
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MAGNETIC_DATA;
}
