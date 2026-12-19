/**
 * Punto de Entrada Principal - Estructura Interna de la Tierra 3D
 * Desarrollado por JOHJNA
 */

class EarthApp {
  constructor() {
    this.container = document.getElementById('canvas-container');

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();

    // Seleccionar corteza por defecto
    this.selectLayer('corteza');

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

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(-6.0, 4.0, -8.0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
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

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight1.position.set(10, 15, 10);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x64d2ff, 0.4);
    dirLight2.position.set(-10, -8, -10);
    this.scene.add(dirLight2);

    // Luz incandescente emitida por el núcleo
    const coreLight = new THREE.PointLight(0xffaa00, 1.2, 10);
    coreLight.position.set(0, 0, 0);
    this.scene.add(coreLight);
  }

  initManagers() {
    this.builder = new EarthBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      (id) => this.selectLayer(id)
    );
  }

  initUI() {
    // Chips de Capas y Discontinuidades
    const chipsBar = document.getElementById('layers-bar');
    if (chipsBar) {
      chipsBar.innerHTML = '';
      const layerList = [
        { id: 'corteza', name: 'Corteza' },
        { id: 'discontinuidad_moho', name: 'Moho' },
        { id: 'manto', name: 'Manto' },
        { id: 'discontinuidad_gutenberg', name: 'Gutenberg' },
        { id: 'nucleo_externo', name: 'Núcleo Externo' },
        { id: 'discontinuidad_lehmann', name: 'Lehmann' },
        { id: 'nucleo_interno', name: 'Núcleo Interno' }
      ];

      layerList.forEach(l => {
        const chip = document.createElement('button');
        chip.className = 'layer-chip';
        chip.dataset.id = l.id;
        chip.textContent = l.name;
        chip.addEventListener('click', () => this.selectLayer(l.id));
        chipsBar.appendChild(chip);
      });
    }

    // Slider de Apertura / Despiece
    const explodeSlider = document.getElementById('slider-explode');
    if (explodeSlider) {
      explodeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.builder.setExplodeFactor(val);
      });
    }

    // Botones de utilidad
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(-6.0, 4.0, -8.0);
        this.controls.target.set(0, 0, 0);
        if (explodeSlider) {
          explodeSlider.value = 0;
          this.builder.setExplodeFactor(0);
        }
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

  setupLabels() {
    this.labelsManager.clear();

    // Añadir etiquetas proyectadas para las capas fundamentales
    this.labelsManager.addLabel('corteza', 'Corteza Terrestre (0-70 km)', this.builder.root, new THREE.Vector3(-3.1, 0.5, 0));
    this.labelsManager.addLabel('manto', 'Manto (35-2,890 km)', this.builder.root, new THREE.Vector3(-2.4, 0, 0));
    this.labelsManager.addLabel('nucleo_externo', 'Núcleo Externo Líquido', this.builder.root, new THREE.Vector3(-1.1, 0, 0));
    this.labelsManager.addLabel('nucleo_interno', 'Núcleo Interno Sólido', this.builder.root, new THREE.Vector3(-0.3, 0, 0));
    this.labelsManager.addLabel('discontinuidad_gutenberg', 'Disc. Gutenberg (2,890 km)', this.builder.root, new THREE.Vector3(-1.75, 0, 0));
  }

  selectLayer(id) {
    const data = EARTH_DATA.layers[id];
    if (!data) return;

    document.querySelectorAll('.layer-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.id === id);
    });

    this.educationPanel.showLayer(data);
    this.labelsManager.highlightLabel(id);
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
  window.earthApp = new EarthApp();
});
