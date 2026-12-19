/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Motor Físico: Péndulo Simple No Lineal (RK4)
 * Ecuación: d²θ/dt² + (g/L) * sen(θ) + γ * (dθ/dt) = 0
 */

class PendulumPhysics {
  constructor(options = {}) {
    this.L = options.length || 1.8;       // Longitud en metros [0.3 - 4.0]
    this.m = options.mass || 1.0;         // Masa en kg [0.1 - 10.0]
    this.g = options.gravity || 9.81;     // Gravedad en m/s² [1.0 - 25.0]
    this.damping = options.damping || 0.0;// Amortiguamiento [0 - 0.2]

    this.theta0 = options.initialAngle || (35 * Math.PI / 180); // Ángulo inicial en rad
    this.theta = this.theta0;             // Ángulo actual en rad
    this.omega = 0.0;                     // Velocidad angular en rad/s
    this.alpha = 0.0;                     // Aceleración angular en rad/s²

    this.time = 0.0;
    this.history = [];                    // Buffer para gráficas temporales
    this.maxHistory = 300;

    this.updateDerivedValues();
  }

  setLength(L) {
    this.L = Math.max(0.2, Math.min(5.0, L));
    this.updateDerivedValues();
  }

  setMass(m) {
    this.m = Math.max(0.1, Math.min(10.0, m));
    this.updateDerivedValues();
  }

  setGravity(g) {
    this.g = Math.max(0.5, Math.min(30.0, g));
    this.updateDerivedValues();
  }

  setInitialAngle(deg) {
    this.theta0 = (deg * Math.PI) / 180;
    this.reset();
  }

  setDamping(b) {
    this.damping = Math.max(0.0, Math.min(0.5, b));
  }

  reset() {
    this.theta = this.theta0;
    this.omega = 0.0;
    this.alpha = - (this.g / this.L) * Math.sin(this.theta);
    this.time = 0.0;
    this.history = [];
    this.updateDerivedValues();
  }

  /**
   * Derivada del sistema:
   * dθ/dt = ω
   * dω/dt = - (g/L)*sin(θ) - damping*ω
   */
  derivatives(th, om) {
    const dTheta = om;
    const dOmega = - (this.g / this.L) * Math.sin(th) - (this.damping * om);
    return { dTheta, dOmega };
  }

  /**
   * Integración numérica Runge-Kutta de 4to orden (RK4)
   * Conserva la energía mecánica con error de orden O(dt^5)
   */
  step(dt) {
    // Si dt es muy grande, subdividir en substeps para máxima estabilidad
    const subSteps = 4;
    const h = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      // k1
      const k1 = this.derivatives(this.theta, this.omega);

      // k2
      const th2 = this.theta + 0.5 * h * k1.dTheta;
      const om2 = this.omega + 0.5 * h * k1.dOmega;
      const k2 = this.derivatives(th2, om2);

      // k3
      const th3 = this.theta + 0.5 * h * k2.dTheta;
      const om3 = this.omega + 0.5 * h * k2.dOmega;
      const k3 = this.derivatives(th3, om3);

      // k4
      const th4 = this.theta + h * k3.dTheta;
      const om4 = this.omega + h * k3.dOmega;
      const k4 = this.derivatives(th4, om4);

      // Actualizar estado
      this.theta += (h / 6) * (k1.dTheta + 2 * k2.dTheta + 2 * k3.dTheta + k4.dTheta);
      this.omega += (h / 6) * (k1.dOmega + 2 * k2.dOmega + 2 * k3.dOmega + k4.dOmega);
    }

    this.alpha = - (this.g / this.L) * Math.sin(this.theta) - (this.damping * this.omega);
    this.time += dt;

    this.recordHistory();
  }

  updateDerivedValues() {
    // Periodo armónico lineal (pequeñas oscilaciones, sen(θ) ≈ θ)
    this.linearPeriod = 2 * Math.PI * Math.sqrt(this.L / this.g);
    this.linearFrequency = 1 / this.linearPeriod;

    // Periodo no lineal real aproximado por serie de potencias (Fórmula de Borda)
    // T = T0 * (1 + (1/16)*θ0² + (11/3072)*θ0⁴ + ...)
    const a0 = Math.abs(this.theta0);
    const term1 = 1.0;
    const term2 = (1.0 / 16.0) * Math.pow(a0, 2);
    const term3 = (11.0 / 3072.0) * Math.pow(a0, 4);
    this.realPeriod = this.linearPeriod * (term1 + term2 + term3);
    this.realFrequency = 1 / this.realPeriod;

    // Discrepancia porcentual entre el modelo lineal y el real
    this.periodDiscrepancyPct = ((this.realPeriod - this.linearPeriod) / this.linearPeriod) * 100;
  }

  getEnergies() {
    // Altura relativa al punto más bajo h = L * (1 - cos(θ))
    const h = this.L * (1 - Math.cos(this.theta));
    const Ep = this.m * this.g * h; // Joules

    // Velocidad tangencial v = L * ω
    const v = this.L * this.omega;
    const Ek = 0.5 * this.m * Math.pow(v, 2); // Joules

    const Em = Ep + Ek; // Energía Mecánica Total

    // Tensión del hilo: T = m * (g * cos(θ) + L * ω²)
    const tension = this.m * (this.g * Math.cos(this.theta) + this.L * Math.pow(this.omega, 2));

    return {
      h,
      v,
      Ep,
      Ek,
      Em,
      tension
    };
  }

  recordHistory() {
    const energies = this.getEnergies();
    this.history.push({
      t: this.time,
      thetaDeg: (this.theta * 180) / Math.PI,
      omega: this.omega,
      Ep: energies.Ep,
      Ek: energies.Ek,
      Em: energies.Em
    });

    if (this.history.length > this.maxHistory) {
      this.history.shift();
    }
  }
}

window.PendulumPhysics = PendulumPhysics;

