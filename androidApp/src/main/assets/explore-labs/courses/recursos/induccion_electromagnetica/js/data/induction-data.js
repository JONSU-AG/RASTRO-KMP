/**
 * Datos Científicos y Modelos de Inducción Electromagnética
 * Desarrollado por JOHJNA para RASTRO
 */

const INDUCTION_DATA = {
  generalInfo: {
    title: 'Inducción Electromagnética: Leyes de Faraday y Lenz',
    phenomenon: 'Generación de una fuerza electromotriz (FEM) mediante la variación en el tiempo del flujo del campo magnético que atraviesa una espira o bobina conductora.',
    essentialDistinction: {
      fem: 'Fuerza Electromotriz Inducida (ℰ, medida en Voltios, V): Trabajo por unidad de carga generado puramente por la variación temporal del flujo magnético dΦ_B/dt. Existe con independencia de que el circuito esté cerrado o abierto.',
      current: 'Corriente Inducida (I, medida en Amperios, A): Tasa de flujo de carga eléctrica efectiva en el circuito. Depende críticamente de las condiciones del circuito, concretamente de la resistencia eléctrica total R según la ley de Ohm (I = ℰ / R). Si el circuito está abierto (R → ∞), la corriente inducida es CERO aunque la FEM inducida sea máxima.'
    }
  },

  laws: [
    {
      id: 'faraday',
      name: 'Ley de Faraday-Henry de la Inducción',
      formula: 'ℰ = -N · (dΦ_B / dt)',
      description: 'La fuerza electromotriz inducida en cualquier circuito cerrado es igual al negativo de la velocidad de cambio temporal del flujo magnético a través del circuito, multiplicada por el número N de espiras de la bobina.',
      keyFact: 'Cuanto más rápido se mueva el imán (mayor velocidad v) o cuantas más espiras N tenga la bobina, mayor será el pico de voltaje inducido registrado en el voltímetro.'
    },
    {
      id: 'lenz',
      name: 'Ley de Lenz (Conservación de la Energía)',
      formula: 'Signo negativo (-) en la Ley de Faraday',
      description: 'El sentido de la corriente inducida es tal que el campo magnético secundario generado por dicha corriente (B_ind) se OPONE siempre al cambio en el flujo magnético que la originó.',
      behaviorCases: {
        approachNorth: 'Al acercar el polo Norte (dΦ_B/dt > 0), la bobina genera un campo magnético inducido con polo Norte hacia el imán para repelerlo.',
        retreatNorth: 'Al alejar el polo Norte (dΦ_B/dt < 0), la bobina genera un polo Sur hacia el imán para atraerlo e intentar sostener el flujo decreciente.',
        stationary: 'Si el imán permanece inmóvil dentro o fuera de la bobina (v = 0, dΦ_B/dt = 0), la FEM inducida y la corriente son exactamente cero, sin importar cuán intenso sea el campo magnético.'
      },
      keyFact: 'Si la Ley de Lenz tuviera signo positivo (+), el campo inducido aceleraría al imán sin aporte de energía externa, violando el Primer Principio de la Termodinámica (creación espontánea de energía).'
    }
  ],

  fluxDefinition: {
    title: 'Flujo Magnético (Φ_B)',
    formula: 'Φ_B = ∫ B · dA = B · A · cos(θ)',
    units: 'Weber (Wb) = Tesla · metro cuadrado (T · m²)',
    description: 'Medida cuantitativa del número neto de líneas de inducción magnética que cruzan el área superficial A delimitada por la espira conductora.'
  },

  defaultParameters: {
    turns: 8, // N espiras
    minTurns: 2,
    maxTurns: 16,
    resistance: 10, // Ohmios (Ω)
    circuitClosed: true,
    magnetDipole: 2.5 // A·m²
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = INDUCTION_DATA;
}
