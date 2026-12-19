// js/models/membrane-3d.js - Visualizador 3D de Membrana Axonal, Canales Nav/Kv y Propagación

class Membrane3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth || 550;
    this.height = this.container.clientHeight || 420;

    this.scene = null;
    this.camera = null;
    this.renderer = null;

    this.membraneGroup = null;
    this.axonGroup = null;
    this.viewMode = 'membrane'; // 'membrane' o 'axon'
    this.conductionMode = 'saltatory'; // 'continuous' o 'saltatory'

    this.navMesh = null;
    this.navGateBall = null;
    this.kvMesh = null;
    this.pumpMesh = null;

    this.naParticles = null;
    this.kParticles = null;

    this.currentTime = 0.0;
    this.isRotating = true;

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b14);
    this.scene.fog = new THREE.FogExp2(0x070b14, 0.02);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 12, 32);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildMembraneModel();
    this.buildAxonModel();
    this.setupInteraction();

    this.animate = this.animate.bind(this);
    this.animId = this._viewerSession.requestFrame(() => this.animate());

  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight1.position.set(20, 30, 20);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf59e0b, 0.8);
    dirLight2.position.set(-20, -20, -15);
    this.scene.add(dirLight2);
  }

  buildMembraneModel() {
    this.membraneGroup = new THREE.Group();
    this.scene.add(this.membraneGroup);

    // 1. Bicapa Lipídica (Cabezas polares y colas hidrofóbicas)
    const lipidGeo = new THREE.SphereGeometry(0.5, 10, 10);
    const outerLipidMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });
    const innerLipidMat = new THREE.MeshStandardMaterial({ color: 0x818cf8, roughness: 0.4 });

    // Fila superior (medio extracelular, Y: +2.5)
    for (let x = -14; x <= 14; x += 1.4) {
      for (let z = -8; z <= 8; z += 1.4) {
        // Dejar espacio para los canales en el centro
        if (Math.abs(x) < 4.5 && Math.abs(z) < 3.5) continue;
        if (Math.abs(x + 8) < 2.5 && Math.abs(z) < 2.5) continue;
        if (Math.abs(x - 8) < 2.5 && Math.abs(z) < 2.5) continue;

        const headOut = new THREE.Mesh(lipidGeo, outerLipidMat);
        headOut.position.set(x, 2.5, z);
        this.membraneGroup.add(headOut);

        const headIn = new THREE.Mesh(lipidGeo, innerLipidMat);
        headIn.position.set(x, -2.5, z);
        this.membraneGroup.add(headIn);
      }
    }

    // 2. Canal Nav (Sodio dependiente de voltaje) en X: -7
    const navGroup = new THREE.Group();
    navGroup.position.set(-7, 0, 0);

    const cylGeo = (typeof THREE.CylinderGeometry !== 'undefined')
      ? new THREE.CylinderGeometry(1.6, 1.6, 6.0, 16)
      : new THREE.BoxGeometry(3, 6, 3);
    const navMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.3,
      metalness: 0.2
    });
    this.navMesh = new THREE.Mesh(cylGeo, navMat);
    navGroup.add(this.navMesh);

    // Compuerta de inactivación h (bola y cadena intracelular, Y: -3.8)
    const ballGeo = new THREE.SphereGeometry(0.7, 12, 12);
    const ballMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.4 });
    this.navGateBall = new THREE.Mesh(ballGeo, ballMat);
    this.navGateBall.position.set(0, -3.8, 0);
    navGroup.add(this.navGateBall);

    this.membraneGroup.add(navGroup);

    // 3. Canal Kv (Potasio rectificador tardío) en X: 0
    const kvGroup = new THREE.Group();
    kvGroup.position.set(0, 0, 0);

    const kvMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.3,
      metalness: 0.2
    });
    this.kvMesh = new THREE.Mesh(cylGeo, kvMat);
    kvGroup.add(this.kvMesh);
    this.membraneGroup.add(kvGroup);

    // 4. Bomba Na+/K+ ATPasa en X: +7
    const pumpGroup = new THREE.Group();
    pumpGroup.position.set(7, 0, 0);

    const pumpMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.4
    });
    this.pumpMesh = new THREE.Mesh(cylGeo, pumpMat);
    pumpGroup.add(this.pumpMesh);
    this.membraneGroup.add(pumpGroup);

    // 5. Partículas de Na+ (Azules, alta densidad extracelular Y > 3)
    const naCount = 120;
    const naGeo = new THREE.BufferGeometry();
    const naPos = new Float32Array(naCount * 3);
    for (let i = 0; i < naCount; i++) {
      naPos[i * 3] = (Math.random() - 0.5) * 28;
      naPos[i * 3 + 1] = 3.5 + Math.random() * 8.0;
      naPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    naGeo.setAttribute('position', new THREE.BufferAttribute(naPos, 3));
    this.naParticles = new THREE.Points(naGeo, new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.65,
      transparent: true,
      opacity: 0.9
    }));
    this.membraneGroup.add(this.naParticles);

    // 6. Partículas de K+ (Doradas, alta densidad intracelular Y < -3)
    const kCount = 120;
    const kGeo = new THREE.BufferGeometry();
    const kPos = new Float32Array(kCount * 3);
    for (let i = 0; i < kCount; i++) {
      kPos[i * 3] = (Math.random() - 0.5) * 28;
      kPos[i * 3 + 1] = -3.5 - Math.random() * 8.0;
      kPos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    kGeo.setAttribute('position', new THREE.BufferAttribute(kPos, 3));
    this.kParticles = new THREE.Points(kGeo, new THREE.PointsMaterial({
      color: 0xfbbf24,
      size: 0.65,
      transparent: true,
      opacity: 0.9
    }));
    this.membraneGroup.add(this.kParticles);
  }

  buildAxonModel() {
    this.axonGroup = new THREE.Group();
    this.axonGroup.visible = false;
    this.scene.add(this.axonGroup);

    // Cilindro Axonal central largo
    const axonCoreGeo = new THREE.CylinderGeometry(0.8, 0.8, 40, 24);
    const axonCoreMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4 });
    const axonCore = new THREE.Mesh(axonCoreGeo, axonCoreMat);
    axonCore.rotation.z = Math.PI / 2;
    this.axonGroup.add(axonCore);

    // Vainas de mielina (segmentos aislantes con nodos de Ranvier intercalados)
    this.myelinSheaths = [];
    const segWidth = 6.5;
    const nodeWidth = 1.2;
    const positions = [-15, -7.5, 0, 7.5, 15];

    positions.forEach((pos, idx) => {
      const sheathGeo = new THREE.CylinderGeometry(1.6, 1.6, segWidth, 20);
      const sheathMat = new THREE.MeshStandardMaterial({
        color: 0x0ea5e9,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85
      });
      const sheath = new THREE.Mesh(sheathGeo, sheathMat);
      sheath.rotation.z = Math.PI / 2;
      sheath.position.x = pos;
      this.axonGroup.add(sheath);
      this.myelinSheaths.push(sheath);

      // Nodo de Ranvier entre vainas
      if (idx < positions.length - 1) {
        const nodeRingGeo = new THREE.TorusGeometry(0.9, 0.15, 8, 24);
        const nodeRingMat = new THREE.MeshStandardMaterial({
          color: 0xf59e0b,
          emissive: 0xd97706,
          emissiveIntensity: 0.6
        });
        const nodeRing = new THREE.Mesh(nodeRingGeo, nodeRingMat);
        nodeRing.rotation.y = Math.PI / 2;
        nodeRing.position.x = pos + (segWidth / 2) + (nodeWidth / 2);
        this.axonGroup.add(nodeRing);
      }
    });

    // Impulso luminoso propagándose
    const pulseGeo = new THREE.SphereGeometry(1.1, 16, 16);
    const pulseMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.5
    });
    this.axonPulse = new THREE.Mesh(pulseGeo, pulseMat);
    this.axonPulse.position.set(-18, 0, 0);
    this.axonGroup.add(this.axonPulse);
  }

  setView(viewName) {
    this.viewMode = viewName;
    if (viewName === 'axon') {
      this.membraneGroup.visible = false;
      this.axonGroup.visible = true;
      this.camera.position.set(0, 16, 36);
      this.camera.lookAt(0, 0, 0);
    } else {
      this.membraneGroup.visible = true;
      this.axonGroup.visible = false;
      this.camera.position.set(0, 12, 32);
      this.camera.lookAt(0, 0, 0);
    }
  }

  setConductionMode(mode) {
    this.conductionMode = mode;
    if (this.myelinSheaths) {
      this.myelinSheaths.forEach(s => {
        s.visible = (mode === 'saltatory');
      });
    }
  }

  updateState(timeMs) {
    this.currentTime = timeMs;

    // 1. Estados de compuertas en el modelo de membrana
    if (this.navMesh && this.navGateBall && this.kvMesh) {
      if (timeMs >= 1.5 && timeMs < 2.2) {
        // Despolarización: Nav ABIERTO, bola colgando libre
        this.navMesh.material.color.setHex(0x38bdf8);
        this.navMesh.material.emissive = new THREE.Color(0x0284c7);
        this.navMesh.material.emissiveIntensity = 0.8;
        this.navGateBall.position.set(0.6, -3.8, 0.4); // afuera del poro
        this.kvMesh.material.emissiveIntensity = 0.0;
      } else if (timeMs >= 2.2 && timeMs < 3.5) {
        // Repolarización: Nav INACTIVADO (bola tapa el poro en Y: -2.7)
        this.navMesh.material.emissiveIntensity = 0.2;
        this.navGateBall.position.set(0, -2.7, 0); // ¡Tapón insertado en el canal!

        // Kv ABIERTO
        this.kvMesh.material.color.setHex(0xfbbf24);
        this.kvMesh.material.emissive = new THREE.Color(0xd97706);
        this.kvMesh.material.emissiveIntensity = 0.9;
      } else if (timeMs >= 3.5 && timeMs < 5.0) {
        // Hiperpolarización: Kv cerrándose lentamente
        this.navGateBall.position.set(0.3, -3.4, 0.2);
        this.navMesh.material.emissiveIntensity = 0.0;
        this.kvMesh.material.emissiveIntensity = 0.3;
      } else {
        // Reposo: ambos cerrados
        this.navMesh.material.color.setHex(0x0284c7);
        this.navMesh.material.emissiveIntensity = 0.0;
        this.navGateBall.position.set(0, -3.8, 0);
        this.kvMesh.material.color.setHex(0xd97706);
        this.kvMesh.material.emissiveIntensity = 0.0;
      }
    }

    // 2. Movimiento de pulso axonal si la vista es 'axon'
    if (this.axonPulse && this.axonGroup.visible) {
      const progress = (timeMs / 7.0);
      let posX = -18 + progress * 36;
      if (this.conductionMode === 'saltatory') {
        // Saltos discretos entre nodos
        const nodeStep = Math.floor(progress * 5);
        posX = -15 + nodeStep * 7.5;
      }
      this.axonPulse.position.x = posX;
    }
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => (this.membraneGroup.visible ? this.membraneGroup : this.axonGroup), 12, 60);
  }

  destroy() { this._viewerSession?.dispose(); }

  animate() {
    if (!this._viewerSession?.visible()) return;
    if (this.isRotating) {
      if (this.membraneGroup.visible) {
        this.membraneGroup.rotation.y += 0.002;
      } else if (this.axonGroup.visible) {
        this.axonGroup.rotation.y += 0.002;
      }
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }

    this.animId = this._viewerSession.requestFrame(() => this.animate());
  }

  onResize() {
    this._viewerSession?.resize();
  }
}

if (typeof window !== 'undefined') {
  window.Membrane3D = Membrane3D;
}
