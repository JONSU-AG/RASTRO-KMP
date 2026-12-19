/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Motor Físico: Movimiento Armónico Simple (MAS) - Sistema Masa-Resorte
 * Ecuaciones: x(t) = A·cos(ωt), v(t) = -A·ω·sen(ωt), a(t) = -ω²·x(t)
 */

class SHMPhysics {
  constructor(options = {}) {
    this.m = options.m || 1.0;         // Masa en kg [0.2 - 5.0]
    this.k = options.k || 25.0;        // Constante elástica en N/m [5 - 100]
    this.A0 = options.A || 1.5;        // Amplitud en m [0.2 - 2.5]
    this.damping = options.damping || 0.0; // Coeficiente de amortiguamiento viscoso

    this.time = 0.0;
    this.history = [];
    this.maxHistory = 300;

    this.reset();
  }

  reset() {
    this.time = 0.0;
    this.x = this.A0;
    this.v = 0.0;
    this.history = [];
    this.updateDerivedValues();
    this.a = - Math.pow(this.omega, 2) * this.x;
    this.recordHistory();
  }

  setParams(params) {
    if (params.m !== undefined) this.m = Math.max(0.2, Math.min(6.0, params.m));
    if (params.k !== undefined) this.k = Math.max(5.0, Math.min(120.0, params.k));
    if (params.A !== undefined) {
      this.A0 = Math.max(0.2, Math.min(2.5, params.A));
      this.reset();
      return;
    }
    if (params.damping !== undefined) this.damping = Math.max(0.0, Math.min(0.2, params.damping));

    this.updateDerivedValues();
  }

  updateDerivedValues() {
    // Frecuencia angular natural: ω = √(k/m) [rad/s]
    this.omega = Math.sqrt(this.k / this.m);

    // Periodo natural: T = 2π / ω = 2π·√(m/k) [s]
    this.period = (2 * Math.PI) / this.omega;

    // Frecuencia: f = 1 / T = ω / (2π) [Hz]
    this.frequency = 1.0 / this.period;

    // Velocidad máxima teórica: vmax = A · ω
    this.vMax = this.A0 * this.omega;

    // Aceleración máxima teórica: amax = A · ω²
    this.aMax = this.A0 * Math.pow(this.omega, 2);

    // Energía mecánica total ideal: Em = 1/2 · k · A² [J]
    this.Em_total = 0.5 * this.k * Math.pow(this.A0, 2);
  }

  getEnergies() {
    // Energía potencial elástica: Epe = 1/2 · k · x²
    const Epe = 0.5 * this.k * Math.pow(this.x, 2);

    // Energía cinética: Ek = 1/2 · m · v²
    const Ek = 0.5 * this.m * Math.pow(this.v, 2);

    // Energía mecánica actual
    const Em = Epe + Ek;

    // Fuerza elástica restauradora de Hooke: F = -k · x
    const F_spring = - this.k * this.x;

    return {
      Epe,
      Ek,
      Em,
      F_spring
    };
  }

  /**
   * Integración numérica RK4 para contemplar amortiguamiento de forma exacta:
   * dx/dt = v
   * dv/dt = - (k/m)*x - (damping/m)*v
   */
  derivatives(pos, vel) {
    const dx = vel;
    const dv = - (this.k / this.m) * pos - (this.damping / this.m) * vel;
    return { dx, dv };
  }

  step(dt) {
    const subSteps = 4;
    const h = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      const k1 = this.derivatives(this.x, this.v);

      const x2 = this.x + 0.5 * h * k1.dx;
      const v2 = this.v + 0.5 * h * k1.dv;
      const k2 = this.derivatives(x2, v2);

      const x3 = this.x + 0.5 * h * k2.dx;
      const v3 = this.v + 0.5 * h * k2.dv;
      const k3 = this.derivatives(x3, v3);

      const x4 = this.x + h * k3.dx;
      const v4 = this.v + h * k3.dv;
      const k4 = this.derivatives(x4, v4);

      this.x += (h / 6) * (k1.dx + 2 * k2.dx + 2 * k3.dx + k4.dx);
      this.v += (h / 6) * (k1.dv + 2 * k2.dv + 2 * k3.dv + k4.dv);
    }

    this.a = - (this.k / this.m) * this.x - (this.damping / this.m) * this.v;
    this.time += dt;

    this.recordHistory();
  }

  recordHistory() {
    const energies = this.getEnergies();
    this.history.push({
      t: this.time,
      x: this.x,
      v: this.v,
      a: this.a,
      Epe: energies.Epe,
      Ek: energies.Ek,
      Em: energies.Em
    });

    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }
}

window.SHMPhysics = SHMPhysics;

