/**
 * Punto de Entrada Principal - Enlaces Químicos y Geometría Molecular 3D
 * Desarrollado por JOHJNA
 */

class ChemicalBondsApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentModelIndex = 0; // Agua por defecto
    this.currentModel = BONDS_DATA.models[this.currentModelIndex];

    this.initThree();
    this.initManagers();
    this.initUI();
    this.loadMolecule(this.currentModel.id);

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0c10);
    this.scene.fog = new THREE.FogExp2(0x0a0c10, 0.025);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 1.5, 7.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 20;
    this.controls.target.set(0, 0, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight1.position.set(8, 12, 10);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x64d2ff, 0.5);
    dirLight2.position.set(-8, -6, -8);
    this.scene.add(dirLight2);
  }

  initManagers() {
    this.builder = new ChemicalBondsBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      (id) => this.selectStructure(id)
    );
  }

  initUI() {
    // Botones de Selector de Moléculas / Enlaces
    const chipsBar = document.getElementById('molecules-bar');
    if (chipsBar) {
      chipsBar.innerHTML = '';
      BONDS_DATA.models.forEach((m, idx) => {
        const btn = document.createElement('button');
        btn.className = `molecule-chip ${idx === this.currentModelIndex ? 'active' : ''}`;
        btn.textContent = `${m.name} [${m.bondType.split(' ')[0]}]`;
        btn.addEventListener('click', () => {
          document.querySelectorAll('.molecule-chip').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.currentModelIndex = idx;
          this.currentModel = m;
          this.loadMolecule(m.id);
        });
        chipsBar.appendChild(btn);
      });
    }

    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 1.5, 7.5);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
      });
    }

    const btnToggleLabels = document.getElementById('btn-toggle-labels');
    if (btnToggleLabels) {
      btnToggleLabels.addEventListener('click', () => {
        const isVis = this.labelsManager.toggle();
        btnToggleLabels.classList.toggle('active', isVis);
      });
    }
  }

  loadMolecule(modelId) {
    this.builder.loadModel(modelId);
    this.updateHUD();
    this.setupLabels(modelId);

    // Mostrar ficha de la molécula por defecto
    const defaultData = {
      name: this.currentModel.name,
      subtitle: `Tipo de Enlace: ${this.currentModel.bondType}`,
      description: this.currentModel.description,
      functions: [
        `Geometría molecular: ${this.currentModel.geometry}.`,
        `Polaridad eléctrica: ${this.currentModel.polarity}.`,
        `Electronegatividades: ${this.currentModel.deltaChi}.`
      ],
      details: [
        { label: 'Fórmula', value: this.currentModel.formula },
        { label: 'Geometría VSEPR', value: this.currentModel.geometry },
        { label: 'Momento Dipolar', value: this.currentModel.polarity },
        { label: 'Diferencia Δχ', value: this.currentModel.deltaChi }
      ],
      keyFact: this.currentModel.keyFact
    };
    this.educationPanel.showStructure(defaultData);
  }

  updateHUD() {
    const elFormula = document.getElementById('hud-val-formula');
    const elType = document.getElementById('hud-val-bond-type');
    const elGeom = document.getElementById('hud-val-geometry');
    const elPolarity = document.getElementById('hud-val-polarity');
    const elDeltaChi = document.getElementById('hud-val-deltachi');

    if (elFormula) elFormula.textContent = this.currentModel.formula;
    if (elType) elType.textContent = this.currentModel.bondType;
    if (elGeom) elGeom.textContent = this.currentModel.geometry;
    if (elPolarity) elPolarity.textContent = this.currentModel.polarity;
    if (elDeltaChi) elDeltaChi.textContent = this.currentModel.deltaChi;
  }

  setupLabels(modelId) {
    this.labelsManager.clear();

    switch (modelId) {
      case 'water':
        this.labelsManager.addLabel('atomo_oxigeno', 'Oxígeno (δ⁻)', this.builder.root, new THREE.Vector3(0, 0.4, 0));
        this.labelsManager.addLabel('enlace_covalente_polar', 'Enlace Covalente Polar', this.builder.root, new THREE.Vector3(0.6, -0.3, 0));
        this.labelsManager.addLabel('geometria_molecular', 'Ángulo Angular 104.5°', this.builder.root, new THREE.Vector3(0, -0.8, 0));
        this.labelsManager.addLabel('vector_momento_dipolar', 'Dipolo Neto (μ = 1.85 D)', this.builder.root, new THREE.Vector3(0, 1.3, 0));
        break;

      case 'nacl':
        this.labelsManager.addLabel('atomo_sodio', 'Catión Na⁺ (+1)', this.builder.root, new THREE.Vector3(-1.8, 0, 0));
        this.labelsManager.addLabel('atomo_cloro', 'Anión Cl⁻ (-1)', this.builder.root, new THREE.Vector3(1.8, 0, 0));
        this.labelsManager.addLabel('enlace_ionico', 'Atracción Electrostática (Δχ = 2.23)', this.builder.root, new THREE.Vector3(0, 0.4, 0));
        break;

      case 'methane':
        this.labelsManager.addLabel('geometria_molecular', 'Geometría Tetraédrica 109.5°', this.builder.root, new THREE.Vector3(0, 0, 0));
        this.labelsManager.addLabel('enlace_covalente_apolar', 'Enlace C-H Apolar', this.builder.root, new THREE.Vector3(0.7, 0.7, 0.7));
        this.labelsManager.addLabel('vector_momento_dipolar', 'Apolar (μ = 0 D)', this.builder.root, new THREE.Vector3(0, -1.2, 0));
        break;

      case 'co2':
        this.labelsManager.addLabel('geometria_molecular', 'Geometría Lineal 180°', this.builder.root, new THREE.Vector3(0, 0, 0));
        this.labelsManager.addLabel('enlace_covalente_polar', 'Doble Enlace C=O (σ + π)', this.builder.root, new THREE.Vector3(1.0, 0, 0));
        this.labelsManager.addLabel('vector_momento_dipolar', 'Dipolos Opuestos (μ_neto = 0 D)', this.builder.root, new THREE.Vector3(0, 0.8, 0));
        break;

      case 'metallic':
        this.labelsManager.addLabel('enlace_metalico_mar', 'Cationes Metálicos en Red', this.builder.root, new THREE.Vector3(0, 0, 0));
        this.labelsManager.addLabel('enlace_metalico_mar', 'Mar de Electrones Libres', this.builder.root, new THREE.Vector3(1.2, 1.2, 0));
        break;
    }
  }

  selectStructure(id) {
    const data = BONDS_DATA.structures[id];
    if (data) {
      this.educationPanel.showStructure(data);
      this.labelsManager.highlightLabel(id);
    }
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
    this.builder.update(delta);
    this.labelsManager.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.bondsApp = new ChemicalBondsApp();
});
