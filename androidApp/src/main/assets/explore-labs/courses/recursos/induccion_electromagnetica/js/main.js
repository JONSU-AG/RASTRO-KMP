/**
 * Aplicación Principal - Inducción Electromagnética 3D
 * Desarrollado por JOHJNA para RASTRO
 */

class InductionApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.isOscillating = false;
    this.oscillationTime = 0;

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b16);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 1.5, 14);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 35;
    this.controls.target.set(0, -0.8, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.3);
    mainLight.position.set(10, 15, 12);
    this.scene.add(mainLight);

    const amberFill = new THREE.DirectionalLight(0xf59e0b, 0.4);
    amberFill.position.set(-10, -5, -8);
    this.scene.add(amberFill);
  }

  initManagers() {
    this.builder = new InductionBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      () => this.educationPanel.showFaradayLenz()
    );
  }

  initUI() {
    // Slider Posición del Imán
    this.sliderMagnetX = document.getElementById('slider-magnet-x');
    if (this.sliderMagnetX) {
      this.sliderMagnetX.addEventListener('input', () => {
        if (this.isOscillating) this.toggleOscillation();
        const x = parseFloat(this.sliderMagnetX.value);
        this.builder.updateMagnetPosition(x);
      });
    }

    // Slider Número de Espiras N
    this.sliderTurns = document.getElementById('slider-turns');
    this.valTurns = document.getElementById('val-turns');
    if (this.sliderTurns) {
      this.sliderTurns.addEventListener('input', () => {
        const n = parseInt(this.sliderTurns.value, 10);
        this.builder.rebuildTurns(n);
        if (this.valTurns) this.valTurns.textContent = `${n} espiras`;
      });
    }

    // Botón Invertir Polaridad N/S
    const btnFlip = document.getElementById('btn-flip-polarity');
    if (btnFlip) {
      btnFlip.addEventListener('click', () => {
        const newPol = -this.builder.magnetPolarity;
        this.builder.setPolarity(newPol);
        btnFlip.textContent = newPol === 1 ? ' Polaridad: [ S | N ]' : ' Polaridad: [ N | S ]';
      });
    }

    // Botón Conmutar Circuito (Cerrado vs. Abierto)
    this.btnCircuit = document.getElementById('btn-toggle-circuit');
    if (this.btnCircuit) {
      this.btnCircuit.addEventListener('click', () => {
        const isClosed = !this.builder.isCircuitClosed;
        this.builder.setCircuitState(isClosed);
        this.btnCircuit.textContent = isClosed ? ' Circuito: Cerrado (I ≠ 0)' : ' Circuito: Abierto (I = 0)';
        this.btnCircuit.classList.toggle('circuit-open', !isClosed);
      });
    }

    // Botón Oscilación Automática (Generador AC)
    this.btnOscillate = document.getElementById('btn-toggle-oscillate');
    if (this.btnOscillate) {
      this.btnOscillate.addEventListener('click', () => this.toggleOscillation());
    }

    // Botón Leyes de Faraday y Lenz
    const btnFaraday = document.getElementById('btn-faraday-lenz');
    if (btnFaraday) {
      btnFaraday.addEventListener('click', () => {
        this.educationPanel.showFaradayLenz();
      });
    }

    // Botón Diferencia FEM vs Corriente
    const btnFemDiff = document.getElementById('btn-fem-vs-current');
    if (btnFemDiff) {
      btnFemDiff.addEventListener('click', () => {
        this.educationPanel.showFEMvsCurrentDistinction();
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

    // Botón Centrar
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 1.5, 14);
        this.controls.target.set(0, -0.8, 0);
      });
    }
  }

  toggleOscillation() {
    this.isOscillating = !this.isOscillating;
    if (this.btnOscillate) {
      this.btnOscillate.textContent = this.isOscillating ? '⏸ Detener Oscilación' : '▶ Oscilación Automática';
      this.btnOscillate.classList.toggle('active', this.isOscillating);
    }
  }

  syncSliderWithMagnet() {
    if (this.sliderMagnetX) {
      this.sliderMagnetX.value = this.builder.magnetX.toFixed(2);
    }
  }

  setupLabels() {
    this.labelsManager.clear();

    this.labelsManager.addLabel(
      'moving_magnet',
      'Imán Móvil (Fuente de Flujo B)',
      this.builder.magnetGroup,
      new THREE.Vector3(0, 0.9, 0)
    );

    this.labelsManager.addLabel(
      'copper_coil',
      `Bobina Conductora (N = ${this.builder.turns})`,
      this.builder.coilGroup,
      new THREE.Vector3(0, 1.6, 0)
    );

    this.labelsManager.addLabel(
      'galvanometer',
      'Galvanómetro / Voltímetro (Indica FEM ℰ)',
      this.builder.galvanometerGroup,
      new THREE.Vector3(0, -1.2, 0)
    );

    this.labelsManager.addLabel(
      'bulb_indicator',
      'Bombilla (Potencia I² · R)',
      this.builder.bulbGroup,
      new THREE.Vector3(0, 1.0, 0)
    );
  }

  selectLabel(id) {
    this.labelsManager.highlightLabel(id);
  }

  updateHUD(readings) {
    const elFlux = document.getElementById('hud-val-flux');
    const elDFlux = document.getElementById('hud-val-dflux');
    const elEMF = document.getElementById('hud-val-emf');
    const elCurrent = document.getElementById('hud-val-current');

    if (elFlux) elFlux.textContent = `${(readings.flux * 1000).toFixed(2)} mWb`;
    if (elDFlux) elDFlux.textContent = `${(readings.dFlux_dt * 1000).toFixed(2)} mWb/s`;
    if (elEMF) elEMF.textContent = `${readings.emf.toFixed(2)} V`;
    if (elCurrent) {
      if (readings.isClosed) {
        elCurrent.textContent = `${(readings.current * 1000).toFixed(1)} mA (Cerrado)`;
      } else {
        elCurrent.textContent = `0.0 mA (Circuito Abierto)`;
      }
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

    // Oscilación sinusoidal si está activa
    if (this.isOscillating) {
      this.oscillationTime += delta * 2.8;
      const newX = 3.8 * Math.sin(this.oscillationTime);
      this.builder.updateMagnetPosition(newX);
      this.syncSliderWithMagnet();
    }

    const readings = this.builder.update(delta);
    this.updateHUD(readings);
    this.labelsManager.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.indApp = new InductionApp();
});
