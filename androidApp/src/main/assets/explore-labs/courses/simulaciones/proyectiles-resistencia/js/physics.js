/*
 * Motor de física para proyectiles con resistencia del aire.
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 *
 * Ecuaciones:
 *   dvₓ/dt = -k/m · vₓ · |v|
 *   dvᵧ/dt = -g - k/m · vᵧ · |v|
 *   dx/dt = vₓ
 *   dy/dt = vᵧ
 *
 * donde k = ½·ρ·Cd·A es el coeficiente de arrastre, |v| = √(vₓ²+vᵧ²).
 *
 * Integración: Runge-Kutta de orden 4 (RK4) para estabilidad.
 */
(function (root) {
  'use strict';

  const G = 9.81;
  const EPS = 1e-9;

  /**
   * Calcula las derivadas del estado [x, y, vx, vy].
   */
  function derivatives(state, params) {
    const [x, y, vx, vy] = state;
    const { m, k, g } = params;
    const v = Math.sqrt(vx * vx + vy * vy);
    const kOverM = k / m;

    const dvx = -kOverM * vx * v;
    const dvy = -g - kOverM * vy * v;

    return [vx, vy, dvx, dvy];
  }

  /**
   * Un paso de Runge-Kutta 4.
   */
  function rk4Step(state, params, dt) {
    const k1 = derivatives(state, params);
    const k2 = derivatives(
      state.map((v, i) => v + 0.5 * dt * k1[i]),
      params
    );
    const k3 = derivatives(
      state.map((v, i) => v + 0.5 * dt * k2[i]),
      params
    );
    const k4 = derivatives(
      state.map((v, i) => v + dt * k3[i]),
      params
    );

    return state.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  }

  /**
   * Analiza el tiro parabólico con resistencia del aire.
   *
   * @param {Object} options
   *   {number} v0    velocidad inicial (m/s), > 0
   *   {number} angle ángulo de lanzamiento (grados), 0..90
   *   {number} mass  masa (kg), > 0
   *   {number} k     coeficiente de arrastre (kg/m), >= 0
   *   {number} g     gravedad (m/s²), > 0
   * @returns {Object} con todos los resultados calculados
   */
  function analyze(options) {
    const v0 = Math.max(EPS, Number(options.v0) || 0);
    const angleDeg = Math.min(90, Math.max(0, Number(options.angle) || 0));
    const mass = Math.max(EPS, Number(options.mass) || 0);
    const k = Math.max(0, Number(options.k) || 0);
    const g = Math.max(EPS, Number(options.g) || G);

    const theta = (angleDeg * Math.PI) / 180;
    const vx0 = v0 * Math.cos(theta);
    const vy0 = v0 * Math.sin(theta);

    const params = { m: mass, k, g: g };

    // Simulación con paso de tiempo adaptativo
    const dt = 0.01;
    const maxSteps = 100000;

    let x = 0, y = 0, vx = vx0, vy = vy0, t = 0;
    const trajectory=[{x,y,vx,vy,t}];
    let maxHeight = 0;
    let range = 0;
    let impactTime = 0;

    for (let i = 0; i < maxSteps; i++) {
      const state = [x, y, vx, vy];
      const next = rk4Step(state, params, dt);

      x = next[0];
      y = next[1];
      vx = next[2];
      vy = next[3];
      t += dt;
      trajectory.push({x,y:Math.max(0,y),vx,vy,t});

      if (y > maxHeight) maxHeight = y;

      if (y < 0 && i > 0) {
        // Interpolación lineal para encontrar el impacto más preciso
        const prevY = y - vy * dt;
        const frac = prevY / (prevY - y);
        range = x - vx * dt * (1 - frac);
        impactTime = t - dt * (1 - frac);
        break;
      }

      if (i === maxSteps - 1) {
        range = x;
        impactTime = t;
      }
    }

    return {
      trajectory,
      v0,
      angleDeg,
      mass,
      k,
      g,
      theta,
      range,
      maxHeight,
      impactTime,
      vx0,
      vy0,
      // Comparación con tiro sin resistencia
      rangeNoDrag: (v0 * v0 * Math.sin(2 * theta)) / g,
      maxHeightNoDrag: (vy0 * vy0) / (2 * g),
      impactTimeNoDrag: (2 * vy0) / g
    };
  }

  const api = {
    analyze,
    G
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ProjectilePhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
