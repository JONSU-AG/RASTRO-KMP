/*
 * Motor de física de ondas mecánicas.
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 *
 * Ecuaciones:
 *   ω = 2π·f = 2π/T
 *   k = 2π/λ = ω/v
 *   λ = v/f
 *   T = 1/f
 *   y(x,t) = A·sin(kx − ωt)   (desplazamiento transversal)
 *   s(x,t) = A·sin(kx − ωt)   (desplazamiento longitudinal de partículas)
 *
 * Referencia de fase: x = v·t en la onda armónica ideal; no es un frente causal.
 */
(function (root) {
  'use strict';

  const TAU = 2 * Math.PI;
  const EPS = 1e-9;

  /**
   * Calcula los parámetros de una onda mecánica armónica.
   *
   * @param {Object} options
   *   {number} amplitude  A (m), > 0
   *   {number} frequency  f (Hz), > 0
   *   {number} velocity   v (m/s), > 0
   * @returns {Object} con todos los resultados calculados
   */
  function analyze(options) {
    const A = Math.max(EPS, Number(options.amplitude) || 0);
    const f = Math.max(EPS, Number(options.frequency) || 0);
    const v = Math.max(EPS, Number(options.velocity) || 0);

    const T = 1 / f;           // periodo
    const lambda = v / f;      // longitud de onda
    const omega = TAU * f;     // frecuencia angular
    const k = TAU / lambda;    // número de onda

    // Verificación: v = ω/k = λ·f
    const vCheck = omega / k;

    return {
      amplitude: A,
      frequency: f,
      velocity: v,
      period: T,
      wavelength: lambda,
      omega,
      k,
      vCheck,
      // Desplazamiento transversal de una partícula en posición x e instante t
      displacement(x, t) {
        return A * Math.sin(k * x - omega * t);
      },
      // Posición de la referencia de fase en el instante t
      frontPosition(t) {
        return v * t;
      },
      // Velocidad de partícula en posición x e instante t (derivada temporal)
      particleVelocity(x, t) {
        return -A * omega * Math.cos(k * x - omega * t);
      }
    };
  }

  const api = {
    TAU,
    analyze
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.WavePhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
