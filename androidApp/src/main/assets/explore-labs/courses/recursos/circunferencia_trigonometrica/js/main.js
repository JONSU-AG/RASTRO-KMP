/**
 * Controlador Principal - Circunferencia Trigonométrica Unitaria
 * Desarrollado por JOHJNA para RASTRO
 */

let circleCanvas, waveCanvas, educationPanel;
let currentAngleRad = Math.PI / 4; // 45°
let isPlaying = false;
let playSpeed = 0.015; // rad por frame

window.addEventListener('DOMContentLoaded', () => {
  initComponents();
  initUI();
  setAngle(Math.PI / 4);
  startLoop();
});

function initComponents() {
  circleCanvas = new CircleCanvas('circle-canvas', (newRad) => {
    setAngle(newRad);
  });
  window.circleCanvas = circleCanvas;

  waveCanvas = new WaveCanvas('wave-canvas');
  window.waveCanvas = waveCanvas;

  educationPanel = new EducationPanel(TRIG_DATA);
  window.educationPanel = educationPanel;
}

function initUI() {
  const slider = document.getElementById('slider-angle');
  if (slider) {
    slider.addEventListener('input', (e) => {
      const deg = parseFloat(e.target.value);
      setAngle((deg * Math.PI) / 180);
    });
  }

  // Botones de ángulos notables
  const notableBtns = document.querySelectorAll('.btn-notable');
  notableBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const deg = parseFloat(btn.dataset.deg);
      setAngle((deg * Math.PI) / 180);
    });
  });

  // Botón de animación automática
  const btnPlay = document.getElementById('btn-play');
  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      isPlaying = !isPlaying;
      btnPlay.classList.toggle('active', isPlaying);
      btnPlay.innerHTML = isPlaying ? '⏸ Pausar Giro' : '▶ Animar Ángulo';
    });
  }

  // Reset
  const btnReset = document.getElementById('btn-reset');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      setAngle(Math.PI / 4);
    });
  }
}

function setAngle(rad) {
  // Normalizar entre 0 y 2*PI
  currentAngleRad = (rad % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

  const deg = (currentAngleRad * 180) / Math.PI;

  // Actualizar slider
  const slider = document.getElementById('slider-angle');
  if (slider && !circleCanvas.isDragging) {
    slider.value = deg;
  }

  // Determinar cuadrante
  let quadId = 'I';
  if (deg >= 90 && deg < 180) quadId = 'II';
  else if (deg >= 180 && deg < 270) quadId = 'III';
  else if (deg >= 270 && deg < 360) quadId = 'IV';

  // Renderizar canvases
  circleCanvas.setAngle(currentAngleRad);
  waveCanvas.render(currentAngleRad);
  educationPanel.updateCard(deg, currentAngleRad, quadId);

  updateTelemetry(deg, currentAngleRad, quadId);
}

function updateTelemetry(deg, rad, quadId) {
  const sinVal = Math.sin(rad);
  const cosVal = Math.cos(rad);
  const tanVal = Math.abs(cosVal) > 0.0001 ? Math.tan(rad) : (sinVal > 0 ? Infinity : -Infinity);

  document.getElementById('val-deg').textContent = `${deg.toFixed(1)}°`;
  document.getElementById('val-rad').textContent = `${(rad / Math.PI).toFixed(2)}π rad (${rad.toFixed(3)})`;

  document.getElementById('hud-deg').textContent = `${deg.toFixed(1)}° (${(rad / Math.PI).toFixed(2)}π)`;
  document.getElementById('hud-sin').textContent = sinVal.toFixed(4);
  document.getElementById('hud-cos').textContent = cosVal.toFixed(4);
  document.getElementById('hud-tan').textContent = isFinite(tanVal) ? tanVal.toFixed(4) : '±∞ (Indefinido)';
  document.getElementById('hud-quad').textContent = `Cuadrante ${quadId}`;

  // Pitágoras: sin² + cos² = 1
  const pyth = Math.pow(sinVal, 2) + Math.pow(cosVal, 2);
  document.getElementById('hud-pyth').textContent = `${pyth.toFixed(4)} (≡ 1)`;
}

function startLoop() {
  function loop() {
    if (isPlaying) {
      setAngle(currentAngleRad + playSpeed);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

window.setAngle = setAngle;
