/**
 * Generador de Modelos 3D y Simulaciones Dinámicas de Transferencia de Calor
 * Desarrollado por JOHJNA para RASTRO con Three.js / WebGL
 */

class HeatBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'heat_builder_root';
    this.scene.add(this.root);

    this.currentMode = 'conduction'; // 'conduction', 'convection', 'radiation'

    // Grupos de cada mecanismo
    this.conductionGroup = new THREE.Group();
    this.convectionGroup = new THREE.Group();
    this.radiationGroup = new THREE.Group();

    this.root.add(this.conductionGroup);
    this.root.add(this.convectionGroup);
    this.root.add(this.radiationGroup);

    // Parámetros físicos de Conducción
    this.condParams = {
      T1: 450, // K (Extremo izquierdo)
      T2: 280, // K (Extremo derecho)
      k: 385,  // W/(m·K) (Cobre por defecto)
      length: 6.0,
      radius: 0.7,
      materialId: 'copper'
    };

    // Parámetros físicos de Convección
    this.convParams = {
      Tsource: 370, // K (Base calefactora)
      Tfluid: 290,  // K (Temperatura ambiente del fluido)
      h: 120,       // W/(m²·K)
      viscosity: 1.0
    };

    // Parámetros físicos de Radiación
    this.radParams = {
      Temitter: 800, // K (Cuerpo emisor central)
      Tenv: 295,     // K (Entorno / Paredes)
      epsilon: 1.0,  // Emisividad (cuerpo negro por defecto)
      sigma: 5.670374e-8 // W/(m²·K⁴)
    };

    this._createMaterials();
    this._buildConductionScene();
    this._buildConvectionScene();
    this._buildRadiationScene();

    this.setMode('conduction');
  }

  _createMaterials() {
    this.materials = {
      reservoirHot: new THREE.MeshStandardMaterial({
        color: 0xef4444,
        metalness: 0.3,
        roughness: 0.4
      }),
      reservoirCold: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.3,
        roughness: 0.4
      }),
      atomSphere: new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        metalness: 0.5,
        roughness: 0.3
      }),
      fluxArrow: new THREE.MeshBasicMaterial({
        color: 0xffdd00
      }),
      glassContainer: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.25,
        roughness: 0.1,
        transmission: 0.85,
        depthWrite: false
      }),
      heaterBase: new THREE.MeshStandardMaterial({
        color: 0xd97706,
        metalness: 0.8,
        roughness: 0.3
      }),
      vacuumDome: new THREE.MeshBasicMaterial({
        color: 0x1e293b,
        wireframe: true,
        transparent: true,
        opacity: 0.15
      }),
      emitterSphere: new THREE.MeshStandardMaterial({
        color: 0xffaa00,
        emissive: 0xff4400,
        emissiveIntensity: 0.8,
        roughness: 0.2
      }),
      absorberRing: new THREE.MeshStandardMaterial({
        color: 0x475569,
        metalness: 0.7,
        roughness: 0.3
      })
    };
  }

  // ==========================================
  // 1. ESCENA DE CONDUCCIÓN
  // ==========================================
  _buildConductionScene() {
    const group = this.conductionGroup;

    // Foco Caliente Izquierdo
    const resGeo = new THREE.BoxGeometry(1.6, 2.5, 2.0);
    this.condHotBox = new THREE.Mesh(resGeo, this.materials.reservoirHot);
    this.condHotBox.position.set(-3.8, 0, 0);
    group.add(this.condHotBox);

    // Foco Frío Derecho
    this.condColdBox = new THREE.Mesh(resGeo, this.materials.reservoirCold);
    this.condColdBox.position.set(3.8, 0, 0);
    group.add(this.condColdBox);

    // Barra Conductora Central segmentada para representar el gradiente térmico
    this.barSegments = [];
    const segCount = 20;
    const segWidth = this.condParams.length / segCount;
    const startX = -this.condParams.length / 2 + segWidth / 2;

    this.condBarGroup = new THREE.Group();
    group.add(this.condBarGroup);

    for (let i = 0; i < segCount; i++) {
      const geo = new THREE.BoxGeometry(segWidth * 0.98, 1.2, 1.2);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xaaaaaa,
        roughness: 0.4,
        metalness: 0.3
      });
      const segMesh = new THREE.Mesh(geo, mat);
      segMesh.position.x = startX + i * segWidth;
      this.condBarGroup.add(segMesh);
      this.barSegments.push(segMesh);
    }

    // Átomos vibrantes en la red cristalina
    this.condAtoms = [];
    const atomGeo = new THREE.SphereGeometry(0.12, 12, 12);
    for (let ix = -4; ix <= 4; ix++) {
      for (let iy = -1; iy <= 1; iy++) {
        for (let iz = -1; iz <= 1; iz++) {
          const mat = this.materials.atomSphere.clone();
          const atom = new THREE.Mesh(atomGeo, mat);
          const basePos = new THREE.Vector3(ix * 0.65, iy * 0.35 + 1.2, iz * 0.35);
          atom.position.copy(basePos);
          group.add(atom);
          this.condAtoms.push({
            mesh: atom,
            basePos: basePos,
            phase: Math.random() * Math.PI * 2,
            normX: (ix + 4) / 8 // 0 en extremo izquierdo, 1 en extremo derecho
          });
        }
      }
    }

    // Flechas indicadoras de flujo de calor Q
    this.condArrowGroup = new THREE.Group();
    this.condArrowGroup.position.set(0, -1.2, 0);
    group.add(this.condArrowGroup);

    this.condArrows = [];
    for (let i = -2; i <= 2; i++) {
      const arrow = this._createArrowMesh();
      arrow.position.set(i * 1.2, 0, 0);
      this.condArrowGroup.add(arrow);
      this.condArrows.push(arrow);
    }

    this._updateConductionColors();
  }

  _createArrowMesh() {
    const arrowGrp = new THREE.Group();
    const shaftGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.6, 8);
    const shaft = new THREE.Mesh(shaftGeo, this.materials.fluxArrow);
    shaft.rotation.z = Math.PI / 2;
    arrowGrp.add(shaft);

    const headGeo = new THREE.ConeGeometry(0.16, 0.35, 12);
    const head = new THREE.Mesh(headGeo, this.materials.fluxArrow);
    head.position.x = 0.35;
    head.rotation.z = -Math.PI / 2;
    arrowGrp.add(head);

    return arrowGrp;
  }

  _updateConductionColors() {
    const T1 = this.condParams.T1;
    const T2 = this.condParams.T2;

    // Actualizar color de focos
    this.condHotBox.material.color.setHex(T1 >= T2 ? 0xef4444 : 0x38bdf8);
    this.condColdBox.material.color.setHex(T2 >= T1 ? 0xef4444 : 0x38bdf8);

    // Actualizar segmentos de la barra
    this.barSegments.forEach((seg, idx) => {
      const frac = idx / (this.barSegments.length - 1);
      const T = T1 + (T2 - T1) * frac;
      const color = this._temperatureToColor(T);
      seg.material.color.set(color);
    });

    // Dirección de las flechas según T1 y T2
    const direction = T1 >= T2 ? 1 : -1;
    this.condArrows.forEach(arr => {
      arr.rotation.y = direction === 1 ? 0 : Math.PI;
    });
  }

  // ==========================================
  // 2. ESCENA DE CONVECCIÓN
  // ==========================================
  _buildConvectionScene() {
    const group = this.convectionGroup;

    // Placa calefactora base
    const baseGeo = new THREE.CylinderGeometry(2.2, 2.3, 0.4, 24);
    this.convHeater = new THREE.Mesh(baseGeo, this.materials.heaterBase);
    this.convHeater.position.set(0, -1.8, 0);
    group.add(this.convHeater);

    // Recipiente transparente de fluido
    const containerGeo = new THREE.CylinderGeometry(2.0, 2.0, 3.2, 24, 1, true);
    this.convContainer = new THREE.Mesh(containerGeo, this.materials.glassContainer);
    this.convContainer.position.set(0, 0, 0);
    group.add(this.convContainer);

    // Superficie superior fría (enfriamiento atmosférico)
    const topCapGeo = new THREE.CylinderGeometry(2.05, 2.05, 0.1, 24);
    const topCapMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 });
    const topCap = new THREE.Mesh(topCapGeo, topCapMat);
    topCap.position.set(0, 1.6, 0);
    group.add(topCap);

    // Partículas del fluido en circulación convectiva
    this.convParticles = [];
    const pGeo = new THREE.SphereGeometry(0.09, 10, 10);
    const numConvParticles = 80;

    for (let i = 0; i < numConvParticles; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.3
      });
      const pMesh = new THREE.Mesh(pGeo, mat);
      group.add(pMesh);

      // Distribuir en dos células convectivas (izquierda y derecha)
      const cellSide = (i % 2 === 0) ? 1 : -1; // 1: derecha, -1: izquierda
      const theta = (Math.PI * 2 * (i / (numConvParticles / 2))) % (Math.PI * 2);

      this.convParticles.push({
        mesh: pMesh,
        cellSide: cellSide,
        theta: theta,
        radiusX: 0.9 + (Math.random() - 0.5) * 0.4,
        radiusY: 1.2 + (Math.random() - 0.5) * 0.3,
        centerX: cellSide * 0.9,
        centerZ: (Math.random() - 0.5) * 0.8,
        speed: 0.8 + Math.random() * 0.4
      });
    }
  }

  // ==========================================
  // 3. ESCENA DE RADIACIÓN
  // ==========================================
  _buildRadiationScene() {
    const group = this.radiationGroup;

    // Cúpula o marco de vacío
    const domeGeo = new THREE.SphereGeometry(4.2, 20, 20);
    const dome = new THREE.Mesh(domeGeo, this.materials.vacuumDome);
    group.add(dome);

    // Emisor esférico caliente central
    const emitterGeo = new THREE.SphereGeometry(0.9, 24, 24);
    this.radEmitter = new THREE.Mesh(emitterGeo, this.materials.emitterSphere);
    this.radEmitter.position.set(0, 0, 0);
    group.add(this.radEmitter);

    // Absorbedor perimétrico receptor frío
    const ringGeo = new THREE.TorusGeometry(3.6, 0.25, 16, 40);
    this.radRing = new THREE.Mesh(ringGeo, this.materials.absorberRing);
    this.radRing.rotation.x = Math.PI / 2;
    group.add(this.radRing);

    // Cuatro sensores absorbedores
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 2) {
      const sensorGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.15, 16);
      const sensor = new THREE.Mesh(sensorGeo, this.materials.absorberRing);
      sensor.position.set(Math.cos(angle) * 3.6, 0, Math.sin(angle) * 3.6);
      sensor.lookAt(0, 0, 0);
      group.add(sensor);
    }

    // Fotones / Ondas electromagnéticas emitidas
    this.radPhotons = [];
    const photonGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const numPhotons = 70;

    for (let i = 0; i < numPhotons; i++) {
      const pMat = new THREE.MeshBasicMaterial({ color: 0xffdd44 });
      const pMesh = new THREE.Mesh(photonGeo, pMat);
      group.add(pMesh);

      // Dirección esférica aleatoria
      const dir = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 2
      ).normalize();

      this.radPhotons.push({
        mesh: pMesh,
        dir: dir,
        dist: 0.9 + Math.random() * 2.7,
        speed: 2.5 + Math.random() * 1.5
      });
    }

    // Ondas esféricas pulsantes
    this.radWaveShells = [];
    for (let i = 0; i < 3; i++) {
      const waveGeo = new THREE.SphereGeometry(1.0, 24, 24);
      const waveMat = new THREE.MeshBasicMaterial({
        color: 0xff6600,
        transparent: true,
        opacity: 0.3,
        wireframe: true
      });
      const shell = new THREE.Mesh(waveGeo, waveMat);
      group.add(shell);
      this.radWaveShells.push({
        mesh: shell,
        scale: 1.0 + i * 0.9
      });
    }
  }

  setMode(mode) {
    this.currentMode = mode;
    this.conductionGroup.visible = (mode === 'conduction');
    this.convectionGroup.visible = (mode === 'convection');
    this.radiationGroup.visible = (mode === 'radiation');
  }

  setConductionParams(T1, T2, materialId) {
    if (T1 !== undefined) this.condParams.T1 = T1;
    if (T2 !== undefined) this.condParams.T2 = T2;
    if (materialId) {
      this.condParams.materialId = materialId;
      const matData = HEAT_DATA.mechanisms.conduction.materials.find(m => m.id === materialId);
      if (matData) this.condParams.k = matData.k;
    }
    this._updateConductionColors();
  }

  setConvectionParams(Tsource, Tfluid) {
    if (Tsource !== undefined) this.convParams.Tsource = Tsource;
    if (Tfluid !== undefined) this.convParams.Tfluid = Tfluid;
  }

  setRadiationParams(Temitter, epsilon) {
    if (Temitter !== undefined) this.radParams.Temitter = Temitter;
    if (epsilon !== undefined) this.radParams.epsilon = epsilon;

    // Actualizar brillo y color del emisor
    const glowColor = this._temperatureToColor(this.radParams.Temitter);
    this.materials.emitterSphere.color.set(glowColor);
    this.materials.emitterSphere.emissive.set(glowColor);
    this.materials.emitterSphere.emissiveIntensity = Math.min(1.5, this.radParams.Temitter / 600);
  }

  calculateHeatRates() {
    // 1. Conducción: Q̇ = k * A * |T1 - T2| / L
    const A_cond = Math.PI * Math.pow(this.condParams.radius, 2);
    const dT_cond = Math.abs(this.condParams.T1 - this.condParams.T2);
    const Qdot_cond = (this.condParams.k * A_cond * dT_cond) / this.condParams.length;

    // 2. Convección: Q̇ = h * A * |Tsource - Tfluid|
    const A_conv = Math.PI * Math.pow(2.0, 2);
    const dT_conv = Math.abs(this.convParams.Tsource - this.convParams.Tfluid);
    const Qdot_conv = this.convParams.h * A_conv * dT_conv;

    // 3. Radiación: Q̇ = ε * σ * A * |T⁴ - T₀⁴|
    const A_rad = 4 * Math.PI * Math.pow(0.9, 2);
    const T4_diff = Math.abs(Math.pow(this.radParams.Temitter, 4) - Math.pow(this.radParams.Tenv, 4));
    const Qdot_rad = this.radParams.epsilon * this.radParams.sigma * A_rad * T4_diff;

    return {
      conduction: {
        Qdot: Qdot_cond,
        direction: this.condParams.T1 >= this.condParams.T2 ? 'Izquierda  Derecha' : 'Derecha  Izquierda',
        deltaT: dT_cond,
        k: this.condParams.k
      },
      convection: {
        Qdot: Qdot_conv,
        direction: 'Base caliente  Fluido superior',
        deltaT: dT_conv,
        h: this.convParams.h
      },
      radiation: {
        Qdot: Qdot_rad,
        direction: 'Emisor central  Entorno (Vacío)',
        deltaT: this.radParams.Temitter - this.radParams.Tenv,
        epsilon: this.radParams.epsilon
      }
    };
  }

  _temperatureToColor(T) {
    // Escala térmica de 250 K (azul) a 900 K (rojo/blanco)
    const tNorm = Math.max(0, Math.min(1, (T - 250) / 650));
    const color = new THREE.Color();
    if (tNorm < 0.33) {
      // Azul a Cian
      const f = tNorm / 0.33;
      color.setRGB(0.2 * (1 - f), 0.6 * f + 0.3, 1.0);
    } else if (tNorm < 0.66) {
      // Cian a Ámbar/Amarillo
      const f = (tNorm - 0.33) / 0.33;
      color.setRGB(f, 0.9 - 0.2 * f, 0.2 * (1 - f));
    } else {
      // Amarillo a Rojo brillante
      const f = (tNorm - 0.66) / 0.34;
      color.setRGB(1.0, 0.7 * (1 - f), 0.2 * (1 - f));
    }
    return color;
  }

  update(delta, time) {
    if (this.currentMode === 'conduction') {
      // Actualizar oscilación de átomos según temperatura local
      const T1 = this.condParams.T1;
      const T2 = this.condParams.T2;

      this.condAtoms.forEach(atom => {
        const localT = T1 + (T2 - T1) * atom.normX;
        // Amplitud de vibración atómica proporcional a la energía cinética (temperatura)
        const amp = (localT / 500) * 0.08;
        const freq = 15 + (localT / 40);

        atom.mesh.position.x = atom.basePos.x + Math.sin(time * freq + atom.phase) * amp;
        atom.mesh.position.y = atom.basePos.y + Math.cos(time * freq * 1.3 + atom.phase) * amp;
        atom.mesh.position.z = atom.basePos.z + Math.sin(time * freq * 0.7 + atom.phase) * amp;

        atom.mesh.material.color.set(this._temperatureToColor(localT));
      });

      // Mover flechas de flujo de calor
      const direction = T1 >= T2 ? 1 : -1;
      const fluxSpeed = Math.min(4, Math.max(0.5, (Math.abs(T1 - T2) / 100) * (this.condParams.k / 100)));
      this.condArrows.forEach((arr, idx) => {
        let x = arr.position.x + direction * fluxSpeed * delta;
        if (direction === 1 && x > 2.8) x = -2.8;
        if (direction === -1 && x < -2.8) x = 2.8;
        arr.position.x = x;
      });

    } else if (this.currentMode === 'convection') {
      // Dinámica de células convectivas de Rayleigh-Bénard
      const dT = Math.max(10, this.convParams.Tsource - this.convParams.Tfluid);
      const convSpeedFactor = (dT / 80) * 1.5;

      this.convParticles.forEach(p => {
        // En la célula derecha, gira en sentido horario; en la izquierda, antihorario
        p.theta += p.speed * convSpeedFactor * delta * (-p.cellSide);
        if (p.theta > Math.PI * 2) p.theta -= Math.PI * 2;
        if (p.theta < 0) p.theta += Math.PI * 2;

        const x = p.centerX + Math.cos(p.theta) * p.radiusX;
        const y = Math.sin(p.theta) * p.radiusY;
        const z = p.centerZ;

        p.mesh.position.set(x, y, z);

        // Si está en la parte inferior o central ascendente, está caliente (rojo/naranja)
        // Si está en la parte superior o lateral descendente, se enfría (cian/azul)
        const heightFrac = (y + 1.2) / 2.4; // 0 en fondo, 1 en cima
        const isRising = (p.cellSide === 1 && Math.sin(p.theta) > 0) || (p.cellSide === -1 && Math.sin(p.theta) > 0);

        if (heightFrac < 0.3 || (Math.abs(x) < 0.6 && y < 0.8)) {
          p.mesh.material.color.setHex(0xef4444); // Caliente en el centro ascendente
        } else if (heightFrac > 0.7 || Math.abs(x) > 1.3) {
          p.mesh.material.color.setHex(0x38bdf8); // Frío descendiendo por paredes
        } else {
          p.mesh.material.color.setHex(0xf59e0b); // Intermedio
        }
      });

    } else if (this.currentMode === 'radiation') {
      // Fotones viajando radialmente hacia el absorbedor
      const T_rad = this.radParams.Temitter;
      const photonSpeed = (T_rad / 500) * 2.8;

      this.radPhotons.forEach(p => {
        p.dist += p.speed * photonSpeed * delta;
        if (p.dist > 3.6) {
          // Rebotar o reiniciar desde la superficie del emisor
          p.dist = 0.9;
        }
        p.mesh.position.copy(p.dir).multiplyScalar(p.dist);
      });

      // Ondas electromagnéticas expansivas
      this.radWaveShells.forEach(w => {
        w.scale += 1.8 * delta;
        if (w.scale > 3.6) {
          w.scale = 0.9;
        }
        w.mesh.scale.set(w.scale, w.scale, w.scale);
        w.mesh.material.opacity = Math.max(0, 0.35 * (1 - (w.scale - 0.9) / 2.7));
      });
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = HeatBuilder;
}
