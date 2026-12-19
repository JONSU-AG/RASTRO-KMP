/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Controlador Principal: Movimiento Armónico Simple (MAS) - Masa-Resorte 3D
 */

class SHMApp {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.clock = new THREE.Clock();

    this.defaultCameraPos = new THREE.Vector3(0, 1.2, 7.5);
    this.defaultTargetPos = new THREE.Vector3(0, 0.1, 0);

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
    this.physics = new SHMPhysics({
      m: 1.0,
      k: 25.0,
      A: 1.5,
      damping: 0.0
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
    this.builder = new SHMBuilder(this.scene, this.physics);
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

    // 2. Paso Único (+0.04s)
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

    // 4. Cámara Lenta
    const btnSlow = document.getElementById('btn-slow');
    if (btnSlow) {
      btnSlow.addEventListener('click', () => {
        this.timeScale = this.timeScale === 1.0 ? 0.35 : 1.0;
        btnSlow.innerHTML = this.timeScale < 1.0 ? ' <span>0.35x</span>' : ' <span>1.0x</span>';
      });
    }

    // 5. Sliders de Parámetros Físicos
    const rM = document.getElementById('range-m');
    if (rM) {
      rM.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ m: val });
        document.getElementById('lbl-m').textContent = `${val.toFixed(2)} kg`;
        this.updateHUD();
      });
    }

    const rK = document.getElementById('range-k');
    if (rK) {
      rK.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ k: val });
        document.getElementById('lbl-k').textContent = `${val.toFixed(0)} N/m`;
        this.updateHUD();
      });
    }

    const rA = document.getElementById('range-a');
    if (rA) {
      rA.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ A: val });
        document.getElementById('lbl-a').textContent = `${val.toFixed(2)} m`;
        this.builder.updateMarkers();
        this.updateHUD();
      });
    }

    const rDamp = document.getElementById('range-damping');
    if (rDamp) {
      rDamp.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        this.physics.setParams({ damping: val });
        document.getElementById('lbl-damping').textContent = val.toFixed(2);
      });
    }

    // 6. Checkbox Vectores
    const toggleVec = document.getElementById('toggle-vectors');
    if (toggleVec) {
      toggleVec.addEventListener('change', (e) => {
        this.builder.showVectors = e.target.checked;
      });
    }
  }

  updateHUD() {
    const T = this.physics.period;
    const omega = this.physics.omega;
    const f = this.physics.frequency;
    const Em = this.physics.Em_total;

    // Header Pills
    document.getElementById('hud-period').textContent = `${T.toFixed(3)} s`;
    document.getElementById('hud-omega').textContent = `${omega.toFixed(2)} rad/s`;
    document.getElementById('hud-freq').textContent = `${f.toFixed(3)} Hz`;
    document.getElementById('hud-em').textContent = `${Em.toFixed(2)} J`;

    // Indicadores Cinemáticos
    const energies = this.physics.getEnergies();
    document.getElementById('kin-pos').textContent = `${this.physics.x >= 0 ? '+' : ''}${this.physics.x.toFixed(2)} m`;
    document.getElementById('kin-vel').textContent = `${this.physics.v >= 0 ? '+' : ''}${this.physics.v.toFixed(2)} m/s`;
    document.getElementById('kin-acc').textContent = `${this.physics.a >= 0 ? '+' : ''}${this.physics.a.toFixed(2)} m/s²`;
    document.getElementById('kin-force').textContent = `${energies.F_spring >= 0 ? '+' : ''}${energies.F_spring.toFixed(1)} N`;

    // Barras de Energía
    document.getElementById('val-e-pot').textContent = `${energies.Epe.toFixed(2)} J`;
    document.getElementById('val-e-kin').textContent = `${energies.Ek.toFixed(2)} J`;
    document.getElementById('val-e-tot').textContent = `${energies.Em.toFixed(2)} J`;

    const maxE = Math.max(0.1, Em);
    const pctPot = Math.min(100, (energies.Epe / maxE) * 100);
    const pctKin = Math.min(100, (energies.Ek / maxE) * 100);

    const barPot = document.getElementById('bar-pot');
    if (barPot) barPot.style.width = `${pctPot}%`;
    const barKin = document.getElementById('bar-kin');
    if (barKin) barKin.style.width = `${pctKin}%`;
    const barTot = document.getElementById('bar-tot');
    if (barTot) barTot.style.width = `100%`;
  }

  drawChart() {
    const canvas = document.getElementById('shm-waves-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width = canvas.clientWidth;
    const h = canvas.height = canvas.clientHeight;

    ctx.clearRect(0, 0, w, h);

    // Eje central horizontal
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();

    const history = this.physics.history;
    if (history.length < 2) return;

    const maxA = Math.max(0.5, this.physics.A0);
    const maxV = Math.max(0.5, this.physics.vMax);
    const maxAcc = Math.max(0.5, this.physics.aMax);

    const stepX = w / (history.length - 1);

    // 1. Onda de Posición x(t) (Azul/Cyan)
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    history.forEach((pt, i) => {
      const xPix = i * stepX;
      const yPix = (h / 2) - (pt.x / maxA) * (h / 2 * 0.85);
      if (i === 0) ctx.moveTo(xPix, yPix);
      else ctx.lineTo(xPix, yPix);
    });
    ctx.stroke();

    // 2. Onda de Velocidad v(t) (Verde)
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    history.forEach((pt, i) => {
      const xPix = i * stepX;
      const yPix = (h / 2) - (pt.v / maxV) * (h / 2 * 0.85);
      if (i === 0) ctx.moveTo(xPix, yPix);
      else ctx.lineTo(xPix, yPix);
    });
    ctx.stroke();

    // 3. Onda de Aceleración a(t) (Rojo)
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    history.forEach((pt, i) => {
      const xPix = i * stepX;
      const yPix = (h / 2) - (pt.a / maxAcc) * (h / 2 * 0.85);
      if (i === 0) ctx.moveTo(xPix, yPix);
      else ctx.lineTo(xPix, yPix);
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
  window.app = new SHMApp();
});

