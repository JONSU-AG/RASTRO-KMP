/*
 * Motor de números complejos.
 * Funciones puras.
 */
(function (root) {
  'use strict';

  function magnitude(a, b) {
    return Math.sqrt(a * a + b * b);
  }

  function argument(a, b) {
    return (Math.atan2(b, a) * 180) / Math.PI;
  }

  function add(a1, b1, a2, b2) {
    return { re: a1 + a2, im: b1 + b2 };
  }

  function subtract(a1, b1, a2, b2) {
    return { re: a1 - a2, im: b1 - b2 };
  }

  function multiply(a1, b1, a2, b2) {
    return {
      re: a1 * a2 - b1 * b2,
      im: a1 * b2 + b1 * a2
    };
  }

  function divide(a1, b1, a2, b2) {
    const denom = a2 * a2 + b2 * b2;
    if (Math.abs(denom) < 1e-9) return { re: 0, im: 0 };
    return {
      re: (a1 * a2 + b1 * b2) / denom,
      im: (b1 * a2 - a1 * b2) / denom
    };
  }

  function analyze(a1, b1, a2, b2) {
    const m1 = magnitude(a1, b1);
    const m2 = magnitude(a2, b2);
    const arg1 = argument(a1, b1);
    const arg2 = argument(a2, b2);
    const sum = add(a1, b1, a2, b2);
    const prod = multiply(a1, b1, a2, b2);
    const quot = divide(a1, b1, a2, b2);
    return {
      a1, b1, a2, b2,
      m1, m2,
      arg1, arg2,
      sum, prod, quot,
      magSum: magnitude(sum.re, sum.im),
      magProd: magnitude(prod.re, prod.im),
      argSum: argument(sum.re, sum.im),
      argProd: argument(prod.re, prod.im)
    };
  }

  const api = {
    magnitude,
    argument,
    add,
    subtract,
    multiply,
    divide,
    analyze
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ComplexMath = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
