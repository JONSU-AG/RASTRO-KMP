/**
 * Datos Fisicoquímicos y Cinéticos del Equilibrio Químico
 * Sistema: N₂O₄ (g, incoloro) ⇌ 2 NO₂ (g, marrón-rojizo)
 * Desarrollado por JOHJNA para RASTRO
 */

const EQUILIBRIUM_DATA = {
  reaction: {
    formula: 'N₂O₄ (g) ⇌ 2 NO₂ (g)',
    deltaH: 57.2, // kJ/mol (Endotérmica hacia adelante)
    isEndothermic: true,
    R: 8.314, // J/(mol·K)
    standardT: 298.15, // 25 °C en Kelvin
    standardKc: 0.12, // Constante de equilibrio normalizada para simulación didáctica
    kd_base: 0.60, // Constante de velocidad directa a 25 °C
    ki_base: 5.00  // Constante de velocidad inversa (Kc = kd / ki = 0.60 / 5.00 = 0.12)
  },

  /**
   * Calcula Kc en función de la temperatura usando la ecuación integrada de van 't Hoff
   */
  calculateKc: function(tempK) {
    const T1 = this.reaction.standardT;
    const Kc1 = this.reaction.standardKc;
    const deltaH_J = this.reaction.deltaH * 1000; // en Joules
    const R = this.reaction.R;

    // ln(Kc2 / Kc1) = -(deltaH / R) * (1/T2 - 1/T1)
    const exponent = -(deltaH_J / R) * ((1 / tempK) - (1 / T1));
    const Kc2 = Kc1 * Math.exp(exponent);
    return Math.max(0.01, Math.min(2.5, Kc2));
  },

  /**
   * Calcula constantes cinéticas kd y ki según la temperatura
   */
  calculateRateConstants: function(tempK) {
    const Kc = this.calculateKc(tempK);
    // Factor de Arrhenius simplificado
    const tempFactor = Math.pow(tempK / 298.15, 2.5);
    const kd = this.reaction.kd_base * tempFactor * (Kc / this.reaction.standardKc);
    const ki = kd / Kc;
    return { kd, ki, Kc };
  },

  /**
   * Evalúa el cociente de reacción Qc y determina el desplazamiento según Le Châtelier
   */
  evaluateShift: function(concN2O4, concNO2, Kc) {
    const denom = Math.max(0.0001, concN2O4);
    const Qc = (concNO2 * concNO2) / denom;
    const ratio = Qc / Kc;

    let shift = 'equilibrium';
    let explanation = '';

    if (ratio < 0.95) {
      shift = 'forward'; // Hacia productos (derecha)
      explanation = `Qc (${Qc.toFixed(3)}) < Kc (${Kc.toFixed(3)}): La velocidad directa vd supera a la inversa vi. El sistema evoluciona hacia la formación de NO₂ (marrón-rojizo).`;
    } else if (ratio > 1.05) {
      shift = 'reverse'; // Hacia reactivos (izquierda)
      explanation = `Qc (${Qc.toFixed(3)}) > Kc (${Kc.toFixed(3)}): La velocidad inversa vi supera a la directa vd. El sistema evoluciona hacia la formación de N₂O₄ (incoloro).`;
    } else {
      shift = 'equilibrium';
      explanation = `Qc (${Qc.toFixed(3)}) ≈ Kc (${Kc.toFixed(3)}): EQUILIBRIO DINÁMICO. Las velocidades directa e inversa son estrictamente iguales (vd = vi > 0). Las reacciones no se han detenido.`;
    }

    return { Qc, Kc, shift, explanation };
  },

  /**
   * Color visual del gas según concentración de NO2
   */
  getGasColor: function(concNO2) {
    // Normalizado entre 0 (incoloro/amarillo muy pálido) y 1.2 (marrón rojizo denso)
    const t = Math.max(0, Math.min(1, concNO2 / 1.0));
    // Interpolación RGB desde [254, 249, 195] (muy claro) a [124, 45, 18] (marrón oscuro)
    const r = Math.round(250 - t * 126);
    const g = Math.round(245 - t * 200);
    const b = Math.round(200 - t * 182);
    const alpha = 0.25 + t * 0.65;
    return {
      css: `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`,
      hex: (r << 16) | (g << 8) | b,
      alpha: alpha
    };
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EQUILIBRIUM_DATA;
}
