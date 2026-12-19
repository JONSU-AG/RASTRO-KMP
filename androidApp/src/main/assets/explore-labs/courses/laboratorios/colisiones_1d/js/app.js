/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Controlador Principal: Colisiones Unidimensionales (1D)
 */

class CollisionApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    this.defaultCameraPos = new THREE.Vector3(0, 1.2, 7.5);
    this.defaultTargetPos = new THREE.Vector3(0, 0.4, 0);

    this.isRunning = true;
    this.timeScale = 1.0;

    this.initPhysics();
    this.initThree();
    this.initBuilder();
    this.initControls();
    this.initUIEvents();
    this.updateHUD();

    this.animate();
  }

  initPhysics() {
    this.physics = new CollisionPhysics({
      m1: 2.0,
      m2: 1.0,
      v1: 3.0,
      v2: -1.5,
      e: 1.0
    });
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
    this.builder = new CollisionBuilder(this.scene, this.physics);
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
    // 1. Play / Pause
    const btnPlay = document.getElementById('btn-play');
    if (btnPlay) {
      btnPlay.addEventListener('click', () => {
        this.isRunning = !this.isRunning;
        btnPlay.innerHTML = this.isRunning ? '⏸ <span>Pausar</span>' : '▶ <span>Iniciar</span>';
        if (this.isRunning) btnPlay.classList.remove('active');
        else btnPlay.classList.add('active');
      });
    }

    // 2. Paso
    const btnStep = document.getElementById('btn-step');
    if (btnStep) {
      btnStep.addEventListener('click', () => {
        this.isRunning = false;
        if (btnPlay) {
          btnPlay.innerHTML = '▶ <span>Iniciar</span>';
          btnPlay.classList.add('active');
        }
        this.physics.step(0.03);
        this.builder.update();
        this.updateHUD();
      });
    }

    // 3. Reiniciar / Repetir experimento
    const btnReset = document.getElementById('btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.physics.reset();
        this.builder.update();
        this.updateHUD();
      });
    }

    // 4. Cámara Lenta (0.4x vs 1.0x)
    const btnSlow = document.getElementById('btn-slow');
    if (btnSlow) {
      btnSlow.addEventListener('click', () => {
        this.timeScale = this.timeScale === 1.0 ? 0.35 : 1.0;
        btnSlow.innerHTML = this.timeScale < 1.0 ? ' <span>0.35x</span>' : ' <span>1.0x</span>';
      });
    }

    // 5. Sliders de Parámetros
    const rM1 = document.getElementById('range-m1');
    if (rM1) {
      rM1.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ m1: val });
        document.getElementById('lbl-m1').textContent = `${val.toFixed(1)} kg`;
        this.builder.updateCartGeometries();
        this.updateHUD();
      });
    }

    const rV1 = document.getElementById('range-v1');
    if (rV1) {
      rV1.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ v1: val });
        document.getElementById('lbl-v1').textContent = `${val >= 0 ? '+' : ''}${val.toFixed(1)} m/s`;
        this.updateHUD();
      });
    }

    const rM2 = document.getElementById('range-m2');
    if (rM2) {
      rM2.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ m2: val });
        document.getElementById('lbl-m2').textContent = `${val.toFixed(1)} kg`;
        this.builder.updateCartGeometries();
        this.updateHUD();
      });
    }

    const rV2 = document.getElementById('range-v2');
    if (rV2) {
      rV2.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ v2: val });
        document.getElementById('lbl-v2').textContent = `${val >= 0 ? '+' : ''}${val.toFixed(1)} m/s`;
        this.updateHUD();
      });
    }

    const rRest = document.getElementById('range-restitution');
    if (rRest) {
      rRest.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ e: val });
        document.getElementById('lbl-restitution').textContent = val.toFixed(2);
        this.updateRestitutionButtons(val);
        this.updateHUD();
      });
    }

    // 6. Botones de Tipo de Choque (Elástica, Parcial, Inelástica)
    const segBtns = document.querySelectorAll('.seg-btn');
    segBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const eVal = parseFloat(e.currentTarget.getAttribute('data-e'));
        segBtns.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');

        this.physics.setParams({ e: eVal });
        if (rRest) rRest.value = eVal;
        document.getElementById('lbl-restitution').textContent = eVal.toFixed(2);
        this.updateHUD();
      });
    });

    // 7. Presets Experimentales
    const presetBtns = document.querySelectorAll('.preset-btn');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        presetBtns.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');

        const type = e.currentTarget.getAttribute('data-preset');
        this.applyPreset(type);
      });
    });
  }

  updateRestitutionButtons(val) {
    const segBtns = document.querySelectorAll('.seg-btn');
    segBtns.forEach(b => {
      const eVal = parseFloat(b.getAttribute('data-e'));
      if (Math.abs(eVal - val) < 0.05) b.classList.add('active');
      else b.classList.remove('active');
    });
  }

  applyPreset(type) {
    if (type === 'equal_mass') {
      this.physics.setParams({ m1: 2.0, v1: 3.0, m2: 2.0, v2: 0.0, e: 1.0 });
    } else if (type === 'heavy_light') {
      this.physics.setParams({ m1: 4.5, v1: 3.0, m2: 1.0, v2: 0.0, e: 1.0 });
    } else if (type === 'light_heavy') {
      this.physics.setParams({ m1: 1.0, v1: 3.0, m2: 4.5, v2: 0.0, e: 1.0 });
    } else if (type === 'perfect_inelastic') {
      this.physics.setParams({ m1: 2.0, v1: 3.0, m2: 2.0, v2: -3.0, e: 0.0 });
    }

    // Sincronizar inputs
    document.getElementById('range-m1').value = this.physics.m1;
    document.getElementById('lbl-m1').textContent = `${this.physics.m1.toFixed(1)} kg`;
    document.getElementById('range-v1').value = this.physics.v1_init;
    document.getElementById('lbl-v1').textContent = `${this.physics.v1_init >= 0 ? '+' : ''}${this.physics.v1_init.toFixed(1)} m/s`;

    document.getElementById('range-m2').value = this.physics.m2;
    document.getElementById('lbl-m2').textContent = `${this.physics.m2.toFixed(1)} kg`;
    document.getElementById('range-v2').value = this.physics.v2_init;
    document.getElementById('lbl-v2').textContent = `${this.physics.v2_init >= 0 ? '+' : ''}${this.physics.v2_init.toFixed(1)} m/s`;

    document.getElementById('range-restitution').value = this.physics.e;
    document.getElementById('lbl-restitution').textContent = this.physics.e.toFixed(2);
    this.updateRestitutionButtons(this.physics.e);

    this.builder.updateCartGeometries();
    this.updateHUD();
  }

  updateHUD() {
    const st = this.physics.getCurrentState();
    const init = this.physics.initialSnapshot;

    // Header Pills
    document.getElementById('hud-p-total').textContent = `${st.pTotal.toFixed(2)} kg·m/s`;
    document.getElementById('hud-ek-total').textContent = `${st.EkTotal.toFixed(2)} J`;

    const badge = document.getElementById('hud-status');
    if (badge) {
      if (st.hasCollided) {
        badge.textContent = st.attached ? ' ACOPLADOS (INELÁSTICO)' : ' POST-COLISIÓN';
        badge.style.borderColor = '#10b981';
        badge.style.color = '#10b981';
      } else {
        badge.textContent = '⏳ APROXIMÁNDOSE';
        badge.style.borderColor = '#38bdf8';
        badge.style.color = '#38bdf8';
      }
    }

    // Tabla de Momento Lineal
    document.getElementById('p-init-c1').textContent = `${init.p1.toFixed(2)}`;
    document.getElementById('p-now-c1').textContent = `${st.p1.toFixed(2)}`;

    document.getElementById('p-init-c2').textContent = `${init.p2.toFixed(2)}`;
    document.getElementById('p-now-c2').textContent = `${st.p2.toFixed(2)}`;

    document.getElementById('p-init-tot').textContent = `${init.pTotal.toFixed(2)}`;
    document.getElementById('p-now-tot').textContent = `${st.pTotal.toFixed(2)}`;

    // Tabla de Energía Cinética
    document.getElementById('ek-init-c1').textContent = `${init.Ek1.toFixed(2)}`;
    document.getElementById('ek-now-c1').textContent = `${st.Ek1.toFixed(2)}`;

    document.getElementById('ek-init-c2').textContent = `${init.Ek2.toFixed(2)}`;
    document.getElementById('ek-now-c2').textContent = `${st.Ek2.toFixed(2)}`;

    document.getElementById('ek-init-tot').textContent = `${init.EkTotal.toFixed(2)}`;
    document.getElementById('ek-now-tot').textContent = `${st.EkTotal.toFixed(2)}`;

    // Pérdida de Energía
    const lossJ = Math.max(0, init.EkTotal - st.EkTotal);
    const lossPct = init.EkTotal > 0 ? (lossJ / init.EkTotal) * 100 : 0;
    document.getElementById('val-ek-loss').textContent = `${lossJ.toFixed(2)} J (-${lossPct.toFixed(1)}%)`;

    const lossBar = document.getElementById('bar-ek-loss');
    if (lossBar) {
      lossBar.style.width = `${Math.min(100, lossPct)}%`;
    }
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

    const delta = Math.min(0.1, this.clock.getDelta()) * this.timeScale;

    if (this.isRunning) {
      this.physics.step(delta);
      this.updateHUD();
    }

    this.controls.update();
    this.builder.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new CollisionApp();
});

