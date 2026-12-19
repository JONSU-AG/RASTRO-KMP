/**
 * seismic-controls.js
 * Barra de control de simulación sísmica: disparo de ruptura,
 * selección de tipos de ondas, fallas geológicas y profundidad focal.
 */

class SeismicControls {
  constructor(container, scene, seismogram) {
    this.container = container;
    this.scene = scene;
    this.seismogram = seismogram;

    this.render();
    this.bindEvents();
  }

  render() {
    this.container.innerHTML = `
      <div class="controls-card">
        <div class="top-actions-row">
          <button id="btn-trigger-quake" class="trigger-btn">
             Disparar Terremoto (Ruptura Sísmica)
          </button>
          <div class="depth-slider-box">
            <label for="depth-range">Profundidad del Hipocentro: <span id="depth-val">28 km</span></label>
            <input type="range" id="depth-range" min="1.0" max="4.5" step="0.1" value="2.8" class="seismic-slider">
          </div>
        </div>

        <div class="selectors-row">
          <div class="selector-group">
            <span class="sel-label">Tipo de Onda Sísmica:</span>
            <div class="wave-btn-group">
              <button class="wave-btn active" data-wave="p_wave"> Ondas P (Compresional)</button>
              <button class="wave-btn" data-wave="s_wave"> Ondas S (Cizalla)</button>
              <button class="wave-btn" data-wave="rayleigh_wave"> Ondas Rayleigh</button>
              <button class="wave-btn" data-wave="love_wave"> Ondas Love</button>
            </div>
          </div>

          <div class="selector-group">
            <span class="sel-label">Mecanismo de Falla Tectónica:</span>
            <div class="fault-btn-group">
              <button class="fault-btn active" data-fault="normal">Falla Normal (Extensión)</button>
              <button class="fault-btn" data-fault="reverse">Falla Inversa (Compresión)</button>
              <button class="fault-btn" data-fault="strike_slip">Falla de Desgarre (Rumbo)</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    const btnTrigger = this.container.querySelector('#btn-trigger-quake');
    const depthRange = this.container.querySelector('#depth-range');
    const depthVal = this.container.querySelector('#depth-val');

    btnTrigger.addEventListener('click', () => {
      this.scene.triggerEarthquake();
      if (this.seismogram) this.seismogram.reset();
    });

    depthRange.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      this.scene.setHypocenterDepth(val);
      depthVal.textContent = `${(val * 10).toFixed(0)} km`;
    });

    // Botones de tipo de onda
    this.container.querySelectorAll('.wave-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.container.querySelectorAll('.wave-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const wave = e.currentTarget.getAttribute('data-wave');
        this.scene.setWaveType(wave);
        if (this.onWaveSelect) this.onWaveSelect(wave);
      });
    });

    // Botones de tipo de falla
    this.container.querySelectorAll('.fault-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.container.querySelectorAll('.fault-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const fault = e.currentTarget.getAttribute('data-fault');
        this.scene.setFaultType(fault);
        if (this.onFaultSelect) this.onFaultSelect(fault);
      });
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SeismicControls };
}
