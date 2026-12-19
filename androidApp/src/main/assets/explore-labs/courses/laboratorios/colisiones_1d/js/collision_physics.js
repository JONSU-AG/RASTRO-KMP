/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Motor Físico: Colisiones Unidimensionales (1D)
 * Conservación de Momento Lineal, Coeficiente de Restitución y Balance Energético
 */

class CollisionPhysics {
  constructor(options = {}) {
    // Parámetros de los cuerpos
    this.m1 = options.m1 || 2.0;       // kg
    this.m2 = options.m2 || 1.0;       // kg
    this.v1_init = options.v1 || 3.0;  // m/s
    this.v2_init = options.v2 || -1.5; // m/s
    this.e = options.e !== undefined ? options.e : 1.0; // Restitución (1=Elástica, 0=Inelástica)

    // Dimensiones del carril de aire [m]
    this.trackLength = 10.0;
    this.minX = -4.5;
    this.maxX = 4.5;

    // Estado dinámico
    this.reset();
  }

  reset() {
    this.time = 0.0;
    this.hasCollided = false;
    this.attached = false;

    // Posiciones iniciales separadas
    this.x1 = -2.5;
    this.x2 = 2.0;

    this.v1 = this.v1_init;
    this.v2 = this.v2_init;

    // Anchos de los carros dependientes de la masa (0.5 a 1.0 m)
    this.w1 = 0.5 + 0.1 * Math.min(5, this.m1);
    this.w2 = 0.5 + 0.1 * Math.min(5, this.m2);

    this.calculateTheoreticalOutcomes();
    this.recordInitialState();
  }

  setParams(params) {
    if (params.m1 !== undefined) this.m1 = Math.max(0.2, Math.min(10.0, params.m1));
    if (params.m2 !== undefined) this.m2 = Math.max(0.2, Math.min(10.0, params.m2));
    if (params.v1 !== undefined) this.v1_init = Math.max(-6.0, Math.min(6.0, params.v1));
    if (params.v2 !== undefined) this.v2_init = Math.max(-6.0, Math.min(6.0, params.v2));
    if (params.e !== undefined) this.e = Math.max(0.0, Math.min(1.0, params.e));

    this.reset();
  }

  calculateTheoreticalOutcomes() {
    const m1 = this.m1;
    const m2 = this.m2;
    const v1i = this.v1_init;
    const v2i = this.v2_init;
    const e = this.e;

    // Momento lineal inicial total: p_total = m1*v1 + m2*v2
    this.p_initial = m1 * v1i + m2 * v2i;

    // Energía cinética inicial total: Ek_total = 0.5*m1*v1² + 0.5*m2*v2²
    this.Ek_initial = 0.5 * m1 * Math.pow(v1i, 2) + 0.5 * m2 * Math.pow(v2i, 2);

    // Fórmulas analíticas de velocidades post-colisión con coeficiente de restitución e:
    // v1f = [(m1 - e*m2)/(m1 + m2)]*v1i + [((1 + e)*m2)/(m1 + m2)]*v2i
    // v2f = [((1 + e)*m1)/(m1 + m2)]*v1i + [(m2 - e*m1)/(m1 + m2)]*v2i
    this.v1_final = ((m1 - e * m2) / (m1 + m2)) * v1i + (((1 + e) * m2) / (m1 + m2)) * v2i;
    this.v2_final = (((1 + e) * m1) / (m1 + m2)) * v1i + ((m2 - e * m1) / (m1 + m2)) * v2i;

    // Momento lineal final analítico
    this.p_final = m1 * this.v1_final + m2 * this.v2_final;

    // Energía cinética final analítica
    this.Ek_final = 0.5 * m1 * Math.pow(this.v1_final, 2) + 0.5 * m2 * Math.pow(this.v2_final, 2);

    // Pérdida de energía cinética: ΔEk = Ek_final - Ek_initial
    this.deltaEk = this.Ek_final - this.Ek_initial;
    this.pctEkLost = this.Ek_initial > 0 ? (Math.abs(this.deltaEk) / this.Ek_initial) * 100 : 0;
  }

