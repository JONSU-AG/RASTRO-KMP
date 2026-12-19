/**
 * Datos Científicos, Leyes Termodinámicas y Supuestos del Gas Ideal
 * Desarrollado por JOHJNA para RASTRO
 */

const GAS_DATA = {
  generalInfo: {
    title: 'Gases Ideales y Teoría Cinético-Molecular (PV = nRT)',
    equation: 'P · V = n · R · T',
    constants: {
      R_SI: '8.314 J/(mol·K)',
      R_atm: '0.08206 atm·L/(mol·K)',
      kB: '1.3806 × 10⁻²³ J/K (Constante de Boltzmann)',
      NA: '6.022 × 10²³ mol⁻¹ (Número de Avogadro)'
    },
    kineticDefinitions: {
      pressure: 'Presión P: Promedio temporal de la transferencia de momento lineal de las partículas al colisionar elásticamente contra las paredes del recipiente (F / Área = 2mv_x por choque).',
      temperature: 'Temperatura Absoluta T (Kelvin): Medida directa y rigurosa de la energía cinética traslacional promedio de las partículas: ⟨E_k⟩ = (3/2) · k_B · T.',
      vrms: 'Velocidad Cuadrática Media: v_rms = √(3·R·T / M)'
    }
  },

  assumptions: [
    {
      title: '1. Volumen Propio Despreciable',
      description: 'Las moléculas de gas son tratadas como masas puntuales cuyo volumen propio es infinitamente pequeño en comparación con el volumen total V disponible en el recipiente.'
    },
    {
      title: '2. Ausencia de Fuerzas Intermoleculares a Distancia',
      description: 'No existen fuerzas de atracción ni de repulsión electrostática (fuerzas de van der Waals o dipolares) entre las partículas mientras viajan libremente.'
    },
    {
      title: '3. Colisiones Perfectamente Elásticas',
      description: 'Todos los choques entre partículas y contra las paredes del contenedor conservan exactamente la energía cinética total y el momento lineal (sin pérdida de energía en deformación ni calor).'
    },
    {
      title: '4. Movimiento Caótico e Isótropo',
      description: 'Las partículas se desplazan en trayectorias rectas en todas las direcciones del espacio con una distribución estadística continua de velocidades (distribución de Maxwell-Boltzmann).'
    },
    {
      title: '5. Límites de Validez del Modelo',
      description: 'El modelo de gas ideal predice con extraordinaria precisión el comportamiento de los gases reales a presiones bajas a moderadas y temperaturas moderadas a altas (lejos del punto de condensación/licuefacción).'
    }
  ],

  laws: [
    {
      id: 'boyle',
      name: 'Ley de Boyle-Mariotte (Proceso Isotérmico)',
      condition: 'Temperatura T y cantidad de sustancia n constantes',
      formula: 'P · V = constante  ⟹  P₁ · V₁ = P₂ · V₂',
      description: 'A temperatura constante, la presión de una masa de gas es inversamente proporcional a su volumen: si comprimes el recipiente a la mitad del volumen, las partículas colisionan con el doble de frecuencia contra las paredes, duplicando la presión.',
      graphType: 'P vs V (Hipérbola equilátera / Isoterma)'
    },
    {
      id: 'charles',
      name: 'Ley de Charles (Proceso Isobárico)',
      condition: 'Presión P y cantidad de sustancia n constantes',
      formula: 'V / T = constante  ⟹  V₁ / T₁ = V₂ / T₂',
      description: 'A presión constante, el volumen de un gas es directamente proporcional a su temperatura absoluta en Kelvin: al calentar el gas, las partículas aumentan su velocidad media y golpean más enérgicamente, empujando el pistón móvil para expandir el volumen.',
      graphType: 'V vs T (Línea recta que extrapola al cero absoluto 0 K)'
    },
    {
      id: 'gay_lussac',
      name: 'Ley de Gay-Lussac (Proceso Isocórico)',
      condition: 'Volumen V y cantidad de sustancia n constantes',
      formula: 'P / T = constante  ⟹  P₁ / T₁ = P₂ / T₂',
      description: 'A volumen rígido constante, la presión del gas es directamente proporcional a su temperatura absoluta: al aumentar la temperatura, las partículas adquieren mayor velocidad e impactan con mayor impulso y frecuencia contra las paredes.',
      graphType: 'P vs T (Línea recta que extrapola al cero absoluto 0 K)'
    },
    {
      id: 'ideal_general',
      name: 'Ecuación de Estado de los Gases Ideales',
      condition: 'Relación general entre las cuatro variables de estado',
      formula: 'P · V = n · R · T',
      description: 'Unifica las leyes empíricas de Boyle, Charles, Gay-Lussac y el principio de Avogadro en una única ecuación de estado termodinámica universal.',
      graphType: 'Superficie de estado termodinámico P-V-T'
    }
  ],

  initialState: {
    temperature: 300, // Kelvin (27 °C)
    volume: 24.6, // Litros
    particlesCount: 120, // Partículas visuales en Three.js
    moles: 1.0, // Moles
    pressureAtm: 1.0 // Atmósferas calculadas: P = nRT/V = 1.0 * 0.08206 * 300 / 24.6 ≈ 1.0 atm
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GAS_DATA;
}
