/**
 * Modelo Tridimensional Interactivo de la Nefrona Humana con Three.js (r128 local)
 * Glomérulo, Cápsula de Bowman, TCP, Asa de Henle, TCD, Conducto Colector,
 * Microcirculación (Arteriolas, Vasos Rectos) y Flujo Animado de Ultrafiltrado
 */

class Nephron3D {
  constructor(containerId, onSelectSegment) {
    this.container = document.getElementById(containerId);
    this.onSelectSegment = onSelectSegment || (() => {});
    if (!this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.nephronGroup = null;
    this.flowParticles = null;
    this.particlePositions = [];
    this.segmentMeshes = {};
    this.selectedSegment = null;
    this.clock = new THREE.Clock();

    this.init();
    this.animate();
  }

  init() {
    const width = this.container.clientWidth || 450;
    const height = this.container.clientHeight || 450;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f1d);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 9.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(5, 10, 7);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.5);
    dirLight2.position.set(-5, -5, -4);
    this.scene.add(dirLight2);

    this.buildNephron();
    this.buildFlowParticles();
    this.setupInteraction();

  }

  buildNephron() {
    this.nephronGroup = new THREE.Group();
    this.scene.add(this.nephronGroup);

    // 1. Glomérulo y Cápsula de Bowman
    const bowmanGroup = new THREE.Group();
    // Cápsula externa semitransparente
    const bowmanGeo = new THREE.SphereGeometry(0.7, 24, 24);
    const bowmanMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      roughness: 0.2
    });
    const bowmanMesh = new THREE.Mesh(bowmanGeo, bowmanMat);
    bowmanGroup.add(bowmanMesh);

    // Ovillo Capilar Glomerular interno
    const glomGeo = new THREE.TorusKnotGeometry(0.35, 0.12, 48, 12, 2, 3);
    const glomMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.3
    });
    const glomMesh = new THREE.Mesh(glomGeo, glomMat);
    bowmanGroup.add(glomMesh);

    // Arteriola Aferente (más gruesa) y Eferente (más delgada)
    const affGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.0, 16);
    const effGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.0, 16);
    const artMat = new THREE.MeshStandardMaterial({ color: 0xdc2626 });

    const affMesh = new THREE.Mesh(affGeo, artMat);
    affMesh.position.set(-0.5, 0.7, 0);
    affMesh.rotation.z = -0.5;
    bowmanGroup.add(affMesh);

    const effMesh = new THREE.Mesh(effGeo, artMat);
    effMesh.position.set(0.5, 0.7, 0);
    effMesh.rotation.z = 0.5;
    bowmanGroup.add(effMesh);

    bowmanGroup.position.set(-2.0, 2.2, 0);
    this.nephronGroup.add(bowmanGroup);
    this.segmentMeshes.glomerulus = bowmanGroup;

    // 2. Túbulo Contorneado Proximal (TCP) - Tubo tortuoso en la corteza
    const pctPoints = [
      new THREE.Vector3(-1.8, 1.8, 0),
      new THREE.Vector3(-1.3, 1.5, 0.4),
      new THREE.Vector3(-1.0, 2.0, -0.3),
      new THREE.Vector3(-0.5, 1.4, 0.3),
      new THREE.Vector3(-0.7, 0.8, -0.2),
      new THREE.Vector3(-1.0, 0.3, 0)
    ];
    const pctCurve = new THREE.CatmullRomCurve3(pctPoints);
    const pctGeo = new THREE.TubeGeometry(pctCurve, 32, 0.18, 12, false);
    const pctMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const pctMesh = new THREE.Mesh(pctGeo, pctMat);
    this.nephronGroup.add(pctMesh);
    this.segmentMeshes.pct = pctMesh;

    // 3. Asa de Henle (Rama descendente delgada + Horquilla + Rama ascendente gruesa)
    // Rama Descendente Delgada
    const descPoints = [
      new THREE.Vector3(-1.0, 0.3, 0),
      new THREE.Vector3(-1.0, -1.0, 0.1),
      new THREE.Vector3(-0.9, -2.5, 0.1),
      new THREE.Vector3(-0.8, -3.4, 0),
      new THREE.Vector3(-0.5, -3.7, 0) // horquilla
    ];
    const descCurve = new THREE.CatmullRomCurve3(descPoints);
    const descGeo = new THREE.TubeGeometry(descCurve, 32, 0.09, 12, false);
    const descMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 });
    const descMesh = new THREE.Mesh(descGeo, descMat);
    this.nephronGroup.add(descMesh);
    this.segmentMeshes.descending_limb = descMesh;

    // Rama Ascendente Gruesa (TAL)
    const ascPoints = [
      new THREE.Vector3(-0.5, -3.7, 0),
      new THREE.Vector3(-0.2, -3.4, -0.1),
      new THREE.Vector3(-0.2, -2.0, -0.1),
      new THREE.Vector3(-0.3, -0.5, 0),
      new THREE.Vector3(-0.4, 1.1, 0),
      new THREE.Vector3(-1.5, 2.0, 0.2) // asciende hasta el polo vascular (mácula densa)
    ];
    const ascCurve = new THREE.CatmullRomCurve3(ascPoints);
    const ascGeo = new THREE.TubeGeometry(ascCurve, 40, 0.22, 12, false);
    const ascMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.4 });
    const ascMesh = new THREE.Mesh(ascGeo, ascMat);
    this.nephronGroup.add(ascMesh);
    this.segmentMeshes.ascending_limb = ascMesh;

    // 4. Túbulo Contorneado Distal (TCD)
    const dctPoints = [
      new THREE.Vector3(-1.5, 2.0, 0.2),
      new THREE.Vector3(-0.8, 2.4, -0.3),
      new THREE.Vector3(0.2, 2.1, 0.3),
      new THREE.Vector3(0.8, 1.8, 0)
    ];
    const dctCurve = new THREE.CatmullRomCurve3(dctPoints);
    const dctGeo = new THREE.TubeGeometry(dctCurve, 24, 0.16, 12, false);
    const dctMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
    const dctMesh = new THREE.Mesh(dctGeo, dctMat);
    this.nephronGroup.add(dctMesh);
    this.segmentMeshes.dct = dctMesh;

    // 5. Conducto Colector (tronco vertical amplio)
    const cdPoints = [
      new THREE.Vector3(0.8, 1.8, 0),
      new THREE.Vector3(1.3, 1.7, 0),
      new THREE.Vector3(1.4, 0.5, 0),
      new THREE.Vector3(1.5, -1.5, 0),
      new THREE.Vector3(1.6, -3.2, 0),
      new THREE.Vector3(1.7, -4.2, 0)
    ];
    const cdCurve = new THREE.CatmullRomCurve3(cdPoints);
    const cdGeo = new THREE.TubeGeometry(cdCurve, 32, 0.28, 16, false);
    const cdMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.35 });
    const cdMesh = new THREE.Mesh(cdGeo, cdMat);
    this.nephronGroup.add(cdMesh);
    this.segmentMeshes.collecting_duct = cdMesh;

    // 6. Vasos Rectos y Capilares Peritubulares (red microvascular paralela)
    const vasaGroup = new THREE.Group();
    const vasaPoints = [
      new THREE.Vector3(-0.6, 0.0, 0.2),
      new THREE.Vector3(-0.6, -1.8, 0.3),
      new THREE.Vector3(-0.5, -3.3, 0.2),
      new THREE.Vector3(-0.3, -3.3, 0.2),
      new THREE.Vector3(-0.4, -1.5, 0.3),
      new THREE.Vector3(-0.3, 0.2, 0.2)
    ];
    const vasaCurve = new THREE.CatmullRomCurve3(vasaPoints);
    const vasaGeo = new THREE.TubeGeometry(vasaCurve, 32, 0.05, 8, false);
    const vasaMat = new THREE.MeshStandardMaterial({
      color: 0xec4899,
      transparent: true,
      opacity: 0.65
    });
    const vasaMesh = new THREE.Mesh(vasaGeo, vasaMat);
    vasaGroup.add(vasaMesh);
    this.nephronGroup.add(vasaGroup);

    // Guardar ruta continua para el flujo de partículas
    this.fullPath = [
      ...pctPoints,
      ...descPoints.slice(1),
      ...ascPoints.slice(1),
      ...dctPoints.slice(1),
      ...cdPoints.slice(1)
    ];
    this.flowCurve = new THREE.CatmullRomCurve3(this.fullPath);

    // Centrar la nefrona
    this.nephronGroup.position.set(0.2, 0.6, 0);
  }

  buildFlowParticles() {
    const particleCount = 120;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    this.particleProgress = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      this.particleProgress[i] = i / particleCount;
      const pt = this.flowCurve.getPoint(this.particleProgress[i]);
      positions[i * 3 + 0] = pt.x;
      positions[i * 3 + 1] = pt.y;
      positions[i * 3 + 2] = pt.z;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.12,
      transparent: true,
      opacity: 0.85
    });

    this.flowParticles = new THREE.Points(geometry, material);
    this.nephronGroup.add(this.flowParticles);
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.nephronGroup, 5, 14);
  }

  highlightSegment(segmentId) {
    this.selectedSegment = segmentId;

    // Resetear opacidades y brillos
    Object.keys(this.segmentMeshes).forEach(key => {
      const item = this.segmentMeshes[key];
      if (item.material) {
        if (key === segmentId) {
          item.material.emissive = new THREE.Color(0xffffff);
          item.material.emissiveIntensity = 0.5;
        } else {
          item.material.emissive = new THREE.Color(0x000000);
          item.material.emissiveIntensity = 0.0;
        }
      }
    });
  }

  destroy() { this._viewerSession?.dispose(); }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this._viewerSession.requestFrame(() => this.animate());

    const delta = this.clock.getDelta();

    // Rotación suave continua
    if (this.nephronGroup) {
      this.nephronGroup.rotation.y += 0.0015;
    }

    // Animación de partículas del filtrado tubular
    if (this.flowParticles && this.flowCurve) {
      const positions = this.flowParticles.geometry.attributes.position.array;
      const speed = 0.035;

      for (let i = 0; i < this.particleProgress.length; i++) {
        this.particleProgress[i] = (this.particleProgress[i] + speed * delta) % 1.0;
        const pt = this.flowCurve.getPoint(this.particleProgress[i]);
        positions[i * 3 + 0] = pt.x;
        positions[i * 3 + 1] = pt.y;
        positions[i * 3 + 2] = pt.z;
      }
      this.flowParticles.geometry.attributes.position.needsUpdate = true;
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  onResize() {
    this._viewerSession?.resize();
  }
}

if (typeof window !== 'undefined') {
  window.Nephron3D = Nephron3D;
}
