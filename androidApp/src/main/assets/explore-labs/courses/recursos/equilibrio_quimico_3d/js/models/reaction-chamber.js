/**
 * Cámara de Reacción 3D con Pistón Móvil, Gas Volumétrico y Simulación Dinámica Molecular
 * Desarrollado por JOHJNA para RASTRO
 */

class ReactionChamber {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'reaction_chamber_system';
    this.scene.add(this.group);

    this.radius = 2.2;
    this.maxHeight = 5.2;
    this.pistonHeight = 3.6; // Altura inicial del pistón (volumen intermedio)

    this.moleculesN2O4 = [];
    this.moleculesNO2 = [];
    this.maxN2O4 = 24;
    this.maxNO2 = 48;

    this.initChamber();
    this.initPiston();
    this.initThermalJacket();
    this.initPressureGauge();
    this.initMolecules();
  }

  initChamber() {
    // Cilindro de vidrio transparente grueso
    const glassGeo = new THREE.CylinderGeometry(this.radius, this.radius, this.maxHeight, 32, 1, true);
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.28,
      roughness: 0.1,
      metalness: 0.05,
      transmission: 0.88,
      ior: 1.5,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.chamberBody = new THREE.Mesh(glassGeo, this.glassMat);
    this.chamberBody.position.y = this.maxHeight / 2;
    this.group.add(this.chamberBody);

    // Base metálica inferior
    const baseGeo = new THREE.CylinderGeometry(this.radius * 1.15, this.radius * 1.15, 0.4, 32);
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8, roughness: 0.2 });
    const baseMesh = new THREE.Mesh(baseGeo, metalMat);
    baseMesh.position.y = 0.2;
    this.group.add(baseMesh);

    // Anillo metálico superior de guía
    const topRingGeo = new THREE.TorusGeometry(this.radius, 0.08, 12, 32);
    const topRingMesh = new THREE.Mesh(topRingGeo, metalMat);
    topRingMesh.rotation.x = Math.PI / 2;
    topRingMesh.position.y = this.maxHeight;
    this.group.add(topRingMesh);

    // Volumen de gas coloreado interior
    const gasGeo = new THREE.CylinderGeometry(this.radius * 0.98, this.radius * 0.98, this.pistonHeight - 0.4, 32);
    this.gasMat = new THREE.MeshBasicMaterial({
      color: 0xd97706,
      transparent: true,
      opacity: 0.35,
      depthWrite: false
    });
    this.gasMesh = new THREE.Mesh(gasGeo, this.gasMat);
    this.gasMesh.position.y = (this.pistonHeight - 0.4) / 2 + 0.4;
    this.group.add(this.gasMesh);
  }

  initPiston() {
    this.pistonGroup = new THREE.Group();

    // Cabeza del pistón (disco metálico con junta de sellado)
    const headGeo = new THREE.CylinderGeometry(this.radius * 0.98, this.radius * 0.98, 0.25, 32);
    const headMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.9, roughness: 0.2 });
    const headMesh = new THREE.Mesh(headGeo, headMat);
    this.pistonGroup.add(headMesh);

    // Vástago central del pistón
    const shaftGeo = new THREE.CylinderGeometry(0.12, 0.12, 3.0, 20);
    const shaftMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.1 });
    const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
    shaftMesh.position.y = 1.5;
    this.pistonGroup.add(shaftMesh);

    // Mango superior en T
    const handleGeo = new THREE.BoxGeometry(1.2, 0.15, 0.3);
    const handleMesh = new THREE.Mesh(handleGeo, headMat);
    handleMesh.position.y = 3.0;
    this.pistonGroup.add(handleMesh);

    this.pistonGroup.position.y = this.pistonHeight;
    this.group.add(this.pistonGroup);
  }

  initThermalJacket() {
    // Camisa térmica inferior (alrededor de la base)
    const jacketGeo = new THREE.CylinderGeometry(this.radius * 1.08, this.radius * 1.08, 0.8, 32, 1, true);
    this.jacketMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.7,
      roughness: 0.3
    });
    const jacketMesh = new THREE.Mesh(jacketGeo, this.jacketMat);
    jacketMesh.position.y = 0.8;
    this.group.add(jacketMesh);

    // Anillo luminoso de efecto térmico (azul frío o rojo calor)
    const glowGeo = new THREE.TorusGeometry(this.radius * 1.09, 0.04, 8, 32);
    this.glowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 });
    this.glowRing = new THREE.Mesh(glowGeo, this.glowMat);
    this.glowRing.rotation.x = Math.PI / 2;
    this.glowRing.position.y = 0.8;
    this.group.add(this.glowRing);
  }

  initPressureGauge() {
    this.gaugeGroup = new THREE.Group();
    this.gaugeGroup.position.set(this.radius + 0.35, 1.8, 0);

    // Tubo conector a la cámara
    const pipeGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.5, 12);
    const pipeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8 });
    const pipeMesh = new THREE.Mesh(pipeGeo, pipeMat);
    pipeMesh.rotation.z = Math.PI / 2;
    this.gaugeGroup.add(pipeMesh);

    // Caja circular del manómetro
    const dialCaseGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.15, 24);
    const dialCase = new THREE.Mesh(dialCaseGeo, pipeMat);
    dialCase.rotation.z = Math.PI / 2;
    dialCase.position.x = 0.3;
    this.gaugeGroup.add(dialCase);

    // Esfera blanca del manómetro
    const faceGeo = new THREE.CircleGeometry(0.44, 24);
    const faceMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMesh.rotation.y = Math.PI / 2;
    faceMesh.position.x = 0.38;
    this.gaugeGroup.add(faceMesh);

    // Aguja indicadora de presión
    const needleGeo = new THREE.BoxGeometry(0.02, 0.35, 0.02);
    const needleMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    this.needleMesh = new THREE.Mesh(needleGeo, needleMat);
    this.needleMesh.rotation.y = Math.PI / 2;
    this.needleMesh.position.set(0.39, 0.1, 0);
    this.gaugeGroup.add(this.needleMesh);

    this.group.add(this.gaugeGroup);
  }

  createN2O4Mesh() {
    // Molécula N2O4: 2 Nitrógenos (azul) enlazados, con 2 Oxígenos (rojo) cada uno
    const molGroup = new THREE.Group();
    const nMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 });
    const oMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
    const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.5 });

    const sphereN = new THREE.SphereGeometry(0.09, 12, 12);
    const sphereO = new THREE.SphereGeometry(0.075, 12, 12);

    // 2 N centrales
    const n1 = new THREE.Mesh(sphereN, nMat);
    n1.position.set(0, 0, -0.1);
    const n2 = new THREE.Mesh(sphereN, nMat);
    n2.position.set(0, 0, 0.1);
    molGroup.add(n1, n2);

    // 4 O periféricos
    const o1 = new THREE.Mesh(sphereO, oMat);
    o1.position.set(0.14, 0.08, -0.18);
    const o2 = new THREE.Mesh(sphereO, oMat);
    o2.position.set(-0.14, -0.08, -0.18);
    const o3 = new THREE.Mesh(sphereO, oMat);
    o3.position.set(0.14, -0.08, 0.18);
    const o4 = new THREE.Mesh(sphereO, oMat);
    o4.position.set(-0.14, 0.08, 0.18);
    molGroup.add(o1, o2, o3, o4);

    return molGroup;
  }

  createNO2Mesh() {
    // Molécula NO2: 1 Nitrógeno (azul) central con 2 Oxígenos (rojos) angulares (~134°)
    const molGroup = new THREE.Group();
    const nMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.3 });
    const oMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });

    const sphereN = new THREE.SphereGeometry(0.09, 12, 12);
    const sphereO = new THREE.SphereGeometry(0.075, 12, 12);

    const n = new THREE.Mesh(sphereN, nMat);
    molGroup.add(n);

    const o1 = new THREE.Mesh(sphereO, oMat);
    o1.position.set(0.12, 0.08, 0);
    const o2 = new THREE.Mesh(sphereO, oMat);
    o2.position.set(-0.12, 0.08, 0);
    molGroup.add(o1, o2);

    return molGroup;
  }

  initMolecules() {
    this.moleculesGroup = new THREE.Group();
    this.group.add(this.moleculesGroup);

    // Crear pool de N2O4
    for (let i = 0; i < this.maxN2O4; i++) {
      const mesh = this.createN2O4Mesh();
      mesh.visible = false;
      this.moleculesGroup.add(mesh);
      this.moleculesN2O4.push({
        mesh: mesh,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.03,
          (Math.random() - 0.5) * 0.03,
          (Math.random() - 0.5) * 0.03
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.04,
          (Math.random() - 0.5) * 0.04,
          (Math.random() - 0.5) * 0.04
        )
      });
    }

    // Crear pool de NO2
    for (let i = 0; i < this.maxNO2; i++) {
      const mesh = this.createNO2Mesh();
      mesh.visible = false;
      this.moleculesGroup.add(mesh);
      this.moleculesNO2.push({
        mesh: mesh,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05
        ),
        rotVel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05,
          (Math.random() - 0.5) * 0.05
        )
      });
    }

    this.resetMoleculePositions();
  }

  resetMoleculePositions() {
    const rBound = this.radius * 0.75;
    const yMin = 0.5;
    const yMax = this.pistonHeight - 0.3;

    const placeMol = (m) => {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * rBound;
      m.pos.set(Math.cos(angle) * r, yMin + Math.random() * (yMax - yMin), Math.sin(angle) * r);
      m.mesh.position.copy(m.pos);
    };

    this.moleculesN2O4.forEach(placeMol);
    this.moleculesNO2.forEach(placeMol);
  }

  updateChamber(state) {
    // state = { volume, tempK, concN2O4, concNO2, pressure }
    this.pistonHeight = 2.0 + (state.volume / 10.0) * 3.0; // Mapear volumen [2.0, 10.0] L a altura pistón [2.6, 5.0]

    // Actualizar posición del pistón
    if (this.pistonGroup) {
      this.pistonGroup.position.y = this.pistonHeight;
    }

    // Actualizar cilindro volumétrico de gas
    const gasHeight = Math.max(0.1, this.pistonHeight - 0.4);
    if (this.gasMesh) {
      this.gasMesh.scale.set(1, gasHeight / (3.6 - 0.4), 1);
      this.gasMesh.position.y = gasHeight / 2 + 0.4;

      const colorData = EQUILIBRIUM_DATA.getGasColor(state.concNO2);
      this.gasMat.color.setHex(colorData.hex);
      this.gasMat.opacity = Math.max(0.15, Math.min(0.85, colorData.alpha));
    }

    // Actualizar aguja del manómetro (rotación según presión)
    if (this.needleMesh) {
      const normP = Math.max(0.2, Math.min(5.0, state.pressure));
      // Ángulo de -Math.PI * 0.4 a +Math.PI * 0.4
      const needleAngle = ((normP - 1.0) / 4.0) * Math.PI * 0.8 - 0.4 * Math.PI;
      this.needleMesh.rotation.x = needleAngle;
    }

    // Actualizar brillo térmico según temperatura
    if (this.glowRing) {
      if (state.tempK > 310) {
        // Caliente: rojo-naranja
        this.glowMat.color.setHex(0xef4444);
        this.glowMat.opacity = Math.min(1.0, (state.tempK - 298) / 100);
      } else if (state.tempK < 285) {
        // Frío: azul hielo
        this.glowMat.color.setHex(0x38bdf8);
        this.glowMat.opacity = Math.min(1.0, (298 - state.tempK) / 80);
      } else {
        this.glowMat.opacity = 0.15;
        this.glowMat.color.setHex(0x94a3b8);
      }
    }

    // Actualizar número de moléculas activas/visibles según concentraciones
    const visibleN2O4 = Math.round(Math.min(this.maxN2O4, state.concN2O4 * 30));
    const visibleNO2 = Math.round(Math.min(this.maxNO2, state.concNO2 * 30));

    this.moleculesN2O4.forEach((m, idx) => {
      m.mesh.visible = idx < visibleN2O4;
    });

    this.moleculesNO2.forEach((m, idx) => {
      m.mesh.visible = idx < visibleNO2;
    });
  }

  animate(delta) {
    const rBound = this.radius * 0.85;
    const yMin = 0.5;
    const yMax = this.pistonHeight - 0.25;

    const updateMoleculeMovement = (molList) => {
      for (let i = 0; i < molList.length; i++) {
        const m = molList[i];
        if (!m.mesh.visible) continue;

        m.pos.add(m.vel);
        m.mesh.rotation.x += m.rotVel.x;
        m.mesh.rotation.y += m.rotVel.y;
        m.mesh.rotation.z += m.rotVel.z;

        // Rebote cilíndrico
        const rCurrent = Math.sqrt(m.pos.x * m.pos.x + m.pos.z * m.pos.z);
        if (rCurrent > rBound) {
          const nx = m.pos.x / rCurrent;
          const nz = m.pos.z / rCurrent;
          m.vel.x = -m.vel.x * 0.9;
          m.vel.z = -m.vel.z * 0.9;
          m.pos.x = nx * rBound;
          m.pos.z = nz * rBound;
        }

        // Rebote superior (contra el pistón móvil)
        if (m.pos.y > yMax) {
          m.pos.y = yMax;
          m.vel.y = -Math.abs(m.vel.y);
        } else if (m.pos.y < yMin) {
          m.pos.y = yMin;
          m.vel.y = Math.abs(m.vel.y);
        }

        m.mesh.position.copy(m.pos);
      }
    };

    updateMoleculeMovement(this.moleculesN2O4);
    updateMoleculeMovement(this.moleculesNO2);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ReactionChamber;
}
