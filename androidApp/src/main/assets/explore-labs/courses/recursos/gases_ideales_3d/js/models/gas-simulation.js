/**
 * Simulación Cinético-Molecular 3D de Gases Ideales y Recipiente con Pistón
 * Desarrollado por JOHJNA para RASTRO con Three.js / WebGL
 */

class GasSimulation {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'gas_simulation_root';
    this.scene.add(this.root);

    // Variables de estado termodinámicas
    this.T = 300; // Kelvin
    this.V = 24.6; // Litros (proporcional a la altura del pistón)
    this.n = 1.0; // Moles
    this.R = 0.08206; // atm·L/(mol·K)
    this.constraintMode = 'ideal_general'; // 'boyle', 'charles', 'gay_lussac', 'ideal_general'
    this.fixedP = 1.0; // Para la ley de Charles

    // Parámetros geométricos de la caja del contenedor
    this.boxWidth = 4.0;
    this.boxDepth = 4.0;
    this.minPistonY = 1.5;
    this.maxPistonY = 6.0;

    // Partículas
    this.maxParticles = 180;
    this.activeParticlesCount = 100;
    this.particles = [];

    this._createMaterials();
    this._buildContainer();
    this._buildPiston();
    this._buildInstruments();
    this._initParticles();

    this.updateThermodynamics();
  }

  _createMaterials() {
    this.materials = {
      wallGlass: new THREE.MeshPhysicalMaterial({
        color: 0x94a3b8,
        transparent: true,
        opacity: 0.22,
        roughness: 0.1,
        transmission: 0.85,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      containerFrame: new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.8,
        roughness: 0.2
      }),
      piston: new THREE.MeshStandardMaterial({
        color: 0x0284c7, // Azul acero para el pistón móvil
        metalness: 0.6,
        roughness: 0.3
      }),
      pistonShaft: new THREE.MeshStandardMaterial({
        color: 0x64748b,
        metalness: 0.9,
        roughness: 0.1
      }),
      particleHot: new THREE.MeshStandardMaterial({
        color: 0xef4444, // Rojo para alta energía
        roughness: 0.3
      }),
      particleWarm: new THREE.MeshStandardMaterial({
        color: 0xf59e0b, // Ámbar para temperatura media
        roughness: 0.3
      }),
      particleCold: new THREE.MeshStandardMaterial({
        color: 0x38bdf8, // Azul cian para baja temperatura
        roughness: 0.3
      }),
      thermometerGlass: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.4,
        transmission: 0.9
      }),
      thermometerFluid: new THREE.MeshBasicMaterial({
        color: 0xef4444
      }),
      manometerCase: new THREE.MeshStandardMaterial({
        color: 0x475569,
        metalness: 0.8,
        roughness: 0.2
      }),
      manometerDial: new THREE.MeshBasicMaterial({
        color: 0xf8fafc
      }),
      manometerNeedle: new THREE.MeshBasicMaterial({
        color: 0xd97706
      })
    };
  }

  _buildContainer() {
    this.containerGroup = new THREE.Group();
    this.root.add(this.containerGroup);

    // Paredes transparentes del cilindro/caja (base Y = 0)
    const wallGeo = new THREE.BoxGeometry(this.boxWidth, this.maxPistonY, this.boxDepth);
    const wallMesh = new THREE.Mesh(wallGeo, this.materials.wallGlass);
    wallMesh.position.y = this.maxPistonY / 2;
    this.containerGroup.add(wallMesh);

    // Marco exterior (aristas)
    const edges = new THREE.EdgesGeometry(wallGeo);
    const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x64748b, linewidth: 2 }));
    line.position.y = this.maxPistonY / 2;
    this.containerGroup.add(line);

    // Base sólida inferior
    const baseGeo = new THREE.BoxGeometry(this.boxWidth + 0.4, 0.4, this.boxDepth + 0.4);
    const baseMesh = new THREE.Mesh(baseGeo, this.materials.containerFrame);
    baseMesh.position.y = -0.2;
    this.containerGroup.add(baseMesh);
  }

  _buildPiston() {
    this.pistonGroup = new THREE.Group();
    this.root.add(this.pistonGroup);

    // Placa del pistón
    const plateGeo = new THREE.BoxGeometry(this.boxWidth - 0.05, 0.3, this.boxDepth - 0.05);
    const plateMesh = new THREE.Mesh(plateGeo, this.materials.piston);
    this.pistonGroup.add(plateMesh);

    // Eje vertical del pistón
    const shaftGeo = new THREE.CylinderGeometry(0.18, 0.18, 4.0, 16);
    shaftGeo.translate(0, 2.0, 0);
    const shaftMesh = new THREE.Mesh(shaftGeo, this.materials.pistonShaft);
    this.pistonGroup.add(shaftMesh);

    // Manilla superior
    const handleGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 16);
    handleGeo.rotateZ(Math.PI / 2);
    handleGeo.translate(0, 4.0, 0);
    const handleMesh = new THREE.Mesh(handleGeo, this.materials.containerFrame);
    this.pistonGroup.add(handleMesh);
  }

  _buildInstruments() {
    // Manómetro de Presión (montado en la pared lateral)
    this.manometerGroup = new THREE.Group();
    this.manometerGroup.position.set(-this.boxWidth / 2 - 0.8, 2.0, 0);
    this.root.add(this.manometerGroup);

    const dialCase = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.2, 24), this.materials.manometerCase);
    dialCase.rotateZ(Math.PI / 2);
    this.manometerGroup.add(dialCase);

    const dialPlate = new THREE.Mesh(new THREE.CircleGeometry(0.65, 24), this.materials.manometerDial);
    dialPlate.rotateY(-Math.PI / 2);
    dialPlate.position.x = -0.11;
    this.manometerGroup.add(dialPlate);

    this.manometerNeedlePivot = new THREE.Group();
    this.manometerNeedlePivot.position.set(-0.12, 0, 0);
    this.manometerGroup.add(this.manometerNeedlePivot);

    const needleGeom = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8);
    needleGeom.translate(0, 0.25, 0);
    this.manoNeedle = new THREE.Mesh(needleGeom, this.materials.manometerNeedle);
    this.manometerNeedlePivot.add(this.manoNeedle);

    // Termómetro de Temperatura (montado en el otro lado)
    this.thermometerGroup = new THREE.Group();
    this.thermometerGroup.position.set(this.boxWidth / 2 + 0.8, 2.0, 0);
    this.root.add(this.thermometerGroup);

    const thermoGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.2, 16), this.materials.thermometerGlass);
    this.thermometerGroup.add(thermoGlass);

    const thermoBulb = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), this.materials.thermometerFluid);
    thermoBulb.position.y = -1.6;
    this.thermometerGroup.add(thermoBulb);

    this.thermoFluidColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.0, 12), this.materials.thermometerFluid);
    this.thermoFluidColumn.position.y = -1.0;
    this.thermometerGroup.add(this.thermoFluidColumn);
  }

  _initParticles() {
    this.particlesGroup = new THREE.Group();
    this.root.add(this.particlesGroup);

    const particleGeom = new THREE.SphereGeometry(0.12, 12, 12);

    for (let i = 0; i < this.maxParticles; i++) {
      const pMesh = new THREE.Mesh(particleGeom, this.materials.particleWarm);
      const halfW = (this.boxWidth - 0.4) / 2;
      const halfD = (this.boxDepth - 0.4) / 2;

      pMesh.position.set(
        (Math.random() - 0.5) * 2 * halfW,
        Math.random() * 2.5 + 0.2,
        (Math.random() - 0.5) * 2 * halfD
      );

      // Velocidad inicial tridimensional con dirección aleatoria
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const dir = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta),
        Math.cos(phi),
        Math.sin(phi) * Math.sin(theta)
      );

      const pData = {
        mesh: pMesh,
        vel: dir.clone(),
        speedBase: 1.0
      };

      pMesh.visible = (i < this.activeParticlesCount);
      this.particlesGroup.add(pMesh);
      this.particles.push(pData);
    }
  }

  setTemperature(newT) {
    this.T = Math.max(100, Math.min(800, newT));

    // Si la restricción es Charles (P = constante), el volumen se expande proporcionalmente
    if (this.constraintMode === 'charles') {
      this.V = (this.n * this.R * this.T) / this.fixedP;
    }

    this.updateThermodynamics();
  }

  setVolume(newV) {
    this.V = Math.max(10, Math.min(50, newV));

    // Si la restricción es Charles o Gay-Lussac no se mueve arbitrariamente V
    this.updateThermodynamics();
  }

  setMoles(newN) {
    this.n = Math.max(0.5, Math.min(3.0, newN));
    this.activeParticlesCount = Math.round((this.n / 3.0) * this.maxParticles);
    this.particles.forEach((p, idx) => {
      p.mesh.visible = (idx < this.activeParticlesCount);
    });

    if (this.constraintMode === 'charles') {
      this.V = (this.n * this.R * this.T) / this.fixedP;
    }

    this.updateThermodynamics();
  }

  setConstraintMode(mode) {
    this.constraintMode = mode;

    if (mode === 'charles') {
      // Fijar presión inicial de referencia
      this.fixedP = (this.n * this.R * this.T) / this.V;
    }

    this.updateThermodynamics();
  }

  updateThermodynamics() {
    // Ecuación general de gases ideales: P = nRT / V
    this.P = (this.n * this.R * this.T) / this.V;

    // Calcular altura del pistón proporcional al volumen V (10L -> 1.5, 50L -> 5.8)
    const tV = (this.V - 10) / 40;
    this.pistonHeight = this.minPistonY + tV * (this.maxPistonY - this.minPistonY);
    this.pistonGroup.position.y = this.pistonHeight;

    // Velocidad rms proporcional a sqrt(T)
    this.vrms = Math.sqrt(this.T / 300) * 3.5;

    // Actualizar color de partículas según la temperatura
    let currentMaterial = this.materials.particleWarm;
    if (this.T < 220) currentMaterial = this.materials.particleCold;
    else if (this.T > 450) currentMaterial = this.materials.particleHot;

    this.particles.forEach(p => {
      p.mesh.material = currentMaterial;
    });

    // Actualizar aguja del manómetro de presión
    const maxP = 4.0; // atm
    const angleP = (this.P / maxP) * Math.PI - Math.PI / 2;
    this.manometerNeedlePivot.rotation.x = -Math.max(-Math.PI / 2, Math.min(Math.PI / 2, angleP));

    // Actualizar columna del termómetro
    const tScale = (this.T - 100) / 700;
    this.thermoFluidColumn.scale.set(1, Math.max(0.1, tScale * 2.5), 1);
    this.thermoFluidColumn.position.y = -1.6 + (tScale * 2.5) * 0.5;
  }

  getThermodynamicState() {
    return {
      P: this.P,
      V: this.V,
      T: this.T,
      n: this.n,
      vrms: this.vrms,
      mode: this.constraintMode,
      activeParticles: this.activeParticlesCount
    };
  }

  update(delta) {
    const halfW = (this.boxWidth - 0.3) / 2;
    const halfD = (this.boxDepth - 0.3) / 2;
    const ceilingY = this.pistonHeight - 0.15;
    const floorY = 0.15;

    // Actualizar cinemática de cada partícula activa
    for (let i = 0; i < this.activeParticlesCount; i++) {
      const p = this.particles[i];
      const speed = this.vrms;

      p.mesh.position.x += p.vel.x * speed * delta;
      p.mesh.position.y += p.vel.y * speed * delta;
      p.mesh.position.z += p.vel.z * speed * delta;

      // Colisiones elásticas con las paredes laterales X
      if (p.mesh.position.x > halfW) {
        p.mesh.position.x = halfW;
        p.vel.x = -Math.abs(p.vel.x);
      } else if (p.mesh.position.x < -halfW) {
        p.mesh.position.x = -halfW;
        p.vel.x = Math.abs(p.vel.x);
      }

      // Colisiones con el pistón superior e inferior Y
      if (p.mesh.position.y > ceilingY) {
        p.mesh.position.y = ceilingY;
        p.vel.y = -Math.abs(p.vel.y);
      } else if (p.mesh.position.y < floorY) {
        p.mesh.position.y = floorY;
        p.vel.y = Math.abs(p.vel.y);
      }

      // Colisiones con las paredes Z
      if (p.mesh.position.z > halfD) {
        p.mesh.position.z = halfD;
        p.vel.z = -Math.abs(p.vel.z);
      } else if (p.mesh.position.z < -halfD) {
        p.mesh.position.z = -halfD;
        p.vel.z = Math.abs(p.vel.z);
      }
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GasSimulation;
}
