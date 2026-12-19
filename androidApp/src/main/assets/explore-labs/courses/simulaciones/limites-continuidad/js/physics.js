/*
 * Motor de límites y continuidad.
 */
(function (root) {
  'use strict';

  const EPS = 1e-9;

  function evaluate(type, x) {
    switch (type) {
      case 'linear':
        return x;
      case 'quadratic':
        return x * x;
      case 'removable':
        if (Math.abs(x - 1) < EPS) return 2; // (x^2-1)/(x-1) = x+1 en x≠1, en x=1 es 2
        return (x * x - 1) / (x - 1);
      case 'jump':
        return x < 0 ? -1 : 1;
      case 'asymptote':
        if (Math.abs(x) < EPS) return Infinity;
        return 1 / x;
      default:
        return x;
    }
  }

  function analyze(type, xVal) {
    const eps = 0.01;
    const left = evaluate(type, xVal - eps);
    const right = evaluate(type, xVal - 0);
    const rightVal = evaluate(type, xVal + eps);
    const val = evaluate(type, xVal);

    const leftLimit = Math.abs(left - right) < 0.1 ? left : undefined;
    const rightLimit = Math.abs(rightVal - right) < 0.1 ? rightVal : undefined;

    const exists = leftLimit !== undefined && rightLimit !== undefined && Math.abs(leftLimit - rightLimit) < 0.1;
    const limit = exists ? (leftLimit + rightLimit) / 2 : undefined;
    const continuous = exists && Math.abs(val - limit) < 0.1;

    return {
      x: xVal,
      y: val,
      leftLimit,
      rightLimit,
      limit,
      exists,
      continuous,
      type
    };
  }

  const api = {
    evaluate,
    analyze
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.LimitMath = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
