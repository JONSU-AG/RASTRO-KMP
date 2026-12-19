/*
 * Motor de probabilidad y estadística.
 */
(function (root) {
  'use strict';

  function analyze(type, nTrials) {
    const n = Math.max(1, Math.floor(Number(nTrials) || 100));
    const results = {};

    if (type === 'coin') {
      for (let i = 0; i < n; i++) {
        const r = Math.random() < 0.5 ? 0 : 1;
        results[r] = (results[r] || 0) + 1;
      }
    } else if (type === 'dice') {
      for (let i = 0; i < n; i++) {
        const r = Math.floor(Math.random() * 6) + 1;
        results[r] = (results[r] || 0) + 1;
      }
    }

    const theoretical = {};
    if (type === 'coin') {
      theoretical[0] = 0.5;
      theoretical[1] = 0.5;
    } else if (type === 'dice') {
      for (let i = 1; i <= 6; i++) {
        theoretical[i] = 1 / 6;
      }
    }

    const resultsArray = [];
    const expectedKeys = type === 'coin' ? [0, 1] : [1, 2, 3, 4, 5, 6];
    expectedKeys.forEach(k => {
      const observed = results[k] || 0;
      const observedFreq = n > 0 ? observed / n : 0;
      const expected = theoretical[k] || 0;
      resultsArray.push({
        value: k,
        observed: observed,
        expected: expected,
        observedFreq: observedFreq,
        diff: Math.abs(observedFreq - expected)
      });
    });

    return {
      type,
      nTrials: n,
      results: resultsArray,
      total: n
    };
  }

  const api = {
    analyze
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ProbMath = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
