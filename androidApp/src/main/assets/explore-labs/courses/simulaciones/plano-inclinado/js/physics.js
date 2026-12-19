/*
 * Motor de física del plano inclinado.
 * Funciones puras, sin acceso al DOM. También funciona en Node para pruebas.
 *
 * Convención: eje paralelo al plano, positivo hacia abajo del plano.
 *   - x: distancia recorrida desde el extremo superior, en metros.
 *   - v: velocidad con signo (positiva hacia abajo), en m/s.
 */
(function (root) {
  'use strict';

  const G = 9.8;
  const EPS = 1e-9;
  const VEL_EPS = 1e-6;

  function toRadians(deg) {
    return (Number(deg) * Math.PI) / 180;
  }

  function toDegrees(rad) {
    return (rad * 180) / Math.PI;
  }

  /**
   * Analiza las fuerzas sobre el bloque en un instante.
   * Si la velocidad es cero y la fricción estática no alcanza,
   * devuelve la aceleración que tendría al comenzar a deslizar.
   */
  function analyze(options) {
    const angleDeg = Number(options.angleDeg);
    const mass = Number(options.mass);
    const muS = Number(options.muS);
    const muK = Number(options.muK);
    const gravity = options.gravity == null ? G : Number(options.gravity);
    const velocity = Number(options.velocity) || 0;

    const theta = toRadians(angleDeg);
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);

    const weight = mass * gravity;
    const weightParallel = weight * sin;
    const weightPerpendicular = weight * cos;
    const normal = weightPerpendicular;
    const fsMax = muS * normal;
    const fkMax = muK * normal;
    const criticalAngle = toDegrees(Math.atan(muS));
    const canStayAtRest = weightParallel <= fsMax + EPS;

    let motion = 'rest';
    if (velocity > VEL_EPS) motion = 'down';
    else if (velocity < -VEL_EPS) motion = 'up';

    let frictionType;
    let frictionSigned;
    let acceleration;
    let willSlide = false;

    if (motion === 'down') {
      frictionType = 'kinetic';
      frictionSigned = -fkMax; // se opone al movimiento: hacia arriba del plano
      acceleration = gravity * (sin - muK * cos);
    } else if (motion === 'up') {
      frictionType = 'kinetic';
      frictionSigned = fkMax; // apunta hacia abajo del plano
      acceleration = gravity * (sin + muK * cos);
    } else if (canStayAtRest) {
      frictionType = 'static';
      frictionSigned = -weightParallel;
      acceleration = 0;
    } else {
      // En reposo, pero la fricción estática máxima no alcanza.
      willSlide = true;
      frictionType = 'kinetic';
      frictionSigned = -fkMax;
      acceleration = gravity * (sin - muK * cos);
    }

    const frictionMagnitude = Math.abs(frictionSigned);
    const netForce = mass * acceleration;

    return {
      angleDeg,
      mass,
      muS,
      muK,
      gravity,
      theta,
      sin,
      cos,
      weight,
      weightParallel,
      weightPerpendicular,
      normal,
      fsMax,
      fkMax,
      frictionType,
      frictionSigned,
      frictionMagnitude,
      acceleration,
      netForce,
      criticalAngle,
      canStayAtRest,
      willSlide,
      motion,
      velocity
    };
  }

  /**
   * Integra el movimiento durante dt segundos con subpasos pequeños.
   * Devuelve el nuevo estado y, si corresponde, el extremo alcanzado.
   */
  function advance(state, options, dt) {
    const planeLength = options.planeLength == null ? 8 : Number(options.planeLength);
    let x = Number(state.x);
    let v = Number(state.v);
    let t = Number(state.t || 0) + dt;
    let end = null;
    let impactVelocity = v;

    if (!(dt > 0)) {
      return { x, v, t, end, impactVelocity };
    }

    const steps = Math.max(1, Math.ceil(dt / 0.004));
    const h = dt / steps;

    for (let i = 0; i < steps; i += 1) {
      const info = analyze({
        angleDeg: options.angleDeg,
        mass: options.mass,
        muS: options.muS,
        muK: options.muK,
        gravity: options.gravity,
        velocity: v
      });

      let vNext = v + info.acceleration * h;

      // Si la velocidad cambia de sentido por una desaceleración, se detiene
      // y en el siguiente subpaso se decide si la fricción estática lo sostiene.
      if (v > VEL_EPS && vNext < 0) vNext = 0;
      if (v < -VEL_EPS && vNext > 0) vNext = 0;

      const xNext = x + 0.5 * (v + vNext) * h;
      x = xNext;
      v = vNext;

      if (x <= 0) {
        x = 0;
        v = 0;
        end = 'top';
        impactVelocity = vNext;
        break;
      }

      if (x >= planeLength) {
        x = planeLength;
        v = 0;
        end = 'bottom';
        impactVelocity = vNext;
        break;
      }
    }

    return { x, v, t, end, impactVelocity };
  }

  const api = {
    G,
    toRadians,
    toDegrees,
    analyze,
    advance
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.PlanoInclinadoPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
