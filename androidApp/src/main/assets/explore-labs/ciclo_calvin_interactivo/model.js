// js/models/stroma-scene.js - Entorno Estromal 3D y Arquitectura de RuBisCO con Three.js

class StromaScene {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth || 500;
    this.height = this.container.clientHeight || 400;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.rubiscoGroup = null;
    this.stromaGroup = null;
    this.particles = null;

    this.isRotating = true;
    this.viewMode = 'rubisco'; // 'rubisco', 'stroma', 'photorespiration'
    this.activeSubstrate = 'co2';

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060c16);
    this.scene.fog = new THREE.FogExp2(0x060c16, 0.015);

    // Cámara con perspectiva amplia
    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 18, 42);
    this.camera.lookAt(0, 0, 0);

    // Renderizador WebGL
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildStromaEnvironment();
    this.buildRubiscoHexadecamer();
    this.buildSubstrateMolecules();
    this.setupInteraction();

    this.animate = this.animate.bind(this);
    this.animId = this._viewerSession.requestFrame(() => this.animate());

  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.55);
    this.scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xdcfce7, 1.2);
    sunLight.position.set(25, 45, 30);
    sunLight.castShadow = true;
    this.scene.add(sunLight);

    const blueRim = new THREE.DirectionalLight(0x38bdf8, 0.7);
    blueRim.position.set(-30, -10, -25);
    this.scene.add(blueRim);

    const goldPoint = new THREE.PointLight(0xf59e0b, 1.5, 35);
    goldPoint.position.set(0, 2, 0);
    this.scene.add(goldPoint);
  }

  buildStromaEnvironment() {
    this.stromaGroup = new THREE.Group();
    this.scene.add(this.stromaGroup);

    // 1. Tilacoides (Grana) al fondo y a la izquierda
    const thylakoidGroup = new THREE.Group();
    const diskGeo = new THREE.CylinderGeometry(6, 6, 0.8, 32);
    const diskMat = new THREE.MeshStandardMaterial({
      color: 0x047857,
      roughness: 0.35,
      metalness: 0.1
    });

    // Pila de grana (5 discos superpuestos)
    for (let stack = 0; stack < 3; stack++) {
      const stackGroup = new THREE.Group();
      const offsetX = -25 + (stack * 7);
      const offsetZ = -18 + (stack * 8);

      for (let d = 0; d < 6; d++) {
        const disk = new THREE.Mesh(diskGeo, diskMat);
        disk.position.set(offsetX, (d * 1.1) - 3, offsetZ);
        stackGroup.add(disk);
      }
      thylakoidGroup.add(stackGroup);
    }
    this.stromaGroup.add(thylakoidGroup);

    // 2. Partículas coloidales del estroma (pH ~8.0, Mg2+, enzimas)
    const particleCount = 180;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(particleCount * 3);
    const pCol = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 80;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 40;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 60;

      // Colores: Amarillo Mg2+, Verde H+, Azul ATP
      const rChoice = Math.random();
      if (rChoice < 0.4) {
        // Mg2+ dorado
        pCol[i * 3] = 0.96; pCol[i * 3 + 1] = 0.62; pCol[i * 3 + 2] = 0.04;
      } else if (rChoice < 0.7) {
        // ATP / NADPH celeste
        pCol[i * 3] = 0.22; pCol[i * 3 + 1] = 0.74; pCol[i * 3 + 2] = 0.97;
      } else {
        // Estromal esmeralda
        pCol[i * 3] = 0.06; pCol[i * 3 + 1] = 0.72; pCol[i * 3 + 2] = 0.51;
      }
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.85,
      vertexColors: true,
      transparent: true,
      opacity: 0.75
    });

    this.particles = new THREE.Points(pGeo, pMat);
    this.stromaGroup.add(this.particles);
  }

  buildRubiscoHexadecamer() {
    this.rubiscoGroup = new THREE.Group();
    this.scene.add(this.rubiscoGroup);

    // RuBisCO L8S8: 8 Subunidades Grandes (L) centrales + 8 Subunidades Pequeñas (S)
    const largeSubGeo = (typeof THREE.CapsuleGeometry !== 'undefined')
      ? new THREE.CapsuleGeometry(2.4, 3.2, 8, 16)
      : new THREE.CylinderGeometry(2.4, 2.4, 4.5, 16);
    const largeMat = new THREE.MeshStandardMaterial({
      color: 0x059669,
      roughness: 0.3,
      metalness: 0.15
    });

    const smallSubGeo = new THREE.SphereGeometry(1.5, 16, 16);
    const smallMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.4,
      metalness: 0.2
    });

    const activeSiteGeo = new THREE.SphereGeometry(0.7, 12, 12);
    const activeSiteMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      wireframe: false
    });

    const radiusL = 6.2;
    const countL = 8;

    for (let i = 0; i < countL; i++) {
      const angle = (i / countL) * Math.PI * 2;
      const x = Math.cos(angle) * radiusL;
      const z = Math.sin(angle) * radiusL;

      // Subunidad Grande L
      const largeSub = new THREE.Mesh(largeSubGeo, largeMat);
      largeSub.position.set(x, 0, z);
      largeSub.rotation.y = -angle;
      largeSub.rotation.z = Math.PI / 12 * ((i % 2 === 0) ? 1 : -1);
      this.rubiscoGroup.add(largeSub);

      // Sitio catalítico en cada dímero L
      const activeSite = new THREE.Mesh(activeSiteGeo, activeSiteMat);
      activeSite.position.set(x * 1.15, 0.5 * ((i % 2 === 0) ? 1 : -1), z * 1.15);
      this.rubiscoGroup.add(activeSite);

      // Subunidades Pequeñas S (4 en el polo superior, 4 en el inferior)
      if (i % 2 === 0) {
        const smallTop = new THREE.Mesh(smallSubGeo, smallMat);
        smallTop.position.set(Math.cos(angle + 0.39) * 4.2, 4.8, Math.sin(angle + 0.39) * 4.2);
        this.rubiscoGroup.add(smallTop);

        const smallBottom = new THREE.Mesh(smallSubGeo, smallMat);
        smallBottom.position.set(Math.cos(angle + 0.39) * 4.2, -4.8, Math.sin(angle + 0.39) * 4.2);
        this.rubiscoGroup.add(smallBottom);
      }
    }

    // Núcleo central iluminado (sitio activo con Mg2+ coordinado)
    const mgGeo = new THREE.SphereGeometry(1.2, 16, 16);
    const mgMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
      roughness: 0.1
    });
    const mgCore = new THREE.Mesh(mgGeo, mgMat);
    this.rubiscoGroup.add(mgCore);
  }

  buildSubstrateMolecules() {
    this.substratesGroup = new THREE.Group();
    this.scene.add(this.substratesGroup);

    // Modelo de CO2 (1 C negro + 2 O rojos lineales)
    this.co2Mesh = this.createCO2Model();
    this.co2Mesh.position.set(9.5, 2.5, 2.0);
    this.substratesGroup.add(this.co2Mesh);

    // Modelo de RuBP (5C verdes + 2 fosfatos naranjas)
    this.rubpMesh = this.createRuBPModel();
    this.rubpMesh.position.set(8.0, -1.5, 3.5);
    this.substratesGroup.add(this.rubpMesh);

    // Modelo de O2 para modo fotorrespiración (2 O rojos)
    this.o2Mesh = this.createO2Model();
    this.o2Mesh.position.set(11.0, 4.0, -1.0);
    this.o2Mesh.visible = false;
    this.substratesGroup.add(this.o2Mesh);
  }

  createCO2Model() {
    const group = new THREE.Group();
    const cGeo = new THREE.SphereGeometry(0.8, 16, 16);
    const cMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
    const cMesh = new THREE.Mesh(cGeo, cMat);
    group.add(cMesh);

    const oGeo = new THREE.SphereGeometry(0.65, 16, 16);
    const oMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });

    const o1 = new THREE.Mesh(oGeo, oMat);
    o1.position.set(-1.2, 0, 0);
    group.add(o1);

    const o2 = new THREE.Mesh(oGeo, oMat);
    o2.position.set(1.2, 0, 0);
    group.add(o2);

    return group;
  }

  createO2Model() {
    const group = new THREE.Group();
    const oGeo = new THREE.SphereGeometry(0.7, 16, 16);
    const oMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.2 });

    const o1 = new THREE.Mesh(oGeo, oMat);
    o1.position.set(-0.65, 0, 0);
    group.add(o1);

    const o2 = new THREE.Mesh(oGeo, oMat);
    o2.position.set(0.65, 0, 0);
    group.add(o2);

    return group;
  }

  createRuBPModel() {
    const group = new THREE.Group();
    const cGeo = new THREE.SphereGeometry(0.55, 12, 12);
    const cMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });
    const pGeo = new THREE.SphereGeometry(0.75, 12, 12);
    const pMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 });

    // Cadena de 5 carbonos
    for (let c = 0; c < 5; c++) {
      const cMesh = new THREE.Mesh(cGeo, cMat);
      cMesh.position.set((c - 2) * 0.9, Math.sin(c * 1.2) * 0.4, 0);
      group.add(cMesh);
    }

    // Fosfato en C1 y C5
    const p1 = new THREE.Mesh(pGeo, pMat);
    p1.position.set(-2.6, 0.8, 0);
    group.add(p1);

    const p5 = new THREE.Mesh(pGeo, pMat);
    p5.position.set(2.6, 0.8, 0);
    group.add(p5);

    return group;
  }

  setViewMode(mode) {
    this.viewMode = mode;
    if (mode === 'rubisco') {
      this.camera.position.set(0, 16, 36);
      this.rubiscoGroup.visible = true;
      this.o2Mesh.visible = false;
      this.co2Mesh.visible = true;
    } else if (mode === 'stroma') {
      this.camera.position.set(-15, 25, 55);
      this.rubiscoGroup.visible = true;
      this.o2Mesh.visible = false;
    } else if (mode === 'photorespiration') {
      this.camera.position.set(10, 8, 22);
      this.camera.lookAt(8, 0, 0);
      this.o2Mesh.visible = true;
    }
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.rubiscoGroup, 15, 80);
  }

  onResize() {
    this._viewerSession?.resize();
  }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this.animId = this._viewerSession.requestFrame(() => this.animate());

    const time = performance.now() * 0.001;

    if (this.isRotating && this.rubiscoGroup) {
      this.rubiscoGroup.rotation.y += 0.004;
    }

    // Animación de sustratos oscilando hacia el sitio activo
    if (this.co2Mesh) {
      this.co2Mesh.position.y = 2.5 + Math.sin(time * 2.0) * 0.4;
      this.co2Mesh.rotation.y += 0.02;
    }
    if (this.rubpMesh) {
      this.rubpMesh.position.y = -1.5 + Math.cos(time * 1.5) * 0.3;
      this.rubpMesh.rotation.z += 0.015;
    }
    if (this.o2Mesh && this.o2Mesh.visible) {
      this.o2Mesh.position.y = 4.0 + Math.sin(time * 3.0) * 0.6;
      this.o2Mesh.rotation.x += 0.03;
    }

    // Partículas estromales
    if (this.particles) {
      this.particles.rotation.y = time * 0.02;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this._viewerSession?.dispose();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = StromaScene;
}
