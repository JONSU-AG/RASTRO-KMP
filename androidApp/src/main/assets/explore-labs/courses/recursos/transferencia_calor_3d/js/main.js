/**
 * Controlador Principal - Simulación 3D de Transferencia de Calor
 * Desarrollado por JOHJNA para RASTRO
 */

let scene, camera, renderer, controls;
let heatBuilder, educationPanel, labelsManager;
let clock;
let isPaused = false;

window.addEventListener('DOMContentLoaded', () => {
  initScene();
  initSimulation();
  initUI();
  animate();
});

function initScene() {
  const container = document.getElementById('canvas-container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1120);
  scene.fog = new THREE.FogExp2(0x0b1120, 0.025);

  camera = new THREE.PerspectiveCamera(45, document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight, 0.1, 100);
  camera.position.set(0, 3.5, 11);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(document.getElementById('canvas-container').clientWidth, document.getElementById('canvas-container').clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxDistance = 25;
  controls.minDistance = 3;
  controls.target.set(0, 0, 0);

  clock = new THREE.Clock();

  // Iluminación
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
  mainLight.position.set(5, 10, 8);
  scene.add(mainLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
  rimLight.position.set(-6, -4, -6);
  scene.add(rimLight);

  const gridHelper = new THREE.GridHelper(18, 18, 0x1e293b, 0x0f172a);
  gridHelper.position.y = -2.2;
  scene.add(gridHelper);

  window.addEventListener('resize', onWindowResize);
}

function initSimulation() {
  heatBuilder = new HeatBuilder(scene);
  window.heatBuilder = heatBuilder;

  educationPanel = new EducationPanel(HEAT_DATA);
  window.educationPanel = educationPanel;

  const labelsContainer = document.getElementById('labels-layer');
  labelsManager = new LabelsManager(scene, camera, labelsContainer);
  window.labelsManager = labelsManager;

  labelsManager.setLabelsForMode('conduction', heatBuilder);
  educationPanel.updateCard();
}

function initUI() {
  // Selector de mecanismos
  const modeChips = document.querySelectorAll('.mode-chip');
  modeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      modeChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const mode = chip.dataset.mode;
      heatBuilder.setMode(mode);
      educationPanel.setMode(mode);
      labelsManager.setLabelsForMode(mode, heatBuilder);

      showRelevantControls(mode);
      updateTelemetry();
    });
  });

  // Controles de Conducción
  const sliderT1 = document.getElementById('slider-t1');
  const sliderT2 = document.getElementById('slider-t2');
  const matSelect = document.getElementById('select-cond-mat');
  const btnSwap = document.getElementById('btn-swap-t');

  if (sliderT1) {
    sliderT1.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      document.getElementById('val-t1').textContent = `${val} K (${(val - 273.15).toFixed(0)} °C)`;
      heatBuilder.setConductionParams(val, undefined, undefined);
      labelsManager.setLabelsForMode('conduction', heatBuilder);
      updateTelemetry();
    });
  }

  if (sliderT2) {
    sliderT2.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      document.getElementById('val-t2').textContent = `${val} K (${(val - 273.15).toFixed(0)} °C)`;
      heatBuilder.setConductionParams(undefined, val, undefined);
      labelsManager.setLabelsForMode('conduction', heatBuilder);
      updateTelemetry();
    });
  }

  if (matSelect) {
    matSelect.addEventListener('change', (e) => {
      heatBuilder.setConductionParams(undefined, undefined, e.target.value);
      updateTelemetry();
    });
  }

  if (btnSwap) {
    btnSwap.addEventListener('click', () => {
      const t1 = heatBuilder.condParams.T1;
      const t2 = heatBuilder.condParams.T2;
      sliderT1.value = t2;
      sliderT2.value = t1;
      document.getElementById('val-t1').textContent = `${t2} K (${(t2 - 273.15).toFixed(0)} °C)`;
      document.getElementById('val-t2').textContent = `${t1} K (${(t1 - 273.15).toFixed(0)} °C)`;
      heatBuilder.setConductionParams(t2, t1, undefined);
      labelsManager.setLabelsForMode('conduction', heatBuilder);
      updateTelemetry();
    });
  }

  // Controles de Convección
  const sliderTsource = document.getElementById('slider-conv-source');
  const sliderTfluid = document.getElementById('slider-conv-fluid');

  if (sliderTsource) {
    sliderTsource.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      document.getElementById('val-conv-source').textContent = `${val} K (${(val - 273.15).toFixed(0)} °C)`;
      heatBuilder.setConvectionParams(val, undefined);
      labelsManager.setLabelsForMode('convection', heatBuilder);
      updateTelemetry();
    });
  }

  if (sliderTfluid) {
    sliderTfluid.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      document.getElementById('val-conv-fluid').textContent = `${val} K (${(val - 273.15).toFixed(0)} °C)`;
      heatBuilder.setConvectionParams(undefined, val);
      labelsManager.setLabelsForMode('convection', heatBuilder);
      updateTelemetry();
    });
  }

  // Controles de Radiación
  const sliderTemitter = document.getElementById('slider-rad-emitter');
  const selectEps = document.getElementById('select-rad-eps');

  if (sliderTemitter) {
    sliderTemitter.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      document.getElementById('val-rad-emitter').textContent = `${val} K (${(val - 273.15).toFixed(0)} °C)`;
      heatBuilder.setRadiationParams(val, undefined);
      labelsManager.setLabelsForMode('radiation', heatBuilder);
      updateTelemetry();
    });
  }

  if (selectEps) {
    selectEps.addEventListener('change', (e) => {
      const eps = parseFloat(e.target.value);
      heatBuilder.setRadiationParams(undefined, eps);
      updateTelemetry();
    });
  }

  // Botones de cabecera
  const btnReset = document.getElementById('btn-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      camera.position.set(0, 3.5, 11);
      controls.target.set(0, 0, 0);
      controls.update();
    });
  }

  const btnPause = document.getElementById('btn-pause');
  if (btnPause) {
    btnPause.addEventListener('click', () => {
      isPaused = !isPaused;
      btnPause.innerHTML = isPaused ? '▶ Reanudar' : '⏸ Pausar';
      btnPause.classList.toggle('active', isPaused);
    });
  }

  const btnLabels = document.getElementById('btn-toggle-labels');
  let labelsActive = true;
  if (btnLabels) {
    btnLabels.addEventListener('click', () => {
      labelsActive = !labelsActive;
      labelsManager.toggleVisibility(labelsActive);
      btnLabels.classList.toggle('active', labelsActive);
    });
  }

  showRelevantControls('conduction');
  updateTelemetry();
}

