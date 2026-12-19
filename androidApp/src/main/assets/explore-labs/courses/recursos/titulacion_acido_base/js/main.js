/**
 * Controlador Principal del Laboratorio Virtual de Titulación Ácido-Base
 * Desarrollado por JOHJNA para RASTRO
 */

class TitrationApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    // Estado químico
    this.currentSystem = 'strong_strong';
    this.Ca = 0.100; // M
    this.Va = 25.0;  // mL
    this.Cb = 0.100; // M
    this.Vb = 0.0;   // mL añadidos
    this.maxVb = 50.0;
    this.currentIndicator = 'phenolphthalein';
    this.isAutoTitrating = false;
    this.dropTimer = 0;

    this.initThree();
    this.initModels();
    this.initUI();
    this.setupEvents();
    this.updateState();
    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b1120);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 4.5, 9.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(0, 3.8, 0);
    this.controls.minDistance = 3;
    this.controls.maxDistance = 18;

    // Iluminación
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.7);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(5, 12, 6);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
    fillLight.position.set(-6, 4, -4);
    this.scene.add(fillLight);

    const grid = new THREE.GridHelper(16, 16, 0x334155, 0x1e293b);
    grid.position.y = -0.01;
    this.scene.add(grid);
  }

  initModels() {
    this.apparatus = new LabEquipment(this.scene);
  }

  initUI() {
    this.labelsManager = new TitrationLabelsManager('labels-container', this.camera, this.renderer);
    this.curve = new TitrationCurve('curve-canvas');
    this.educationPanel = new TitrationEducationPanel('education-container');
  }

  setupEvents() {
    window.addEventListener('resize', () => this.onResize());

    // Botones de adición de reactivo
    const btnDrop = document.getElementById('btn-add-drop');
    if (btnDrop) {
      btnDrop.addEventListener('click', () => {
        this.addTitrant(0.05);
        this.apparatus.spawnDrop();
      });
    }

    const btnHalf = document.getElementById('btn-add-half');
    if (btnHalf) {
      btnHalf.addEventListener('click', () => {
        this.addTitrant(0.5);
        this.apparatus.spawnDrop();
      });
    }

    const btnOne = document.getElementById('btn-add-one');
    if (btnOne) {
      btnOne.addEventListener('click', () => {
        this.addTitrant(1.0);
        this.apparatus.spawnDrop();
      });
    }

    const btnFive = document.getElementById('btn-add-five');
    if (btnFive) {
      btnFive.addEventListener('click', () => {
        this.addTitrant(5.0);
        this.apparatus.spawnDrop();
      });
    }

    // Titulación continua automatizada
    const btnAuto = document.getElementById('btn-auto-titrate');
    if (btnAuto) {
      btnAuto.addEventListener('click', () => {
        this.isAutoTitrating = !this.isAutoTitrating;
        btnAuto.textContent = this.isAutoTitrating ? '⏸ Pausar Titulación' : '▶ Titulación Continua';
        btnAuto.classList.toggle('active', this.isAutoTitrating);
        this.apparatus.setStopcockOpen(this.isAutoTitrating);
      });
    }

    // Reiniciar titulación
    const btnReset = document.getElementById('btn-reset-titration');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.resetTitration();
      });
    }

    // Cambio de indicador
    const indButtons = document.querySelectorAll('.btn-indicator');
    indButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        indButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.currentIndicator = btn.getAttribute('data-id');
        this.updateState();
      });
    });

    // Cambio de sistema químico (HCl vs CH3COOH)
    const sysSelect = document.getElementById('system-select');
    if (sysSelect) {
      sysSelect.addEventListener('change', (e) => {
        this.currentSystem = e.target.value;
        this.resetTitration();
      });
    }

    // Toggle de etiquetas
    const btnLabels = document.getElementById('btn-toggle-labels');
    if (btnLabels) {
      btnLabels.addEventListener('click', () => {
        this.labelsManager.toggleVisibility();
        btnLabels.classList.toggle('active');
      });
    }

    // Reset de cámara
    const btnResetCam = document.getElementById('btn-reset-cam');
    if (btnResetCam) {
      btnResetCam.addEventListener('click', () => {
        this.camera.position.set(0, 4.5, 9.5);
        this.controls.target.set(0, 3.8, 0);
        this.controls.update();
      });
    }
  }

  addTitrant(vol) {
    this.Vb = Math.min(this.maxVb, this.Vb + vol);
    this.updateState();
  }

  resetTitration() {
    this.Vb = 0.0;
    this.isAutoTitrating = false;
    const btnAuto = document.getElementById('btn-auto-titrate');
    if (btnAuto) {
      btnAuto.textContent = '▶ Titulación Continua';
      btnAuto.classList.remove('active');
    }
    this.apparatus.setStopcockOpen(false);
    this.curve.setSystem(this.currentSystem, this.Ca, this.Va, this.Cb);
    this.updateState();
  }

  updateState() {
    const state = TITRATION_DATA.calculateState(
      this.currentSystem,
      this.Ca,
      this.Va,
      this.Cb,
      this.Vb
    );

    // Actualizar indicador digital de pH sobre el viewport
    const phValDisplay = document.getElementById('display-ph-val');
    if (phValDisplay) {
      phValDisplay.textContent = state.ph.toFixed(2);
    }
    const vbValDisplay = document.getElementById('display-vb-val');
    if (vbValDisplay) {
      vbValDisplay.textContent = `${state.Vb.toFixed(2)} mL`;
    }

    // 3D
    this.apparatus.updateApparatus(state, this.currentIndicator);

    // Curva 2D
    if (this.curve) {
      this.curve.updatePoint(this.Vb, state.ph, this.currentIndicator);
    }

    // Panel Educativo
    if (this.educationPanel) {
      this.educationPanel.update(state);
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
    this.apparatus.animate(delta);
    this.labelsManager.update();

    // Titulación automatizada continua
    if (this.isAutoTitrating && this.Vb < this.maxVb) {
      this.dropTimer += delta;
      if (this.dropTimer >= 0.12) {
        this.dropTimer = 0;
        this.addTitrant(0.2);
        this.apparatus.spawnDrop();
      }
    } else if (this.isAutoTitrating && this.Vb >= this.maxVb) {
      this.isAutoTitrating = false;
      const btnAuto = document.getElementById('btn-auto-titrate');
      if (btnAuto) {
        btnAuto.textContent = '▶ Titulación Completa';
        btnAuto.classList.remove('active');
      }
      this.apparatus.setStopcockOpen(false);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new TitrationApp();
});
