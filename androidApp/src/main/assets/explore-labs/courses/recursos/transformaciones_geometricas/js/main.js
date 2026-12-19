/**
 * Controlador Principal - Transformaciones Geométricas
 * Desarrollado por JOHJNA para RASTRO
 */

let cartesianCanvas, educationPanel;
let currentTransformType = 'translation';
let currentParams = { tx: 3, ty: 2 };

window.addEventListener('DOMContentLoaded', () => {
  initComponents();
  initUI();
  setTransform('translation');
});

function initComponents() {
  cartesianCanvas = new CartesianCanvas('cartesian-canvas', () => {
    updateTransformation();
  });
  window.cartesianCanvas = cartesianCanvas;

  educationPanel = new EducationPanel(TRANSFORM_DATA);
  window.educationPanel = educationPanel;
}

function initUI() {
  // Selector de Transformaciones
  const transformChips = document.querySelectorAll('.trans-chip');
  transformChips.forEach(chip => {
    chip.addEventListener('click', () => {
      transformChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const type = chip.dataset.trans;
      setTransform(type);
    });
  });

  // Selector de Figuras
  const selectFigure = document.getElementById('select-figure');
  if (selectFigure) {
    selectFigure.addEventListener('change', (e) => {
      const fig = TRANSFORM_DATA.defaultFigures[e.target.value];
      if (fig) {
        cartesianCanvas.setVertices(fig.vertices);
        updateTransformation();
      }
    });
  }

  // 1. Controles de Traslación
  const sliderTx = document.getElementById('slider-tx');
  const sliderTy = document.getElementById('slider-ty');

  if (sliderTx) {
    sliderTx.addEventListener('input', (e) => {
      currentParams.tx = parseFloat(e.target.value);
      document.getElementById('val-tx').textContent = currentParams.tx.toFixed(1);
      updateTransformation();
    });
  }
  if (sliderTy) {
    sliderTy.addEventListener('input', (e) => {
      currentParams.ty = parseFloat(e.target.value);
      document.getElementById('val-ty').textContent = currentParams.ty.toFixed(1);
      updateTransformation();
    });
  }

  // 2. Controles de Rotación
  const sliderAngle = document.getElementById('slider-angle');
  const sliderRotCx = document.getElementById('slider-rot-cx');
  const sliderRotCy = document.getElementById('slider-rot-cy');

  if (sliderAngle) {
    sliderAngle.addEventListener('input', (e) => {
      currentParams.angle = parseFloat(e.target.value);
      document.getElementById('val-angle').textContent = `${currentParams.angle.toFixed(0)}°`;
      updateTransformation();
    });
  }
  if (sliderRotCx) {
    sliderRotCx.addEventListener('input', (e) => {
      currentParams.cx = parseFloat(e.target.value);
      document.getElementById('val-rot-cx').textContent = currentParams.cx.toFixed(1);
      updateTransformation();
    });
  }
  if (sliderRotCy) {
    sliderRotCy.addEventListener('input', (e) => {
      currentParams.cy = parseFloat(e.target.value);
      document.getElementById('val-rot-cy').textContent = currentParams.cy.toFixed(1);
      updateTransformation();
    });
  }

  // 3. Controles de Reflexión
  const selectAxis = document.getElementById('select-axis');
  if (selectAxis) {
    selectAxis.addEventListener('change', (e) => {
      currentParams.axis = e.target.value;
      updateTransformation();
    });
  }

  // 4. Controles de Homotecia
  const sliderK = document.getElementById('slider-k');
  const sliderHomCx = document.getElementById('slider-hom-cx');
  const sliderHomCy = document.getElementById('slider-hom-cy');

  if (sliderK) {
    sliderK.addEventListener('input', (e) => {
      let val = parseFloat(e.target.value);
      if (Math.abs(val) < 0.1) val = val < 0 ? -0.2 : 0.2; // Evitar k = 0
      currentParams.k = val;
      document.getElementById('val-k').textContent = currentParams.k.toFixed(1);
      updateTransformation();
    });
  }
  if (sliderHomCx) {
    sliderHomCx.addEventListener('input', (e) => {
      currentParams.cx = parseFloat(e.target.value);
      document.getElementById('val-hom-cx').textContent = currentParams.cx.toFixed(1);
      updateTransformation();
    });
  }
  if (sliderHomCy) {
    sliderHomCy.addEventListener('input', (e) => {
      currentParams.cy = parseFloat(e.target.value);
      document.getElementById('val-hom-cy').textContent = currentParams.cy.toFixed(1);
      updateTransformation();
    });
  }

  // 5. Controles de Composición
  const sliderCompTx = document.getElementById('slider-comp-tx');
  const sliderCompTy = document.getElementById('slider-comp-ty');
  const sliderCompAngle = document.getElementById('slider-comp-angle');

  if (sliderCompTx) {
    sliderCompTx.addEventListener('input', (e) => {
      currentParams.tx = parseFloat(e.target.value);
      document.getElementById('val-comp-tx').textContent = currentParams.tx.toFixed(1);
      updateTransformation();
    });
  }
  if (sliderCompTy) {
    sliderCompTy.addEventListener('input', (e) => {
      currentParams.ty = parseFloat(e.target.value);
      document.getElementById('val-comp-ty').textContent = currentParams.ty.toFixed(1);
      updateTransformation();
    });
  }
  if (sliderCompAngle) {
    sliderCompAngle.addEventListener('input', (e) => {
      currentParams.angle = parseFloat(e.target.value);
      document.getElementById('val-comp-angle').textContent = `${currentParams.angle.toFixed(0)}°`;
      updateTransformation();
    });
  }

  // Reset
  const btnReset = document.getElementById('btn-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      cartesianCanvas.setVertices(TRANSFORM_DATA.defaultFigures.triangle.vertices);
      setTransform('translation');
    });
  }
}

function setTransform(type) {
  currentTransformType = type;

  // Restablecer parámetros por defecto según tipo
  if (type === 'translation') {
    currentParams = { tx: 3, ty: 2 };
  } else if (type === 'rotation') {
    currentParams = { angle: 90, cx: 0, cy: 0 };
  } else if (type === 'reflection') {
    currentParams = { axis: 'y_axis' };
  } else if (type === 'homothety') {
    currentParams = { k: 1.5, cx: 0, cy: 0 };
  } else if (type === 'composition') {
    currentParams = { tx: 2, ty: 1, angle: 45 };
  }

  showRelevantControls(type);
  updateTransformation();
}

function showRelevantControls(type) {
  const allGroups = document.querySelectorAll('.controls-subgroup');
  allGroups.forEach(g => g.style.display = 'none');

  const activeGroup = document.getElementById(`controls-${type}`);
  if (activeGroup) activeGroup.style.display = 'block';
}

function updateTransformation() {
  const transformObj = {
    type: currentTransformType,
    params: { ...currentParams }
  };

  cartesianCanvas.setTransformation(transformObj);
  educationPanel.update(transformObj, cartesianCanvas.originalVertices, cartesianCanvas.transformedVertices);
}

window.setTransform = setTransform;
window.updateTransformation = updateTransformation;
