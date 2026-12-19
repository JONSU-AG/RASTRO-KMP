/*
 * Motor de física del movimiento circular uniforme (MCU).
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 *
 * Convención de ejes:
 *   - Origen (0,0) en el centro de la circunferencia.
 *   - Eje x positivo hacia la derecha, eje y positivo hacia arriba.
 *   - Ángulo medido en sentido antihorario desde el eje x positivo.
 *
 * Ecuaciones:
 *   θ(t) = θ₀ + ω·t
 *   x(t) = r·cos θ(t)
 *   y(t) = r·sin θ(t)
 *   vₓ(t) = -v·sin θ(t) = -ω·r·sin θ(t)
 *   vᵧ(t) =  v·cos θ(t) =  ω·r·cos θ(t)
 *   |v|   = ω·r (constante)
 *   aₓ(t) = -a_c·cos θ(t) = -ω²·r·cos θ(t)
 *   aᵧ(t) = -a_c·sin θ(t) = -ω²·r·sin θ(t)
 *   |a_c| = ω²·r = v²/r (apunta al centro)
 *
 * Periodo y frecuencia:
 *   T = 2π / ω
 *   f = ω / (2π) = 1 / T
 */
(function (root) {
  'use strict';

  const TAU = 2 * Math.PI;
  const EPS = 1e-9;

  /**
   * Calcula todos los parámetros del MCU para un conjunto dado de condiciones.
   *
   * @param {Object} options
   *   {number} radius  radio r (m), > 0
   *   {number} omega   velocidad angular ω (rad/s), > 0
   *   {number} phase   fase inicial φ (rad)
   * @returns {Object} con todos los resultados calculados
   */
  function analyze(options) {
    const r = Math.max(EPS, Number(options.radius) || 0);
    const omega = Math.max(EPS, Number(options.omega) || 0);
    const phi = Number(options.phase) || 0;

    const v = omega * r;                 // velocidad tangencial (constante)
    const ac = omega * omega * r;        // aceleración centrípeta (constante)
    const T = TAU / omega;               // periodo
    const f = omega / TAU;               // frecuencia

    return {
      radius: r,
      omega,
      phase: phi,
      v,
      ac,
      period: T,
      frequency: f,
      // Posición en un tiempo t
      positionAt(t) {
        const theta = phi + omega * t;
        const x = r * Math.cos(theta);
        const y = r * Math.sin(theta);
        const vx = -v * Math.sin(theta);
        const vy = v * Math.cos(theta);
        const ax = -ac * Math.cos(theta);
        const ay = -ac * Math.sin(theta);
        return { t, theta, x, y, vx, vy, ax, ay, v, ac };
      },
      // Ángulo en un tiempo t
      angleAt(t) {
        return phi + omega * t;
      },
      // Vueltas completadas en un tiempo t
      revolutionsAt(t) {
        return (omega * t) / TAU;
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
    root.CircularPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