function showRelevantControls(mode) {
  const condControls = document.getElementById('conduction-controls');
  const convControls = document.getElementById('convection-controls');
  const radControls = document.getElementById('radiation-controls');

  if (condControls) condControls.style.display = (mode === 'conduction') ? 'block' : 'none';
  if (convControls) convControls.style.display = (mode === 'convection') ? 'block' : 'none';
  if (radControls) radControls.style.display = (mode === 'radiation') ? 'block' : 'none';
}

function updateTelemetry() {
  const rates = heatBuilder.calculateHeatRates();
  const currentMode = heatBuilder.currentMode;
  const currentRate = rates[currentMode];

  const hudQdot = document.getElementById('hud-qdot');
  const hudDeltaT = document.getElementById('hud-deltat');
  const hudDir = document.getElementById('hud-direction');
  const hudLaw = document.getElementById('hud-law');

  if (hudQdot) {
    if (currentRate.Qdot >= 1000) {
      hudQdot.textContent = `${(currentRate.Qdot / 1000).toFixed(2)} kW`;
    } else {
      hudQdot.textContent = `${currentRate.Qdot.toFixed(1)} W`;
    }
  }

  if (hudDeltaT) hudDeltaT.textContent = `${currentRate.deltaT.toFixed(1)} K (${currentRate.deltaT.toFixed(1)} °C)`;
  if (hudDir) hudDir.textContent = currentRate.direction;
  if (hudLaw) {
    if (currentMode === 'conduction') hudLaw.textContent = 'Ley de Fourier';
    else if (currentMode === 'convection') hudLaw.textContent = 'Ley de Newton';
    else hudLaw.textContent = 'Stefan-Boltzmann';
  }
}

function onWindowResize() {
  camera.aspect = document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(document.getElementById('canvas-container').clientWidth, document.getElementById('canvas-container').clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1);
  const time = clock.getElapsedTime();

  if (!isPaused) {
    heatBuilder.update(delta, time);
  }

  controls.update();
  labelsManager.update();
  renderer.render(scene, camera);
}

window.updateTelemetry = updateTelemetry;
