/**
 * Controlador Principal - Secciones Cónicas 3D
 * Desarrollado por JOHJNA para RASTRO
 */

let scene, camera, renderer, controls;
let conicBuilder, conicGraph, educationPanel, labelsManager;
let currentBeta = 0;
let currentOffset = 1.8;
let autoRotate = false;

window.addEventListener('DOMContentLoaded', () => {
  initScene();
  initComponents();
  initUI();
  setPreset('circle');
  animate();
});

function initScene() {
  const container = document.getElementById('canvas-container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x090d19);
  scene.fog = new THREE.FogExp2(0x090d19, 0.025);

  camera = new THREE.PerspectiveCamera(45, document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight, 0.1, 100);
  camera.position.set(0, 3.5, 12);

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

  // Iluminación
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
  mainLight.position.set(6, 10, 8);
  scene.add(mainLight);

  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.6);
  fillLight.position.set(-6, -6, -6);
  scene.add(fillLight);

  const gridHelper = new THREE.GridHelper(16, 16, 0x1e293b, 0x0f172a);
  gridHelper.position.y = -4.6;
  scene.add(gridHelper);

  window.addEventListener('resize', onWindowResize);
}

function initComponents() {
  conicBuilder = new ConicBuilder(scene);
  window.conicBuilder = conicBuilder;

  conicGraph = new ConicGraph('conic-canvas');
  window.conicGraph = conicGraph;

  educationPanel = new EducationPanel(CONIC_DATA);
  window.educationPanel = educationPanel;

  const labelsContainer = document.getElementById('labels-layer');
  labelsManager = new LabelsManager(scene, camera, labelsContainer);
  window.labelsManager = labelsManager;
}

function initUI() {
  // Preset chips
  const presetChips = document.querySelectorAll('.conic-chip');
  presetChips.forEach(chip => {
    chip.addEventListener('click', () => {
      presetChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const presetId = chip.dataset.conic;
      setPreset(presetId);
    });
  });

  // Sliders
  const sliderBeta = document.getElementById('slider-beta');
  const sliderOffset = document.getElementById('slider-offset');

  if (sliderBeta) {
    sliderBeta.addEventListener('input', (e) => {
      currentBeta = parseFloat(e.target.value);
      document.getElementById('val-beta').textContent = `${currentBeta.toFixed(0)}°`;
      updateConic();
    });
  }

  if (sliderOffset) {
    sliderOffset.addEventListener('input', (e) => {
      currentOffset = parseFloat(e.target.value);
      document.getElementById('val-offset').textContent = `${currentOffset.toFixed(1)} cm`;
      updateConic();
    });
  }

  // Header buttons
  const btnReset = document.getElementById('btn-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      camera.position.set(0, 3.5, 12);
      controls.target.set(0, 0, 0);
      controls.update();
    });
  }

  const btnRotate = document.getElementById('btn-rotate');
  if (btnRotate) {
    btnRotate.addEventListener('click', () => {
      autoRotate = !autoRotate;
      btnRotate.classList.toggle('active', autoRotate);
      btnRotate.innerHTML = autoRotate ? ' Girando...' : ' Giro Auto';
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
}

function setPreset(presetId) {
  const sliderBeta = document.getElementById('slider-beta');
  const sliderOffset = document.getElementById('slider-offset');

  switch (presetId) {
    case 'circle':
      currentBeta = 0;
      currentOffset = 1.8;
      break;
    case 'ellipse':
      currentBeta = 25;
      currentOffset = 1.8;
      break;
    case 'parabola':
      currentBeta = 60;
      currentOffset = 1.5;
      break;
    case 'hyperbola':
      currentBeta = 90;
      currentOffset = 1.5;
      break;
    case 'degenerate':
      currentBeta = 25;
      currentOffset = 0.0;
      break;
  }

  if (sliderBeta) sliderBeta.value = currentBeta;
  if (sliderOffset) sliderOffset.value = currentOffset;

  document.getElementById('val-beta').textContent = `${currentBeta.toFixed(0)}°`;
  document.getElementById('val-offset').textContent = `${currentOffset.toFixed(1)} cm`;

  updateConic();
}

function updateConic() {
  const classification = conicBuilder.updatePlane(currentBeta, currentOffset);
  conicGraph.render(classification, currentBeta, currentOffset);
  educationPanel.updateCard(classification);
  labelsManager.setLabels(classification, currentBeta, currentOffset);

  updateTelemetry(classification);
}

function updateTelemetry(classification) {
  const hudName = document.getElementById('hud-name');
  const hudEcc = document.getElementById('hud-ecc');
  const hudBeta = document.getElementById('hud-beta');
  const hudOffset = document.getElementById('hud-offset');

  if (hudName) hudName.textContent = classification.name;
  if (hudEcc) hudEcc.textContent = classification.eccentricity;
  if (hudBeta) hudBeta.textContent = `${currentBeta.toFixed(0)}° (Generatriz: 60°)`;
  if (hudOffset) hudOffset.textContent = `${currentOffset.toFixed(1)} cm`;
}

function onWindowResize() {
  camera.aspect = document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(document.getElementById('canvas-container').clientWidth, document.getElementById('canvas-container').clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  if (autoRotate && conicBuilder && conicBuilder.root) {
    conicBuilder.root.rotation.y += 0.007;
  }

  controls.update();
  labelsManager.update();
  renderer.render(scene, camera);
}

window.setPreset = setPreset;
window.updateConic = updateConic;
