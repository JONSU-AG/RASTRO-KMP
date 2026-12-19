/**
 * seasons-controls.js
 * Barra de control orbital interactiva: regulador de traslación,
 * selección directa de solsticios/equinoccios, velocidad y modos de visualización.
 */

class SeasonsControls {
  constructor(container, scene) {
    this.container = container;
    this.scene = scene;

    this.render();
    this.bindEvents();
  }

  render() {
    this.container.innerHTML = `
      <div class="controls-card">
        <div class="controls-top-row">
          <div class="orbital-slider-group">
            <div class="slider-header">
              <span class="slider-title"> Posición Orbital (Día del Año):</span>
              <span class="slider-val" id="orbit-deg-display">90° (Solsticio de Junio)</span>
            </div>
            <input type="range" id="orbit-range" min="0" max="360" step="1" value="90" class="orbit-slider">
          </div>

          <div class="playback-controls">
            <button id="btn-play" class="ctrl-btn primary" title="Reproducir / Pausar traslación">⏸ Pausar</button>
            <div class="speed-selector">
              <label>Velocidad:</label>
              <select id="select-speed" class="ctrl-select">
                <option value="0.002">Lenta (0.5x)</option>
                <option value="0.004" selected>Normal (1.0x)</option>
                <option value="0.009">Rápida (2.2x)</option>
              </select>
            </div>
          </div>
        </div>

        <div class="cardinal-buttons-row">
          <button class="cardinal-btn active" data-angle="90"> Solsticio Junio (~21 Jun)</button>
          <button class="cardinal-btn" data-angle="180"> Equinoccio Sept (~23 Sep)</button>
          <button class="cardinal-btn" data-angle="270"> Solsticio Diciembre (~21 Dic)</button>
          <button class="cardinal-btn" data-angle="0"> Equinoccio Marzo (~21 Mar)</button>
        </div>

        <div class="view-and-toggles-row">
          <div class="view-mode-buttons">
            <button class="view-btn active" data-mode="heliocentric"> Vista Heliosférica Global</button>
            <button class="view-btn" data-mode="earthFocus"> Enfoque en la Tierra</button>
          </div>

          <div class="toggles-group">
            <label class="toggle-item"><input type="checkbox" id="chk-axis" checked> Eje 23.44°</label>
            <label class="toggle-item"><input type="checkbox" id="chk-rings" checked> Trópicos y Polares</label>
            <label class="toggle-item"><input type="checkbox" id="chk-rays" checked> Rayos Solares</label>
            <label class="toggle-item"><input type="checkbox" id="chk-ecliptic" checked> Eclíptica</label>
          </div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    const slider = this.container.querySelector('#orbit-range');
    const degDisplay = this.container.querySelector('#orbit-deg-display');
    const btnPlay = this.container.querySelector('#btn-play');
    const selectSpeed = this.container.querySelector('#select-speed');

    // Deslizador orbital
    slider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.scene.setOrbitAngle(val);
      degDisplay.textContent = `${val.toFixed(0)}°`;
      this.updateActiveCardinalBtn(val);
      if (this.onAngleChange) this.onAngleChange(val);
    });

    // Play/Pause
    btnPlay.addEventListener('click', () => {
      this.scene.togglePlay();
      btnPlay.textContent = this.scene.isPlaying ? '⏸ Pausar' : '▶ Reanudar';
      btnPlay.classList.toggle('primary', this.scene.isPlaying);
    });

    // Velocidad
    selectSpeed.addEventListener('change', (e) => {
      this.scene.setSpeed(parseFloat(e.target.value));
    });

    // Botones cardinales
    this.container.querySelectorAll('.cardinal-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const angle = parseFloat(e.currentTarget.getAttribute('data-angle'));
        slider.value = angle;
        this.scene.setOrbitAngle(angle);
        degDisplay.textContent = `${angle}° (${e.currentTarget.textContent.split(' ')[1]} ${e.currentTarget.textContent.split(' ')[2] || ''})`;
        this.updateActiveCardinalBtn(angle);
        if (this.onAngleChange) this.onAngleChange(angle);
      });
    });

    // Modo de vista
    this.container.querySelectorAll('.view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.container.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const mode = e.currentTarget.getAttribute('data-mode');
        this.scene.setViewMode(mode);
      });
    });

    // Toggles de capas 3D
    const chkAxis = this.container.querySelector('#chk-axis');
    const chkRings = this.container.querySelector('#chk-rings');
    const chkRays = this.container.querySelector('#chk-rays');
    const chkEcliptic = this.container.querySelector('#chk-ecliptic');

    const updateToggles = () => {
      this.scene.toggleElements({
        axis: chkAxis.checked,
        rings: chkRings.checked,
        rays: chkRays.checked,
        ecliptic: chkEcliptic.checked
      });
    };

    chkAxis.addEventListener('change', updateToggles);
    chkRings.addEventListener('change', updateToggles);
    chkRays.addEventListener('change', updateToggles);
    chkEcliptic.addEventListener('change', updateToggles);

    // Conectar callback de la escena para actualizar el slider cuando se traslada en animación
    this.scene.onOrbitUpdate = (deg) => {
      slider.value = deg;
      degDisplay.textContent = `${deg.toFixed(0)}°`;
      this.updateActiveCardinalBtn(deg);
      if (this.onAngleChange) this.onAngleChange(deg);
    };
  }

  updateActiveCardinalBtn(currentAngle) {
    this.container.querySelectorAll('.cardinal-btn').forEach(btn => {
      const angle = parseFloat(btn.getAttribute('data-angle'));
      const diff = Math.min(Math.abs(currentAngle - angle), Math.abs(currentAngle - angle + 360), Math.abs(currentAngle - angle - 360));
      if (diff < 12) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SeasonsControls };
}
