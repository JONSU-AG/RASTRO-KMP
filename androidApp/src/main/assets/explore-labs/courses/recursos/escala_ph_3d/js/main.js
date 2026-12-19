/**
 * Controlador Principal de la Simulación 3D de la Escala de pH
 * Desarrollado por JOHJNA para RASTRO
 */

class PhApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentPh = 7.0;
    this.currentIndicator = 'universal';
    this.currentSolution = PH_DATA.solutions.find(s => s.id === 'water');
    this.clock = new THREE.Clock();

    this.initThree();
    this.initModels();
    this.initUI();
    this.setupEvents();
    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // Escena
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);

    // Cámara
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 5.0, 9.5);

    // Renderizador WebGL
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Controles orbitales
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(0, 2.2, 0);
    this.controls.maxPolarAngle = Math.PI / 2 + 0.1;
    this.controls.minDistance = 3.5;
    this.controls.maxDistance = 20;

    // Iluminación
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.7);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
    fillLight.position.set(-5, 3, -5);
    this.scene.add(fillLight);

    // Suelo con cuadrícula reflectante
    const grid = new THREE.GridHelper(16, 16, 0x334155, 0x1e293b);
    grid.position.y = -0.01;
    this.scene.add(grid);
  }

  initModels() {
    this.beaker = new PhBeaker(this.scene);
  }

  initUI() {
    this.labelsManager = new LabelsManager('labels-container', this.camera, this.renderer);

    this.indicatorsPanel = new IndicatorsPanel('indicators-container', (indicatorId) => {
      this.currentIndicator = indicatorId;
      this.beaker.updateSolution(this.currentPh, this.currentIndicator);
      this.indicatorsPanel.updateMarker(this.currentPh);
    });

    this.educationPanel = new EducationPanel('education-container');

    // Inicializar lista de soluciones predefinidas
    this.renderSolutionChips();

    // Actualizar paneles con valor inicial
    this.updateAll(this.currentPh, this.currentSolution);
  }

  renderSolutionChips() {
    const chipsContainer = document.getElementById('solution-chips');
    if (!chipsContainer) return;

    chipsContainer.innerHTML = '';
    PH_DATA.solutions.forEach(sol => {
      const chip = document.createElement('button');
      chip.className = 'chip-solution' + (sol.id === 'water' ? ' active' : '');
      chip.setAttribute('data-id', sol.id);
      chip.textContent = `${sol.name} (${sol.ph.toFixed(1)})`;
      chip.addEventListener('click', () => {
        this.selectPresetSolution(sol);
      });
      chipsContainer.appendChild(chip);
    });
  }

  setupEvents() {
    window.addEventListener('resize', () => this.onResize());

    // Slider de pH
    const phSlider = document.getElementById('ph-slider');
    const phDisplay = document.getElementById('ph-display-val');

    if (phSlider) {
      phSlider.addEventListener('input', (e) => {
        const ph = parseFloat(e.target.value);
        this.currentSolution = PH_DATA.solutions.find(s => Math.abs(s.ph - ph) < 0.05) || null;
        this.updateAll(ph, this.currentSolution);
      });
    }

    // Botón toggle de etiquetas
    const btnLabels = document.getElementById('btn-toggle-labels');
    if (btnLabels) {
      btnLabels.addEventListener('click', () => {
        this.labelsManager.toggleVisibility();
        btnLabels.classList.toggle('active');
      });
    }

    // Botón reset cámara
    const btnResetCam = document.getElementById('btn-reset-cam');
    if (btnResetCam) {
      btnResetCam.addEventListener('click', () => {
        this.camera.position.set(0, 5.0, 9.5);
        this.controls.target.set(0, 2.2, 0);
        this.controls.update();
      });
    }
  }

  selectPresetSolution(sol) {
    const chips = document.querySelectorAll('.chip-solution');
    chips.forEach(c => c.classList.toggle('active', c.getAttribute('data-id') === sol.id));

    const phSlider = document.getElementById('ph-slider');
    if (phSlider) {
      phSlider.value = sol.ph;
    }

    this.currentSolution = sol;
    this.updateAll(sol.ph, sol);
  }

  updateAll(ph, solution) {
    this.currentPh = ph;

    // Actualizar visualizador numérico de pH
    const phDisplay = document.getElementById('ph-display-val');
    if (phDisplay) {
      phDisplay.textContent = ph.toFixed(1);
    }

    // Slider sync
    const phSlider = document.getElementById('ph-slider');
    if (phSlider && Math.abs(parseFloat(phSlider.value) - ph) > 0.01) {
      phSlider.value = ph;
    }

    // Modelo 3D
    this.beaker.updateSolution(ph, this.currentIndicator);

    // Paneles UI
    if (this.indicatorsPanel) {
      this.indicatorsPanel.updateMarker(ph);
    }
    if (this.educationPanel) {
      this.educationPanel.update(ph, solution);
    }
  }

  onResize() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    this.controls.update();
    this.beaker.animate(delta);
    this.labelsManager.update();
    this.renderer.render(this.scene, this.camera);
  }
}

// Inicializar al cargar el DOM
window.addEventListener('DOMContentLoaded', () => {
  window.app = new PhApp();
});
