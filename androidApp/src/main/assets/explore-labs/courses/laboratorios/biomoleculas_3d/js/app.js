/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Controlador Principal: Biomoléculas 3D (Bioquímica)
 * Manejo de escena Three.js, raycasting atómico, conmutación de modelos e interfaz interactiva
 */

class BiomoleculesApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    this.defaultCameraPos = new THREE.Vector3(0, 1.5, 9.5);
    this.defaultTargetPos = new THREE.Vector3(0, 0, 0);

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.initThree();
    this.initBuilder();
    this.initControls();
    this.initUIEvents();
    this.updateInfoCard('glucosa');

    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070913);

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.copy(this.defaultCameraPos);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.container.appendChild(this.renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xe0f2fe, 1.2);
    dirLight1.position.set(12, 14, 12);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.6);
    dirLight2.position.set(-12, -8, -10);
    this.scene.add(dirLight2);

    const dirLight3 = new THREE.DirectionalLight(0xffffff, 0.4);
    dirLight3.position.set(0, 10, -12);
    this.scene.add(dirLight3);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initBuilder() {
    this.builder = new BiomoleculesBuilder(this.scene);
  }

  initControls() {
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 25.0;
    this.controls.target.copy(this.defaultTargetPos);

    this.container.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  initUIEvents() {
    const selectMol = document.getElementById('select-biomolecule');
    if (selectMol) {
      selectMol.addEventListener('change', (e) => {
        const molId = e.target.value;
        this.loadMolecule(molId);
      });
    }

    document.querySelectorAll('.seg-btn[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.seg-btn[data-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-mode');
        this.builder.setDisplayMode(mode);
      });
    });

    const btnRotate = document.getElementById('btn-toggle-rotate');
    if (btnRotate) {
      btnRotate.addEventListener('click', () => {
        this.builder.autoRotate = !this.builder.autoRotate;
        btnRotate.classList.toggle('active', this.builder.autoRotate);
        const text = btnRotate.querySelector('span');
        if (text) text.textContent = this.builder.autoRotate ? 'Rotación: ON' : 'Rotación: OFF';
      });
    }

    const btnLabels = document.getElementById('btn-toggle-labels');
    if (btnLabels) {
      btnLabels.addEventListener('click', () => {
        this.builder.showLabels = !this.builder.showLabels;
        this.builder.setLabelsVisible(this.builder.showLabels);
        btnLabels.classList.toggle('active', this.builder.showLabels);
        const text = btnLabels.querySelector('span');
        if (text) text.textContent = this.builder.showLabels ? 'Etiquetas: ON' : 'Etiquetas: OFF';
      });
    }

    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.copy(this.defaultCameraPos);
        this.controls.target.copy(this.defaultTargetPos);
        this.controls.update();
      });
    }
  }

  loadMolecule(molId) {
    this.builder.buildMolecule(molId);
    this.updateInfoCard(molId);
    this.camera.position.copy(this.defaultCameraPos);
    this.controls.target.copy(this.defaultTargetPos);
    this.controls.update();
  }

  onPointerDown(event) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const meshes = Array.from(this.builder.atomMeshes.values());
    const intersects = this.raycaster.intersectObjects(meshes, false);

    if (intersects.length > 0) {
      const atomMesh = intersects[0].object;
      const atomData = this.builder.selectAtom(atomMesh.userData.atomId);
      this.showAtomDetails(atomData);
    } else {
      this.builder.clearSelection();
      this.hideAtomDetails();
    }
  }

  updateInfoCard(molId) {
    const data = window.BIOMOLECULES_DATA.molecules[molId];
    if (!data) return;

    const badge = document.getElementById('card-class-badge');
    if (badge) {
      badge.className = 'card-class-badge cls-' + data.class;
      badge.textContent = data.class.toUpperCase();
    }

    document.getElementById('card-title').textContent = data.name;
    document.getElementById('card-formula').textContent = data.formula;
    document.getElementById('card-subclass').textContent = data.subclass;
    document.getElementById('card-desc').textContent = data.description;
    document.getElementById('card-bio-function').textContent = 'Función biológica: ' + data.biologicalFunction;

    document.getElementById('spec-mass').textContent = data.molarMass;
    document.getElementById('spec-link').textContent = data.keyLink;

    const propsList = document.getElementById('card-props-list');
    if (propsList) {
      propsList.innerHTML = '';
      data.functionalFeatures.forEach(feat => {
        const li = document.createElement('li');
        li.textContent = feat;
        propsList.appendChild(li);
      });
    }

    this.hideAtomDetails();
  }

  showAtomDetails(atomData) {
    const panel = document.getElementById('atom-details-panel');
    if (!panel || !atomData) return;

    const elem = window.BIOMOLECULES_DATA.elements[atomData.elem];
    document.getElementById('atom-panel-title').textContent = `${atomData.name} (${elem.symbol})`;
    document.getElementById('atom-panel-elem').textContent = elem.name;
    document.getElementById('atom-panel-desc').textContent = `Elemento químico ${elem.name} en la biomolécula ${this.builder.currentMolId}.`;
    panel.classList.add('visible');
  }

  hideAtomDetails() {
    const panel = document.getElementById('atom-details-panel');
    if (panel) panel.classList.remove('visible');
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    const delta = this.clock.getDelta();

    this.controls.update();
    this.builder.update(delta, this.camera);
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new BiomoleculesApp();
});

