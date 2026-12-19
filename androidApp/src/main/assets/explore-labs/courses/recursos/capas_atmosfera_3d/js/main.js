/**
 * Punto de Entrada Principal - Capas de la Atmósfera 3D
 * Desarrollado por JOHJNA
 */

class AtmosphereApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentLayerIndex = 0; // Troposfera por defecto

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();

    // Cargar Troposfera por defecto
    this.selectLayer('troposfera');

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x05070d);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 150);
    this.camera.position.set(0, 8, 22);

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
    this.controls.maxDistance = 50;
    this.controls.target.set(0, 8, 0);

    // Fondo estrellado procedural en el espacio profundo
    const starGeo = new THREE.BufferGeometry();
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 120;
      starPos[i + 1] = 6 + Math.random() * 60; // Concentradas arriba en la exosfera
      starPos[i + 2] = (Math.random() - 0.5) * 120;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.6, transparent: true, opacity: 0.8 });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 1.15);
    sunLight.position.set(15, 14, 12);
    this.scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.35);
    rimLight.position.set(-15, 5, -10);
    this.scene.add(rimLight);
  }

  initManagers() {
    this.builder = new AtmosphereBuilder(this.scene);
    this.tempGraph = new TemperatureGraph('temp-graph-canvas');
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.builder,
      (type, id) => {
        if (type === 'layer') this.selectLayer(id);
        else if (type === 'object') this.selectObject(id);
      }
    );
  }

  initUI() {
    // Chips de Capas Atmosféricas
    const bar = document.getElementById('layers-bar');
    if (bar) {
      ATMOSPHERE_DATA.layers.forEach((l, idx) => {
        const btn = document.createElement('button');
        btn.className = `layer-chip ${idx === 0 ? 'active' : ''}`;
        btn.textContent = l.name;
        btn.addEventListener('click', () => {
          document.querySelectorAll('.layer-chip').forEach(c => c.classList.remove('active'));
          btn.classList.add('active');
          this.currentLayerIndex = idx;
          this.selectLayer(l.id);
        });
        bar.appendChild(btn);
      });
    }

    // Botón Vista Global (Ver toda la atmósfera completa)
    const btnAll = document.getElementById('btn-view-all');
    if (btnAll) {
      btnAll.addEventListener('click', () => {
        document.querySelectorAll('.layer-chip').forEach(c => c.classList.remove('active'));
        this.camera.position.set(0, 8, 26);
        this.controls.target.set(0, 8, 0);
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

    // Botón Reiniciar
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 8, 22);
        this.controls.target.set(0, 8, 0);
      });
    }
  }

  setupLabels() {
    this.labelsManager.clear();
    this.labelsManager.addLabel('avion_comercial', 'Avión Comercial (11 km)', this.builder.airplane, new THREE.Vector3(0, 0.4, 0));
    this.labelsManager.addLabel('capa_ozono', 'Capa de Ozono O₃ (25-35 km)', this.builder.ozoneMesh, new THREE.Vector3(3.2, 0, 0));
    this.labelsManager.addLabel('globo_estratosferico', 'Globo Meteorológico (35 km)', this.builder.balloonGroup, new THREE.Vector3(0, 0.6, 0));
    this.labelsManager.addLabel('meteoro', 'Meteoro / Estrella Fugaz (75 km)', this.builder.meteors[0], new THREE.Vector3(0, 0.4, 0));
    this.labelsManager.addLabel('aurora_boreal', 'Aurora Polar (150-250 km)', this.builder.auroraRibbons[0], new THREE.Vector3(0, 0.6, 0));
    this.labelsManager.addLabel('estacion_espacial', 'Estación Espacial ISS (415 km)', this.builder.issGroup, new THREE.Vector3(0, 0.6, 0));
    this.labelsManager.addLabel('satelite_geo', 'Satélite en Exosfera', this.builder.satellite, new THREE.Vector3(0, 0.5, 0));
  }

  selectLayer(layerId) {
    const layer = ATMOSPHERE_DATA.layers.find(l => l.id === layerId);
    if (!layer) return;

    this.educationPanel.showLayer(layer);
    this.tempGraph.setLayer(layerId);
    this.labelsManager.highlightLabel(layerId);

    // Ajustar encuadre de cámara vertical según la capa
    switch (layerId) {
      case 'troposfera':
        this.controls.target.set(0, 1.5, 0);
        this.camera.position.set(0, 3.2, 13);
        break;
      case 'estratosfera':
        this.controls.target.set(0, 4.5, 0);
        this.camera.position.set(0, 5.2, 14);
        break;
      case 'mesosfera':
        this.controls.target.set(0, 8.0, 0);
        this.camera.position.set(0, 8.5, 14);
        break;
      case 'termosfera':
        this.controls.target.set(0, 11.5, 0);
        this.camera.position.set(0, 12.0, 15);
        break;
      case 'exosfera':
        this.controls.target.set(0, 15.5, 0);
        this.camera.position.set(0, 16.0, 16);
        break;
    }

    this.updateHUD(layer);
  }

  selectObject(objectId) {
    const objData = ATMOSPHERE_DATA.objects[objectId];
    if (objData) {
      this.educationPanel.showObject(objData);
      this.labelsManager.highlightLabel(objectId);
    }
  }

  selectItem(id) {
    if (ATMOSPHERE_DATA.objects[id]) {
      this.selectObject(id);
    } else {
      this.selectLayer(id);
    }
  }

  updateHUD(layer) {
    const elName = document.getElementById('hud-val-name');
    const elAlt = document.getElementById('hud-val-alt');
    const elTemp = document.getElementById('hud-val-temp');
    const elPressure = document.getElementById('hud-val-pressure');

    if (elName) elName.textContent = layer.name;
    if (elAlt) elAlt.textContent = layer.rangeKm.split(' (')[0];
    if (elTemp) elTemp.textContent = layer.tempRange.split(' (')[0];
    if (elPressure) elPressure.textContent = layer.pressureRange;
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
  window.atmosphereApp = new AtmosphereApp();
});
