/**
 * coordinates-controls.js
 * Barra de control geodésico: sliders de latitud y longitud, conversión decimal/DMS,
 * botones de ciudades de referencia mundiales y filtros de hemisferios.
 */

class CoordinatesControls {
  constructor(container, scene) {
    this.container = container;
    this.scene = scene;

    this.render();
    this.bindEvents();
  }

  render() {
    this.container.innerHTML = `
      <div class="coord-controls-card">
        <div class="coord-inputs-row">
          <div class="slider-group">
            <div class="input-head">
              <label for="lat-range"> Latitud ($\phi$):</label>
              <span id="lat-val-display" class="coord-badge lat">0.0000°</span>
            </div>
            <input type="range" id="lat-range" min="-90" max="90" step="0.1" value="0" class="coord-slider">
          </div>

          <div class="slider-group">
            <div class="input-head">
              <label for="lon-range"> Longitud ($\lambda$):</label>
              <span id="lon-val-display" class="coord-badge lon">0.0000°</span>
            </div>
            <input type="range" id="lon-range" min="-180" max="180" step="0.1" value="0" class="coord-slider">
          </div>

          <div class="auto-rotate-box">
            <button id="btn-autorotate" class="ctrl-btn" title="Rotar globo automáticamente"> Rotación</button>
          </div>
        </div>

        <div class="live-readout-banner">
          <div class="readout-item">
            <span class="readout-label">Formato DMS:</span>
            <span id="dms-display" class="readout-value">0° 0' 0.0" N, 0° 0' 0.0" E</span>
          </div>
          <div class="readout-item">
            <span class="readout-label">Hemisferios:</span>
            <span id="hemi-display" class="readout-value">Hemisferio Norte | Hemisferio Oriental</span>
          </div>
          <div class="readout-item">
            <span class="readout-label">Antípoda:</span>
            <span id="anti-display" class="readout-value">0.0000° S, 180.0000° O</span>
          </div>
        </div>

        <div class="presets-row">
          <span class="presets-title">Ciudades y Puntos Clave:</span>
          <div class="preset-chips">
            ${COORDINATES_DATA.referenceCities.map(c => `
              <button class="city-chip" data-lat="${c.lat}" data-lon="${c.lon}" title="${c.highlight}">
                ${c.name.split(' (')[0]}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="hemisphere-filter-row">
          <span class="presets-title">Resaltar Hemisferio:</span>
          <div class="hemi-btn-group">
            <button class="hemi-filter-btn active" data-mode="all"> Global</button>
            <button class="hemi-filter-btn" data-mode="north"> Norte (HN)</button>
            <button class="hemi-filter-btn" data-mode="south"> Sur (HS)</button>
            <button class="hemi-filter-btn" data-mode="east"> Oriental (Este)</button>
            <button class="hemi-filter-btn" data-mode="west"> Occidental (Oeste)</button>
          </div>
        </div>
      </div>
    `;
  }

  bindEvents() {
    const latSlider = this.container.querySelector('#lat-range');
    const lonSlider = this.container.querySelector('#lon-range');
    const latDisplay = this.container.querySelector('#lat-val-display');
    const lonDisplay = this.container.querySelector('#lon-val-display');
    const dmsDisplay = this.container.querySelector('#dms-display');
    const hemiDisplay = this.container.querySelector('#hemi-display');
    const antiDisplay = this.container.querySelector('#anti-display');
    const btnRotate = this.container.querySelector('#btn-autorotate');

    const updateUI = (lat, lon) => {
      latSlider.value = lat;
      lonSlider.value = lon;
      latDisplay.textContent = `${lat >= 0 ? '+' : ''}${lat.toFixed(4)}°`;
      lonDisplay.textContent = `${lon >= 0 ? '+' : ''}${lon.toFixed(4)}°`;

      const dmsLat = decimalToDMS(lat, true);
      const dmsLon = decimalToDMS(lon, false);
      dmsDisplay.textContent = `${dmsLat}, ${dmsLon}`;

      const hemis = getHemispheres(lat, lon);
      hemiDisplay.textContent = hemis.label;

      const anti = calculateAntipode(lat, lon);
      antiDisplay.textContent = `${anti.lat.toFixed(4)}°, ${anti.lon.toFixed(4)}° (${decimalToDMS(anti.lat, true)}, ${decimalToDMS(anti.lon, false)})`;
    };

    latSlider.addEventListener('input', (e) => {
      const lat = parseFloat(e.target.value);
      const lon = parseFloat(lonSlider.value);
      this.scene.setCoordinates(lat, lon);
      updateUI(lat, lon);
    });

    lonSlider.addEventListener('input', (e) => {
      const lat = parseFloat(latSlider.value);
      const lon = parseFloat(e.target.value);
      this.scene.setCoordinates(lat, lon);
      updateUI(lat, lon);
    });

    btnRotate.addEventListener('click', () => {
      this.scene.toggleAutoRotate();
      btnRotate.classList.toggle('active', this.scene.autoRotate);
    });

    // Chips de ciudades
    this.container.querySelectorAll('.city-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        const lat = parseFloat(e.currentTarget.getAttribute('data-lat'));
        const lon = parseFloat(e.currentTarget.getAttribute('data-lon'));
        this.scene.setCoordinates(lat, lon, true);
        updateUI(lat, lon);
      });
    });

    // Filtros de hemisferios
    this.container.querySelectorAll('.hemi-filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.container.querySelectorAll('.hemi-filter-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const mode = e.currentTarget.getAttribute('data-mode');
        this.scene.setHemisphereMode(mode);
      });
    });

    // Callback de la escena cuando el usuario hace clic sobre el globo (Raycasting)
    this.scene.onCoordinatesChange = (lat, lon) => {
      updateUI(lat, lon);
      if (this.onCoordsUpdate) this.onCoordsUpdate(lat, lon);
    };

    updateUI(0.0, 0.0);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CoordinatesControls };
}
