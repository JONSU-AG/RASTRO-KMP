/**
 * Controlador Principal - Simulación 3D de Gases Ideales
 * Desarrollado por JOHJNA para RASTRO
 */

let scene, camera, renderer, controls;
let gasSim, gasGraph, educationPanel, labelsManager;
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
  scene.background = new THREE.Color(0x090d16);
  scene.fog = new THREE.FogExp2(0x090d16, 0.025);

  camera = new THREE.PerspectiveCamera(45, document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight, 0.1, 100);
  camera.position.set(0, 4.5, 12);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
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
  controls.target.set(0, 2.5, 0);

  clock = new THREE.Clock();

  // Iluminación
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
  mainLight.position.set(6, 12, 8);
  mainLight.castShadow = true;
  scene.add(mainLight);

  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.5);
  fillLight.position.set(-8, 4, -6);
  scene.add(fillLight);

  // Cuadrícula en el suelo
  const gridHelper = new THREE.GridHelper(20, 20, 0x1e293b, 0x0f172a);
  gridHelper.position.y = -0.01;
  scene.add(gridHelper);

  window.addEventListener('resize', onWindowResize);
}

function initSimulation() {
  gasSim = new GasSimulation(scene);
  window.gasSim = gasSim;
  gasGraph = new GasGraph('thermo-canvas');
  window.gasGraph = gasGraph;
  educationPanel = new EducationPanel(GAS_DATA);
  window.educationPanel = educationPanel;

  const labelsContainer = document.getElementById('labels-layer');
  labelsManager = new LabelsManager(scene, camera, labelsContainer);
  window.labelsManager = labelsManager;

  // Etiquetas 3D
  labelsManager.addLabel('Pistón Móvil', new THREE.Vector3(0, gasSim.pistonHeight + 0.4, 0), 'Varía el Volumen (V)');
  labelsManager.addLabel('Manómetro', new THREE.Vector3(2.4, 2.8, 0), 'Mide Presión (P)');
  labelsManager.addLabel('Termómetro', new THREE.Vector3(-2.4, 2.2, 0), 'Mide Temperatura (T)');
  labelsManager.addLabel('Partículas Cinéticas', new THREE.Vector3(0, 1.0, 0), 'Colisiones elásticas ideales');

  educationPanel.updateCard();
}

function initUI() {
  const sliderT = document.getElementById('slider-temp');
  const sliderV = document.getElementById('slider-vol');
  const sliderN = document.getElementById('slider-moles');

  const valT = document.getElementById('val-temp');
  const valV = document.getElementById('val-vol');
  const valN = document.getElementById('val-moles');

  // Sliders
  if (sliderT) {
    sliderT.addEventListener('input', (e) => {
      const t = parseFloat(e.target.value);
      valT.textContent = `${t} K (${(t - 273.15).toFixed(0)} °C)`;
      gasSim.setTemperature(t);
      updateTelemetry();
    });
  }

  if (sliderV) {
    sliderV.addEventListener('input', (e) => {
      const v = parseFloat(e.target.value);
      valV.textContent = `${v.toFixed(1)} L`;
      gasSim.setVolume(v);
      updateTelemetry();
    });
  }

  if (sliderN) {
    sliderN.addEventListener('input', (e) => {
      const n = parseFloat(e.target.value);
      valN.textContent = `${n.toFixed(2)} mol`;
      gasSim.setMoles(n);
      updateTelemetry();
    });
  }

  // Chips de modos de ley
  const modeChips = document.querySelectorAll('.mode-chip');
  modeChips.forEach(chip => {
    chip.addEventListener('click', () => {
      modeChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const mode = chip.dataset.mode;
      gasSim.setConstraintMode(mode);
      educationPanel.setMode(mode);

      // Deshabilitar sliders según restricciones
      applyModeRestrictions(mode);
      updateTelemetry();
    });
  });

  // Botones de barra superior
  const btnReset = document.getElementById('btn-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      camera.position.set(0, 4.5, 12);
      controls.target.set(0, 2.5, 0);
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

  updateTelemetry();
}

function applyModeRestrictions(mode) {
  const sliderT = document.getElementById('slider-temp');
  const sliderV = document.getElementById('slider-vol');
  const sliderN = document.getElementById('slider-moles');

  const containerT = document.getElementById('control-group-t');
  const containerV = document.getElementById('control-group-v');
  const containerN = document.getElementById('control-group-n');

  if (!sliderT || !sliderV || !sliderN) return;

  // Reset de estados
  sliderT.disabled = false;
  sliderV.disabled = false;
  sliderN.disabled = false;
  containerT.classList.remove('locked');
  containerV.classList.remove('locked');
  containerN.classList.remove('locked');

  if (mode === 'boyle') {
    // T constante
    sliderT.disabled = true;
    containerT.classList.add('locked');
  } else if (mode === 'charles') {
    // P constante -> V se calcula automáticamente a partir de T
    sliderV.disabled = true;
    containerV.classList.add('locked');
  } else if (mode === 'gay_lussac') {
    // V constante
    sliderV.disabled = true;
    containerV.classList.add('locked');
  }
}

function updateTelemetry() {
  const state = gasSim.getThermodynamicState();

  const hudP = document.getElementById('hud-p');
  const hudV = document.getElementById('hud-v');
  const hudT = document.getElementById('hud-t');
  const hudN = document.getElementById('hud-n');
  const hudVrms = document.getElementById('hud-vrms');

  if (hudP) hudP.textContent = `${state.P.toFixed(2)} atm (${(state.P * 101.325).toFixed(1)} kPa)`;
  if (hudV) hudV.textContent = `${state.V.toFixed(1)} L`;
  if (hudT) hudT.textContent = `${state.T.toFixed(0)} K (${(state.T - 273.15).toFixed(0)} °C)`;
  if (hudN) hudN.textContent = `${state.n.toFixed(2)} mol`;
  if (hudVrms) hudVrms.textContent = `${(state.vrms * 135).toFixed(0)} m/s`;

  // Sincronizar posición de etiqueta del pistón con su altura actual
  labelsManager.updateLabelPosition(0, new THREE.Vector3(0, gasSim.pistonHeight + 0.4, 0));

  // Renderizar gráfico
  gasGraph.render(state);
}

function onWindowResize() {
  camera.aspect = document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(document.getElementById('canvas-container').clientWidth, document.getElementById('canvas-container').clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.1);

  if (!isPaused) {
    gasSim.update(delta);
  }

  controls.update();
  labelsManager.update();
  renderer.render(scene, camera);
}

// Export para testing CDP
window.gasSim = gasSim;
window.updateTelemetry = updateTelemetry;
