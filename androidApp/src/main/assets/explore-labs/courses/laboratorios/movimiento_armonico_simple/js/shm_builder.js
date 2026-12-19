/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Constructor Visual 3D: Sistema Masa-Resorte y Vectores (Three.js)
 */

class SHMBuilder {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.wallX = -3.8;
    this.trackY = -0.6;
    this.springY = 0.0;

    this.showVectors = true;

    this.initMaterials();
    this.buildTrack();
    this.buildWall();
    this.buildSpring();
    this.buildMassBlock();
    this.buildMarkers();
    this.buildVectors();
  }

  initMaterials() {
    this.matTrack = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.8,
      roughness: 0.3
    });

    this.matWall = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.5,
      roughness: 0.5
    });

    this.matSpring = new THREE.MeshStandardMaterial({
      color: 0xfef08a, // Resorte dorado/metálico
      metalness: 0.85,
      roughness: 0.2
    });

    this.matBlock = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Bloque cyan/azul
      metalness: 0.6,
      roughness: 0.25
    });

    this.matEquilibrium = new THREE.LineDashedMaterial({
      color: 0x10b981,
      dashSize: 0.15,
      gapSize: 0.1
    });

    this.matLimit = new THREE.LineBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.6
    });
  }

  buildTrack() {
    // Riel horizontal
    const trackGeo = new THREE.BoxGeometry(8.5, 0.2, 1.2);
    const track = new THREE.Mesh(trackGeo, this.matTrack);
    track.position.set(0, this.trackY, 0);
    this.rootGroup.add(track);

    // Patas de soporte
    [-3.0, 3.0].forEach(x => {
      const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.0, 16);
      const leg = new THREE.Mesh(legGeo, this.matTrack);
      leg.position.set(x, this.trackY - 0.5, 0);
      this.rootGroup.add(leg);
    });
  }

  buildWall() {
    // Pared vertical de anclaje a la izquierda
    const wallGeo = new THREE.BoxGeometry(0.35, 2.2, 1.4);
    const wall = new THREE.Mesh(wallGeo, this.matWall);
    wall.position.set(this.wallX, this.springY + 0.5, 0);
    this.rootGroup.add(wall);

    // Perno de fijación del resorte
    const pinGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.25, 16);
    const pin = new THREE.Mesh(pinGeo, this.matTrack);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(this.wallX + 0.2, this.springY, 0);
    this.rootGroup.add(pin);
  }

  buildSpring() {
    // Resorte helicoidal procedural 3D
    this.springCoils = 14;
    this.springRadius = 0.26;
    this.springPointsCount = 200;

    this.springGeo = new THREE.BufferGeometry();
    this.springMesh = new THREE.Line(this.springGeo, this.matSpring);
    this.rootGroup.add(this.springMesh);

    this.updateSpringGeometry();
  }

  updateSpringGeometry() {
    const startX = this.wallX + 0.25;
    const endX = this.physics.x - 0.45; // Cara izquierda de la masa
    const length = Math.max(0.4, endX - startX);

    const points = [];
    for (let i = 0; i <= this.springPointsCount; i++) {
      const t = i / this.springPointsCount;
      const angle = t * this.springCoils * Math.PI * 2;
      const x = startX + t * length;
      const y = this.springY + Math.sin(angle) * this.springRadius;
      const z = Math.cos(angle) * this.springRadius;
      points.push(new THREE.Vector3(x, y, z));
    }

    this.springGeo.setFromPoints(points);
  }

  buildMassBlock() {
    this.blockGroup = new THREE.Group();

    const size = 0.9;
    const blockGeo = new THREE.BoxGeometry(size, size, size);
    this.blockMesh = new THREE.Mesh(blockGeo, this.matBlock);
    this.blockGroup.add(this.blockMesh);

    this.blockGroup.position.set(this.physics.x, this.springY, 0);
    this.rootGroup.add(this.blockGroup);
  }

  buildMarkers() {
    // 1. Línea vertical de equilibrio (x = 0, Verde)
    const eqGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, this.springY - 0.8, -0.6),
      new THREE.Vector3(0, this.springY + 1.2, -0.6)
    ]);
    this.eqLine = new THREE.Line(eqGeo, this.matEquilibrium);
    this.rootGroup.add(this.eqLine);

    // 2. Marcadores de Amplitud (-A y +A, Ámbar)
    this.markerGroup = new THREE.Group();
    this.rootGroup.add(this.markerGroup);
    this.updateMarkers();
  }

  updateMarkers() {
    this.markerGroup.clear();

    const A = this.physics.A0;
    [-A, A].forEach(x => {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, this.springY - 0.6, -0.5),
        new THREE.Vector3(x, this.springY + 1.0, -0.5)
      ]);
      const line = new THREE.Line(lineGeo, this.matLimit);
      this.markerGroup.add(line);
    });
  }

  buildVectors() {
    this.vectorGroup = new THREE.Group();

    // 1. Vector Fuerza Elástica Restauradora F = -kx (Rojo)
    this.arrowForce = new THREE.ArrowHelper(
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      0xef4444,
      0.18,
      0.1
    );
    this.vectorGroup.add(this.arrowForce);

    // 2. Vector Velocidad v (Verde)
    this.arrowVel = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      0x10b981,
      0.18,
      0.1
    );
    this.vectorGroup.add(this.arrowVel);

    this.rootGroup.add(this.vectorGroup);
  }

  update() {
    const x = this.physics.x;
    const v = this.physics.v;
    const F = this.physics.getEnergies().F_spring;

    // Actualizar posición del bloque de masa
    this.blockGroup.position.x = x;

    // Actualizar espiras del resorte elástico
    this.updateSpringGeometry();

    // Actualizar vectores dinámicos
    if (this.showVectors) {
      this.vectorGroup.visible = true;

      // 1. Vector Fuerza Restauradora F = -kx (apunta siempre hacia x=0)
      const forceDir = F >= 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);
      const forceLen = Math.min(2.5, Math.abs(F) * 0.04);
      this.arrowForce.position.set(x, this.springY + 0.65, 0);
      this.arrowForce.setDirection(forceDir);
      this.arrowForce.setLength(Math.max(0.01, forceLen));

      // 2. Vector Velocidad v
      const velDir = v >= 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);
      const velLen = Math.min(2.2, Math.abs(v) * 0.35);
      this.arrowVel.position.set(x, this.springY + 0.95, 0);
      this.arrowVel.setDirection(velDir);
      this.arrowVel.setLength(Math.max(0.01, velLen));
    } else {
      this.vectorGroup.visible = false;
    }
  }
}

window.SHMBuilder = SHMBuilder;