  recordInitialState() {
    this.initialSnapshot = {
      m1: this.m1,
      m2: this.m2,
      v1: this.v1_init,
      v2: this.v2_init,
      p1: this.m1 * this.v1_init,
      p2: this.m2 * this.v2_init,
      pTotal: this.p_initial,
      Ek1: 0.5 * this.m1 * Math.pow(this.v1_init, 2),
      Ek2: 0.5 * this.m2 * Math.pow(this.v2_init, 2),
      EkTotal: this.Ek_initial
    };
  }

  getCurrentState() {
    const p1 = this.m1 * this.v1;
    const p2 = this.m2 * this.v2;
    const pTotal = p1 + p2;

    const Ek1 = 0.5 * this.m1 * Math.pow(this.v1, 2);
    const Ek2 = 0.5 * this.m2 * Math.pow(this.v2, 2);
    const EkTotal = Ek1 + Ek2;

    return {
      time: this.time,
      x1: this.x1,
      x2: this.x2,
      v1: this.v1,
      v2: this.v2,
      p1,
      p2,
      pTotal,
      Ek1,
      Ek2,
      EkTotal,
      hasCollided: this.hasCollided,
      attached: this.attached
    };
  }

  step(dt) {
    const subSteps = 5;
    const h = dt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      if (this.attached) {
        // En choque perfectamente inelástico, se mueven juntos
        this.x1 += this.v1 * h;
        this.x2 = this.x1 + 0.5 * (this.w1 + this.w2);
      } else {
        this.x1 += this.v1 * h;
        this.x2 += this.v2 * h;

        // Detección de colisión entre el frente derecho del carro 1 y el frente izquierdo del carro 2
        const contactDist = 0.5 * (this.w1 + this.w2);
        const currentDist = this.x2 - this.x1;

        if (currentDist <= contactDist && (this.v1 - this.v2) > 0) {
          // Ha ocurrido el choque
          this.hasCollided = true;

          if (this.e === 0) {
            // Choque perfectamente inelástico: quedan acoplados
            this.attached = true;
            const commonV = (this.m1 * this.v1 + this.m2 * this.v2) / (this.m1 + this.m2);
            this.v1 = commonV;
            this.v2 = commonV;
            // Ajustar posición para evitar superposición
            const center = 0.5 * (this.x1 + this.x2);
            this.x1 = center - 0.5 * contactDist;
            this.x2 = center + 0.5 * contactDist;
          } else {
            // Choque elástico o parcialmente inelástico
            const v1_new = ((this.m1 - this.e * this.m2) / (this.m1 + this.m2)) * this.v1 +
                           (((1 + this.e) * this.m2) / (this.m1 + this.m2)) * this.v2;
            const v2_new = (((1 + this.e) * this.m1) / (this.m1 + this.m2)) * this.v1 +
                           ((this.m2 - this.e * this.m1) / (this.m1 + this.m2)) * this.v2;

            this.v1 = v1_new;
            this.v2 = v2_new;

            // Separar ligeramente para evitar colisiones múltiples falsas en el siguiente substep
            this.x1 = this.x2 - contactDist - 0.001;
          }
        }
      }

      // Rebote con los topes de los extremos del carril
      if (this.x1 - 0.5 * this.w1 <= this.minX && this.v1 < 0) {
        this.v1 = -this.v1;
        this.x1 = this.minX + 0.5 * this.w1;
      }
      if (this.x2 + 0.5 * this.w2 >= this.maxX && this.v2 > 0) {
        this.v2 = -this.v2;
        this.x2 = this.maxX - 0.5 * this.w2;
      }
    }

    this.time += dt;
  }
}

window.CollisionPhysics = CollisionPhysics;

