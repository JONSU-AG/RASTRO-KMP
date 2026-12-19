/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Controlador Principal: Hidrocarburos 3D (Química Orgánica)
 * Manejo de escena Three.js, raycasting atómico, conmutación de modelos e interfaz interactiva
 */

class HydrocarbonsApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    this.defaultCameraPos = new THREE.Vector3(0, 1.2, 7.5);
    this.defaultTargetPos = new THREE.Vector3(0, 0, 0);

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.initThree();
    this.initBuilder();
    this.initControls();
    this.initUIEvents();
    this.updateInfoCard('metano');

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
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    // Iluminación para química molecular
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xe0f2fe, 1.2);
    dirLight1.position.set(10, 12, 10);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.6);
    dirLight2.position.set(-10, -6, -8);
    this.scene.add(dirLight2);

    const dirLight3 = new THREE.DirectionalLight(0xffffff, 0.4);
    dirLight3.position.set(0, 8, -10);
    this.scene.add(dirLight3);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initBuilder() {
    this.builder = new HydrocarbonsBuilder(this.scene);
  }

  initControls() {
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 20.0;
    this.controls.target.copy(this.defaultTargetPos);

    // Raycast para seleccionar átomos al hacer clic
    this.container.addEventListener('pointerdown', (e) => this.onPointerDown(e));
  }

  initUIEvents() {
    // Selector de molécula
    const selectMol = document.getElementById('select-molecule');
    if (selectMol) {
      selectMol.addEventListener('change', (e) => {
        const molId = e.target.value;
        this.loadMolecule(molId);
      });
    }

    // Botones de modo de visualización
    document.querySelectorAll('.seg-btn[data-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.seg-btn[data-mode]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const mode = btn.getAttribute('data-mode');
        this.builder.setDisplayMode(mode);
      });
    });

    // Botón de rotación automática
    const btnRotate = document.getElementById('btn-toggle-rotate');
    if (btnRotate) {
      btnRotate.addEventListener('click', () => {
        this.builder.autoRotate = !this.builder.autoRotate;
        btnRotate.classList.toggle('active', this.builder.autoRotate);
        const text = btnRotate.querySelector('span');
        if (text) text.textContent = this.builder.autoRotate ? 'Rotación: ON' : 'Rotación: OFF';
      });
    }

    // Botón de etiquetas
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

    // Botón de reset de cámara
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.copy(this.defaultCameraPos);
        this.controls.target.copy(this.defaultTargetPos);
        this.controls.update();
      });
    }

    // Botón de alternar isómeros rápidos
    const btnToggleIsomer = document.getElementById('btn-toggle-isomer');
    if (btnToggleIsomer) {
      btnToggleIsomer.addEventListener('click', () => {
        const cur = this.builder.currentMoleculeId;
        let next = 'butano';
        if (cur === 'butano') next = 'isobutano';
        else if (cur === 'isobutano') next = 'butano';
        else if (cur === 'cis_2_buteno') next = 'trans_2_buteno';
        else if (cur === 'trans_2_buteno') next = 'cis_2_buteno';
        else next = 'isobutano';

        if (selectMol) selectMol.value = next;
        this.loadMolecule(next);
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
    const data = window.HYDROCARBONS_DATA.molecules[molId];
    if (!data) return;

    // Categoría badge
    const catBadge = document.getElementById('card-category-badge');
    if (catBadge) {
      catBadge.className = 'card-category-badge cat-' + data.category;
      catBadge.textContent = data.category.toUpperCase();
    }

    document.getElementById('card-title').textContent = data.name;
    document.getElementById('card-formula').textContent = data.formula;
    document.getElementById('card-iupac').textContent = 'IUPAC: ' + data.iupac;
    document.getElementById('card-desc').textContent = data.description;

    document.getElementById('spec-hybrid').textContent = data.hybridization;
    document.getElementById('spec-angle').textContent = data.bondAngle;
    document.getElementById('spec-mass').textContent = data.molarMass;
    document.getElementById('spec-length').textContent = data.bondLengthCC;

    // Propiedades
    const propsList = document.getElementById('card-props-list');
    if (propsList) {
      propsList.innerHTML = '';
      data.functionalProperties.forEach(prop => {
        const li = document.createElement('li');
        li.textContent = prop;
        propsList.appendChild(li);
      });
    }

    this.hideAtomDetails();
  }

  showAtomDetails(atomData) {
    const panel = document.getElementById('atom-details-panel');
    if (!panel || !atomData) return;

    const elem = window.HYDROCARBONS_DATA.elements[atomData.elem];
    document.getElementById('atom-panel-title').textContent = `${atomData.name} (${elem.symbol})`;
    document.getElementById('atom-panel-elem').textContent = `Z=${elem.atomicNumber} | ${elem.mass}`;
    document.getElementById('atom-panel-desc').textContent = elem.desc;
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
  window.app = new HydrocarbonsApp();
});

