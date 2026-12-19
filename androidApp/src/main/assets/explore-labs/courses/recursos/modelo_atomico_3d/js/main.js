/**
 * Punto de Entrada Principal - Modelo Atómico Interactivo 3D
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class AtomicApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.currentPresetIndex = 3; // Carbono por defecto
    this.currentPreset = ATOMIC_DATA.presets[this.currentPresetIndex];

    this.Z = this.currentPreset.Z;
    this.N = this.currentPreset.N;
    this.electrons = this.currentPreset.electrons;

    this.initThree();
    this.initManagers();
    this.initUI();
    this.setupLabels();
    this.updateHUD();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0c10);
    this.scene.fog = new THREE.FogExp2(0x0a0c10, 0.025);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 4, 11);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 28;
    this.controls.target.set(0, 0, 0);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight1.position.set(10, 15, 10);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x64d2ff, 0.5);
    dirLight2.position.set(-10, -5, -8);
    this.scene.add(dirLight2);

    const coreLight = new THREE.PointLight(0xff3b30, 0.8, 8);
    coreLight.position.set(0, 0, 0);
    this.scene.add(coreLight);
  }

  initManagers() {
    this.atomicBuilder = new AtomicBuilder(this.scene);
    this.labelsManager = new LabelsManager(this.camera, this.container);
    this.educationPanel = new EducationPanel();

    this.interaction = new InteractionManager(
      this.camera,
      this.scene,
      this.renderer,
      this.atomicBuilder,
      (id) => this.selectStructure(id)
    );
  }

  initUI() {
    // Chips de Elementos Preconfigurados
    const presetsBar = document.getElementById('presets-bar');
    if (presetsBar) {
      presetsBar.innerHTML = '';
      ATOMIC_DATA.presets.forEach((p, idx) => {
        const chip = document.createElement('button');
        chip.className = `preset-chip ${idx === this.currentPresetIndex ? 'active' : ''}`;
        chip.textContent = `${p.symbol} (${p.name})`;
        chip.addEventListener('click', () => this.loadPreset(idx));
        presetsBar.appendChild(chip);
      });
    }

    // Selector de Modo (Cuántica vs Bohr)
    const btnQuantum = document.getElementById('btn-mode-quantum');
    const btnBohr = document.getElementById('btn-mode-bohr');
    const bohrNotice = document.getElementById('bohr-warning-banner');

    if (btnQuantum && btnBohr) {
      btnQuantum.addEventListener('click', () => {
        btnQuantum.classList.add('active');
        btnBohr.classList.remove('active');
        this.atomicBuilder.setVisualMode('quantum');
        if (bohrNotice) bohrNotice.style.display = 'none';
        this.setupLabels();
      });

      btnBohr.addEventListener('click', () => {
        btnBohr.classList.add('active');
        btnQuantum.classList.remove('active');
        this.atomicBuilder.setVisualMode('bohr');
        if (bohrNotice) bohrNotice.style.display = 'block';
        this.setupLabels();
      });
    }

    // Controles de Partículas (Z, N, e-)
    this._bindCounter('btn-p-minus', 'btn-p-plus', () => this.changeParticle('Z', -1), () => this.changeParticle('Z', 1));
    this._bindCounter('btn-n-minus', 'btn-n-plus', () => this.changeParticle('N', -1), () => this.changeParticle('N', 1));
    this._bindCounter('btn-e-minus', 'btn-e-plus', () => this.changeParticle('e', -1), () => this.changeParticle('e', 1));

    // Slider de Separación Nuclear
    const explodeSlider = document.getElementById('slider-explode');
    if (explodeSlider) {
      explodeSlider.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.atomicBuilder.setExplodeFactor(val);
      });
    }

    // Botones de utilidad
    const btnReset = document.getElementById('btn-reset-view');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.camera.position.set(0, 4, 11);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
        if (explodeSlider) {
          explodeSlider.value = 0;
          this.atomicBuilder.setExplodeFactor(0);
        }
      });
    }

    const btnToggleLabels = document.getElementById('btn-toggle-labels');
    if (btnToggleLabels) {
      btnToggleLabels.addEventListener('click', () => {
        const isVis = this.labelsManager.toggle();
        btnToggleLabels.classList.toggle('active', isVis);
      });
    }

    // Selector de Isótopos y Estados de Ion
    this.renderIsotopeAndIonButtons();
  }

  _bindCounter(minusId, plusId, onMinus, onPlus) {
    const minus = document.getElementById(minusId);
    const plus = document.getElementById(plusId);
    if (minus) minus.addEventListener('click', onMinus);
    if (plus) plus.addEventListener('click', onPlus);
  }

  changeParticle(type, delta) {
    if (type === 'Z') this.Z = Math.max(1, Math.min(20, this.Z + delta));
    if (type === 'N') this.N = Math.max(0, Math.min(25, this.N + delta));
    if (type === 'e') this.electrons = Math.max(0, Math.min(22, this.electrons + delta));

    this.atomicBuilder.rebuildAtom(this.Z, this.N, this.electrons);
    this.setupLabels();
    this.updateHUD();
  }

  loadPreset(index) {
    this.currentPresetIndex = index;
    this.currentPreset = ATOMIC_DATA.presets[index];

    this.Z = this.currentPreset.Z;
    this.N = this.currentPreset.N;
    this.electrons = this.currentPreset.electrons;

    // Actualizar clase activa en chips
    const chips = document.querySelectorAll('.preset-chip');
    chips.forEach((c, idx) => c.classList.toggle('active', idx === index));

    this.atomicBuilder.rebuildAtom(this.Z, this.N, this.electrons);
    this.setupLabels();
    this.updateHUD();
    this.renderIsotopeAndIonButtons();

    // Seleccionar por defecto el átomo
    this.selectStructure('nucleo');
  }

  renderIsotopeAndIonButtons() {
    const isoContainer = document.getElementById('isotope-buttons');
    const ionContainer = document.getElementById('ion-buttons');

    if (isoContainer && this.currentPreset.isotopes) {
      isoContainer.innerHTML = '';
      this.currentPreset.isotopes.forEach(iso => {
        const btn = document.createElement('button');
        btn.className = `sub-control-btn ${this.N === iso.N ? 'active' : ''}`;
        btn.textContent = iso.name;
        btn.addEventListener('click', () => {
          this.N = iso.N;
          this.atomicBuilder.rebuildAtom(this.Z, this.N, this.electrons);
          this.setupLabels();
          this.updateHUD();
          this.renderIsotopeAndIonButtons();
        });
        isoContainer.appendChild(btn);
      });
    }

    if (ionContainer && this.currentPreset.ions) {
      ionContainer.innerHTML = '';
      this.currentPreset.ions.forEach(ion => {
        const btn = document.createElement('button');
        btn.className = `sub-control-btn ${this.electrons === ion.electrons ? 'active' : ''}`;
        btn.textContent = ion.name;
        btn.addEventListener('click', () => {
          this.electrons = ion.electrons;
          this.atomicBuilder.rebuildAtom(this.Z, this.N, this.electrons);
          this.setupLabels();
          this.updateHUD();
          this.renderIsotopeAndIonButtons();
        });
        ionContainer.appendChild(btn);
      });
    }
  }

  updateHUD() {
    // Cálculo de magnitudes
    const massNumber = this.Z + this.N;
    const netCharge = this.Z - this.electrons;

    const elZ = document.getElementById('hud-val-z');
    const elN = document.getElementById('hud-val-n');
    const elA = document.getElementById('hud-val-a');
    const elE = document.getElementById('hud-val-e');
    const elCharge = document.getElementById('hud-val-charge');
    const elSymbol = document.getElementById('hud-val-symbol');
    const elConfig = document.getElementById('hud-val-config');

    if (elZ) elZ.textContent = this.Z;
    if (elN) elN.textContent = this.N;
    if (elA) elA.textContent = massNumber;
    if (elE) elE.textContent = this.electrons;

    if (elCharge) {
      let sign = '';
      if (netCharge > 0) sign = `+${netCharge} (Catión)`;
      else if (netCharge < 0) sign = `${netCharge} (Anión)`;
      else sign = '0 (Neutro)';
      elCharge.textContent = sign;
      elCharge.className = netCharge === 0 ? 'charge-neutral' : netCharge > 0 ? 'charge-cation' : 'charge-anion';
    }

    if (elSymbol) {
      const match = ATOMIC_DATA.presets.find(p => p.Z === this.Z);
      const sym = match ? match.symbol : 'X';
      elSymbol.innerHTML = `<sup>${massNumber}</sup><sub>${this.Z}</sub>${sym}<sup>${netCharge !== 0 ? (netCharge > 0 ? `+${netCharge}` : `${netCharge}`) : ''}</sup>`;
    }

    if (elConfig) {
      elConfig.textContent = this._computeElectronConfig(this.electrons);
    }
  }

  _computeElectronConfig(eCount) {
    if (eCount === 0) return 'Sin electrones';
    const subshells = [
      { name: '1s', cap: 2 },
      { name: '2s', cap: 2 },
      { name: '2p', cap: 6 },
      { name: '3s', cap: 2 },
      { name: '3p', cap: 6 },
      { name: '4s', cap: 2 }
    ];
    let res = [];
    let rem = eCount;
    for (let s of subshells) {
      if (rem <= 0) break;
      const take = Math.min(rem, s.cap);
      res.push(`${s.name}${this._toSuperscript(take)}`);
      rem -= take;
    }
    return res.join(' ');
  }

  _toSuperscript(num) {
    const map = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(num).split('').map(c => map[c] || c).join('');
  }

  setupLabels() {
    this.labelsManager.clear();

    // Etiqueta del Núcleo
    this.labelsManager.addLabel(
      'nucleo',
      'Núcleo Atómico (Z=' + this.Z + ', A=' + (this.Z + this.N) + ')',
      this.atomicBuilder.nucleusGroup,
      new THREE.Vector3(0, 0.4, 0)
    );

    if (this.atomicBuilder.visualMode === 'quantum') {
      this.labelsManager.addLabel(
        'nube_cuantica',
        'Nube de Probabilidad Cuántica |ψ|²',
        this.atomicBuilder.quantumGroup,
        new THREE.Vector3(1.8, 1.2, 0)
      );

      if (this.electrons > 4) {
        this.labelsManager.addLabel(
          'orbitales_2p',
          'Orbital 2p Bilobulado',
          this.atomicBuilder.quantumGroup,
          new THREE.Vector3(0, 2.5, 0)
        );
      }
    } else {
      this.labelsManager.addLabel(
        'niveles_energia_bohr',
        'Niveles Cuantizados de Bohr',
        this.atomicBuilder.bohrGroup,
        new THREE.Vector3(2.5, 0, 0)
      );
    }
  }

  selectStructure(id) {
    const data = ATOMIC_DATA.structures[id];
    if (data) {
      this.educationPanel.showStructure(data);
      this.labelsManager.highlightLabel(id);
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
    const sec = time * 0.001;
    this.controls.update();
    this.atomicBuilder.update(sec);
    this.labelsManager.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.atomicApp = new AtomicApp();
});
