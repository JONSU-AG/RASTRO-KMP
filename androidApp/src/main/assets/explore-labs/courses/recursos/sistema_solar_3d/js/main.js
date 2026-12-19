/**
 * Punto de Entrada Principal - Sistema Solar 3D
 * Desarrollado por JOHJNA
 */

class SolarApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.focusedBodyId = null;

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();

    // Seleccionar la Tierra por defecto
    this.selectBody('earth', false);

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070a);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 500);
    this.camera.position.set(0, 32, 48);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 160;
    this.controls.target.set(0, 0, 0);

    // Iluminación: Luz puntual central emitida por el Sol
    const sunLight = new THREE.PointLight(0xffffff, 2.0, 300, 0.5);
    sunLight.position.set(0, 0, 0);
    this.scene.add(sunLight);

    // Luz ambiental tenue para ver la cara nocturna de los planetas
    const ambientLight = new THREE.AmbientLight(0x222a36, 0.6);
    this.scene.add(ambientLight);

    // Fondo estelar sutil (estrellas distantes en Three.js)
    this._addStarfield();
  }

  _addStarfield() {
    const starsCount = 1200;
    const pos = new Float32Array(starsCount * 3);
    for (let i = 0; i < starsCount; i++) {
      const r = 180 + Math.random() * 80;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.7,
      transparent: true,
      opacity: 0.8
    });
    const starField = new THREE.Points(starGeo, starMat);
    this.scene.add(starField);
  }

  initManagers() {
    this.builder = new SolarBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      (id) => this.selectBody(id, false)
    );
  }

  initUI() {
    // Barra de selección de cuerpos celestes
    const bar = document.getElementById('planets-bar');
    if (bar) {
      bar.innerHTML = '';
      SOLAR_DATA.bodies.forEach(b => {
        const chip = document.createElement('button');
        chip.className = 'planet-chip';
        chip.dataset.id = b.id;
        chip.textContent = b.name;
        chip.addEventListener('click', () => this.selectBody(b.id, true));
        bar.appendChild(chip);
      });
    }

    // Controles de velocidad
    const speedBtns = document.querySelectorAll('.speed-btn');
    speedBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        speedBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const speed = parseFloat(btn.dataset.speed);
        this.builder.setSpeed(speed);
      });
    });

    // Selector de Modo (Órbitas vs Comparación de Tamaños)
    const btnModeOrbits = document.getElementById('btn-mode-orbits');
    const btnModeComparison = document.getElementById('btn-mode-comparison');

    if (btnModeOrbits && btnModeComparison) {
      btnModeOrbits.addEventListener('click', () => {
        btnModeOrbits.classList.add('active');
        btnModeComparison.classList.remove('active');
        this.builder.setViewMode('orbits');
        this.focusedBodyId = null;
        this.camera.position.set(0, 32, 48);
        this.controls.target.set(0, 0, 0);
        this.setupLabels();
      });

      btnModeComparison.addEventListener('click', () => {
        btnModeComparison.classList.add('active');
        btnModeOrbits.classList.remove('active');
        this.builder.setViewMode('comparison');
        this.focusedBodyId = null;
        this.camera.position.set(0, 5, 28);
        this.controls.target.set(0, 0, 0);
        this.setupLabels();
      });
    }

    // Centrar vista general
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.focusedBodyId = null;
        this.camera.position.set(0, 32, 48);
        this.controls.target.set(0, 0, 0);
      });
    }

    // Toggle etiquetas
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

    SOLAR_DATA.bodies.forEach(b => {
      const pObj = this.builder.planetObjects.get(b.id);
      if (pObj && pObj.mesh) {
        this.labelsManager.addLabel(b.id, b.name, pObj.mesh, new THREE.Vector3(0, b.radiusVisual + 0.3, 0));
      }
    });
  }

  selectBody(id, focusCamera = false) {
    const body = SOLAR_DATA.bodies.find(b => b.id === id);
    if (!body) return;

    // Actualizar botones de la barra
    document.querySelectorAll('.planet-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.id === id);
    });

    this.educationPanel.showBody(body);
    this.labelsManager.highlightLabel(id);

    if (focusCamera) {
      this.focusBody(id);
    }
  }

  focusBody(id) {
    this.focusedBodyId = id;
    const body = SOLAR_DATA.bodies.find(b => b.id === id);
    if (!body) return;

    const targetPos = this.builder.getWorldPosition(id);
    const viewDist = id === 'sun' ? 9.0 : Math.max(3.0, body.radiusVisual * 3.8);

    // Mover cámara suavemente cerca del planeta
    this.camera.position.set(
      targetPos.x + viewDist * 0.7,
      targetPos.y + viewDist * 0.5,
      targetPos.z + viewDist
    );
    this.controls.target.copy(targetPos);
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

    this.builder.update(delta);

    // Seguimiento dinámico de cámara si hay un planeta enfocado en modo orbital
    if (this.focusedBodyId && this.builder.viewMode === 'orbits') {
      const targetPos = this.builder.getWorldPosition(this.focusedBodyId);
      this.controls.target.lerp(targetPos, 0.08);
    }

    this.controls.update();
    this.labelsManager.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.solarApp = new SolarApp();
});
