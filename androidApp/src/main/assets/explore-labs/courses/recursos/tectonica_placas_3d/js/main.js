/**
 * Punto de Entrada Principal - Tectónica de Placas 3D
 * Desarrollado por JOHJNA
 */

class TectonicsApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentBoundaryIndex = 0; // Convergente por defecto
    this.currentBoundary = TECTONICS_DATA.boundaries[this.currentBoundaryIndex];

    this.initThree();
    this.initManagers();
    this.initUI();
    this.loadBoundary(this.currentBoundary.id);

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0d14);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);
    this.camera.position.set(0, 10, 18);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 6.0;
    this.controls.maxDistance = 45;
    this.controls.target.set(0, 0, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 0.9);
    sunLight.position.set(12, 18, 14);
    this.scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x64d2ff, 0.4);
    rimLight.position.set(-12, -8, -10);
    this.scene.add(rimLight);
  }

  initManagers() {
    this.builder = new TectonicsBuilder(this.scene);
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
    // Chips de Límites Tectónicos
    const bar = document.getElementById('boundaries-bar');
    if (bar) {
      bar.innerHTML = '';
      TECTONICS_DATA.boundaries.forEach((b, idx) => {
        const btn = document.createElement('button');
        btn.className = `boundary-chip ${idx === this.currentBoundaryIndex ? 'active' : ''}`;
        btn.textContent = b.name.split(' (')[0];
        btn.addEventListener('click', () => {
          document.querySelectorAll('.boundary-chip').forEach(c => c.classList.remove('active'));
          btn.classList.add('active');
          this.currentBoundaryIndex = idx;
          this.currentBoundary = b;
          this.loadBoundary(b.id);
        });
        bar.appendChild(btn);
      });
    }

    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 10, 18);
        this.controls.target.set(0, 0, 0);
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

  loadBoundary(boundaryId) {
    this.builder.loadBoundary(boundaryId);
    this.updateHUD();
    this.setupLabels(boundaryId);

    // Ficha didáctica general por defecto
    const defaultData = {
      name: this.currentBoundary.name,
      subtitle: `Cinemática: ${this.currentBoundary.motion}`,
      description: this.currentBoundary.description,
      functions: [
        `Geología y Relieve: ${this.currentBoundary.geology}.`,
        `Actividad Sísmica: ${this.currentBoundary.seismicity}.`,
        `Actividad Volcánica: ${this.currentBoundary.volcanism}.`
      ],
      details: [
        { label: 'Movimiento Relativo', value: this.currentBoundary.motion },
        { label: 'Sismicidad Asociada', value: this.currentBoundary.seismicity },
        { label: 'Tipo de Vulcanismo', value: this.currentBoundary.volcanism },
        { label: 'Ejemplos en la Tierra', value: this.currentBoundary.examples }
      ],
      keyFact: this.currentBoundary.keyFact
    };
    this.educationPanel.showStructure(defaultData);
  }

  updateHUD() {
    const elName = document.getElementById('hud-val-name');
    const elMotion = document.getElementById('hud-val-motion');
    const elSeismicity = document.getElementById('hud-val-seismicity');
    const elVolcanism = document.getElementById('hud-val-volcanism');

    if (elName) elName.textContent = this.currentBoundary.name.split(' (')[0];
    if (elMotion) elMotion.textContent = this.currentBoundary.motion;
    if (elSeismicity) elSeismicity.textContent = this.currentBoundary.seismicity.split(' (')[0];
    if (elVolcanism) elVolcanism.textContent = this.currentBoundary.volcanism;
  }

  setupLabels(boundaryId) {
    this.labelsManager.clear();

    switch (boundaryId) {
      case 'convergent':
        this.labelsManager.addLabel('placa_oceanica', 'Placa Oceánica (Subducente)', this.builder.root, new THREE.Vector3(-4.5, 0.4, 0));
        this.labelsManager.addLabel('fosa_oceanica', 'Fosa Abisal', this.builder.root, new THREE.Vector3(-1.0, 0.2, 0));
        this.labelsManager.addLabel('arco_volcanico', 'Arco Volcánico Activo', this.builder.root, new THREE.Vector3(3.2, 4.3, -1.0));
        this.labelsManager.addLabel('foco_sismico', 'Hipocentro Sísmico', this.builder.root, new THREE.Vector3(0.5, -1.2, 0));
        this.labelsManager.addLabel('placa_continental', 'Placa Continental', this.builder.root, new THREE.Vector3(5.5, 1.6, 0));
        break;

      case 'divergent':
        this.labelsManager.addLabel('placa_oceanica', 'Placa Oeste (←)', this.builder.root, new THREE.Vector3(-4.5, 0.6, 0));
        this.labelsManager.addLabel('dorsal_oceanica', 'Valle de Rift y Magma', this.builder.root, new THREE.Vector3(0, 0.6, 0));
        this.labelsManager.addLabel('placa_oceanica', 'Placa Este (→)', this.builder.root, new THREE.Vector3(4.5, 0.6, 0));
        this.labelsManager.addLabel('foco_sismico', 'Sismo Somero de Tensión', this.builder.root, new THREE.Vector3(0, 0, -2));
        break;

      case 'transform':
        this.labelsManager.addLabel('placa_continental', 'Bloque Pacífico (↑)', this.builder.root, new THREE.Vector3(-4.0, 1.3, 0));
        this.labelsManager.addLabel('falla_transformante', 'Falla de San Andrés (Cizalla)', this.builder.root, new THREE.Vector3(0, 1.4, 0));
        this.labelsManager.addLabel('placa_continental', 'Bloque Norteamericano (↓)', this.builder.root, new THREE.Vector3(4.0, 1.3, 0));
        this.labelsManager.addLabel('foco_sismico', 'Hipocentro por Fricción', this.builder.root, new THREE.Vector3(0, 0.4, 0));
        break;
    }
  }

  selectStructure(id) {
    const data = TECTONICS_DATA.structures[id];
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
  window.tectonicsApp = new TectonicsApp();
});
