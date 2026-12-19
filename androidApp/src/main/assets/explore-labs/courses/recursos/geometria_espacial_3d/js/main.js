/**
 * Controlador Principal - Geometría Espacial 3D
 * Desarrollado por JOHJNA para RASTRO
 */

let scene, camera, renderer, controls;
let solidBuilder, netCanvas, educationPanel, labelsManager;
let currentShapeId = 'cube';
let currentParams = {};
let autoRotate = false;

window.addEventListener('DOMContentLoaded', () => {
  initScene();
  initComponents();
  initUI();
  selectSolid('cube');
  animate();
});

function initScene() {
  const container = document.getElementById('canvas-container');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0f1d);
  scene.fog = new THREE.FogExp2(0x0a0f1d, 0.03);

  camera = new THREE.PerspectiveCamera(45, document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight, 0.1, 100);
  camera.position.set(0, 3.2, 8.5);

  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setSize(document.getElementById('canvas-container').clientWidth, document.getElementById('canvas-container').clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.maxDistance = 20;
  controls.minDistance = 2;
  controls.target.set(0, 0, 0);

  // Iluminación
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
  keyLight.position.set(6, 10, 8);
  keyLight.castShadow = true;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.5);
  fillLight.position.set(-6, -4, -6);
  scene.add(fillLight);

  // Cuadrícula sutil de base
  const gridHelper = new THREE.GridHelper(16, 16, 0x1e293b, 0x0f172a);
  gridHelper.position.y = -2.2;
  scene.add(gridHelper);

  window.addEventListener('resize', onWindowResize);
}

function initComponents() {
  solidBuilder = new SolidBuilder(scene);
  window.solidBuilder = solidBuilder;

  netCanvas = new NetCanvas('net-canvas');
  window.netCanvas = netCanvas;

  educationPanel = new EducationPanel(GEOMETRY_DATA);
  window.educationPanel = educationPanel;

  const labelsContainer = document.getElementById('labels-layer');
  labelsManager = new LabelsManager(scene, camera, labelsContainer);
  window.labelsManager = labelsManager;
}

function initUI() {
  // Selector de Sólidos
  const solidChips = document.querySelectorAll('.solid-chip');
  solidChips.forEach(chip => {
    chip.addEventListener('click', () => {
      solidChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const shape = chip.dataset.shape;
      selectSolid(shape);
    });
  });

  // Botones de cabecera
  const btnReset = document.getElementById('btn-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      camera.position.set(0, 3.2, 8.5);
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

  const btnWire = document.getElementById('btn-wireframe');
  let wireActive = false;
  if (btnWire) {
    btnWire.addEventListener('click', () => {
      wireActive = !wireActive;
      btnWire.classList.toggle('active', wireActive);
      solidBuilder.solidMaterial.wireframe = wireActive;
    });
  }
}

function selectSolid(shapeId) {
  currentShapeId = shapeId;
  window.currentShapeId = currentShapeId;
  const solidData = GEOMETRY_DATA.solids[shapeId];

  // Inicializar parámetros por defecto
  currentParams = {};
  solidData.params.forEach(p => {
    currentParams[p.id] = p.default;
  });
  window.currentParams = currentParams;

  buildDynamicSliders(solidData.params);
  updateSolid();
}

function buildDynamicSliders(paramsDef) {
  const container = document.getElementById('sliders-container');
  if (!container) return;
  container.innerHTML = '';

  paramsDef.forEach(p => {
    const group = document.createElement('div');
    group.className = 'control-group';
    group.innerHTML = `
      <div class="control-label-row">
        <span class="control-label">${p.name}</span>
        <span class="control-val" id="val-${p.id}">${currentParams[p.id].toFixed(1)} ${p.unit}</span>
      </div>
      <input type="range" id="slider-${p.id}" min="${p.min}" max="${p.max}" step="${p.step}" value="${currentParams[p.id]}">
    `;
    container.appendChild(group);

    const input = group.querySelector(`#slider-${p.id}`);
    input.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      currentParams[p.id] = val;
      document.getElementById(`val-${p.id}`).textContent = `${val.toFixed(1)} ${p.unit}`;
      updateSolid();
    });
  });
}

function updateSolid() {
  const metrics = solidBuilder.buildSolid(currentShapeId, currentParams);
  netCanvas.renderNet(currentShapeId, currentParams);
  educationPanel.setShape(currentShapeId, metrics, currentParams);
  labelsManager.setLabelsForSolid(currentShapeId, currentParams, metrics);

  updateTelemetry(metrics);
}

function updateTelemetry(metrics) {
  const hudV = document.getElementById('hud-volume');
  const hudAT = document.getElementById('hud-at');
  const hudAL = document.getElementById('hud-al');
  const hudAB = document.getElementById('hud-ab');

  if (hudV) hudV.textContent = `${metrics.volume.toFixed(2)} cm³`;
  if (hudAT) hudAT.textContent = `${metrics.areaTotal.toFixed(2)} cm²`;
  if (hudAL) hudAL.textContent = `${metrics.areaLateral.toFixed(2)} cm²`;
  if (hudAB) hudAB.textContent = metrics.areaBase > 0 ? `${metrics.areaBase.toFixed(2)} cm²` : 'N/A';
}

function onWindowResize() {
  camera.aspect = document.getElementById('canvas-container').clientWidth / document.getElementById('canvas-container').clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(document.getElementById('canvas-container').clientWidth, document.getElementById('canvas-container').clientHeight);
}

function animate() {
  requestAnimationFrame(animate);

  if (autoRotate && solidBuilder && solidBuilder.root) {
    solidBuilder.root.rotation.y += 0.008;
  }

  controls.update();
  labelsManager.update();
  renderer.render(scene, camera);
}

window.selectSolid = selectSolid;
window.updateSolid = updateSolid;
