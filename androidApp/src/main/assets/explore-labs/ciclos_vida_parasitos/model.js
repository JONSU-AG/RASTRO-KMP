/**
 * Modelos 3D Anatómicos de Parásitos con Three.js
 * Genera representaciones morfológicas tridimensionales precisas de:
 * 1. Plasmodium (Eritrocito invadido por merozoítos con complejo apical)
 * 2. Taenia solium (Escólex con 4 ventosas y rostelo con doble corona de ganchos)
 * 3. Ascaris lumbricoides (Nematodo cilíndrico con cutícula estriada y boca trilabiada)
 * 4. Trypanosoma cruzi (Tripomastigote con kinetoplasto, membrana ondulante y flagelo libre)
 */

class Parasite3DViewer {
  constructor(canvasContainerId) {
    this.container = document.getElementById(canvasContainerId);
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.currentModelGroup = null;
    this.currentParasiteId = null;
    this.animationFrameId = null;
    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    this.autoRotate = true;

    this.init();
  }

  init() {
    const width = this.container.clientWidth || 600;
    const height = this.container.clientHeight || 450;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x090d16);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 5, 25);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight1.position.set(15, 20, 15);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.45);
    dirLight2.position.set(-15, -10, -10);
    this.scene.add(dirLight2);

    this.setupInteraction();
    this.animate();

  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.currentModelGroup, 8, 45);
  }

  onResize() {
    this._viewerSession?.resize();
  }

  clearCurrentModel() {
    if (this.currentModelGroup) {
      this.scene.remove(this.currentModelGroup);
      this.currentModelGroup.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
          if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
          else child.material.dispose();
        }
      });
      this.currentModelGroup = null;
    }
  }

  loadParasite(parasiteId) {
    this.currentParasiteId = parasiteId;
    this.clearCurrentModel();

    this.currentModelGroup = new THREE.Group();

    switch (parasiteId) {
      case 'plasmodium':
        this.buildPlasmodiumModel();
        break;
      case 'taenia_solium':
        this.buildTaeniaModel();
        break;
      case 'ascaris_lumbricoides':
        this.buildAscarisModel();
        break;
      case 'trypanosoma_cruzi':
        this.buildTrypanosomaModel();
        break;
      default:
        this.buildPlasmodiumModel();
    }

    this.scene.add(this.currentModelGroup);
    this.camera.position.set(0, 3, 22);
  }

  // 1. PLASMODIUM: Eritrocito bicóncavo + Esquizonte y Merozoítos
  buildPlasmodiumModel() {
    const group = this.currentModelGroup;

    // Eritrocito (Disco bicóncavo translúcido cortado)
    const rbcPoints = [];
    for (let deg = 0; deg <= 180; deg += 6) {
      const rad = (deg * Math.PI) / 180;
      const x = 7.5 * Math.sin(rad);
      // Forma bicóncava con ecuación aproximada
      const y = (1.8 * Math.cos(rad)) * (1 - 0.45 * Math.sin(rad));
      rbcPoints.push(new THREE.Vector2(Math.max(0.1, x), y));
    }
    const rbcGeo = new THREE.LatheGeometry(rbcPoints, 36);
    const rbcMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide
    });
    const rbcMesh = new THREE.Mesh(rbcGeo, rbcMat);
    rbcMesh.rotation.x = Math.PI / 2;
    group.add(rbcMesh);

    // Merozoítos en el interior y emergiendo
    const merozoiteMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.25,
      metalness: 0.2
    });
    const rhoptryMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.2
    });
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.4
    });

    const merozoiteCount = 12;
    for (let i = 0; i < merozoiteCount; i++) {
      const mGroup = new THREE.Group();
      
      // Cuerpo piriforme del merozoíto
      const bodyGeo = new THREE.ConeGeometry(0.55, 1.4, 16);
      const body = new THREE.Mesh(bodyGeo, merozoiteMat);
      body.rotation.x = Math.PI;
      mGroup.add(body);

      // Complejo apical / Roptrias
      const rhoptryGeo = new THREE.SphereGeometry(0.2, 12, 12);
      const rhoptry = new THREE.Mesh(rhoptryGeo, rhoptryMat);
      rhoptry.position.set(0, -0.65, 0);
      mGroup.add(rhoptry);

      // Núcleo
      const nucGeo = new THREE.SphereGeometry(0.28, 12, 12);
      const nuc = new THREE.Mesh(nucGeo, nucleusMat);
      nuc.position.set(0, 0.2, 0);
      mGroup.add(nuc);

      // Posicionamiento en racimo
      const angle = (i / merozoiteCount) * Math.PI * 2;
      const radius = i < 7 ? 2.5 : 5.2; // Algunos salen
      mGroup.position.set(
        Math.cos(angle) * radius,
        (Math.random() - 0.5) * 2.2,
        Math.sin(angle) * radius
      );
      mGroup.lookAt(0, 0, 0);
      group.add(mGroup);
    }

    // Cristales de hemozoína (pigmento malárico) en el centro
    const hemoMat = new THREE.MeshStandardMaterial({ color: 0x271911, roughness: 0.8 });
    for (let j = 0; j < 14; j++) {
      const hemoGeo = new THREE.DodecahedronGeometry(0.25);
      const hemo = new THREE.Mesh(hemoGeo, hemoMat);
      hemo.position.set((Math.random() - 0.5) * 1.8, (Math.random() - 0.5) * 1.5, (Math.random() - 0.5) * 1.8);
      group.add(hemo);
    }
  }

  // 2. TAENIA SOLIUM: Escólex con 4 ventosas y rostelo con corona de ganchos
  buildTaeniaModel() {
    const group = this.currentModelGroup;

    // Escólex esferoidal / periforme
    const scolexGeo = new THREE.SphereGeometry(3.2, 32, 28);
    scolexGeo.scale(1, 1.15, 1);
    const tegumentMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.65,
      metalness: 0.05
    });
    const scolex = new THREE.Mesh(scolexGeo, tegumentMat);
    group.add(scolex);

    // Cuatro Ventosas semiesféricas copuliformes
    const suckerGeo = new THREE.TorusGeometry(0.85, 0.28, 16, 24);
    const suckerMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.5
    });

    const suckerAngles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
    suckerAngles.forEach(rad => {
      const sucker = new THREE.Mesh(suckerGeo, suckerMat);
      sucker.position.set(Math.cos(rad) * 3.1, 0.2, Math.sin(rad) * 3.1);
      sucker.rotation.y = rad + Math.PI / 2;
      group.add(sucker);
    });

    // Rostelo apical proyectable
    const rostellumGeo = new THREE.CylinderGeometry(1.2, 1.8, 1.1, 24);
    const rostellumMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      roughness: 0.4
    });
    const rostellum = new THREE.Mesh(rostellumGeo, rostellumMat);
    rostellum.position.set(0, 3.8, 0);
    group.add(rostellum);

    // Doble corona de ganchos quitinosos (Rostelo armado característico de T. solium)
    const hookMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.2,
      metalness: 0.8
    });

    // Corona externa e interna de ganchos curvos
    const numHooks = 24;
    for (let h = 0; h < numHooks; h++) {
      const angle = (h / numHooks) * Math.PI * 2;
      const r = (h % 2 === 0) ? 1.5 : 1.25;
      const yPos = (h % 2 === 0) ? 4.1 : 3.8;

      const hookGeo = new THREE.ConeGeometry(0.12, 0.7, 8);
      const hook = new THREE.Mesh(hookGeo, hookMat);
      hook.position.set(Math.cos(angle) * r, yPos, Math.sin(angle) * r);
      hook.rotation.z = Math.sin(angle) * -0.75;
      hook.rotation.x = Math.cos(angle) * 0.75;
      group.add(hook);
    }

    // Cuello no segmentado
    const neckGeo = new THREE.CylinderGeometry(2.1, 2.3, 2.8, 24);
    const neck = new THREE.Mesh(neckGeo, tegumentMat);
    neck.position.set(0, -4.2, 0);
    group.add(neck);

    // Primeros proglótides (Estróbilo inicial)
    for (let p = 0; p < 4; p++) {
      const progW = 2.4 + p * 0.4;
      const progGeo = new THREE.BoxGeometry(progW, 0.8, 1.4);
      const progMat = new THREE.MeshStandardMaterial({
        color: 0xfef9c3,
        roughness: 0.7
      });
      const prog = new THREE.Mesh(progGeo, progMat);
      prog.position.set(0, -6.0 - p * 0.95, 0);
      group.add(prog);
    }
  }

  // 3. ASCARIS LUMBRICOIDES: Nematodo cilíndrico alargado con estriaciones y boca trilabiada
  buildAscarisModel() {
    const group = this.currentModelGroup;

    // Trayectoria curva del gusano
    const curvePoints = [];
    const segments = 40;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const x = Math.sin(t * Math.PI * 1.5) * 3.5;
      const y = (t - 0.5) * 22;
      // Extremo posterior curvado (característica masculina típica con espículas)
      const z = (t > 0.8) ? Math.sin((t - 0.8) * 15) * 3.0 : 0;
      curvePoints.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(curvePoints);

    // Diámetro con extremos afilados (atenuados)
    const ascarisGeo = new THREE.TubeGeometry(curve, 64, 1.4, 20, false);
    const cuticleMat = new THREE.MeshStandardMaterial({
      color: 0xfbd2a8, // Color crema rosáceo característico
      roughness: 0.35,
      metalness: 0.05
    });
    const worm = new THREE.Mesh(ascarisGeo, cuticleMat);
    group.add(worm);

    // Labios de la boca anterior (Trilabiada: 1 dorsal y 2 ventrolaterales)
    const headPos = curvePoints[0];
    const lipMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
    for (let l = 0; l < 3; l++) {
      const lipGeo = new THREE.SphereGeometry(0.45, 12, 12);
      const lip = new THREE.Mesh(lipGeo, lipMat);
      const a = (l / 3) * Math.PI * 2;
      lip.position.set(headPos.x + Math.cos(a) * 0.55, headPos.y + 0.3, headPos.z + Math.sin(a) * 0.55);
      group.add(lip);
    }

    // Estriaciones cuticulares anulares (bandas)
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xec4899, wireframe: true, opacity: 0.15, transparent: true });
    const striationTube = new THREE.TubeGeometry(curve, 64, 1.42, 16, false);
    const striations = new THREE.Mesh(striationTube, ringMat);
    group.add(striations);
  }

  // 4. TRYPANOSOMA CRUZI: Tripomastigote sanguíneo móvil
  buildTrypanosomaModel() {
    const group = this.currentModelGroup;

    // Cuerpo celular fusiforme alargado sigmoideo (forma de C / S)
    const bodyPoints = [];
    const len = 30;
    for (let i = 0; i <= len; i++) {
      const t = i / len;
      const x = Math.sin(t * Math.PI * 2.2) * 2.8;
      const y = (t - 0.5) * 16;
      const z = Math.cos(t * Math.PI * 1.5) * 1.4;
      bodyPoints.push(new THREE.Vector3(x, y, z));
    }
    const bodyCurve = new THREE.CatmullRomCurve3(bodyPoints);

    // Cuerpo con grosor variable (más grueso al centro)
    const bodyGeo = new THREE.TubeGeometry(bodyCurve, 40, 1.1, 16, false);
    const protozoanMat = new THREE.MeshStandardMaterial({
      color: 0xa855f7, // Púrpura giemsa
      roughness: 0.3,
      metalness: 0.1
    });
    const body = new THREE.Mesh(bodyGeo, protozoanMat);
    group.add(body);

    // Núcleo central voluminoso
    const nucleusGeo = new THREE.SphereGeometry(1.25, 20, 20);
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: 0x4c1d95,
      roughness: 0.2
    });
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
    nucleus.position.set(0, 0, 0);
    group.add(nucleus);

    // Kinetoplasto posterior (Gran condensación de ADN mitocondrial circular/maxi y minicírculos)
    const kinGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
    const kinMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      roughness: 0.1,
      metalness: 0.6
    });
    const kinetoplast = new THREE.Mesh(kinGeo, kinMat);
    kinetoplast.position.set(bodyPoints[2].x, bodyPoints[2].y, bodyPoints[2].z);
    kinetoplast.rotation.x = Math.PI / 4;
    group.add(kinetoplast);

    // Flagelo libre y membrana ondulante que bordea el soma
    const flagellumPoints = [];
    for (let j = 2; j <= len; j++) {
      const bp = bodyPoints[j];
      flagellumPoints.push(new THREE.Vector3(bp.x + 0.9, bp.y, bp.z + 0.5));
    }
    // Extensión del flagelo libre por el extremo anterior
    const ant = bodyPoints[len];
    for (let f = 1; f <= 10; f++) {
      flagellumPoints.push(new THREE.Vector3(ant.x + Math.sin(f * 0.8) * 1.5, ant.y + f * 0.8, ant.z + Math.cos(f * 0.8) * 1.2));
    }
    const flagCurve = new THREE.CatmullRomCurve3(flagellumPoints);
    const flagGeo = new THREE.TubeGeometry(flagCurve, 45, 0.18, 10, false);
    const flagMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.2,
      metalness: 0.4
    });
    const flagellum = new THREE.Mesh(flagGeo, flagMat);
    group.add(flagellum);

    // Membrana ondulante (vela membranosa de enlace)
    const sheetGeo = new THREE.PlaneGeometry(1.2, 12, 1, 10);
    const sheetMat = new THREE.MeshStandardMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const sheet = new THREE.Mesh(sheetGeo, sheetMat);
    sheet.position.set(0.6, 1.5, 0.2);
    sheet.rotation.y = Math.PI / 6;
    group.add(sheet);
  }

  destroy() { this._viewerSession?.dispose(); }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this.animationFrameId = this._viewerSession.requestFrame(() => this.animate());

    if (this.currentModelGroup && this.autoRotate && !this.isDragging) {
      this.currentModelGroup.rotation.y += 0.005;
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    return this.autoRotate;
  }

  resetCamera() {
    this.camera.position.set(0, 3, 22);
    if (this.currentModelGroup) {
      this.currentModelGroup.rotation.set(0, 0, 0);
    }
  }
}

window.Parasite3DViewer = Parasite3DViewer;
