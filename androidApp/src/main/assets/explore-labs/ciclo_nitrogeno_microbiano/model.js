// js/models/soil-root-scene.js - Escena 3D Estratificada de Suelo, Raíces con Nódulos y Nichos Microbianos

class SoilRootScene {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth || 500;
    this.height = this.container.clientHeight || 400;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.rootGroup = null;
    this.nodulesGroup = null;
    this.microbes3DGroup = null;
    this.gasBubbles = [];

    this.isRotating = true;
    this.focusTarget = 'overview';

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060c16);
    this.scene.fog = new THREE.FogExp2(0x060c16, 0.018);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 10, 42);
    this.camera.lookAt(0, -2, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildStrataBlock();
    this.buildRootSystemWithNodules();
    this.buildMicrobialColonies();
    this.buildGasReleaseParticles();
    this.setupInteraction();

    this.animate = this.animate.bind(this);
    this.animId = this._viewerSession.requestFrame(() => this.animate());

  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xfef08a, 1.2);
    sun.position.set(20, 30, 25);
    this.scene.add(sun);

    const blueRim = new THREE.DirectionalLight(0x38bdf8, 0.8);
    blueRim.position.set(-25, -15, -20);
    this.scene.add(blueRim);

    const pinkSpot = new THREE.PointLight(0xf43f5e, 1.5, 30);
    pinkSpot.position.set(-2, -5, 2);
    this.scene.add(pinkSpot);
  }

  buildStrataBlock() {
    this.strataGroup = new THREE.Group();
    this.scene.add(this.strataGroup);

    // Superficie del suelo (plano verde/marrón)
    const groundGeo = new THREE.CylinderGeometry(15, 15, 0.8, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x15803d, // Césped superficial
      roughness: 0.8
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = 8;
    this.strataGroup.add(ground);

    // Tallo vegetal superior con hojas
    const stemGeo = new THREE.CylinderGeometry(0.5, 0.6, 7, 16);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4 });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = 12;
    this.strataGroup.add(stem);

    // Bloque cilíndrico de suelo aireado (Horizonte A, Y: 8 a -6)
    const aerobicGeo = new THREE.CylinderGeometry(14.8, 14.8, 14, 32, 1, true);
    const aerobicMat = new THREE.MeshStandardMaterial({
      color: 0x78350f, // Pardo oscuro
      transparent: true,
      opacity: 0.35,
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    const aerobic = new THREE.Mesh(aerobicGeo, aerobicMat);
    aerobic.position.y = 1;
    this.strataGroup.add(aerobic);

    // Bloque cilíndrico de suelo anóxico / freático (Horizonte B/C, Y: -6 a -16)
    const anoxicGeo = new THREE.CylinderGeometry(14.6, 14.6, 10, 32, 1, true);
    const anoxicMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b, // Azul índigo oscuro saturado de agua
      transparent: true,
      opacity: 0.45,
      roughness: 0.7,
      side: THREE.DoubleSide
    });
    const anoxic = new THREE.Mesh(anoxicGeo, anoxicMat);
    anoxic.position.y = -11;
    this.strataGroup.add(anoxic);
  }

  buildRootSystemWithNodules() {
    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    // Raíz principal pivotante (taproot)
    const taprootGeo = new THREE.CylinderGeometry(0.8, 0.15, 18, 16);
    const rootMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a, // Marfil / crema
      roughness: 0.5
    });
    const taproot = new THREE.Mesh(taprootGeo, rootMat);
    taproot.position.y = -1;
    this.rootGroup.add(taproot);

    // Nódulos radiculares simbióticos (Rhizobium con leghemoglobina rosada)
    this.nodulesGroup = new THREE.Group();
    this.rootGroup.add(this.nodulesGroup);

    const noduleGeo = new THREE.SphereGeometry(0.9, 16, 16);
    const noduleMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e, // Rosado carmesí (leghemoglobina activa)
      emissive: 0xbe123c,
      emissiveIntensity: 0.3,
      roughness: 0.3
    });

    // Raíces secundarias y nódulos
    const branchCount = 14;
    for (let i = 0; i < branchCount; i++) {
      const angle = (i / branchCount) * Math.PI * 2 + (Math.random() * 0.4);
      const branchY = 6 - (i * 1.1);
      const branchLen = 3.5 + Math.random() * 4.5;

      const branchGeo = new THREE.CylinderGeometry(0.22, 0.08, branchLen, 8);
      const branch = new THREE.Mesh(branchGeo, rootMat);

      branch.position.set(
        Math.cos(angle) * (branchLen * 0.45),
        branchY - (branchLen * 0.3),
        Math.sin(angle) * (branchLen * 0.45)
      );
      branch.rotation.z = Math.cos(angle) * (Math.PI / 3);
      branch.rotation.x = Math.sin(angle) * (Math.PI / 3);
      this.rootGroup.add(branch);

      // Adherir nódulo de Rhizobium en varias ramificaciones
      if (i % 2 === 0) {
        const nodule = new THREE.Mesh(noduleGeo, noduleMat);
        nodule.position.set(
          Math.cos(angle) * (branchLen * 0.75),
          branchY - (branchLen * 0.5),
          Math.sin(angle) * (branchLen * 0.75)
        );
        nodule.scale.set(1.2, 0.9, 1.1);
        this.nodulesGroup.add(nodule);
      }
    }
  }

  buildMicrobialColonies() {
    this.microbes3DGroup = new THREE.Group();
    this.scene.add(this.microbes3DGroup);

    // Colonias de Nitrosomonas (doradas) en suelo aireado medio
    const aobGeo = new THREE.SphereGeometry(0.35, 8, 8);
    const aobMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
    for (let j = 0; j < 25; j++) {
      const aob = new THREE.Mesh(aobGeo, aobMat);
      const r = 4 + Math.random() * 8;
      const th = Math.random() * Math.PI * 2;
      aob.position.set(Math.cos(th) * r, 2 + (Math.random() - 0.5) * 6, Math.sin(th) * r);
      this.microbes3DGroup.add(aob);
    }

    // Colonias de Pseudomonas (moradas) en zona anóxica profunda
    const denitGeo = new THREE.CylinderGeometry(0.25, 0.25, 1.2, 8);
    const denitMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.4 });
    for (let k = 0; k < 25; k++) {
      const denit = new THREE.Mesh(denitGeo, denitMat);
      const r = 3 + Math.random() * 8;
      const th = Math.random() * Math.PI * 2;
      denit.position.set(Math.cos(th) * r, -10 + (Math.random() - 0.5) * 5, Math.sin(th) * r);
      denit.rotation.set(Math.random(), Math.random(), Math.random());
      this.microbes3DGroup.add(denit);
    }
  }

  buildGasReleaseParticles() {
    this.gasGroup = new THREE.Group();
    this.scene.add(this.gasGroup);

    const gasGeo = new THREE.SphereGeometry(0.3, 8, 8);
    const gasMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.8
    });

    const count = 30;
    this.gasBubbles = [];

    for (let i = 0; i < count; i++) {
      const mesh = new THREE.Mesh(gasGeo, gasMat);
      const r = Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      mesh.position.set(Math.cos(theta) * r, -12 + Math.random() * 22, Math.sin(theta) * r);
      mesh.userData = {
        speedY: 0.06 + Math.random() * 0.08,
        theta,
        r
      };
      this.gasGroup.add(mesh);
      this.gasBubbles.push(mesh);
    }
  }

  setFocusTarget(target) {
    this.focusTarget = target;
    if (target === 'rhizobium') {
      this.camera.position.set(0, -3, 18);
      this.camera.lookAt(0, -4, 0);
    } else if (target === 'nitrification') {
      this.camera.position.set(8, 4, 24);
      this.camera.lookAt(4, 2, 0);
    } else if (target === 'denitrification') {
      this.camera.position.set(0, -11, 24);
      this.camera.lookAt(0, -11, 0);
    } else {
      this.camera.position.set(0, 10, 42);
      this.camera.lookAt(0, -2, 0);
    }
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.scene, 16, 70);
  }

  onResize() {
    this._viewerSession?.resize();
  }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this.animId = this._viewerSession.requestFrame(() => this.animate());
    const time = performance.now() * 0.001;

    if (this.isRotating && this.scene) {
      this.scene.rotation.y += 0.0025;
    }

    // Ascenso de burbujas de gas (N2O / N2)
    if (this.gasBubbles) {
      this.gasBubbles.forEach(b => {
        b.position.y += b.userData.speedY;
        b.position.x += Math.sin(time * 2 + b.position.y) * 0.015;
        if (b.position.y > 10) {
          b.position.y = -13;
        }
      });
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this._viewerSession?.dispose();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SoilRootScene;
}
