/**
 * Modelos 3D Celulares y Estructurales con Three.js
 * RASTRO / JOHJNA - Clasificación de los Seres Vivos
 * 
 * Modelos morfológicos representativos para:
 * 1. Bacteria (Bacilo con pared de peptidoglicano, nucleoide y flagelos)
 * 2. Archaea (Célula extremófila con capa S proteica y membrana de fitanilo éter)
 * 3. Eukarya (Célula eucariota con envoltura nuclear, mitocondrias y cromosomas)
 * 4. Archaeplastida / Plantae (Célula vegetal con pared celulósica y cloroplastos)
 * 5. Opisthokonta / Metazoa & Fungi (Célula animal sin pared y filamento fúngico con quitina)
 * 6. Supergrupo SAR (Diatomea con frústula de sílice ornamentada)
 */

class Tree3DViewer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.currentModelGroup = null;
    this.currentModelKey = null;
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
    this.scene.background = new THREE.Color(0x0a0f1d);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 4, 24);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(15, 20, 15);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.4);
    dirLight2.position.set(-15, -15, -10);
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

  loadModel(modelKey) {
    this.currentModelKey = modelKey;
    this.clearCurrentModel();
    this.currentModelGroup = new THREE.Group();

    switch (modelKey) {
      case 'bacteria':
        this.buildBacteriaModel();
        break;
      case 'archaea':
        this.buildArchaeaModel();
        break;
      case 'eukarya':
      case 'eukaryote':
        this.buildEukaryoteModel();
        break;
      case 'archaeplastida':
      case 'plantae':
      case 'plant':
        this.buildPlantModel();
        break;
      case 'opisthokonta':
      case 'animalia':
      case 'fungi':
      case 'animal_fungi':
        this.buildOpisthokontModel();
        break;
      case 'sar':
        this.buildDiatomModel();
        break;
      default:
        this.buildEukaryoteModel();
    }

    this.scene.add(this.currentModelGroup);
    this.camera.position.set(0, 4, 24);
  }

  // 1. MODELO BACTERIANO: Bacilo con pared de peptidoglicano y nucleoide
  buildBacteriaModel() {
    const group = this.currentModelGroup;

    // Cuerpo capsular cilíndrico con extremos hemisféricos (Bacilo)
    const capsuleGeo = new THREE.CylinderGeometry(2.5, 2.5, 7, 32);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.4,
      metalness: 0.1,
      transparent: true,
      opacity: 0.65
    });
    const capsule = new THREE.Mesh(capsuleGeo, wallMat);
    group.add(capsule);

    // Domos hemisféricos superior e inferior
    const domeTopGeo = new THREE.SphereGeometry(2.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeTop = new THREE.Mesh(domeTopGeo, wallMat);
    domeTop.position.set(0, 3.5, 0);
    group.add(domeTop);

    const domeBottomGeo = new THREE.SphereGeometry(2.5, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const domeBottom = new THREE.Mesh(domeBottomGeo, wallMat);
    domeBottom.position.set(0, -3.5, 0);
    group.add(domeBottom);

    // Malla externa de peptidoglicano (red de mureína)
    const mureinGeo = new THREE.CylinderGeometry(2.55, 2.55, 7.1, 16, 12, true);
    const mureinMat = new THREE.MeshBasicMaterial({ color: 0x93c5fd, wireframe: true, opacity: 0.4, transparent: true });
    const murein = new THREE.Mesh(mureinGeo, mureinMat);
    group.add(murein);

    // Nucleoide (ADN circular disperso no envuelto por membrana)
    const dnaCurvePoints = [];
    for (let i = 0; i < 25; i++) {
      const a = (i / 25) * Math.PI * 4;
      dnaCurvePoints.push(new THREE.Vector3(Math.cos(a) * 1.2, (i - 12) * 0.35, Math.sin(a) * 0.9));
    }
    const dnaCurve = new THREE.CatmullRomCurve3(dnaCurvePoints);
    const dnaGeo = new THREE.TubeGeometry(dnaCurve, 32, 0.22, 8, false);
    const dnaMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 });
    const dna = new THREE.Mesh(dnaGeo, dnaMat);
    group.add(dna);

    // Flagelo bacteriano helicoidal polar
    const flagPoints = [];
    for (let f = 0; f < 30; f++) {
      const fa = f * 0.5;
      flagPoints.push(new THREE.Vector3(Math.cos(fa) * 0.8, -3.5 - f * 0.35, Math.sin(fa) * 0.8));
    }
    const flagCurve = new THREE.CatmullRomCurve3(flagPoints);
    const flagGeo = new THREE.TubeGeometry(flagCurve, 40, 0.12, 8, false);
    const flagMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2 });
    const flag = new THREE.Mesh(flagGeo, flagMat);
    group.add(flag);
  }

  // 2. MODELO ARQUEANO: Esferoide extremófilo con Capa S y lípidos tetraéter
  buildArchaeaModel() {
    const group = this.currentModelGroup;

    // Cuerpo celular arqueano esférico/irregular
    const archaeaGeo = new THREE.DodecahedronGeometry(4.2, 3);
    const membraneMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.5,
      metalness: 0.2
    });
    const cell = new THREE.Mesh(archaeaGeo, membraneMat);
    group.add(cell);

    // Capa S Proteica Hexagonal Externa (S-layer)
    const sLayerGeo = new THREE.IcosahedronGeometry(4.45, 2);
    const sLayerMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      wireframe: true,
      opacity: 0.55,
      transparent: true
    });
    const sLayer = new THREE.Mesh(sLayerGeo, sLayerMat);
    group.add(sLayer);

    // Arqueoma / Filamentos proteicos superficiales (Cannulae / Hami)
    const hookMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.3 });
    for (let i = 0; i < 18; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.8, 8), hookMat);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      cone.position.set(
        4.5 * Math.sin(phi) * Math.cos(theta),
        4.5 * Math.sin(phi) * Math.sin(theta),
        4.5 * Math.cos(phi)
      );
      cone.lookAt(cone.position.clone().multiplyScalar(2));
      group.add(cone);
    }
  }

  // 3. MODELO EUCARIONTE GENERAL: Núcleo delimitado por doble membrana + Mitocondrias
  buildEukaryoteModel() {
    const group = this.currentModelGroup;

    // Membrana plasmática eucariota translúcida con corte
    const cellGeo = new THREE.SphereGeometry(6.5, 32, 24, 0, Math.PI * 1.6);
    const cellMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    const cell = new THREE.Mesh(cellGeo, cellMat);
    group.add(cell);

    // Núcleo voluminoso central con carioteca
    const nucleusGeo = new THREE.SphereGeometry(2.6, 24, 20);
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.3,
      metalness: 0.1
    });
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
    nucleus.position.set(0, 0, 0);
    group.add(nucleus);

    // Nucleolo en el centro
    const nucleolusGeo = new THREE.SphereGeometry(1.0, 16, 16);
    const nucleolusMat = new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.2 });
    const nucleolus = new THREE.Mesh(nucleolusGeo, nucleolusMat);
    nucleolus.position.set(0.5, 0.4, 0.5);
    group.add(nucleolus);

    // Mitocondrias (Endosimbiosis de alfaproteobacteria)
    const mitoMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
    for (let m = 0; m < 4; m++) {
      const mitoGeo = new THREE.CylinderGeometry(0.65, 0.65, 1.8, 12);
      const mito = new THREE.Mesh(mitoGeo, mitoMat);
      const angle = (m / 4) * Math.PI * 2;
      mito.position.set(Math.cos(angle) * 4.2, Math.sin(angle) * 2.5, 1.2);
      mito.rotation.z = angle;
      group.add(mito);
    }
  }

  // 4. MODELO VEGETAL (Archaeplastida / Embryophyta): Pared de celulosa y cloroplastos
  buildPlantModel() {
    const group = this.currentModelGroup;

    // Pared celular de celulosa rígida poliédrica
    const plantWallGeo = new THREE.BoxGeometry(8.5, 7.5, 6.5);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.5,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide
    });
    const wall = new THREE.Mesh(plantWallGeo, wallMat);
    group.add(wall);

    // Vacuola central voluminosa
    const vacuoleGeo = new THREE.SphereGeometry(2.8, 20, 20);
    const vacuoleMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      transparent: true,
      opacity: 0.55
    });
    const vacuole = new THREE.Mesh(vacuoleGeo, vacuoleMat);
    vacuole.position.set(-0.8, -0.4, 0);
    group.add(vacuole);

    // Cloroplastos verdes (Endosimbiosis primaria con cianobacteria)
    const chloroMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.3 });
    for (let c = 0; c < 6; c++) {
      const chloroGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.35, 16);
      const chloro = new THREE.Mesh(chloroGeo, chloroMat);
      const a = (c / 6) * Math.PI * 2;
      chloro.position.set(Math.cos(a) * 3.4, Math.sin(a) * 2.8, 1.8);
      chloro.rotation.x = Math.PI / 3;
      group.add(chloro);
    }
  }

  // 5. MODELO OPISTHOKONTA: Célula Animal & Filamento Fúngico con Quitina
  buildOpisthokontModel() {
    const group = this.currentModelGroup;

    // Lado Izquierdo: Célula Animal (Metazoa) flexible con matriz extracelular
    const animalGeo = new THREE.SphereGeometry(3.5, 24, 20);
    const animalMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      roughness: 0.4,
      transparent: true,
      opacity: 0.7
    });
    const animalCell = new THREE.Mesh(animalGeo, animalMat);
    animalCell.position.set(-4.5, 0, 0);
    group.add(animalCell);

    // Centrosoma animal con centriolos
    const centrioleGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.8, 8);
    const centrioleMat = new THREE.MeshStandardMaterial({ color: 0xfef08a });
    const c1 = new THREE.Mesh(centrioleGeo, centrioleMat);
    c1.position.set(-4.5, 1.2, 0);
    group.add(c1);

    // Lado Derecho: Hifa Fúngica (Fungi) cilíndrica tabicada con pared de quitina
    const hyphaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.5, -6, 0),
      new THREE.Vector3(3.2, -1, 0),
      new THREE.Vector3(4.0, 3, 0),
      new THREE.Vector3(6.0, 6, 0)
    ]);
    const hyphaGeo = new THREE.TubeGeometry(hyphaCurve, 30, 1.2, 16, false);
    const chitinMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.6
    });
    const hypha = new THREE.Mesh(hyphaGeo, chitinMat);
    group.add(hypha);

    // Septos / Tabiques de la hifa
    const septumGeo = new THREE.TorusGeometry(1.22, 0.15, 8, 16);
    const septumMat = new THREE.MeshStandardMaterial({ color: 0x9f1239 });
    const s1 = new THREE.Mesh(septumGeo, septumMat);
    s1.position.set(3.2, -1, 0);
    s1.rotation.x = Math.PI / 2;
    group.add(s1);
  }

  // 6. MODELO SAR: Diatomea con frústula ornamentada de sílice
  buildDiatomModel() {
    const group = this.currentModelGroup;

    // Frústula de sílice en caja petri (Epiteca e Hipoteca)
    const frustuleGeo = new THREE.CylinderGeometry(4.5, 4.5, 2.2, 36);
    const silicaMat = new THREE.MeshStandardMaterial({
      color: 0x67e8f9,
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.65
    });
    const diatom = new THREE.Mesh(frustuleGeo, silicaMat);
    group.add(diatom);

    // Estrías radiales de la teca de sílice
    const poreMat = new THREE.MeshBasicMaterial({ color: 0x0891b2, wireframe: true });
    const poreMesh = new THREE.Mesh(new THREE.CylinderGeometry(4.52, 4.52, 2.22, 18), poreMat);
    group.add(poreMesh);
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
    this.camera.position.set(0, 4, 24);
    if (this.currentModelGroup) {
      this.currentModelGroup.rotation.set(0, 0, 0);
    }
  }
}

window.Tree3DViewer = Tree3DViewer;
