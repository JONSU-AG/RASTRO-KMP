/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Controlador Principal: Máquinas Simples (Palancas, Poleas y Plano Inclinado)
 */

class SimpleMachinesApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    this.defaultCameraPos = new THREE.Vector3(0, 1.2, 7.8);
    this.defaultTargetPos = new THREE.Vector3(0, 0.2, 0);

    // Estado activo
    this.mode = 'palanca'; // 'palanca', 'polea', 'plano_inclinado'

    // Parámetros Palanca
    this.leverType = 'primer_genero';
    this.dP = 2.0;       // m
    this.dR = 1.0;       // m
    this.loadMass = 20.0;// kg (R = 196.2 N)
    this.effortForce = 98.1; // N (P)

    // Parámetros Polea
    this.pulleyType = 'fija';
    this.pulleyLoad = 20.0;
    this.pulleyFriction = 0.05; // 5% fricción en rodamientos

    // Parámetros Plano Inclinado
    this.rampAngle = 30.0; // grados
    this.rampMass = 20.0;  // kg
    this.frictionCoeff = 0.15; // μ

    this.initThree();
    this.initBuilder();
    this.initControls();
    this.initUIEvents();
    this.updateScene();
    this.updateHUD();

    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f1d);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    this.camera.position.copy(this.defaultCameraPos);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
    dirLight.position.set(5, 8, 8);
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
    fillLight.position.set(-6, -4, 4);
    this.scene.add(fillLight);
  }

  initBuilder() {
    this.builder = new MachinesBuilder(this.scene);
  }

  initControls() {
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.copy(this.defaultTargetPos);
    this.controls.maxDistance = 16;
    this.controls.minDistance = 3.0;

    window.addEventListener('resize', () => this.onWindowResize());
  }

  initUIEvents() {
    // 1. Selector de Modo Principal (Pestañas)
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        tabs.forEach(t => t.classList.remove('active'));
        e.currentTarget.classList.add('active');

        this.mode = e.currentTarget.getAttribute('data-mode');
        this.updateVisibleControls();
        this.updateScene();
        this.updateHUD();
      });
    });

    // 2. Selectores de Subtipo
    const selectLever = document.getElementById('select-lever-type');
    if (selectLever) {
      selectLever.addEventListener('change', (e) => {
        this.leverType = e.target.value;
        const info = window.MACHINES_DATA.levers[this.leverType];
        this.dP = info.defaultArmP;
        this.dR = info.defaultArmR;
        document.getElementById('range-dp').value = this.dP;
        document.getElementById('lbl-dp').textContent = `${this.dP.toFixed(1)} m`;
        document.getElementById('range-dr').value = this.dR;
        document.getElementById('lbl-dr').textContent = `${this.dR.toFixed(1)} m`;
        this.autoEquilibrium();
      });
    }

    const selectPulley = document.getElementById('select-pulley-type');
    if (selectPulley) {
      selectPulley.addEventListener('change', (e) => {
        this.pulleyType = e.target.value;
        this.updateScene();
        this.updateHUD();
      });
    }

    // 3. Deslizadores Palanca
    const rangeDp = document.getElementById('range-dp');
    if (rangeDp) {
      rangeDp.addEventListener('input', (e) => {
        this.dP = parseFloat(e.target.value);
        document.getElementById('lbl-dp').textContent = `${this.dP.toFixed(1)} m`;
        this.updateScene();
        this.updateHUD();
      });
    }

    const rangeDr = document.getElementById('range-dr');
    if (rangeDr) {
      rangeDr.addEventListener('input', (e) => {
        this.dR = parseFloat(e.target.value);
        document.getElementById('lbl-dr').textContent = `${this.dR.toFixed(1)} m`;
        this.updateScene();
        this.updateHUD();
      });
    }

    const rangeLoadM = document.getElementById('range-load-mass');
    if (rangeLoadM) {
      rangeLoadM.addEventListener('input', (e) => {
        this.loadMass = parseFloat(e.target.value);
        document.getElementById('lbl-load-mass').textContent = `${this.loadMass.toFixed(0)} kg (${(this.loadMass * 9.81).toFixed(0)} N)`;
        this.updateScene();
        this.updateHUD();
      });
    }

    const rangeEffort = document.getElementById('range-effort');
    if (rangeEffort) {
      rangeEffort.addEventListener('input', (e) => {
        this.effortForce = parseFloat(e.target.value);
        document.getElementById('lbl-effort').textContent = `${this.effortForce.toFixed(0)} N`;
        this.updateHUD();
      });
    }

    // 4. Deslizadores Plano Inclinado
    const rangeAngle = document.getElementById('range-angle');
    if (rangeAngle) {
      rangeAngle.addEventListener('input', (e) => {
        this.rampAngle = parseFloat(e.target.value);
        document.getElementById('lbl-angle').textContent = `${this.rampAngle.toFixed(0)}°`;
        this.updateScene();
        this.updateHUD();
      });
    }

    const rangeFriction = document.getElementById('range-friction');
    if (rangeFriction) {
      rangeFriction.addEventListener('input', (e) => {
        this.frictionCoeff = parseFloat(e.target.value);
        document.getElementById('lbl-friction').textContent = this.frictionCoeff.toFixed(2);
        this.updateScene();
        this.updateHUD();
      });
    }

    // 5. Botón Equilibrio Automático
    const btnEquil = document.getElementById('btn-auto-equilibrium');
    if (btnEquil) {
      btnEquil.addEventListener('click', () => this.autoEquilibrium());
    }

    // 6. Centrar Vista
    const btnCenter = document.getElementById('btn-center-view');
    if (btnCenter) {
      btnCenter.addEventListener('click', () => {
        this.camera.position.copy(this.defaultCameraPos);
        this.controls.target.copy(this.defaultTargetPos);
      });
    }
  }

  updateVisibleControls() {
    const secLever = document.getElementById('sec-lever-controls');
    const secPulley = document.getElementById('sec-pulley-controls');
    const secRamp = document.getElementById('sec-ramp-controls');

    if (secLever) secLever.style.display = this.mode === 'palanca' ? 'block' : 'none';
    if (secPulley) secPulley.style.display = this.mode === 'polea' ? 'block' : 'none';
    if (secRamp) secRamp.style.display = this.mode === 'plano_inclinado' ? 'block' : 'none';
  }

  autoEquilibrium() {
    if (this.mode === 'palanca') {
      const R = this.loadMass * 9.81;
      // P = R * (dR / dP)
      this.effortForce = (R * this.dR) / this.dP;
      const rangeEffort = document.getElementById('range-effort');
      if (rangeEffort) rangeEffort.value = this.effortForce;
      document.getElementById('lbl-effort').textContent = `${this.effortForce.toFixed(0)} N`;
    }
    this.updateScene();
    this.updateHUD();
  }

  updateScene() {
    if (this.mode === 'palanca') {
      this.builder.buildLever(this.leverType, this.dP, this.dR, this.loadMass, this.effortForce);
    } else if (this.mode === 'polea') {
      this.builder.buildPulleySystem(this.pulleyType, this.pulleyLoad);
    } else if (this.mode === 'plano_inclinado') {
      this.builder.buildInclinedPlane(this.rampAngle, this.rampMass, this.frictionCoeff);
    }
  }

  updateHUD() {
    let vmi = 1.0;
    let vmr = 1.0;
    let requiredP = 100.0;
    let efficiency = 100.0;

    const R = (this.mode === 'plano_inclinado' ? this.rampMass : this.loadMass) * 9.81;

    if (this.mode === 'palanca') {
      const info = window.MACHINES_DATA.levers[this.leverType];
      vmi = this.dP / this.dR;
      requiredP = R / vmi;
      vmr = R / Math.max(1, this.effortForce);
      efficiency = 100.0; // En palancas ideales no hay rozamiento

      document.getElementById('card-title').textContent = info.name;
      document.getElementById('card-example').textContent = `Ejemplos cotidianos: ${info.example}`;
      document.getElementById('card-desc').textContent = info.description;

      // Torques
      const tauP = this.effortForce * this.dP;
      const tauR = R * this.dR;
      const netTorque = (this.leverType === 'primer_genero') ? (tauP - tauR) : (tauP - tauR);

      document.getElementById('row1-label').textContent = 'Brazo Potencia (dP):';
      document.getElementById('row1-val').textContent = `${this.dP.toFixed(2)} m`;

      document.getElementById('row2-label').textContent = 'Brazo Resistencia (dR):';
      document.getElementById('row2-val').textContent = `${this.dR.toFixed(2)} m`;

      document.getElementById('row3-label').textContent = 'Torque Potencia (τP):';
      document.getElementById('row3-val').textContent = `${tauP.toFixed(1)} N·m`;

      document.getElementById('row4-label').textContent = 'Torque Resistencia (τR):';
      document.getElementById('row4-val').textContent = `${tauR.toFixed(1)} N·m`;

      document.getElementById('row5-label').textContent = 'Estado de Torques:';
      document.getElementById('row5-val').textContent = Math.abs(netTorque) < 5 ? ' EQUILIBRIO ESTÁTICO' : (netTorque > 0 ? ' Potencia domina' : ' Carga domina');

      this.currentNetTorque = netTorque;

    } else if (this.mode === 'polea') {
      const info = window.MACHINES_DATA.pulleys[this.pulleyType];
      vmi = info.vmi;
      // Con pequeña fricción en rodamientos
      efficiency = 100.0 - (this.pulleyFriction * 100 * (vmi - 1));
      requiredP = (R / vmi) * (1 + this.pulleyFriction);
      vmr = R / requiredP;

      document.getElementById('card-title').textContent = info.name;
      document.getElementById('card-example').textContent = `Tramos de soporte: ${info.ropesCount} cuerda(s)`;
      document.getElementById('card-desc').textContent = info.description;

      document.getElementById('row1-label').textContent = 'Carga Total (R):';
      document.getElementById('row1-val').textContent = `${R.toFixed(1)} N`;

      document.getElementById('row2-label').textContent = 'Fuerza Requerida (P):';
      document.getElementById('row2-val').textContent = `${requiredP.toFixed(1)} N`;

      document.getElementById('row3-label').textContent = 'Desplazamiento Cuerda:';
      document.getElementById('row3-val').textContent = `${vmi} × altura carga`;

      document.getElementById('row4-label').textContent = 'Fricción en Ejes:';
      document.getElementById('row4-val').textContent = `${(this.pulleyFriction * 100).toFixed(0)}% disipación`;

      document.getElementById('row5-label').textContent = 'Modelo:';
      document.getElementById('row5-val').textContent = vmi === 1 ? 'Sin multiplicación de fuerza' : `Reduce esfuerzo al ${(100 / vmi).toFixed(0)}%`;

      this.currentNetTorque = 0;

    } else if (this.mode === 'plano_inclinado') {
      const alphaRad = (this.rampAngle * Math.PI) / 180;
      vmi = 1.0 / Math.sin(alphaRad);

      const fIdeal = R * Math.sin(alphaRad);
      const normalForce = R * Math.cos(alphaRad);
      const frictionForce = this.frictionCoeff * normalForce;
      const fReal = fIdeal + frictionForce;

      requiredP = fReal;
      vmr = R / fReal;
      efficiency = (fIdeal / fReal) * 100;

      document.getElementById('card-title').textContent = 'Plano Inclinado (Rampa Mecánica)';
      document.getElementById('card-example').textContent = `Ángulo de elevación: ${this.rampAngle}°`;
      document.getElementById('card-desc').textContent = window.MACHINES_DATA.inclinedPlane.description;

      document.getElementById('row1-label').textContent = 'Componente Paralela (P_ideal):';
      document.getElementById('row1-val').textContent = `${fIdeal.toFixed(1)} N`;

      document.getElementById('row2-label').textContent = 'Fuerza Normal (N):';
      document.getElementById('row2-val').textContent = `${normalForce.toFixed(1)} N`;

      document.getElementById('row3-label').textContent = 'Fuerza de Rozamiento (Fr):';
      document.getElementById('row3-val').textContent = `${frictionForce.toFixed(1)} N (μ=${this.frictionCoeff})`;

      document.getElementById('row4-label').textContent = 'Fuerza Total Requerida:';
      document.getElementById('row4-val').textContent = `${fReal.toFixed(1)} N`;

      document.getElementById('row5-label').textContent = 'Régimen Físico:';
      document.getElementById('row5-val').textContent = this.frictionCoeff === 0 ? ' Modelo Ideal (Sin fricción)' : ' Modelo Real con Rozamiento';

      this.currentNetTorque = 0;
    }

    // Actualizar píldoras del Header
    document.getElementById('hud-vmi').textContent = `${vmi.toFixed(2)}`;
    document.getElementById('hud-vmr').textContent = `${vmr.toFixed(2)}`;
    document.getElementById('hud-eff').textContent = `${efficiency.toFixed(1)}%`;
    document.getElementById('hud-effort').textContent = `${requiredP.toFixed(1)} N`;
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
    this.builder.update(delta, this.currentNetTorque);
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new SimpleMachinesApp();
});

