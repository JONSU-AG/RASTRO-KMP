/**
 * Punto de Entrada Principal - Fases de la Luna y Eclipses 3D
 * Desarrollado por JOHJNA
 */

class MoonApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentAngleDeg = 0; // 0° = Luna Nueva
    this.isPlaying = false;
    this.orbitSpeed = 15; // grados por segundo en reproducción automática

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();

    // Cargar fase inicial (Luna Nueva)
    this.setOrbitalAngle(0);

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070c);

    // Cámara en perspectiva espacial
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);
    this.camera.position.set(0, 16, 24);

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
    this.controls.maxDistance = 75;
    this.controls.target.set(0, 0, 0);

    // Campo de estrellas procedural de fondo
    const starGeo = new THREE.BufferGeometry();
    const starCount = 1800;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 180;
      starPos[i + 1] = (Math.random() - 0.5) * 180;
      starPos[i + 2] = (Math.random() - 0.5) * 180;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, transparent: true, opacity: 0.75 });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);

    // Iluminación direccional del Sol (desde +X hacia el centro)
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.4);
    sunLight.position.set(35, 0, 0);
    this.scene.add(sunLight);

    // Luz ambiental muy tenue para permitir ver el relieve del lado nocturno
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.12);
    this.scene.add(ambientLight);
  }

  initManagers() {
    this.builder = new MoonBuilder(this.scene);
    this.geocentric = new GeocentricView('geocentric-canvas');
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
    // Slider orbital continuo (0° a 360°)
    this.sliderAngle = document.getElementById('slider-orbit-angle');
    if (this.sliderAngle) {
      this.sliderAngle.addEventListener('input', (e) => {
        this.isPlaying = false;
        this.updatePlayButton();
        this.setOrbitalAngle(parseFloat(e.target.value));
      });
    }

    // Botón Reproducir / Pausar
    this.btnPlay = document.getElementById('btn-play-pause');
    if (this.btnPlay) {
      this.btnPlay.addEventListener('click', () => {
        this.isPlaying = !this.isPlaying;
        this.updatePlayButton();
      });
    }

    // Botón Toggle Inclinación 5.14°
    this.btnToggleTilt = document.getElementById('btn-toggle-tilt');
    if (this.btnToggleTilt) {
      this.btnToggleTilt.addEventListener('click', () => {
        const enabled = !this.builder.hasInclination;
        this.builder.setInclinationEnabled(enabled);
        this.btnToggleTilt.classList.toggle('active', enabled);
        this.btnToggleTilt.textContent = enabled ? ' Inclinación 5.14° (Activa)' : ' Inclinación 0° (Plana)';
      });
    }

    // Botones Rápidos de Fases
    document.querySelectorAll('.phase-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        const angle = parseFloat(btn.dataset.angle);
        this.isPlaying = false;
        this.updatePlayButton();
        this.builder.setEclipseMode(false);
        this.setOrbitalAngle(angle);

        // Actualizar chip activo
        document.querySelectorAll('.phase-chip').forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
      });
    });

    // Botones de Eclipses
    const btnEclipseSolar = document.getElementById('btn-eclipse-solar');
    if (btnEclipseSolar) {
      btnEclipseSolar.addEventListener('click', () => {
        this.isPlaying = false;
        this.updatePlayButton();
        this.builder.setEclipseMode(true);
        this.setOrbitalAngle(0);
        this.camera.position.set(2, 6, 16);
        this.controls.target.set(0, 0, 0);
        this.showEclipseInfo('solar');
      });
    }

    const btnEclipseLunar = document.getElementById('btn-eclipse-lunar');
    if (btnEclipseLunar) {
      btnEclipseLunar.addEventListener('click', () => {
        this.isPlaying = false;
        this.updatePlayButton();
        this.builder.setEclipseMode(true);
        this.setOrbitalAngle(180);
        this.camera.position.set(-6, 8, 18);
        this.controls.target.set(0, 0, 0);
        this.showEclipseInfo('lunar');
      });
    }

    // Botón Reiniciar Cámara
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 16, 24);
        this.controls.target.set(0, 0, 0);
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

  updatePlayButton() {
    if (this.btnPlay) {
      this.btnPlay.textContent = this.isPlaying ? '⏸ Pausar' : '▶ Reproducir';
      this.btnPlay.classList.toggle('active', this.isPlaying);
    }
  }

  setupLabels() {
    this.labelsManager.clear();
    this.labelsManager.addLabel('sol', 'Sol (Luz Paralela)', this.builder.sunGroup, new THREE.Vector3(0, 3.8, 0));
    this.labelsManager.addLabel('tierra', 'Tierra (Observador)', this.builder.earthGroup, new THREE.Vector3(0, 2.0, 0));
    this.labelsManager.addLabel('luna', 'Luna (27.3d)', this.builder.moonGroup, new THREE.Vector3(0, 1.0, 0));
    this.labelsManager.addLabel('linea_nodos', 'Línea de Nodos ( - )', this.builder.orbitGroup, new THREE.Vector3(this.builder.orbitRadius, 0.4, 0));
    this.labelsManager.addLabel('sombra_tierra', 'Cono de Umbra Terrestre', this.builder.earthUmbraMesh, new THREE.Vector3(-9, 1.2, 0));
  }

  setOrbitalAngle(deg) {
    this.currentAngleDeg = ((deg % 360) + 360) % 360;
    const rad = (this.currentAngleDeg * Math.PI) / 180;

    // Actualizar modelo 3D
    this.builder.updateOrbitalPosition(rad);

    // Actualizar slider
    if (this.sliderAngle) {
      this.sliderAngle.value = this.currentAngleDeg.toFixed(1);
    }
    const valDisplay = document.getElementById('slider-val-angle');
    if (valDisplay) valDisplay.textContent = `${this.currentAngleDeg.toFixed(1)}°`;

    // Determinar fase correspondiente
    const phaseIndex = Math.round(this.currentAngleDeg / 45) % 8;
    const phaseData = MOON_DATA.phases[phaseIndex];

    // Verificar si es eclipse lunar
    const isLunarEclipse = this.builder.eclipseMode && Math.abs(this.currentAngleDeg - 180) < 5;

    // Actualizar visor 2D geocéntrico
    const illuminationPct = this.geocentric.render(rad, isLunarEclipse);

    // Actualizar HUD
    const hudPhase = document.getElementById('hud-val-phase');
    const hudIllum = document.getElementById('hud-val-illum');
    const hudDay = document.getElementById('hud-val-day');
    const hudElong = document.getElementById('hud-val-elong');

    const dayCalc = ((this.currentAngleDeg / 360) * MOON_DATA.orbitalParameters.synodicMonth).toFixed(1);

    if (hudPhase) hudPhase.textContent = isLunarEclipse ? ' Eclipse Lunar Total' : phaseData.name.split(' (')[0];
    if (hudIllum) hudIllum.textContent = `${illuminationPct}%`;
    if (hudDay) hudDay.textContent = `Día ${dayCalc} / 29.5d`;
    if (hudElong) hudElong.textContent = `${this.currentAngleDeg.toFixed(0)}°`;

    // Ficha educativa de la fase
    if (!isLunarEclipse) {
      this.educationPanel.showStructure(phaseData);
    }
  }

  selectStructure(id) {
    const struct = MOON_DATA.structures[id];
    if (struct) {
      this.educationPanel.showStructure(struct);
      this.labelsManager.highlightLabel(id);
    }
  }

  showEclipseInfo(type) {
    const eclipseData = MOON_DATA.eclipses[type];
    if (eclipseData) {
      this.educationPanel.showStructure(eclipseData);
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

    if (this.isPlaying) {
      const nextAngle = this.currentAngleDeg + this.orbitSpeed * delta;
      this.setOrbitalAngle(nextAngle);
    }

    this.builder.update(delta);
    this.labelsManager.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.moonApp = new MoonApp();
});
