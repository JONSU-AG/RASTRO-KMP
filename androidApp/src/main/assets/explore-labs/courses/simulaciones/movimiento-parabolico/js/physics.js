/*
 * Motor de física del movimiento parabólico (tiro oblicuo).
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 *
 * Convención de ejes:
 *   - Origen (0,0) en el punto de lanzamiento.
 *   - Eje x positivo hacia la derecha.
 *   - Eje y positivo hacia arriba.
 *   - g es la magnitud de la gravedad (positive number); la aceleración vertical es -g.
 *
 * Ecuaciones:
 *   x(t)   = x₀ + v₀·cos θ · t
 *   y(t)   = y₀ + v₀·sen θ · t − ½·g·t²
 *   vₓ(t)  = v₀·cos θ                     (constante)
 *   vᵧ(t)  = v₀·sen θ − g·t
 *
 * Altura máxima (desde el punto de lanzamiento):
 *   Δh = (v₀·sen θ)² / (2·g)          (si v₀·sen θ > 0, else 0)
 *
 * Tiempo de vuelo (y = 0):
 *   t_vuelo = (v₀·sen θ + √((v₀·sen θ)² + 2·g·y₀)) / g   (si g > 0)
 *
 * Alcance horizontal:
 *   R = v₀·cos θ · t_vuelo
 */
(function (root) {
  'use strict';

  const G_DEFAULT = 9.8;
  const EPS = 1e-9;

  function toRadians(deg) {
    return (Number(deg) * Math.PI) / 180;
  }

  function toDegrees(rad) {
    return (rad * 180) / Math.PI;
  }

  /**
   * Calcula todos los parámetros del tiro parabólico para un conjunto dado de
   * condiciones iniciales. No modifica el estado; devuelve un objeto inmutable.
   *
   * @param {Object} options
   *   {number} v0    velocidad inicial (m/s), >= 0
   *   {number} angle ángulo de lanzamiento en grados, 0..90
   *   {number} g     gravedad (m/s²), > 0
   *   {number} y0    altura inicial (m), >= 0
   *   {number} x0    posición x inicial (m), default 0
   * @returns {Object} con todos los resultados calculados
   */
  function analyze(options) {
    const v0 = Math.max(0, Number(options.v0) || 0);
    const angleDeg = Math.min(90, Math.max(0, Number(options.angle) || 0));
    const g=options.g==null?G_DEFAULT:Number(options.g);
    if(!Number.isFinite(g)||g<=0)throw new RangeError('La gravedad debe ser finita y mayor que cero.');
    const y0 = Math.max(0, Number(options.y0) || 0);
    const x0 = Number(options.x0) || 0;

    const theta = toRadians(angleDeg);
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);

    const vx0 = v0 * cos; // velocidad horizontal inicial (constante)
    const vy0 = v0 * sin; // velocidad vertical inicial

    // Altura máxima por encima del punto de lanzamiento
    const deltaH = vy0 > 0 ? (vy0 * vy0) / (2 * g) : 0;
    const hMax = y0 + deltaH;

    // Tiempo de vuelo: resolver y(t) = 0
    let tFlight;
    if (g <= EPS) {
      // Sin gravedad: nunca vuelve al suelo si vy0 >= 0 y y0 >= 0
      tFlight = vy0 > 0 ? Infinity : (y0 > 0 ? Infinity : 0);
    } else {
      const discriminant = vy0 * vy0 + 2 * g * y0;
      tFlight = (vy0 + Math.sqrt(Math.max(0, discriminant))) / g;
    }

    // Alcance horizontal
    const range = vx0 * tFlight;

    // Velocidad en el impacto (en el instante del aterrizaje)
    const vyFinal = vy0 - g * tFlight;
    const speedFinal = Math.hypot(vx0, vyFinal);

    // Tiempo al llegar a la altura máxima
    const tPeak = vy0 > 0 ? vy0 / g : 0;

    // Posición en un tiempo arbitrario t
    function positionAt(t) {
      t = Math.max(0, Math.min(t, tFlight));
      const x = x0 + vx0 * t;
      const y = y0 + vy0 * t - 0.5 * g * t * t;
      const vx = vx0;
      const vy = vy0 - g * t;
      return { t, x, y, vx, vy, speed: Math.hypot(vx, vy) };
    }

    // Puntos de la trayectoria para dibujar (muestras uniformes en tiempo)
    function trajectoryPoints(nSamples = 200) {
      const points = [];
      const steps = Math.max(2, nSamples);
      for (let i = 0; i <= steps; i += 1) {
        const tt = (tFlight / steps) * i;
        points.push(positionAt(tt));
      }
      return points;
    }

    return {
      v0,
      angleDeg,
      theta,
      g,
      y0,
      x0,
      sin,
      cos,
      vx0,
      vy0,
      deltaH,
      hMax,
      tFlight,
      range,
      vyFinal,
      speedFinal,
      tPeak,
      positionAt,
      trajectoryPoints,
      isVertical: angleDeg >= 90 - EPS,
      isHorizontal: angleDeg <= EPS
    };
  }

  /**
   * Avanza la simulación animada un paso dt.
   * Usa integración simple (posición analítica exacta para t dado).
   *
   * @param {Object} state {t, x, y, vx, vy, finished}
   * @param {Object} analysis resultado de analyze()
   * @param {number} dt paso de tiempo en segundos
   * @returns {Object} nuevo estado
   */
  function advance(state, analysis, dt) {
    if (!(dt > 0) || state.finished) {
      return { ...state };
    }

    const tNext = Math.min(state.t + dt, analysis.tFlight);
    const pos = analysis.positionAt(tNext);
    const finished = tNext >= analysis.tFlight - EPS;

    return {
      t: pos.t,
      x: pos.x,
      y: pos.y,
      vx: pos.vx,
      vy: pos.vy,
      speed: pos.speed,
      finished,
      impact: finished ? { x: pos.x, y: pos.y, vx: pos.vx, vy: pos.vy, speed: pos.speed } : null
    };
  }

  const api = {
    G_DEFAULT,
    toRadians,
    toDegrees,
    analyze,
    advance
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ParabolicPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
