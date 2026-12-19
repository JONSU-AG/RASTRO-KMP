/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Controlador Principal: Péndulo Simple No Lineal (Física 3D)
 */

class PendulumApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    this.defaultCameraPos = new THREE.Vector3(0, 0.5, 6.5);
    this.defaultTargetPos = new THREE.Vector3(0, 1.0, 0);

    this.isRunning = true;
    this.timeScale = 1.0;

    this.initPhysics();
    this.initThree();
    this.initBuilder();
    this.initControls();
    this.initUIEvents();
    this.updateHUD();
    this.drawChart();

    this.animate();
  }

  initPhysics() {
    this.physics = new PendulumPhysics({
      length: 1.8,
      mass: 1.0,
      gravity: 9.81,
      initialAngle: (35 * Math.PI / 180),
      damping: 0.0
    });
  }

  initThree() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f1d);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.copy(this.defaultCameraPos);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.container.appendChild(this.renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 8, 8);
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.5);
    fillLight.position.set(-6, -4, 4);
    this.scene.add(fillLight);
  }

  initBuilder() {
    this.builder = new PendulumBuilder(this.scene, this.physics);
    this.builder.updateGeometry();
  }

  initControls() {
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.copy(this.defaultTargetPos);
    this.controls.maxDistance = 14;
    this.controls.minDistance = 2.0;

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

    // 2. Paso Único (+0.05s)
    const btnStep = document.getElementById('btn-step');
    if (btnStep) {
      btnStep.addEventListener('click', () => {
        this.isRunning = false;
        if (btnPlay) {
          btnPlay.innerHTML = '▶ <span>Iniciar</span>';
          btnPlay.classList.add('active');
        }
        this.physics.step(0.04);
        this.builder.update();
        this.updateHUD();
        this.drawChart();
      });
    }

    // 3. Reiniciar
    const btnReset = document.getElementById('btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        this.physics.reset();
        this.builder.update();
        this.updateHUD();
        this.drawChart();
      });
    }

    // 4. Cámara Lenta (0.5x vs 1.0x)
    const btnSlow = document.getElementById('btn-slow');
    if (btnSlow) {
      btnSlow.addEventListener('click', () => {
        this.timeScale = this.timeScale === 1.0 ? 0.4 : 1.0;
        btnSlow.innerHTML = this.timeScale < 1.0 ? ' <span>0.4x</span>' : ' <span>1.0x</span>';
      });
    }

    // 5. Sliders de Parámetros Físicos
    const rangeL = document.getElementById('range-length');
    if (rangeL) {
      rangeL.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setLength(val);
        document.getElementById('lbl-length').textContent = `${val.toFixed(2)} m`;
        this.builder.updateGeometry();
        this.updateHUD();
      });
    }

    const rangeM = document.getElementById('range-mass');
    if (rangeM) {
      rangeM.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setMass(val);
        document.getElementById('lbl-mass').textContent = `${val.toFixed(1)} kg`;
        this.builder.updateGeometry();
        this.updateHUD();
      });
    }

    const rangeAngle = document.getElementById('range-angle');
    if (rangeAngle) {
      rangeAngle.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setInitialAngle(val);
        document.getElementById('lbl-angle').textContent = `${val.toFixed(0)}°`;
        this.builder.updateGeometry();
        this.updateHUD();
      });
    }

    const rangeGrav = document.getElementById('range-gravity');
    if (rangeGrav) {
      rangeGrav.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setGravity(val);
        document.getElementById('lbl-gravity').textContent = `${val.toFixed(2)} m/s²`;
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        this.updateHUD();
      });
    }

    const rangeDamp = document.getElementById('range-damping');
    if (rangeDamp) {
      rangeDamp.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setDamping(val);
        document.getElementById('lbl-damping').textContent = val.toFixed(2);
      });
    }

    // 6. Presets de Gravedad
    const presetBtns = document.querySelectorAll('.preset-btn');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        presetBtns.forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const gVal = parseFloat(e.currentTarget.getAttribute('data-g'));
        this.physics.setGravity(gVal);
        if (rangeGrav) rangeGrav.value = gVal;
        document.getElementById('lbl-gravity').textContent = `${gVal.toFixed(2)} m/s²`;
        this.updateHUD();
      });
    });

    // 7. Toggle Vectores
    const toggleVec = document.getElementById('toggle-vectors');
    if (toggleVec) {
      toggleVec.addEventListener('change', (e) => {
        this.builder.showVectors = e.target.checked;
      });
    }
  }

  updateHUD() {
    // Periodos
    const pReal = this.physics.realPeriod;
    const pLin = this.physics.linearPeriod;
    const discPct = this.physics.periodDiscrepancyPct;
    const freq = this.physics.realFrequency;

    document.getElementById('hud-period-real').textContent = `${pReal.toFixed(3)} s`;
    document.getElementById('hud-period-linear').textContent = `${pLin.toFixed(3)} s`;
    document.getElementById('hud-freq').textContent = `${freq.toFixed(3)} Hz`;

    const discElem = document.getElementById('hud-discrepancy');
    if (discElem) {
      discElem.textContent = `Δ +${discPct.toFixed(1)}%`;
      if (discPct > 5.0) {
        discElem.style.borderColor = '#f59e0b';
        discElem.style.color = '#f59e0b';
      } else {
        discElem.style.borderColor = '#10b981';
        discElem.style.color = '#10b981';
      }
    }

    // Energías
    const energies = this.physics.getEnergies();
    document.getElementById('val-ek').textContent = `${energies.Ek.toFixed(2)} J`;
    document.getElementById('val-ep').textContent = `${energies.Ep.toFixed(2)} J`;
    document.getElementById('val-em').textContent = `${energies.Em.toFixed(2)} J`;
    document.getElementById('val-v').textContent = `${energies.v.toFixed(2)} m/s`;
    document.getElementById('val-tension').textContent = `${energies.tension.toFixed(1)} N`;

    // Barras de energía normalizadas respecto al máximo inicial (Em)
    const maxE = Math.max(0.1, energies.Em);
    const pctEk = Math.min(100, (energies.Ek / maxE) * 100);
    const pctEp = Math.min(100, (energies.Ep / maxE) * 100);

    const barEk = document.getElementById('bar-ek');
    if (barEk) barEk.style.width = `${pctEk}%`;
    const barEp = document.getElementById('bar-ep');
    if (barEp) barEp.style.width = `${pctEp}%`;
    const barEm = document.getElementById('bar-em');
    if (barEm) barEm.style.width = `100%`;
  }

  drawChart() {
    const canvas = document.getElementById('oscillation-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.clientWidth;
    const h = canvas.height = canvas.clientHeight;

    ctx.clearRect(0, 0, w, h);

    // Eje central horizontal (θ = 0)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const history = this.physics.history;
    if (history.length < 2) return;

    // Escalar según ángulo inicial máximo
    const maxAngleDeg = Math.max(10, Math.abs(this.physics.theta0 * 180 / Math.PI));
    const stepX = w / (history.length - 1);

    // Trazo de θ(t)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    history.forEach((pt, i) => {
      const x = i * stepX;
      // y = h/2 - (deg / maxDeg) * (h/2 * 0.85)
      const y = (h / 2) - (pt.thetaDeg / maxAngleDeg) * (h / 2 * 0.85);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.drawChart();
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = Math.min(0.1, this.clock.getDelta()) * this.timeScale;

    if (this.isRunning) {
      this.physics.step(delta);
      this.updateHUD();
      this.drawChart();
    }

    this.controls.update();
    this.builder.update();
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.app = new PendulumApp();
});

