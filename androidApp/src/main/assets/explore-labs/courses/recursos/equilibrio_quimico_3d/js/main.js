/**
 * Controlador Principal del Simulador 3D de Equilibrio Químico y Principio de Le Châtelier
 * Desarrollado por JOHJNA para RASTRO
 */

class EquilibriumApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    // Estado termodinámico y químico
    this.volume = 5.0; // Litros (2.0 a 10.0 L)
    this.tempK = 298.15; // Kelvin (250 a 400 K)
    this.molesN2O4 = 3.0; // Moles iniciales
    this.molesNO2 = 1.35; // Moles iniciales tales que Qc ≈ Kc
    this.concN2O4 = this.molesN2O4 / this.volume;
    this.concNO2 = this.molesNO2 / this.volume;
    this.pressure = 1.0;

    this.simSpeed = 1.0;
    this.graphTimer = 0;

    this.initThree();
    this.initModels();
    this.initUI();
    this.setupEvents();
    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0f172a);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 4.2, 9.2);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(0, 2.6, 0);
    this.controls.minDistance = 3.5;
    this.controls.maxDistance = 18;

    // Iluminación
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x1e293b, 0.7);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(5, 10, 6);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
    fillLight.position.set(-6, 3, -5);
    this.scene.add(fillLight);

    const grid = new THREE.GridHelper(16, 16, 0x334155, 0x1e293b);
    grid.position.y = -0.01;
    this.scene.add(grid);
  }

  initModels() {
    this.chamber = new ReactionChamber(this.scene);
  }

  initUI() {
    this.labelsManager = new EquilibriumLabelsManager('labels-container', this.camera, this.renderer);
    this.graphs = new EquilibriumGraphs('graphs-canvas');
    this.educationPanel = new EquilibriumEducationPanel('education-container');
  }

  setupEvents() {
    window.addEventListener('resize', () => this.onResize());

    // Slider de volumen / pistón
    const sliderVol = document.getElementById('slider-volume');
    if (sliderVol) {
      sliderVol.addEventListener('input', (e) => {
        this.setVolume(parseFloat(e.target.value));
      });
    }

    // Slider de temperatura
    const sliderTemp = document.getElementById('slider-temp');
    if (sliderTemp) {
      sliderTemp.addEventListener('input', (e) => {
        this.setTemperature(parseFloat(e.target.value));
      });
    }

    // Botones de perturbación química
    const btnAddN2O4 = document.getElementById('btn-add-n2o4');
    if (btnAddN2O4) {
      btnAddN2O4.addEventListener('click', () => {
        this.molesN2O4 += 1.2;
        this.concN2O4 = this.molesN2O4 / this.volume;
      });
    }

    const btnAddNO2 = document.getElementById('btn-add-no2');
    if (btnAddNO2) {
      btnAddNO2.addEventListener('click', () => {
        this.molesNO2 += 1.2;
        this.concNO2 = this.molesNO2 / this.volume;
      });
    }

    const btnHeat = document.getElementById('btn-heat');
    if (btnHeat) {
      btnHeat.addEventListener('click', () => {
        this.setTemperature(365);
      });
    }

    const btnCool = document.getElementById('btn-cool');
    if (btnCool) {
      btnCool.addEventListener('click', () => {
        this.setTemperature(260);
      });
    }

    const btnReset = document.getElementById('btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.resetDefaults();
      });
    }

    // Toggle de etiquetas 3D
    const btnLabels = document.getElementById('btn-toggle-labels');
    if (btnLabels) {
      btnLabels.addEventListener('click', () => {
        this.labelsManager.toggleVisibility();
        btnLabels.classList.toggle('active');
      });
    }

    // Restablecer vista de cámara
    const btnResetCam = document.getElementById('btn-reset-cam');
    if (btnResetCam) {
      btnResetCam.addEventListener('click', () => {
        this.camera.position.set(0, 4.2, 9.2);
        this.controls.target.set(0, 2.6, 0);
        this.controls.update();
      });
    }
  }

  setVolume(newV) {
    this.volume = newV;
    const volDisplay = document.getElementById('val-volume-display');
    if (volDisplay) volDisplay.textContent = `${newV.toFixed(1)} L`;
    const sliderVol = document.getElementById('slider-volume');
    if (sliderVol && Math.abs(parseFloat(sliderVol.value) - newV) > 0.05) {
      sliderVol.value = newV;
    }

    // Al cambiar V, las concentraciones instantáneas cambian inmediatamente
    this.concN2O4 = this.molesN2O4 / this.volume;
    this.concNO2 = this.molesNO2 / this.volume;
  }

  setTemperature(newT) {
    this.tempK = newT;
    const tempDisplay = document.getElementById('val-temp-display');
    if (tempDisplay) tempDisplay.textContent = `${Math.round(newT)} K (${Math.round(newT - 273.15)} °C)`;
    const sliderTemp = document.getElementById('slider-temp');
    if (sliderTemp && Math.abs(parseFloat(sliderTemp.value) - newT) > 1) {
      sliderTemp.value = newT;
    }
  }

  resetDefaults() {
    this.setVolume(5.0);
    this.setTemperature(298.15);
    this.molesN2O4 = 3.0;
    this.molesNO2 = 1.35;
    this.concN2O4 = this.molesN2O4 / this.volume;
    this.concNO2 = this.molesNO2 / this.volume;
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

    const delta = Math.min(0.05, this.clock.getDelta());
    this.controls.update();

    // 1. Integración Cinética Química Continua
    const kinetics = EQUILIBRIUM_DATA.calculateRateConstants(this.tempK);
    const vd = kinetics.kd * this.concN2O4;
    const vi = kinetics.ki * this.concNO2 * this.concNO2;

    // d[N2O4]/dt = -vd + vi
    // d[NO2]/dt = 2*vd - 2*vi
    const rateFactor = 0.8 * this.simSpeed;
    const deltaConcN2O4 = (-vd + vi) * delta * rateFactor;
    const deltaConcNO2 = (2 * vd - 2 * vi) * delta * rateFactor;

    this.concN2O4 = Math.max(0.02, this.concN2O4 + deltaConcN2O4);
    this.concNO2 = Math.max(0.01, this.concNO2 + deltaConcNO2);

    this.molesN2O4 = this.concN2O4 * this.volume;
    this.molesNO2 = this.concNO2 * this.volume;

    // Presión P = n_total * R * T / V (atm aproximada)
    const totalMoles = this.molesN2O4 + this.molesNO2;
    this.pressure = (totalMoles * 0.08206 * this.tempK) / this.volume;

    // 2. Estado químico consolidado
    const state = {
      volume: this.volume,
      tempK: this.tempK,
      concN2O4: this.concN2O4,
      concNO2: this.concNO2,
      pressure: this.pressure,
      vd: vd,
      vi: vi
    };

    // 3. Evaluar desplazamiento de Le Châtelier
    const evalShift = EQUILIBRIUM_DATA.evaluateShift(this.concN2O4, this.concNO2, kinetics.Kc);

    // 4. Actualizar 3D
    this.chamber.updateChamber(state);
    this.chamber.animate(delta);
    this.labelsManager.update(this.chamber.pistonHeight);

    // 5. Actualizar Gráficos (a 20 Hz)
    this.graphTimer += delta;
    if (this.graphTimer >= 0.05) {
      this.graphTimer = 0;
      this.graphs.pushData(this.concN2O4, this.concNO2, vd, vi);
    }

    // 6. Actualizar Panel Educativo
    this.educationPanel.update(state, evalShift);

    // Actualizar visualizadores sobre el viewport
    const dispN2O4 = document.getElementById('disp-conc-n2o4');
    const dispNO2 = document.getElementById('disp-conc-no2');
    const dispPress = document.getElementById('disp-pressure');
    if (dispN2O4) dispN2O4.textContent = `${this.concN2O4.toFixed(2)} M`;
    if (dispNO2) dispNO2.textContent = `${this.concNO2.toFixed(2)} M`;
    if (dispPress) dispPress.textContent = `${this.pressure.toFixed(2)} atm`;

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new EquilibriumApp();
});
