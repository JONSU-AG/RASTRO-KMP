/*
 * Motor de física para vectores en 2D.
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 */
(function (root) {
  'use strict';

  const EPS = 1e-9;

  /**
   * Calcula la magnitud de un vector.
   */
  function magnitude(vx, vy) {
    return Math.sqrt(vx * vx + vy * vy);
  }

  /**
   * Calcula el ángulo de un vector en grados (-180 a 180).
   */
  function angle(vx, vy) {
    return (Math.atan2(vy, vx) * 180) / Math.PI;
  }

  /**
   * Calcula el ángulo entre dos vectores en grados (0 a 180).
   */
  function angleBetween(v1x, v1y, v2x, v2y) {
    const dot = v1x * v2x + v1y * v2y;
    const m1 = magnitude(v1x, v1y);
    const m2 = magnitude(v2x, v2y);
    if (m1 < EPS || m2 < EPS) return 0;
    let cos = dot / (m1 * m2);
    cos = Math.max(-1, Math.min(1, cos));
    return (Math.acos(cos) * 180) / Math.PI;
  }

  /**
   * Calcula el producto escalar de dos vectores.
   */
  function dotProduct(v1x, v1y, v2x, v2y) {
    return v1x * v2x + v1y * v2y;
  }

  /**
   * Calcula el producto vectorial (magnitud) en 2D.
   */
  function crossProductMagnitude(v1x, v1y, v2x, v2y) {
    return Math.abs(v1x * v2y - v1y * v2x);
  }

  /**
   * Suma de dos vectores.
   */
  function add(v1x, v1y, v2x, v2y) {
    return { x: v1x + v2x, y: v1y + v2y };
  }

  /**
   * Resta de dos vectores.
   */
  function subtract(v1x, v1y, v2x, v2y) {
    return { x: v1x - v2x, y: v1y - v2y };
  }

  /**
   * Calcula todos los parámetros de dos vectores.
   */
  function analyze(v1x, v1y, v2x, v2y) {
    const v1Mag = magnitude(v1x, v1y);
    const v2Mag = magnitude(v2x, v2y);
    const v1Angle = angle(v1x, v1y);
    const v2Angle = angle(v2x, v2y);
    const angleBetweenVal = angleBetween(v1x, v1y, v2x, v2y);
    const dot = dotProduct(v1x, v1y, v2x, v2y);
    const cross = crossProductMagnitude(v1x, v1y, v2x, v2y);
    const sum = add(v1x, v1y, v2x, v2y);
    const diff = subtract(v1x, v1y, v2x, v2y);
    const sumMag = magnitude(sum.x, sum.y);
    const diffMag = magnitude(diff.x, diff.y);

    return {
      v1x, v1y, v2x, v2y,
      v1Mag, v2Mag,
      v1Angle, v2Angle,
      angleBetween: angleBetweenVal,
      dot,
      cross,
      sum, diff,
      sumMag, diffMag,
      areOrthogonal: Math.abs(dot) < EPS,
      areParallel: Math.abs(cross) < EPS && Math.abs(v1x * v2y - v1y * v2x) < EPS,
      areOpposite: Math.abs(cross) < EPS && dot < 0
    };
  }

  const api = {
    magnitude,
    angle,
    angleBetween,
    dotProduct,
    crossProductMagnitude,
    add,
    subtract,
    analyze
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.VectorPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
