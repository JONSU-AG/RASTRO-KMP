/*
 * Motor de física para estática y equilibrio.
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 */
(function (root) {
  'use strict';

  const EPS = 1e-9;

  /**
   * Calcula el momento de una fuerza respecto al origen.
   * τ = r × F = r_x·F_y - r_y·F_x
   */
  function torque(x, y, fx, fy) {
    return x * fy - y * fx;
  }

  /**
   * Calcula la suma de fuerzas y momentos para un sistema de fuerzas.
   *
   * @param {Object} options
   *   {Array} fuerzas - Array de objetos {x, y, fx, fy}
   * @returns {Object} con sumFx, sumFy, sumTorque
   */
  function analyze(forces) {
    let sumFx = 0;
    let sumFy = 0;
    let sumTau = 0;

    forces.forEach(f => {
      sumFx += f.fx;
      sumFy += f.fy;
      sumTau += torque(f.x, f.y, f.fx, f.fy);
    });

    const esEquilibrio = Math.abs(sumFx) < EPS && Math.abs(sumFy) < EPS && Math.abs(sumTau) < EPS;

    return {
      f1x: forces[0] ? forces[0].fx : 0,
      f1y: forces[0] ? forces[0].fy : 0,
      f2x: forces[1] ? forces[1].fx : 0,
      f2y: forces[1] ? forces[1].fy : 0,
      sumFx,
      sumFy,
      sumTorque: sumTau,
      esEquilibrio,
      numFuerzas: forces.length
    };
  }

  const api = {
    analyze
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.EstaticaPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
