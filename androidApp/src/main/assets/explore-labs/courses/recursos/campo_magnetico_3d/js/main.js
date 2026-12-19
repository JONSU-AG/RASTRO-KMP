/**
 * Aplicación Principal - Campo Magnético 3D y Brújula Interactiva
 * Desarrollado por JOHJNA para RASTRO
 */

class MagneticApp {
  constructor() {
    this.container = document.getElementById('canvas-container');

    this.initThree();
    this.initManagers();
    this.initUI();

    // Iniciar con la configuración de imán de barra
    this.setConfig('iman_barra');

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x080c18);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 8, 14);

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
    this.controls.target.set(0, 0, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 1.25);
    mainLight.position.set(10, 16, 12);
    this.scene.add(mainLight);

    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    cyanRim.position.set(-12, -6, -8);
    this.scene.add(cyanRim);
  }

  initManagers() {
    this.builder = new MagneticBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      () => {
        const cfg = MAGNETIC_DATA.configurations.find(c => c.id === this.builder.currentConfigId);
        this.educationPanel.showConfiguration(cfg);
      }
    );
  }

  initUI() {
    // Chips de Configuraciones
    const configsBar = document.getElementById('configs-bar');
    if (configsBar) {
      MAGNETIC_DATA.configurations.forEach((cfg, idx) => {
        const btn = document.createElement('button');
        btn.className = `config-chip ${idx === 0 ? 'active' : ''}`;
        btn.id = `btn-cfg-${cfg.id}`;
        btn.textContent = cfg.name.split(' (')[0];
        btn.addEventListener('click', () => {
          this.setConfig(cfg.id);
        });
        configsBar.appendChild(btn);
      });
    }

    // Sliders de Posición de la Brújula
    this.sliderX = document.getElementById('slider-compass-x');
    this.sliderZ = document.getElementById('slider-compass-z');

    if (this.sliderX && this.sliderZ) {
      const onSliderChange = () => {
        const x = parseFloat(this.sliderX.value);
        const z = parseFloat(this.sliderZ.value);
        this.builder.updateCompassPosition(x, 0, z);
        this.updateHUD();
      };
      this.sliderX.addEventListener('input', onSliderChange);
      this.sliderZ.addEventListener('input', onSliderChange);
    }

    // Botón Líneas de Faraday (Naturaleza del campo)
    const btnFaraday = document.getElementById('btn-faraday-lines');
    if (btnFaraday) {
      btnFaraday.addEventListener('click', () => {
        this.educationPanel.showFaradayLinesPrinciple();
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
        this.camera.position.set(0, 8, 14);
        this.controls.target.set(0, 0, 0);
      });
    }
  }

  syncSlidersWithCompass() {
    if (this.sliderX && this.sliderZ) {
      this.sliderX.value = this.builder.compassPos.x.toFixed(2);
      this.sliderZ.value = this.builder.compassPos.z.toFixed(2);
    }
  }

  setConfig(configId) {
    this.builder.setConfig(configId);

    document.querySelectorAll('.config-chip').forEach(c => {
      c.classList.toggle('active', c.id === `btn-cfg-${configId}`);
    });

    const cfg = MAGNETIC_DATA.configurations.find(c => c.id === configId);
    this.educationPanel.showConfiguration(cfg);
    this.setupLabels(configId);
    this.updateHUD();
  }

  setupLabels(configId) {
    this.labelsManager.clear();

    if (configId === 'iman_barra') {
      this.labelsManager.addLabel(
        'north_pole',
        'Polo Norte (Salen líneas de B)',
        this.builder.northMesh,
        new THREE.Vector3(1.0, 0.6, 0)
      );
      this.labelsManager.addLabel(
        'south_pole',
        'Polo Sur (Entran líneas de B)',
        this.builder.southMesh,
        new THREE.Vector3(-1.0, 0.6, 0)
      );
      this.labelsManager.addLabel(
        'compass_label',
        'Brújula (Alineada con B local)',
        this.builder.compassGroup,
        new THREE.Vector3(0, 0.8, 0)
      );
    } else if (configId === 'conductor_rectilineo') {
      this.labelsManager.addLabel(
        'current_wire',
        'Corriente I (+Y, Mano Derecha)',
        this.builder.straightWireGroup,
        new THREE.Vector3(0, 2.5, 0)
      );
      this.labelsManager.addLabel(
        'circular_field',
        'Anillos Concéntricos de B (Biot-Savart)',
        this.builder.wireFieldLinesGroup,
        new THREE.Vector3(2.2, 0.4, 0)
      );
      this.labelsManager.addLabel(
        'compass_label',
        'Brújula (Tangente al círculo)',
        this.builder.compassGroup,
        new THREE.Vector3(0, 0.8, 0)
      );
    } else if (configId === 'solenoide') {
      this.labelsManager.addLabel(
        'solenoid_coil',
        'Solenoide Helicoidal (N Espiras)',
        this.builder.solenoidGroup,
        new THREE.Vector3(0, 1.8, 0)
      );
      this.labelsManager.addLabel(
        'uniform_field',
        'Campo B Uniforme en el Interior',
        this.builder.solenoidFieldGroup,
        new THREE.Vector3(0, 0, 0)
      );
      this.labelsManager.addLabel(
        'compass_label',
        'Brújula',
        this.builder.compassGroup,
        new THREE.Vector3(0, 0.8, 0)
      );
    }
  }

  selectLabel(id) {
    this.labelsManager.highlightLabel(id);
  }

  updateHUD() {
    const elConfig = document.getElementById('hud-val-config');
    const elMagnitude = document.getElementById('hud-val-magnitude');
    const elAngle = document.getElementById('hud-val-angle');
    const elLaw = document.getElementById('hud-val-law');

    const readings = this.builder.getCompassReadings();
    const cfg = MAGNETIC_DATA.configurations.find(c => c.id === this.builder.currentConfigId);

    if (elConfig && cfg) elConfig.textContent = cfg.name.split(' (')[0];
    if (elMagnitude) elMagnitude.textContent = `${(readings.magnitude * 15).toFixed(1)} mT`;
    if (elAngle) elAngle.textContent = `${readings.angleDeg.toFixed(0)}° (${this.getCompassCardinal(readings.angleDeg)})`;
    if (elLaw && cfg) elLaw.textContent = cfg.equation;
  }

  getCompassCardinal(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
    const idx = Math.round(deg / 45) % 8;
    return dirs[idx];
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
  window.magApp = new MagneticApp();
});
