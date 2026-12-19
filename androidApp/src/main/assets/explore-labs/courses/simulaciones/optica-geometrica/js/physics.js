/*
 * Motor de física de óptica geométrica.
 * Funciones puras, sin acceso al DOM. Funciona en Node para pruebas.
 *
 * Ecuaciones:
 *   Espejo/lente delgada: 1/f = 1/u + 1/v   →   v = f·u / (u - f)
 *   Aumento: M = -v/u
 *   Ley de Snell: n₁·sen θ₁ = n₂·sen θ₂   →   sen θ₂ = (n₁/n₂)·sen θ₁
 *   Ángulo crítico: sen θc = n₂/n₁ (si n₁ > n₂)
 *
 * Convenciones de signos (lentes/espejos delgados):
 *   u > 0: objeto real a la izquierda del elemento.
 *   f > 0: convergente (espejo cóncavo, lente convergente).
 *   f < 0: divergente (espejo convexo, lente divergente).
 *   v > 0: imagen real (lado opuesto al objeto para lentes; mismo lado para espejos cóncavos).
 *   v < 0: imagen virtual.
 *   M > 0: erecta · M < 0: invertida · |M| > 1: aumentada.
 */
(function (root) {
  'use strict';

  const TAU = 2 * Math.PI;
  const EPS = 1e-9;

  function toRadians(deg) {
    return (Number(deg) * Math.PI) / 180;
  }

  function toDegrees(rad) {
    return (rad * 180) / Math.PI;
  }

  /**
   * Calcula la imagen formada por un espejo o lente delgado.
   *
   * @param {Object} options
   *   {number|null} f     distancia focal (cm), null para espejo plano/interfaz
   *   {number} u      distancia objeto (cm), > 0
   *   {number} h      altura objeto (cm), > 0
   * @returns {Object} con v (distancia imagen), h' (tamaño imagen), M (aumento), tipo
   */
  function analyzeImage(options) {
    const f = options.f == null ? null : Number(options.f);
    const u = Math.max(EPS, Number(options.u) || 0);
    const h = Math.max(EPS, Number(options.h) || 0);

    let v, M, hImage, type;

    if (f == null) {
      // Espejo plano: v = -u (imagen virtual detrás del espejo), M = 1
      v = -u;
      M = 1;
      hImage = h;
      type = 'virtual';
    } else {
      // Ecuación del espejo/lente: 1/f = 1/u + 1/v → v = f·u/(u - f)
      const denom = u - f;
      if (Math.abs(denom) < EPS) {
        // Objeto en el foco: imagen en el infinito
        v = f > 0 ? Infinity : -Infinity;
        M = Infinity;
        hImage = Infinity;
        type = 'at-infinity';
      } else {
        v = (f * u) / denom;
        M = -v / u;
        hImage = Math.abs(M) * h;
      }

      // Preserve the focal singularity instead of overwriting it as a real image.
      if (!Number.isFinite(v)) type='at-infinity';
      else if (v > EPS) type = 'real';
      else if (v < -EPS) type = 'virtual';
      else type = 'at-infinity';
    }

    return {
      f,
      u,
      h,
      v,
      M,
      hImage: Math.abs(hImage),
      type,
      erect: M >= 0,
      magnified: Math.abs(M) > 1 + EPS,
      reduced: Math.abs(M) < 1 - EPS
    };
  }

  /**
   * Calcula refracción según la ley de Snell.
   *
   * @param {Object} options
   *   {number} n1 índice refractivo medio 1
   *   {number} n2 índice refractivo medio 2
   *   {number} theta1 ángulo de incidencia en grados
   * @returns {Object} con theta2 (grados), sinTheta2, criticalAngle, totalInternal
   */
  function analyzeRefraction(options) {
    const n1 = Math.max(EPS, Number(options.n1) || 1);
    const n2 = Math.max(EPS, Number(options.n2) || 1);
    const theta1 = toRadians(Math.min(89.9, Math.max(0, Number(options.theta1) || 0)));

    const sin1 = Math.sin(theta1);
    const ratio = n1 / n2;
    const sin2 = ratio * sin1;

    let theta2Deg = null;
    let totalInternal = false;
    let criticalAngleDeg = null;

    if (sin2 > 1 + EPS) {
      // Reflexión total interna
      totalInternal = true;
      theta2Deg = null;
    } else {
      theta2Deg = toDegrees(Math.asin(Math.min(1, Math.max(-1, sin2))));
    }

    if (n1 > n2 + EPS) {
      const sinC = n2 / n1;
      criticalAngleDeg = toDegrees(Math.asin(Math.min(1, Math.max(-1, sinC))));
    }

    return {
      n1,
      n2,
      theta1: toDegrees(theta1),
      theta1Rad: theta1,
      sin1,
      ratio,
      sin2,
      theta2: theta2Deg,
      theta2Rad: theta2Deg == null ? null : toRadians(theta2Deg),
      totalInternal,
      criticalAngle: criticalAngleDeg,
      hasCritical: criticalAngleDeg != null
    };
  }

  /**
   * Calcula rayos principales para lentes/espejos.
   * Devuelve puntos de trazado para dibujar.
   *
   * @param {Object} info resultado de analyzeImage
   * @param {string} elementType 'mirror' | 'lens'
   * @param {number} elementX posición x del elemento en canvas
   * @param {number} scale px por cm
   * @returns {Array} array de rayo {from: {x,y}, to: {x,y}, type}
   */
  function principalRays(info,elementType,elementX,scale) {
    const rays=[],height=info.h*scale,xObject=elementX-info.u*scale;
    const object={x:xObject,y:height},vertex={x:elementX,y:0},parallel={x:elementX,y:height};
    const direction=elementType==='mirror'?-1:1;
    const signedHeight=info.M*height;
    const image=Number.isFinite(info.v)?{x:elementX+direction*info.v*scale,y:signedHeight}:null;
    const length=160*scale;
    function outgoing(start,dy) {
      const end={x:start.x+direction*length,y:start.y+dy*length};
      rays.push({from:start,to:end,type:elementType==='mirror'?'reflected':'refracted'});
      if(image&&info.type==='virtual')rays.push({from:start,to:image,type:'virtual'});
    }
    rays.push({from:object,to:parallel,type:'incident'});
    outgoing(parallel,info.f==null?0:-height/(info.f*scale));
    rays.push({from:object,to:vertex,type:'incident'});
    outgoing(vertex,-height/(info.u*scale));
    return rays;
  }

  const api = {
    TAU,
    toRadians,
    toDegrees,
    analyzeImage,
    analyzeRefraction,
    principalRays
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.OpticsPhysics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
