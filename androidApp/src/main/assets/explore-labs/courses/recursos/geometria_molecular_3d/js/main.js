/**
 * Punto de Entrada Principal - Geometría Molecular 3D y Teoría RPECV
 * Desarrollado por JOHJNA
 */

class MolecularApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentGeomId = 'lineal';

    this.initThree();
    this.initManagers();
    this.initUI();

    // Cargar geometría inicial
    this.selectGeometry('lineal');

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0e17);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 8.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 3.5;
    this.controls.maxDistance = 25;
    this.controls.target.set(0, 0, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.1);
    sunLight.position.set(10, 14, 12);
    this.scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.4);
    rimLight.position.set(-10, -6, -8);
    this.scene.add(rimLight);
  }

  initManagers() {
    this.builder = new MolecularBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      (itemData) => this.educationPanel.showItem(itemData)
    );
  }

  initUI() {
    // Chips de Geometrías Moleculares
    const bar = document.getElementById('geometries-bar');
    if (bar) {
      MOLECULAR_DATA.geometries.forEach((g, idx) => {
        const btn = document.createElement('button');
        btn.className = `geom-chip ${idx === 0 ? 'active' : ''}`;
        btn.textContent = g.name.replace('Geometría ', '');
        btn.addEventListener('click', () => {
          document.querySelectorAll('.geom-chip').forEach(c => c.classList.remove('active'));
          btn.classList.add('active');
          this.selectGeometry(g.id);
        });
        bar.appendChild(btn);
      });
    }

    // Botón Teoría RPECV
    const btnVsepr = document.getElementById('btn-vsepr-theory');
    if (btnVsepr) {
      btnVsepr.addEventListener('click', () => {
        this.educationPanel.showVSEPRTheory(MOLECULAR_DATA.vseprTheory);
      });
    }

    // Botón Conmutar Pares Solitarios
    this.btnToggleLP = document.getElementById('btn-toggle-lone-pairs');
    if (this.btnToggleLP) {
      this.btnToggleLP.addEventListener('click', () => {
        const active = !this.builder.showLonePairs;
        this.builder.toggleLonePairs(active);
        this.btnToggleLP.classList.toggle('active', active);
        this.btnToggleLP.textContent = active ? ' Pares Solitarios (On)' : ' Pares Solitarios (Off)';
        this.setupLabels();
      });
    }

    // Botón Etiquetas
    const btnToggleLabels = document.getElementById('btn-toggle-labels');
    if (btnToggleLabels) {
      btnToggleLabels.addEventListener('click', () => {
        const isVis = this.labelsManager.toggle();
        btnToggleLabels.classList.toggle('active', isVis);
      });
    }

    // Botón Reiniciar Vista
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 0, 8.5);
        this.controls.target.set(0, 0, 0);
      });
    }
  }

  selectGeometry(geomId) {
    this.currentGeomId = geomId;
    this.builder.loadGeometry(geomId);

    const data = MOLECULAR_DATA.geometries.find(g => g.id === geomId);
    if (!data) return;

    this.educationPanel.showGeometry(data);
    this.setupLabels();
    this.updateHUD(data);
  }

  setupLabels() {
    this.labelsManager.clear();
    const data = this.builder.currentGeometry;
    if (!data) return;

    // Etiqueta átomo central
    this.labelsManager.addLabel(
      'central_atom',
      `${data.centralAtom.name} (${data.centralAtom.symbol})`,
      this.builder.root,
      new THREE.Vector3(0, data.centralAtom.radius + 0.3, 0)
    );

    // Etiqueta ángulo representativo
    this.labelsManager.addLabel(
      'bond_angle',
      `Ángulo: ${data.idealAngle}`,
      this.builder.root,
      new THREE.Vector3(0, -1.2, 0)
    );

    // Etiquetas de ligandos principales
    if (data.surroundingAtoms.length > 0) {
      const firstLigand = data.surroundingAtoms[0];
      this.labelsManager.addLabel(
        'ligand_1',
        `${firstLigand.name} (${firstLigand.symbol})`,
        this.builder.root,
        new THREE.Vector3(...firstLigand.pos).add(new THREE.Vector3(0, 0.4, 0))
      );
    }

    // Etiqueta de par solitario si está presente
    if (this.builder.showLonePairs && data.lonePairLobes.length > 0) {
      const firstLobe = data.lonePairLobes[0];
      const lobePos = new THREE.Vector3(...firstLobe.dir).normalize().multiplyScalar(1.6);
      this.labelsManager.addLabel(
        'lone_pair_1',
        'Par Solitario (No compartido)',
        this.builder.root,
        lobePos
      );
    }
  }

  selectLabel(id) {
    this.labelsManager.highlightLabel(id);
  }

  updateHUD(data) {
    const elName = document.getElementById('hud-val-name');
    const elFormula = document.getElementById('hud-val-formula');
    const elAngle = document.getElementById('hud-val-angle');
    const elHybrid = document.getElementById('hud-val-hybrid');

    if (elName) elName.textContent = data.name;
    if (elFormula) elFormula.textContent = `${data.vseprFormula} (${data.exampleFormula})`;
    if (elAngle) elAngle.textContent = data.idealAngle;
    if (elHybrid) elHybrid.textContent = `${data.hybridization} (NE = ${data.stericNumber})`;
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate(time) {
    requestAnimationFrame(this.animate);
    const delta = (time - this.lastTime) * 0.001;
    this.lastTime = time;

    this.controls.update();

    // Rotación suave del grupo molecular en reposo
    if (this.builder.root) {
      this.builder.root.rotation.y += delta * 0.15;
    }

    this.labelsManager.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.molecularApp = new MolecularApp();
});
