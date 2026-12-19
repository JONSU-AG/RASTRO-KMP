/**
 * Constructor 3D de Inducción Electromagnética: Imán Móvil, Bobina y Galvanómetro
 * Desarrollado por JOHJNA para RASTRO con Three.js / WebGL
 */

class InductionBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'induction_root';
    this.scene.add(this.root);

    // Parámetros físicos
    this.turns = 8;
    this.resistance = 10; // Ohmios
    this.isCircuitClosed = true;
    this.magnetPolarity = 1; // 1: Norte hacia la derecha (+X), -1: invertido
    this.magnetX = -4.5;
    this.prevMagnetX = -4.5;
    this.velocity = 0; // cm/s
    this.dipoleMoment = 2.5;
    this.coilRadius = 1.3;
    this.coilLength = 2.8;

    this.selectables = [];

    this._createMaterials();
    this._buildCoil();
    this._buildMovingMagnet();
    this._buildGalvanometerAndBulb();
    this._buildCircuitWires();
  }

  _createMaterials() {
    this.materials = {
      north: new THREE.MeshStandardMaterial({
        color: 0xef4444, // Rojo
        metalness: 0.35,
        roughness: 0.3
      }),
      south: new THREE.MeshStandardMaterial({
        color: 0x2563eb, // Azul
        metalness: 0.35,
        roughness: 0.3
      }),
      copper: new THREE.MeshStandardMaterial({
        color: 0xb45309, // Cobre
        metalness: 0.75,
        roughness: 0.25
      }),
      coilCore: new THREE.MeshPhysicalMaterial({
        color: 0x334155,
        transparent: true,
        opacity: 0.2,
        roughness: 0.5
      }),
      galvanometerCase: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.7,
        roughness: 0.3
      }),
      galvanometerDial: new THREE.MeshBasicMaterial({
        color: 0xf8fafc
      }),
      galvanometerNeedle: new THREE.MeshBasicMaterial({
        color: 0xd97706 // Aguja naranja ámbar
      }),
      bulbGlass: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.35,
        transmission: 0.9,
        roughness: 0.1,
        depthWrite: false
      }),
      bulbFilament: new THREE.MeshBasicMaterial({
        color: 0x475569 // Apagado por defecto
      }),
      fieldLine: new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.4
      }),
      inducedArrow: new THREE.MeshBasicMaterial({
        color: 0x10b981 // Verde para corriente / campo inducido
      })
    };
  }

  _buildCoil() {
    this.coilGroup = new THREE.Group();
    this.root.add(this.coilGroup);

    // Cilindro hueco base soporte de la bobina
    const coreGeom = new THREE.CylinderGeometry(this.coilRadius * 0.95, this.coilRadius * 0.95, this.coilLength, 24, 1, true);
    coreGeom.rotateZ(Math.PI / 2);
    const coreMesh = new THREE.Mesh(coreGeom, this.materials.coilCore);
    this.coilGroup.add(coreMesh);

    // Hélice de cobre que representa las N espiras
    this.wireMesh = null;
    this.rebuildTurns(this.turns);
  }

  rebuildTurns(turnsCount) {
    this.turns = Math.max(2, Math.min(16, turnsCount));

    if (this.wireMesh) {
      this.coilGroup.remove(this.wireMesh);
    }

    const points = [];
    const totalPoints = 300;
    const r = this.coilRadius;
    const l = this.coilLength;

    for (let i = 0; i <= totalPoints; i++) {
      const t = i / totalPoints;
      const angle = t * Math.PI * 2 * this.turns;
      const x = (t - 0.5) * l;
      const y = r * Math.cos(angle);
      const z = r * Math.sin(angle);
      points.push(new THREE.Vector3(x, y, z));
    }

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeom = new THREE.TubeGeometry(curve, 180, 0.08, 10, false);
    this.wireMesh = new THREE.Mesh(tubeGeom, this.materials.copper);
    this.coilGroup.add(this.wireMesh);
  }

  _buildMovingMagnet() {
    this.magnetGroup = new THREE.Group();
    this.magnetGroup.name = 'magnet';
    this.root.add(this.magnetGroup);

    const length = 3.6;
    const halfL = length / 2;
    const width = 1.0;
    const height = 0.7;

    // Polo Derecho (+X)
    const geoR = new THREE.BoxGeometry(halfL, height, width);
    this.meshRight = new THREE.Mesh(geoR, this.materials.north);
    this.meshRight.position.x = halfL / 2;
    this.magnetGroup.add(this.meshRight);

    // Polo Izquierdo (-X)
    const geoL = new THREE.BoxGeometry(halfL, height, width);
    this.meshLeft = new THREE.Mesh(geoL, this.materials.south);
    this.meshLeft.position.x = -halfL / 2;
    this.magnetGroup.add(this.meshLeft);

    // Líneas de campo unidas al imán móvil
    this.magnetLinesGroup = new THREE.Group();
    this.magnetGroup.add(this.magnetLinesGroup);

    const loopRadii = [
      { rx: 2.2, ry: 1.2 },
      { rx: 3.4, ry: 2.1 }
    ];

    loopRadii.forEach(r => {
      const pts = [];
      const segs = 36;
      for (let i = 0; i <= segs; i++) {
        const th = (i / segs) * Math.PI;
        pts.push(new THREE.Vector3(r.rx * Math.cos(th), r.ry * Math.sin(th), 0));
      }
      const geom = new THREE.BufferGeometry().setFromPoints(pts);
      this.magnetLinesGroup.add(new THREE.Line(geom, this.materials.fieldLine));

      const ptsBottom = pts.map(p => new THREE.Vector3(p.x, -p.y, 0));
      const geomB = new THREE.BufferGeometry().setFromPoints(ptsBottom);
      this.magnetLinesGroup.add(new THREE.Line(geomB, this.materials.fieldLine));
    });

    this.updateMagnetPosition(this.magnetX);
    this.selectables.push(this.magnetGroup);
  }

  _buildGalvanometerAndBulb() {
    this.galvanometerGroup = new THREE.Group();
    this.galvanometerGroup.position.set(0, -3.2, 0);
    this.root.add(this.galvanometerGroup);

    // Carcasa rectangular del voltímetro/galvanómetro
    const boxGeom = new THREE.BoxGeometry(3.6, 2.0, 0.8);
    const boxMesh = new THREE.Mesh(boxGeom, this.materials.galvanometerCase);
    this.galvanometerGroup.add(boxMesh);

    // Esfera / Dial semicircular
    const dialGeom = new THREE.PlaneGeometry(3.2, 1.4);
    const dialMesh = new THREE.Mesh(dialGeom, this.materials.galvanometerDial);
    dialMesh.position.set(0, 0.1, 0.41);
    this.galvanometerGroup.add(dialMesh);

    // Pivote y aguja indicadora
    this.needlePivot = new THREE.Group();
    this.needlePivot.position.set(0, -0.4, 0.43);
    this.galvanometerGroup.add(this.needlePivot);

    const needleGeom = new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8);
    needleGeom.translate(0, 0.55, 0);
    this.needleMesh = new THREE.Mesh(needleGeom, this.materials.galvanometerNeedle);
    this.needlePivot.add(this.needleMesh);

    // Bombilla incandescente indicadora al lado del galvanómetro
    this.bulbGroup = new THREE.Group();
    this.bulbGroup.position.set(2.8, -3.0, 0);
    this.root.add(this.bulbGroup);

    // Base metálica de la bombilla
    const baseGeom = new THREE.CylinderGeometry(0.3, 0.3, 0.4, 16);
    const baseMesh = new THREE.Mesh(baseGeom, this.materials.copper);
    baseMesh.position.y = -0.3;
    this.bulbGroup.add(baseMesh);

    // Ampolla de vidrio
    const glassGeom = new THREE.SphereGeometry(0.55, 24, 24);
    glassGeom.scale(1, 1.25, 1);
    const glassMesh = new THREE.Mesh(glassGeom, this.materials.bulbGlass);
    glassMesh.position.y = 0.3;
    this.bulbGroup.add(glassMesh);

    // Filamento emisor
    const filGeom = new THREE.SphereGeometry(0.18, 12, 12);
    this.filamentMesh = new THREE.Mesh(filGeom, this.materials.bulbFilament);
    this.filamentMesh.position.y = 0.3;
    this.bulbGroup.add(this.filamentMesh);
  }

  _buildCircuitWires() {
    this.wiresGroup = new THREE.Group();
    this.root.add(this.wiresGroup);

    // Conexión desde el extremo izquierdo de la bobina al galvanómetro
    const pts1 = [
      new THREE.Vector3(-this.coilLength * 0.5, -this.coilRadius, 0),
      new THREE.Vector3(-this.coilLength * 0.5, -2.5, 0),
      new THREE.Vector3(-1.2, -2.5, 0),
      new THREE.Vector3(-1.2, -3.2, 0)
    ];
    const geom1 = new THREE.BufferGeometry().setFromPoints(pts1);
    const wire1 = new THREE.Line(geom1, this.materials.copper);
    this.wiresGroup.add(wire1);

    // Conexión desde el extremo derecho al galvanómetro y bombilla
    const pts2 = [
      new THREE.Vector3(this.coilLength * 0.5, -this.coilRadius, 0),
      new THREE.Vector3(this.coilLength * 0.5, -2.5, 0),
      new THREE.Vector3(2.8, -2.5, 0),
      new THREE.Vector3(2.8, -2.8, 0)
    ];
    const geom2 = new THREE.BufferGeometry().setFromPoints(pts2);
    const wire2 = new THREE.Line(geom2, this.materials.copper);
    this.wiresGroup.add(wire2);
  }

  setPolarity(polarity) {
    this.magnetPolarity = polarity;
    if (polarity === 1) {
      // Norte a la derecha (+X)
      this.meshRight.material = this.materials.north;
      this.meshLeft.material = this.materials.south;
    } else {
      // Sur a la derecha (+X)
      this.meshRight.material = this.materials.south;
      this.meshLeft.material = this.materials.north;
    }
  }

  setCircuitState(isClosed) {
    this.isCircuitClosed = isClosed;
  }

  updateMagnetPosition(x) {
    this.prevMagnetX = this.magnetX;
    this.magnetX = Math.max(-6.5, Math.min(6.5, x));
    this.magnetGroup.position.x = this.magnetX;
  }

  /**
   * Cálculo Físico Exacto de Flujo y FEM
   */
  calculateInduction(delta) {
    // Calcular velocidad instantánea (cm/s)
    if (delta > 0.0001) {
      this.velocity = (this.magnetX - this.prevMagnetX) / delta;
      this.prevMagnetX = this.magnetX;
    } else {
      this.velocity = 0;
    }

    const x = this.magnetX;
    const a = this.coilRadius;
    const pol = this.magnetPolarity; // 1 o -1

    // Flujo dipolar analítico que cruza la bobina centrada en 0
    // Phi_B(x) ≈ (mu0 * m / 2) * a^2 / (a^2 + x^2)^(3/2) * pol
    const denom = Math.pow(a * a + x * x, 1.5);
    const flux = (this.dipoleMoment * 0.5 * a * a / denom) * pol; // en Wb aproximados

    // Derivada dPhi/dx
    // d/dx [1 / (a^2 + x^2)^(3/2)] = -3x / (a^2 + x^2)^(5/2)
    const dFlux_dx = (-3 * x * this.dipoleMoment * 0.5 * a * a / Math.pow(a * a + x * x, 2.5)) * pol;

    // dPhi/dt = (dPhi/dx) * v
    const dFlux_dt = dFlux_dx * this.velocity;

    // Ley de Faraday: FEM = -N * (dPhi/dt)
    // Multiplicamos por factor de escala visual para lecturas claras (en Voltios)
    const emf = -this.turns * dFlux_dt * 8.0;

    // Corriente inducida según la condición del circuito (Ley de Ohm)
    let current = 0;
    if (this.isCircuitClosed) {
      current = emf / this.resistance; // Amperios
    } else {
      current = 0; // Circuito abierto: R -> infinito
    }

    // Actualizar aguja del galvanómetro (desviación angular proporcional a la FEM)
    const maxDeflection = Math.PI / 4; // 45 grados
    const targetAngle = -Math.max(-maxDeflection, Math.min(maxDeflection, emf * 0.25));
    this.needlePivot.rotation.z += (targetAngle - this.needlePivot.rotation.z) * 0.35;

    // Actualizar brillo del filamento de la bombilla (proporcional a I^2 * R)
    const power = Math.min(1.0, current * current * this.resistance * 0.5);
    if (this.isCircuitClosed && power > 0.01) {
      this.filamentMesh.material.color.setRGB(
        1.0,
        0.5 + 0.5 * power,
        0.1 + 0.3 * (1 - power)
      );
    } else {
      this.filamentMesh.material.color.setHex(0x475569);
    }

    return {
      flux,
      dFlux_dt,
      emf,
      current,
      velocity: this.velocity,
      turns: this.turns,
      isClosed: this.isCircuitClosed,
      polarity: this.magnetPolarity
    };
  }

  update(delta) {
    return this.calculateInduction(delta);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = InductionBuilder;
}
