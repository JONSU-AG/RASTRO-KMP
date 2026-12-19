// js/models/autonomic-3d.js - Visualizador 3D del Sistema Nervioso Autónomo y Respuestas Fisiológicas

class Autonomic3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth || 550;
    this.height = this.container.clientHeight || 420;

    this.scene = null;
    this.camera = null;
    this.renderer = null;

    this.bodyGroup = null;
    this.cnsGroup = null;
    this.sympChainGroup = null;
    this.organMeshes = {};

    this.activeDivision = 'dual'; // 'dual', 'sympathetic', 'parasympathetic'
    this.selectedOrganId = 'heart';
    this.sympTone = 0.5;
    this.paraTone = 0.5;
    this.isRotating = true;

    this.heartBeatTimer = 0;
    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b14);
    this.scene.fog = new THREE.FogExp2(0x070b14, 0.018);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 4, 38);
    this.camera.lookAt(0, 0, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildBodySilhouette();
    this.buildNervousSystem3D();
    this.buildTargetOrgans3D();
    this.setupInteraction();

    this.animate = this.animate.bind(this);
    this.animId = this._viewerSession.requestFrame(() => this.animate());

  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambient);

    const sympLight = new THREE.DirectionalLight(0xf97316, 1.2);
    sympLight.position.set(-20, 25, 20);
    this.scene.add(sympLight);

    const paraLight = new THREE.DirectionalLight(0x06b6d4, 1.2);
    paraLight.position.set(20, 25, 20);
    this.scene.add(paraLight);
  }

  buildBodySilhouette() {
    this.bodyGroup = new THREE.Group();
    this.scene.add(this.bodyGroup);

    // Silueta semitransparente esquemática del torso
    const torsoGeo = new THREE.CylinderGeometry(5.5, 4.2, 22, 16);
    const torsoMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.15,
      wireframe: true
    });
    const torso = new THREE.Mesh(torsoGeo, torsoMat);
    torso.position.set(0, -1, 0);
    this.bodyGroup.add(torso);

    // Cabeza semitransparente
    const headGeo = new THREE.SphereGeometry(3.6, 16, 16);
    const head = new THREE.Mesh(headGeo, torsoMat);
    head.position.set(0, 13, 0);
    this.bodyGroup.add(head);
  }

  buildNervousSystem3D() {
    this.cnsGroup = new THREE.Group();
    this.bodyGroup.add(this.cnsGroup);

    // 1. Tronco Encefálico y Médula Espinal (Centro)
    const cordGeo = new THREE.CylinderGeometry(0.5, 0.45, 24, 16);
    const cordMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.3
    });
    const spinalCord = new THREE.Mesh(cordGeo, cordMat);
    spinalCord.position.set(0, 2, -1.2);
    this.cnsGroup.add(spinalCord);

    // 2. Cadena Paravertebral Simpática (Lado izquierdo, X: -2.0)
    this.sympChainGroup = new THREE.Group();
    for (let y = 8; y >= -8; y -= 1.6) {
      const gGeo = new THREE.SphereGeometry(0.35, 10, 10);
      const gMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.6
      });
      const gMesh = new THREE.Mesh(gGeo, gMat);
      gMesh.position.set(-2.2, y, -0.8);
      this.sympChainGroup.add(gMesh);
    }
    this.bodyGroup.add(this.sympChainGroup);

    // 3. Fibras del Nervio Vago (Lado derecho, X: +1.8)
    const vagusGeo = new THREE.CylinderGeometry(0.2, 0.15, 16, 8);
    const vagusMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.5
    });
    this.vagusMesh = new THREE.Mesh(vagusGeo, vagusMat);
    this.vagusMesh.position.set(1.8, 3, -0.8);
    this.bodyGroup.add(this.vagusMesh);
  }

  buildTargetOrgans3D() {
    // 1. Corazón (Y: 2.2)
    const heartGroup = new THREE.Group();
    heartGroup.position.set(0.6, 2.2, 0.8);
    const heartGeo = new THREE.SphereGeometry(1.5, 16, 16);
    const heartMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.3
    });
    this.heartMesh = new THREE.Mesh(heartGeo, heartMat);
    this.heartMesh.scale.set(1.1, 1.3, 1.0);
    heartGroup.add(this.heartMesh);
    this.bodyGroup.add(heartGroup);
    this.organMeshes['heart'] = heartGroup;

    // 2. Ojos / Pupilas (Y: 13.5, Z: 3.2)
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0, 13.5, 2.8);
    // Globo ocular derecho e izquierdo
    [-1.3, 1.3].forEach(x => {
      const eyeballGeo = new THREE.SphereGeometry(0.75, 14, 14);
      const eyeballMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      const eyeball = new THREE.Mesh(eyeballGeo, eyeballMat);
      eyeball.position.x = x;

      // Pupila negra central
      const pupilGeo = new THREE.CircleGeometry(0.35, 16);
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
      const pupil = new THREE.Mesh(pupilGeo, pupilMat);
      pupil.position.set(0, 0, 0.76);
      eyeball.add(pupil);
      this.pupilMesh = pupil; // referencia para escalar en midriasis/miosis

      eyeGroup.add(eyeball);
    });
    this.bodyGroup.add(eyeGroup);
    this.organMeshes['eye'] = eyeGroup;

    // 3. Pulmones (Y: 3.0)
    const lungGroup = new THREE.Group();
    lungGroup.position.set(0, 3.0, 0.2);
    [-2.2, 2.2].forEach(x => {
      const lobeGeo = new THREE.SphereGeometry(1.6, 14, 14);
      const lobeMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.65
      });
      const lobe = new THREE.Mesh(lobeGeo, lobeMat);
      lobe.position.x = x;
      lobe.scale.set(0.9, 1.6, 0.9);
      lungGroup.add(lobe);
    });
    this.bodyGroup.add(lungGroup);
    this.organMeshes['lungs'] = lungGroup;

    // 4. Tubo Digestivo / Estómago e Intestinos (Y: -3 a -6)
    const digestiveGroup = new THREE.Group();
    digestiveGroup.position.set(0, -3.8, 0.6);
    const stomachGeo = new THREE.SphereGeometry(1.8, 14, 14);
    const stomachMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const stomach = new THREE.Mesh(stomachGeo, stomachMat);
    stomach.scale.set(1.4, 0.9, 0.9);
    digestiveGroup.add(stomach);
    this.bodyGroup.add(digestiveGroup);
    this.organMeshes['digestive'] = digestiveGroup;

    // 5. Vejiga Urinaria (Y: -8.8)
    const bladderGroup = new THREE.Group();
    bladderGroup.position.set(0, -8.8, 0.6);
    const bladderGeo = new THREE.SphereGeometry(1.3, 14, 14);
    const bladderMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3 });
    const bladder = new THREE.Mesh(bladderGeo, bladderMat);
    bladderGroup.add(bladder);
    this.bodyGroup.add(bladderGroup);
    this.organMeshes['bladder'] = bladderGroup;

    // 6. Glándulas Salivales (Y: 9.8)
    const glandGroup = new THREE.Group();
    glandGroup.position.set(0, 9.8, 1.5);
    [-1.6, 1.6].forEach(x => {
      const gGeo = new THREE.SphereGeometry(0.6, 10, 10);
      const gMat = new THREE.MeshStandardMaterial({ color: 0x10b981 });
      const gMesh = new THREE.Mesh(gGeo, gMat);
      gMesh.position.x = x;
      glandGroup.add(gMesh);
    });
    this.bodyGroup.add(glandGroup);
    this.organMeshes['glands'] = glandGroup;

    // 7. Médula Suprarrenal (Y: -1.2)
    const adrenalGroup = new THREE.Group();
    adrenalGroup.position.set(0, -1.2, -0.2);
    [-2.2, 2.2].forEach(x => {
      const adGeo = new THREE.ConeGeometry(0.7, 1.0, 10);
      const adMat = new THREE.MeshStandardMaterial({
        color: 0xf97316,
        emissive: 0xea580c,
        emissiveIntensity: 0.5
      });
      const adMesh = new THREE.Mesh(adGeo, adMat);
      adMesh.position.x = x;
      adrenalGroup.add(adMesh);
    });
    this.bodyGroup.add(adrenalGroup);
    this.organMeshes['adrenal'] = adrenalGroup;
  }

  setDivision(division) {
    this.activeDivision = division;
    if (division === 'sympathetic') {
      if (this.sympChainGroup) this.sympChainGroup.visible = true;
      if (this.vagusMesh) this.vagusMesh.visible = false;
    } else if (division === 'parasympathetic') {
      if (this.sympChainGroup) this.sympChainGroup.visible = false;
      if (this.vagusMesh) this.vagusMesh.visible = true;
    } else {
      if (this.sympChainGroup) this.sympChainGroup.visible = true;
      if (this.vagusMesh) this.vagusMesh.visible = true;
    }
  }

  setTones(symp, para) {
    this.sympTone = symp;
    this.paraTone = para;

    // Actualizar pupila (midriasis simpática vs miosis parasimpática)
    if (this.pupilMesh) {
      const pScale = 0.6 + this.sympTone * 1.5 - this.paraTone * 0.4;
      this.pupilMesh.scale.set(pScale, pScale, 1);
    }
  }

  selectOrgan(organId) {
    this.selectedOrganId = organId;
    const organ = this.organMeshes[organId];
    if (organ) {
      organ.scale.set(1.25, 1.25, 1.25);
      setTimeout(() => {
        if (organ) organ.scale.set(1, 1, 1);
      }, 450);
    }
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.bodyGroup, 16, 65);
  }

  destroy() { this._viewerSession?.dispose(); }

  animate() {
    if (!this._viewerSession?.visible()) return;
    if (this.isRotating) {
      this.bodyGroup.rotation.y += 0.002;
    }

    // Animación de latido cardíaco pulsátil
    // Frecuencia gobernada por tono simpático (rápido) y parasimpático (lento)
    const hrFreq = 1.0 + this.sympTone * 2.2 - this.paraTone * 0.4;
    this.heartBeatTimer += 0.05 * hrFreq;
    if (this.heartMesh) {
      const beat = 1.0 + Math.pow(Math.sin(this.heartBeatTimer), 4) * 0.15;
      this.heartMesh.scale.set(1.1 * beat, 1.3 * beat, 1.0 * beat);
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
  window.Autonomic3D = Autonomic3D;
}
