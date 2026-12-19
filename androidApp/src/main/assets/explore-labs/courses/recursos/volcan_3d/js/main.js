/**
 * Punto de Entrada Principal - Volcán Interactivo 3D
 * Desarrollado por JOHJNA
 */

class VolcanoApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.isErupting = false;
    this.isCutawayOpen = true;

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();

    // Ficha inicial (Magma vs Lava)
    this.educationPanel.showMagmaVsLava(VOLCANO_DATA.magmaVsLava);

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0c0d12);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);
    this.camera.position.set(0, 8, 16);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 5.0;
    this.controls.maxDistance = 40;
    this.controls.target.set(0, 1.2, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfff5ea, 0.95);
    sunLight.position.set(12, 16, 10);
    this.scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
    fillLight.position.set(-10, -5, -10);
    this.scene.add(fillLight);
  }

  initManagers() {
    this.builder = new VolcanoBuilder(this.scene);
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
    // Botón Simular Erupción
    this.btnEruption = document.getElementById('btn-toggle-eruption');
    if (this.btnEruption) {
      this.btnEruption.addEventListener('click', () => {
        this.isErupting = !this.isErupting;
        this.builder.setErupting(this.isErupting);
        this.btnEruption.classList.toggle('active', this.isErupting);
        this.btnEruption.textContent = this.isErupting ? '⏸ Calmar Erupción' : ' Simular Erupción';
        this.updateHUD();

        if (this.isErupting) {
          this.selectStructure('columna_ceniza');
        }
      });
    }

    // Botón Corte Transversal
    this.btnCutaway = document.getElementById('btn-toggle-cutaway');
    if (this.btnCutaway) {
      this.btnCutaway.addEventListener('click', () => {
        this.isCutawayOpen = !this.isCutawayOpen;
        this.builder.setCutaway(this.isCutawayOpen);
        this.btnCutaway.classList.toggle('active', this.isCutawayOpen);
        this.btnCutaway.textContent = this.isCutawayOpen ? ' Corte: Abierto' : ' Cono: Completo';
      });
    }

    // Botón Magma vs Lava
    const btnCompare = document.getElementById('btn-magma-vs-lava');
    if (btnCompare) {
      btnCompare.addEventListener('click', () => {
        this.educationPanel.showMagmaVsLava(VOLCANO_DATA.magmaVsLava);
      });
    }

    // Chips de Estructuras Rápidas
    const structuresBar = document.getElementById('structures-bar');
    if (structuresBar) {
      const keys = ['cono_volcanico', 'crater', 'chimenea_principal', 'camara_magmatica', 'colada_lava', 'columna_ceniza', 'bombas_volcanicas'];
      keys.forEach(k => {
        const struct = VOLCANO_DATA.structures[k];
        if (struct) {
          const btn = document.createElement('button');
          btn.className = 'struct-chip';
          btn.textContent = struct.name.split(' (')[0];
          btn.addEventListener('click', () => {
            document.querySelectorAll('.struct-chip').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            this.selectStructure(k);
          });
          structuresBar.appendChild(btn);
        }
      });
    }

    // Botón Reiniciar Vista
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 8, 16);
        this.controls.target.set(0, 1.2, 0);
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
    this.labelsManager.addLabel('crater', 'Cráter Principal', this.builder.craterGroup, new THREE.Vector3(0, 0.4, 0));
    this.labelsManager.addLabel('chimenea_principal', 'Chimenea Central', this.builder.mainConduitMesh, new THREE.Vector3(0, 0, 0));
    this.labelsManager.addLabel('camara_magmatica', 'Cámara Magmática (Magma)', this.builder.magmaChamberGroup, new THREE.Vector3(0, 0, 0));
    this.labelsManager.addLabel('chimenea_secundaria', 'Cono Adventicio Parásito', this.builder.secConduitMesh, new THREE.Vector3(1.0, 0.5, 0));
    this.labelsManager.addLabel('colada_lava', 'Colada de Lava (Superficial)', this.builder.lavaGroup, new THREE.Vector3(-2.5, 2.0, -1.5));
    this.labelsManager.addLabel('cono_volcanico', 'Cono Estratificado', this.builder.coneGroup, new THREE.Vector3(-4.0, 2.0, 0));
    this.labelsManager.addLabel('columna_ceniza', 'Columna de Ceniza', this.builder.eruptionGroup, new THREE.Vector3(0, 8.5, 0));
  }

  selectStructure(id) {
    const struct = VOLCANO_DATA.structures[id];
    if (struct) {
      this.educationPanel.showStructure(struct);
      this.labelsManager.highlightLabel(id);
    }
  }

  updateHUD() {
    const elState = document.getElementById('hud-val-state');
    const elTemp = document.getElementById('hud-val-temp');
    const elPlume = document.getElementById('hud-val-plume');
    const elActivity = document.getElementById('hud-val-activity');

    if (elState) elState.textContent = this.isErupting ? 'Erupción Explosiva Activa' : 'Fumarólico / Reposo';
    if (elTemp) elTemp.textContent = this.isErupting ? '1,150 °C (Cumbre)' : '850 °C (Magma Profundo)';
    if (elPlume) elPlume.textContent = this.isErupting ? 'Columna Pliniana (~18 km)' : 'Desgasificación Leve';
    if (elActivity) elActivity.textContent = this.isErupting ? 'Eyección de Bombas y Ceniza' : 'Circulación Convectiva';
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
  window.volcanoApp = new VolcanoApp();
});
