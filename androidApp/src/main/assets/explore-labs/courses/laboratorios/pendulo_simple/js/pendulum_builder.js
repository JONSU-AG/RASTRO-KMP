/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Constructor Visual 3D: Péndulo Simple, Soporte Mecánico y Vectores (Three.js)
 */

class PendulumBuilder {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.pivotY = 2.8; // Altura fija del punto de pivote
    this.showVectors = true;

    this.initMaterials();
    this.buildRig();
    this.buildPendulum();
    this.buildProtractor();
    this.buildVectors();
  }

  initMaterials() {
    this.matSupport = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.8,
      roughness: 0.25
    });

    this.matPivot = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2
    });

    this.matString = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.6,
      roughness: 0.4
    });

    this.matBob = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.7,
      roughness: 0.2
    });

    this.matTrail = new THREE.LineBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.45
    });
  }

  buildRig() {
    // 1. Viga superior horizontal de soporte
    const beamGeo = new THREE.BoxGeometry(4.8, 0.22, 0.6);
    const beam = new THREE.Mesh(beamGeo, this.matSupport);
    beam.position.set(0, this.pivotY + 0.15, 0);
    this.rootGroup.add(beam);

    // 2. Columnas laterales
    [-2.2, 2.2].forEach(x => {
      const colGeo = new THREE.CylinderGeometry(0.08, 0.08, 6.5, 16);
      const col = new THREE.Mesh(colGeo, this.matSupport);
      col.position.set(x, this.pivotY - 3.1, 0);
      this.rootGroup.add(col);

      // Base
      const baseGeo = new THREE.CylinderGeometry(0.35, 0.4, 0.1, 16);
      const base = new THREE.Mesh(baseGeo, this.matSupport);
      base.position.set(x, this.pivotY - 6.35, 0);
      this.rootGroup.add(base);
    });

    // 3. Pivote central con rodamiento cilíndrico
    const pivotGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.4, 24);
    const pivot = new THREE.Mesh(pivotGeo, this.matPivot);
    pivot.rotation.x = Math.PI / 2;
    pivot.position.set(0, this.pivotY, 0);
    this.rootGroup.add(pivot);
  }

  buildProtractor() {
    // Transportador semicircular graduado en el pivote
    const protractorGroup = new THREE.Group();
    protractorGroup.position.set(0, this.pivotY, -0.05);

    const arcGeo = new THREE.RingGeometry(1.0, 1.04, 64, 1, Math.PI * 0.85, Math.PI * 1.3);
    const arcMat = new THREE.MeshBasicMaterial({ color: 0x64748b, side: THREE.DoubleSide });
    const arc = new THREE.Mesh(arcGeo, arcMat);
    protractorGroup.add(arc);

    // Marcas de ángulo: 0°, ±15°, ±30°, ±45°, ±60°
    const angles = [-60, -45, -30, -15, 0, 15, 30, 45, 60];
    angles.forEach(deg => {
      const rad = (-deg - 90) * (Math.PI / 180);
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector2(Math.cos(rad) * 0.92, Math.sin(rad) * 0.92),
        new THREE.Vector2(Math.cos(rad) * 1.08, Math.sin(rad) * 1.08)
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color: deg === 0 ? 0xef4444 : (Math.abs(deg) <= 15 ? 0x10b981 : 0x94a3b8)
      });
      const tick = new THREE.Line(lineGeo, lineMat);
      protractorGroup.add(tick);
    });

    this.rootGroup.add(protractorGroup);
  }

  buildPendulum() {
    this.pendulumArm = new THREE.Group();
    this.pendulumArm.position.set(0, this.pivotY, 0);

    // Hilo / Varilla cilíndrica (origen en Y=0, extendiéndose hacia abajo -L)
    this.stringGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 16);
    this.stringGeo.translate(0, -0.5, 0); // Ajustar pivote al extremo superior
    this.stringMesh = new THREE.Mesh(this.stringGeo, this.matString);
    this.pendulumArm.add(this.stringMesh);

    // Esfera de Masa (Bob)
    this.bobGeo = new THREE.SphereGeometry(0.25, 32, 32);
    this.bobMesh = new THREE.Mesh(this.bobGeo, this.matBob);
    this.pendulumArm.add(this.bobMesh);

    this.rootGroup.add(this.pendulumArm);

    // Arco de trayectoria trazado
    this.trailGeo = new THREE.BufferGeometry();
    this.trailLine = new THREE.Line(this.trailGeo, this.matTrail);
    this.rootGroup.add(this.trailLine);
  }

  buildVectors() {
    this.vectorGroup = new THREE.Group();

    // 1. Vector Velocidad (Verde, tangencial)
    this.arrowVel = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      0x10b981,
      0.18,
      0.1
    );
    this.vectorGroup.add(this.arrowVel);

    // 2. Vector Peso mg (Rojo, vertical hacia abajo)
    this.arrowGrav = new THREE.ArrowHelper(
      new THREE.Vector3(0, -1, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      0xef4444,
      0.18,
      0.1
    );
    this.vectorGroup.add(this.arrowGrav);

    // 3. Vector Tensión T (Azul, hacia el pivote)
    this.arrowTension = new THREE.ArrowHelper(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      0x38bdf8,
      0.18,
      0.1
    );
    this.vectorGroup.add(this.arrowTension);

    this.rootGroup.add(this.vectorGroup);
  }

  updateGeometry() {
    const L = this.physics.L;
    const m = this.physics.m;

    // Escalar longitud del hilo
    this.stringMesh.scale.set(1, L, 1);

    // Radio de la masa dependiente de la masa (densidad constante aproximada)
    const radius = 0.16 * Math.cbrt(m);
    this.bobMesh.scale.set(radius / 0.25, radius / 0.25, radius / 0.25);
    this.bobMesh.position.set(0, -L, 0);

    // Actualizar arco de trayectoria
    const points = [];
    const maxTheta = Math.abs(this.physics.theta0);
    const steps = 32;
    for (let i = -steps; i <= steps; i++) {
      const th = (i / steps) * maxTheta;
      points.push(new THREE.Vector3(
        L * Math.sin(th),
        this.pivotY - L * Math.cos(th),
        0
      ));
    }
    this.trailGeo.setFromPoints(points);
  }

  update() {
    const theta = this.physics.theta;
    const L = this.physics.L;
    const v = this.physics.L * this.physics.omega;

    // Rotación del brazo completo alrededor del pivote Z
    this.pendulumArm.rotation.z = -theta;

    // Posición global actual del bob
    const bobGlobalPos = new THREE.Vector3(
      L * Math.sin(theta),
      this.pivotY - L * Math.cos(theta),
      0
    );

    // Actualizar Vectores
    if (this.showVectors) {
      this.vectorGroup.visible = true;

      // 1. Vector Velocidad (Tangencial: perpendicular al brazo)
      // Dirección tangencial = (cos(theta), sin(theta), 0)
      const velDir = new THREE.Vector3(Math.cos(theta), Math.sin(theta), 0);
      if (v < 0) velDir.negate();
      const velLength = Math.min(2.5, Math.abs(v) * 0.6);
      this.arrowVel.position.copy(bobGlobalPos);
      this.arrowVel.setDirection(velDir);
      this.arrowVel.setLength(Math.max(0.01, velLength));

      // 2. Vector Peso mg
      const mgLength = Math.min(2.0, this.physics.m * (this.physics.g / 9.81) * 0.6);
      this.arrowGrav.position.copy(bobGlobalPos);
      this.arrowGrav.setDirection(new THREE.Vector3(0, -1, 0));
      this.arrowGrav.setLength(Math.max(0.01, mgLength));

      // 3. Vector Tensión (hacia el pivote: (-sin(theta), cos(theta), 0))
      const tensionDir = new THREE.Vector3(-Math.sin(theta), Math.cos(theta), 0);
      const tensionMag = this.physics.getEnergies().tension;
      const tensionLength = Math.min(2.8, (tensionMag / (this.physics.m * this.physics.g)) * 0.8);
      this.arrowTension.position.copy(bobGlobalPos);
      this.arrowTension.setDirection(tensionDir);
      this.arrowTension.setLength(Math.max(0.01, tensionLength));
    } else {
      this.vectorGroup.visible = false;
    }
  }
}

window.PendulumBuilder = PendulumBuilder;

