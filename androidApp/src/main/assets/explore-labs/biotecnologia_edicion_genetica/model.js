/**
 * Modelos 3D Moleculares con Three.js
 * RASTRO / JOHJNA - Biotecnología y Edición Genética
 * 
 * Modelos tridimensionales de:
 * 1. Plásmido Recombinante (Toroide bicatenario con Ori, AmpR e inserto génico)
 * 2. Termociclador y Tubo de PCR (Desnaturalización e hibridación de cebadores)
 * 3. Cámara de Electroforesis en Gel (Cubeta con pocillos y bandas fluorescentes migrando)
 * 4. Complejo CRISPR-Cas9 (Estructura bilobulada abrazando ADN bicatenario con sgRNA y PAM)
 */

class Biotech3DViewer {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.currentModelGroup = null;
    this.currentModuleKey = null;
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
    this.camera.position.set(0, 5, 25);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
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

  loadModel(moduleKey) {
    this.currentModuleKey = moduleKey;
    this.clearCurrentModel();
    this.currentModelGroup = new THREE.Group();

    switch (moduleKey) {
      case 'recombinant_dna':
        this.buildPlasmidModel();
        break;
      case 'pcr':
        this.buildPCRTubeModel();
        break;
      case 'electrophoresis_sequencing':
        this.buildGelChamberModel();
        break;
      case 'crispr_cas9':
        this.buildCas9ComplexModel();
        break;
      default:
        this.buildPlasmidModel();
    }

    this.scene.add(this.currentModelGroup);
    this.camera.position.set(0, 4, 25);
  }

