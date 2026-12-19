/**
 * Punto de Entrada Principal - Ciclo del Agua Interactivo 3D
 * Desarrollado por JOHJNA
 */

class WaterCycleApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentProcessId = null; // null = Ciclo completo continuo

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();

    // Mostrar balance global de agua por defecto
    this.educationPanel.showGlobalBalance(WATER_CYCLE_DATA.general);

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a101d);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);
    this.camera.position.set(0, 10, 20);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 6.0;
    this.controls.maxDistance = 45;
    this.controls.target.set(0, 1.0, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 1.1);
    sunLight.position.set(-8, 14, -5);
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x60a5fa, 0.35);
    fillLight.position.set(10, 6, 8);
    this.scene.add(fillLight);
  }

  initManagers() {
    this.builder = new WaterCycleBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      (id) => this.selectProcess(id)
    );
  }

  initUI() {
    // Chips de Procesos Hidrológicos
    const bar = document.getElementById('processes-bar');
    if (bar) {
      const keys = ['evaporacion', 'transpiracion', 'condensacion', 'precipitacion', 'infiltracion', 'escorrentia', 'almacenamiento'];
      keys.forEach(k => {
        const proc = WATER_CYCLE_DATA.processes[k];
        if (proc) {
          const btn = document.createElement('button');
          btn.className = 'process-chip';
          btn.textContent = proc.name.split(' (')[0];
          btn.addEventListener('click', () => {
            document.querySelectorAll('.process-chip').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            this.selectProcess(k);
          });
          bar.appendChild(btn);
        }
      });
    }

    // Botón Ciclo Completo Continuo
    const btnFullCycle = document.getElementById('btn-full-cycle');
    if (btnFullCycle) {
      btnFullCycle.addEventListener('click', () => {
        document.querySelectorAll('.process-chip').forEach(c => c.classList.remove('active'));
        this.currentProcessId = null;
        this.builder.highlightProcess(null);
        this.educationPanel.showGlobalBalance(WATER_CYCLE_DATA.general);
        this.updateHUD();
      });
    }

    // Botón Reiniciar Cámara
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 10, 20);
        this.controls.target.set(0, 1.0, 0);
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
  }

  setupLabels() {
    this.labelsManager.clear();
    this.labelsManager.addLabel('evaporacion', '1. Evaporación (Océano)', this.builder.oceanGroup, new THREE.Vector3(0, 2.5, 0));
    this.labelsManager.addLabel('transpiracion', '2. Transpiración (Bosque)', this.builder.forestGroup, new THREE.Vector3(1.5, 2.2, 0));
    this.labelsManager.addLabel('condensacion', '3. Condensación (Nubes)', this.builder.cloudCluster1, new THREE.Vector3(0, 1.2, 0));
    this.labelsManager.addLabel('precipitacion', '4. Precipitación (Lluvia/Nieve)', this.builder.cloudCluster2, new THREE.Vector3(0, -1.8, 0));
    this.labelsManager.addLabel('escorrentia', '5. Escorrentía (Río Fluvial)', this.builder.riverMesh, new THREE.Vector3(0, 0.4, 0));
    this.labelsManager.addLabel('infiltracion', '6. Infiltración y Nivel Freático', this.builder.aquiferGroup, new THREE.Vector3(2.0, -1.2, 0));
    this.labelsManager.addLabel('almacenamiento', '7. Almacenamiento Criosférico', this.builder.landscapeGroup, new THREE.Vector3(6.5, 4.2, 0));
  }

  selectProcess(id) {
    const data = WATER_CYCLE_DATA.processes[id];
    if (data) {
      this.currentProcessId = id;
      this.builder.highlightProcess(id);
      this.educationPanel.showProcess(data);
      this.labelsManager.highlightLabel(id);
      this.updateHUD();
    }
  }

  updateHUD() {
    const elProcess = document.getElementById('hud-val-process');
    const elRate = document.getElementById('hud-val-rate');
    const elPhase = document.getElementById('hud-val-phase');
    const elEnergy = document.getElementById('hud-val-energy');

    if (!this.currentProcessId) {
      if (elProcess) elProcess.textContent = 'Ciclo Global Continuo';
      if (elRate) elRate.textContent = '~505,000 km³/año (Flujo total)';
      if (elPhase) elPhase.textContent = 'Sólido ⇄ Líquido ⇄ Gas';
      if (elEnergy) elEnergy.textContent = 'Impulsado por el Sol y la Gravedad';
      return;
    }

    const data = WATER_CYCLE_DATA.processes[this.currentProcessId];
    if (elProcess) elProcess.textContent = data.name.split(' (')[0];

    switch (this.currentProcessId) {
      case 'evaporacion':
        if (elRate) elRate.textContent = '434,000 km³/año (86% océanos)';
        if (elPhase) elPhase.textContent = 'Líquido → Vapor de Agua';
        if (elEnergy) elEnergy.textContent = 'Absorbe calor latente (2,260 kJ/kg)';
        break;
      case 'transpiracion':
        if (elRate) elRate.textContent = '~10% humedad continental';
        if (elPhase) elPhase.textContent = 'Agua edáfica → Vapor foliar';
        if (elEnergy) elEnergy.textContent = 'Evapotranspiración vegetal';
        break;
      case 'condensacion':
        if (elRate) elRate.textContent = 'Formación de nubes y nieblas';
        if (elPhase) elPhase.textContent = 'Vapor → Gotitas líquidas';
        if (elEnergy) elEnergy.textContent = 'Libera calor latente a la atmósfera';
        break;
      case 'precipitacion':
        if (elRate) elRate.textContent = '505,000 km³/año (78% en océanos)';
        if (elPhase) elPhase.textContent = 'Lluvia / Nieve / Granizo';
        if (elEnergy) elEnergy.textContent = 'Retorno gravitatorio directo';
        break;
      case 'infiltracion':
        if (elRate) elRate.textContent = 'Recarga de acuíferos subterráneos';
        if (elPhase) elPhase.textContent = 'Agua gravitatoria de percolación';
        if (elEnergy) elEnergy.textContent = 'Filtración y flujo freático lento';
        break;
      case 'escorrentia':
        if (elRate) elRate.textContent = '~40,000 km³/año hacia el mar';
        if (elPhase) elPhase.textContent = 'Flujo fluvial superficial';
        if (elEnergy) elEnergy.textContent = 'Erosión y transporte de minerales';
        break;
      case 'almacenamiento':
        if (elRate) elRate.textContent = '1,386 millones de km³ retenidos';
        if (elPhase) elPhase.textContent = 'Océanos, Glaciares y Acuíferos';
        if (elEnergy) elEnergy.textContent = 'Reservorios de agua del planeta';
        break;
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
  window.waterCycleApp = new WaterCycleApp();
});
