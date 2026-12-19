/*
 * Motor de física de circuitos eléctricos DC.
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 *
 * Ecuaciones:
 *   Ley de Ohm: V = I · R
 *   Potencia: P = V · I = I² · R = V² / R
 *   Serie:    R_eq = R₁ + R₂, I = V / R_eq, I₁ = I₂ = I
 *   Paralelo: 1/R_eq = 1/R₁ + 1/R₂ → R_eq = (R₁·R₂)/(R₁+R₂), V₁ = V₂ = V, I₁ = V/R₁, I₂ = V/R₂
 */
(function (root) {
  'use strict';

  const EPS = 1e-9;

  /**
   * Calcula los parámetros de un circuito DC con dos resistencias.
   *
   * @param {Object} options
   *   {number} voltage  Voltaje fuente (V), > 0
   *   {number} res1     Resistencia R₁ (Ω), > 0
   *   {number} res2     Resistencia R₂ (Ω), > 0
   *   {string} type     'series' | 'parallel'
   * @returns {Object} con todos los resultados calculados
   */
  function analyze(options) {
    const V = Math.max(EPS, Number(options.voltage) || 0);
    const R1 = Math.max(EPS, Number(options.res1) || 0);
    const R2 = Math.max(EPS, Number(options.res2) || 0);
    const type = options.type || 'series';

    let Req, I, I1, I2, P, P1, P2, V1, V2;

    if (type === 'series') {
      Req = R1 + R2;
      I = V / Req;
      I1 = I;
      I2 = I;
      V1 = I * R1;
      V2 = I * R2;
    } else {
      // Paralelo: 1/Req = 1/R1 + 1/R2 → Req = (R1*R2)/(R1+R2)
      Req = (R1 * R2) / (R1 + R2);
      I = V / Req;
      V1 = V;
      V2 = V;
      I1 = V / R1;
      I2 = V / R2;
    }

    P = V * I;
    P1 = V1 * I1;
    P2 = V2 * I2;

    return {
      voltage: V,
      res1: R1,
      res2: R2,
      type,
      Req,
      I,
      I1,
      I2,
      V1,
      V2,
      P,
      P1,
      P2,
      // Verificación de leyes de Kirchhoff
      kirchhoffV: type === 'series' ? Math.abs(V1 + V2 - V) : Math.abs(V1 - V2),
      kirchhoffI: type === 'parallel' ? Math.abs(I1 + I2 - I) : Math.abs(I1 - I2)
    };
  }

  /**
   * Valida que la configuración del circuito sea válida.
   *
   * @param {Object} options
   * @returns {Object} { valid: boolean, warnings: string[] }
   */
  function validate(options) {
    const warnings = [];
    const V = Number(options.voltage) || 0;
    const R1 = Number(options.res1) || 0;
    const R2 = Number(options.res2) || 0;

    if (V <= 0) warnings.push('El voltaje debe ser mayor que cero.');
    if (R1 <= 0) warnings.push('R₁ debe ser mayor que cero.');
    if (R2 <= 0) warnings.push('R₂ debe ser mayor que cero.');
    if (V > 50) warnings.push('Voltaje muy alto: riesgo simulado de sobretensión.');
    if (R1 < 1 || R2 < 1) warnings.push('Resistencia muy baja: corriente elevada simulada.');

    return {
      valid: warnings.length === 0,
      warnings
    };
  }

  const api = {
    analyze,
    validate
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.CircuitPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