  // 1. MODELO PLÁSMIDO RECOMBINANTE: Toroide circular con Ori, Marcador AmpR e Inserto génico
  buildPlasmidModel() {
    const group = this.currentModelGroup;

    // Toroide base del plásmido (ADN bicatenario circular)
    const torusGeo = new THREE.TorusGeometry(6.5, 0.45, 16, 100);
    const plasmidMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.35,
      metalness: 0.1
    });
    const plasmid = new THREE.Mesh(torusGeo, plasmidMat);
    plasmid.rotation.x = Math.PI / 3;
    group.add(plasmid);

    // Región Ori (Amarillo/Ámbar)
    const oriGeo = new THREE.TorusGeometry(6.5, 0.65, 16, 24, Math.PI / 3);
    const oriMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 });
    const ori = new THREE.Mesh(oriGeo, oriMat);
    ori.rotation.x = Math.PI / 3;
    ori.rotation.z = Math.PI / 6;
    group.add(ori);

    // Región Marcador Selección AmpR (Verde)
    const ampGeo = new THREE.TorusGeometry(6.5, 0.65, 16, 32, Math.PI / 2);
    const ampMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.2 });
    const amp = new THREE.Mesh(ampGeo, ampMat);
    amp.rotation.x = Math.PI / 3;
    amp.rotation.z = Math.PI;
    group.add(amp);

    // Región Inserto Génico Recombinante (Magenta / Rosa) en el MCS
    const insertGeo = new THREE.TorusGeometry(6.5, 0.75, 16, 24, Math.PI / 4);
    const insertMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      roughness: 0.2,
      metalness: 0.4
    });
    const insert = new THREE.Mesh(insertGeo, insertMat);
    insert.rotation.x = Math.PI / 3;
    insert.rotation.z = -Math.PI / 2.5;
    group.add(insert);

    // Sitios de Restricción (Puntos de corte EcoRI y BamHI)
    const siteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const site1 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 12), siteMat);
    site1.position.set(4.8, 1.2, -4.2);
    group.add(site1);
  }

  // 2. MODELO TUBO DE PCR Y TERMOCICLADOR
  buildPCRTubeModel() {
    const group = this.currentModelGroup;

    // Bloque térmico de aluminio
    const blockGeo = new THREE.BoxGeometry(14, 2.5, 12);
    const blockMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.8,
      roughness: 0.3
    });
    const block = new THREE.Mesh(blockGeo, blockMat);
    block.position.set(0, -5, 0);
    group.add(block);

    // Tubo Eppendorf cónico de microcentrífuga (0.2 mL)
    const tubeBodyGeo = new THREE.CylinderGeometry(2.4, 2.0, 7.5, 24);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.45,
      roughness: 0.1
    });
    const tube = new THREE.Mesh(tubeBodyGeo, tubeMat);
    tube.position.set(0, 0, 0);
    group.add(tube);

    // Fondo cónico del tubo
    const coneGeo = new THREE.ConeGeometry(2.0, 3.5, 24);
    const cone = new THREE.Mesh(coneGeo, tubeMat);
    cone.position.set(0, -5.5, 0);
    cone.rotation.x = Math.PI;
    group.add(cone);

    // Mezcla de Reacción líquida interna (Taq, primers, dNTPs, ADN molde)
    const mixGeo = new THREE.ConeGeometry(1.8, 2.5, 24);
    const mixMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      roughness: 0.2
    });
    const mix = new THREE.Mesh(mixGeo, mixMat);
    mix.position.set(0, -5.2, 0);
    mix.rotation.x = Math.PI;
    group.add(mix);

    // Tapa plana del tubo
    const capGeo = new THREE.CylinderGeometry(2.6, 2.6, 0.6, 24);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(0, 4.0, 0);
    group.add(cap);

    // Doble hélice esquemática flotando en el interior
    for (let i = 0; i < 18; i++) {
      const bGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const b1 = new THREE.Mesh(bGeo, new THREE.MeshBasicMaterial({ color: 0xf59e0b }));
      const a = i * 0.4;
      b1.position.set(Math.cos(a) * 1.1, -2.5 + i * 0.35, Math.sin(a) * 1.1);
      group.add(b1);
    }
  }

  // 3. MODELO CÁMARA DE ELECTROFORESIS EN GEL DE AGAROSA
  buildGelChamberModel() {
    const group = this.currentModelGroup;

    // Tanque de electroforesis translúcido
    const tankGeo = new THREE.BoxGeometry(16, 4.5, 11);
    const tankMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      transparent: true,
      opacity: 0.25,
      roughness: 0.1
    });
    const tank = new THREE.Mesh(tankGeo, tankMat);
    group.add(tank);

    // Placa de Gel de agarosa
    const gelGeo = new THREE.BoxGeometry(13.5, 1.2, 8.5);
    const gelMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.5,
      roughness: 0.2
    });
    const gel = new THREE.Mesh(gelGeo, gelMat);
    gel.position.set(0, -0.6, 0);
    group.add(gel);

    // Electrodos (Cátodo negativo negro y Ánodo positivo rojo)
    const cathodeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const anodeMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });

    const cWire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 10, 12), cathodeMat);
    cWire.position.set(-7.2, 1.2, 0);
    cWire.rotation.x = Math.PI / 2;
    group.add(cWire);

    const aWire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 10, 12), anodeMat);
    aWire.position.set(7.2, 1.2, 0);
    aWire.rotation.x = Math.PI / 2;
    group.add(aWire);

    // Bandas de ADN fluorescentes (marcador Ladder + muestras)
    const bandMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const bandLadderPositions = [-3.8, -2.2, -0.5, 1.5, 3.8];
    bandLadderPositions.forEach(xPos => {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 1.2), bandMat);
      band.position.set(xPos, 0.05, -2.5);
      group.add(band);
    });

    // Muestra problema (Banda pura amplificada)
    const sampleBand = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 1.4), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    sampleBand.position.set(-0.5, 0.05, 0.5);
    group.add(sampleBand);
  }

  // 4. MODELO COMPLEJO CRISPR-CAS9
  buildCas9ComplexModel() {
    const group = this.currentModelGroup;

    // Lóbulo de Reconocimiento (REC) de Cas9
    const recLobeGeo = new THREE.SphereGeometry(3.6, 24, 20);
    recLobeGeo.scale(1.2, 0.9, 1.0);
    const casMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.75
    });
    const recLobe = new THREE.Mesh(recLobeGeo, casMat);
    recLobe.position.set(-2.5, 0.5, 0);
    group.add(recLobe);

    // Lóbulo Nucleasa (NUC) con dominios catalíticos RuvC y HNH
    const nucLobeGeo = new THREE.SphereGeometry(3.4, 24, 20);
    const nucMat = new THREE.MeshStandardMaterial({
      color: 0xbe185d,
      roughness: 0.3,
      metalness: 0.2,
      transparent: true,
      opacity: 0.75
    });
    const nucLobe = new THREE.Mesh(nucLobeGeo, nucMat);
    nucLobe.position.set(2.8, -0.2, 0);
    group.add(nucLobe);

    // ADN diana bicatenario atravesando el canal central
    const dnaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-9, 0, 0),
      new THREE.Vector3(-3, 0.3, 0.5),
      new THREE.Vector3(0, -0.2, 0.2),
      new THREE.Vector3(3, 0.3, 0.5),
      new THREE.Vector3(9, 0, 0)
    ]);
    const dnaGeo = new THREE.TubeGeometry(dnaCurve, 32, 0.45, 12, false);
    const dnaMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    const dna = new THREE.Mesh(dnaGeo, dnaMat);
    group.add(dna);

    // Horquilla de sgRNA (ARN Guía sintético)
    const rnaCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0.8),
      new THREE.Vector3(1.5, 2.2, 1.2),
      new THREE.Vector3(0.5, 4.0, 0.5),
      new THREE.Vector3(-1.0, 3.2, 0.2),
      new THREE.Vector3(-0.5, 1.5, 0.6)
    ]);
    const rnaGeo = new THREE.TubeGeometry(rnaCurve, 24, 0.25, 8, false);
    const rnaMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2 });
    const rna = new THREE.Mesh(rnaGeo, rnaMat);
    group.add(rna);

    // Sitios activos de corte (Tijeras moleculares RuvC y HNH)
    const cutMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const cutMarker1 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 8), cutMat);
    cutMarker1.position.set(0.5, 1.2, 0.2);
    cutMarker1.rotation.x = Math.PI;
    group.add(cutMarker1);

    const cutMarker2 = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 8), cutMat);
    cutMarker2.position.set(0.5, -1.2, 0.2);
    group.add(cutMarker2);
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
    this.camera.position.set(0, 5, 25);
    if (this.currentModelGroup) {
      this.currentModelGroup.rotation.set(0, 0, 0);
    }
  }
}

window.Biotech3DViewer = Biotech3DViewer;
