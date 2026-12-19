// js/models/endocrine-3d.js - Visualizador 3D de Glándulas Endocrinas y Ejes con Three.js

class Endocrine3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth || 500;
    this.height = this.container.clientHeight || 400;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.bodyGroup = null;
    this.hypoPitGroup = null;
    this.thyroidGroup = null;
    this.pancreasGroup = null;
    this.ovaryGroup = null;
    this.hormoneParticles = null;

    this.activeAxis = 'hpt';
    this.isRotating = true;

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060c16);
    this.scene.fog = new THREE.FogExp2(0x060c16, 0.015);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 10, 36);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildEndocrineOrgans();
    this.buildHormoneParticleFlow();
    this.setupInteraction();

    this.animate = this.animate.bind(this);
    this.animId = this._viewerSession.requestFrame(() => this.animate());

  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight.position.set(20, 35, 25);
    this.scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0xec4899, 0.7);
    backLight.position.set(-20, -10, -20);
    this.scene.add(backLight);
  }

  buildEndocrineOrgans() {
    this.bodyGroup = new THREE.Group();
    this.scene.add(this.bodyGroup);

    // 1. Eje Hipotálamo-Hipofisario (Y: 10 a 14)
    this.hypoPitGroup = new THREE.Group();
    this.hypoPitGroup.position.set(0, 11, 0);

    // Hipotálamo (esfera superior)
    const hypoGeo = new THREE.SphereGeometry(1.6, 16, 16);
    const hypoMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    const hypoMesh = new THREE.Mesh(hypoGeo, hypoMat);
    this.hypoPitGroup.add(hypoMesh);

    // Infundíbulo / Tallo hipofisario
    const stalkGeo = new THREE.CylinderGeometry(0.35, 0.4, 2.2, 12);
    const stalkMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
    const stalk = new THREE.Mesh(stalkGeo, stalkMat);
    stalk.position.y = -1.5;
    this.hypoPitGroup.add(stalk);

    // Adenohipófisis (lóbulo anterior) y Neurohipófisis (posterior)
    const adenoGeo = new THREE.SphereGeometry(1.1, 16, 16);
    const adenoMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.2 });
    const adeno = new THREE.Mesh(adenoGeo, adenoMat);
    adeno.position.set(0, -2.8, 0.5);
    this.hypoPitGroup.add(adeno);

    const neuroGeo = new THREE.SphereGeometry(0.9, 16, 16);
    const neuroMat = new THREE.MeshStandardMaterial({ color: 0x0369a1, roughness: 0.3 });
    const neuro = new THREE.Mesh(neuroGeo, neuroMat);
    neuro.position.set(0, -2.8, -0.6);
    this.hypoPitGroup.add(neuro);

    this.bodyGroup.add(this.hypoPitGroup);

    // 2. Glándula Tiroides (Y: 3 a 5)
    this.thyroidGroup = new THREE.Group();
    this.thyroidGroup.position.set(0, 4, 0);

    // Tráquea cartilaginosa de soporte
    const trachGeo = new THREE.CylinderGeometry(1.2, 1.2, 5, 24);
    const trachMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6 });
    const trach = new THREE.Mesh(trachGeo, trachMat);
    this.thyroidGroup.add(trach);

    // Lóbulos tiroideos en mariposa
    const lobeGeo = new THREE.SphereGeometry(1.4, 16, 16);
    const lobeMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.3 });

    const rightLobe = new THREE.Mesh(lobeGeo, lobeMat);
    rightLobe.position.set(1.5, 0, 0.4);
    rightLobe.scale.set(0.8, 1.6, 0.9);
    this.thyroidGroup.add(rightLobe);

    const leftLobe = new THREE.Mesh(lobeGeo, lobeMat);
    leftLobe.position.set(-1.5, 0, 0.4);
    leftLobe.scale.set(0.8, 1.6, 0.9);
    this.thyroidGroup.add(leftLobe);

    // Istmo de unión
    const isthGeo = new THREE.BoxGeometry(2.0, 0.8, 0.4);
    const isth = new THREE.Mesh(isthGeo, lobeMat);
    isth.position.set(0, -0.4, 1.2);
    this.thyroidGroup.add(isth);

    this.bodyGroup.add(this.thyroidGroup);

    // 3. Páncreas Endocrino (Y: -3 a -5)
    this.pancreasGroup = new THREE.Group();
    this.pancreasGroup.position.set(0, -4, 0);

    const pancGeo = (typeof THREE.CapsuleGeometry !== 'undefined')
      ? new THREE.CapsuleGeometry(1.2, 5.0, 8, 16)
      : new THREE.CylinderGeometry(1.2, 1.2, 6.0, 16);
    const pancMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const pancMesh = new THREE.Mesh(pancGeo, pancMat);
    pancMesh.rotation.z = Math.PI / 2.6;
    this.pancreasGroup.add(pancMesh);

    // Islotes de Langerhans superficiales (pequeñas esferas doradas y celestes)
    for (let p = 0; p < 8; p++) {
      const isletGeo = new THREE.SphereGeometry(0.35, 8, 8);
      const isletMat = new THREE.MeshStandardMaterial({
        color: (p % 2 === 0) ? 0x38bdf8 : 0xfbbf24,
        emissive: (p % 2 === 0) ? 0x0284c7 : 0xd97706,
        emissiveIntensity: 0.5
      });
      const islet = new THREE.Mesh(isletGeo, isletMat);
      islet.position.set((p - 3.5) * 0.7, Math.sin(p) * 0.4, 1.1);
      this.pancreasGroup.add(islet);
    }
    this.bodyGroup.add(this.pancreasGroup);

    // 4. Ovarios / Eje Gonadal (Y: -9 a -11)
    this.ovaryGroup = new THREE.Group();
    this.ovaryGroup.position.set(0, -10, 0);

    const ovaryGeo = new THREE.SphereGeometry(1.2, 16, 16);
    const ovaryMat = new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 });

    const rightOvary = new THREE.Mesh(ovaryGeo, ovaryMat);
    rightOvary.position.set(3.2, 0, 0);
    rightOvary.scale.set(1.2, 0.9, 0.9);
    this.ovaryGroup.add(rightOvary);

    const leftOvary = new THREE.Mesh(ovaryGeo, ovaryMat);
    leftOvary.position.set(-3.2, 0, 0);
    leftOvary.scale.set(1.2, 0.9, 0.9);
    this.ovaryGroup.add(leftOvary);

    this.bodyGroup.add(this.ovaryGroup);

    this.organMeshes = {
      hypothalamus: this.hypoPitGroup,
      pituitary: this.hypoPitGroup,
      thyroid: this.thyroidGroup,
      pancreas: this.pancreasGroup,
      ovary: this.ovaryGroup
    };
  }

  selectOrgan(organId) {
    if (!this.organMeshes) return;
    // Efecto visual leve de selección
    const targetGroup = this.organMeshes[organId];
    if (targetGroup) {
      targetGroup.scale.set(1.15, 1.15, 1.15);
      setTimeout(() => {
        if (targetGroup) targetGroup.scale.set(1, 1, 1);
      }, 400);
    }
  }

  buildHormoneParticleFlow() {
    const pCount = 90;
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(pCount * 3);

    for (let i = 0; i < pCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 1] = -12 + Math.random() * 24;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }

    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.7,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.8
    });

    this.hormoneParticles = new THREE.Points(pGeo, pMat);
    this.bodyGroup.add(this.hormoneParticles);
  }

  setAxis(axisId) {
    this.activeAxis = axisId;
    if (axisId === 'hpt') {
      this.camera.position.set(0, 7, 24);
      this.camera.lookAt(0, 6, 0);
    } else if (axisId === 'glucose') {
      this.camera.position.set(0, -4, 20);
      this.camera.lookAt(0, -4, 0);
    } else if (axisId === 'menstrual') {
      this.camera.position.set(0, -6, 26);
      this.camera.lookAt(0, -6, 0);
    }
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.bodyGroup, 12, 60);
  }

  onResize() {
    this._viewerSession?.resize();
  }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this.animId = this._viewerSession.requestFrame(() => this.animate());
    const time = performance.now() * 0.001;

    if (this.isRotating && this.bodyGroup) {
      this.bodyGroup.rotation.y += 0.003;
    }

    // Partículas hormonales en circulación vascular
    if (this.hormoneParticles) {
      const pos = this.hormoneParticles.geometry.attributes.position.array;
      for (let i = 0; i < pos.length; i += 3) {
        pos[i + 1] -= 0.08;
        if (pos[i + 1] < -12) pos[i + 1] = 12;
      }
      this.hormoneParticles.geometry.attributes.position.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this._viewerSession?.dispose();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Endocrine3D;
}
