/**
 * Panel de Indicadores Ácido-Base
 * Muestra el rango de viraje y permite alternar indicadores químicos
 * Desarrollado por JOHJNA para RASTRO
 */

class IndicatorsPanel {
  constructor(containerId, onIndicatorChange) {
    this.container = document.getElementById(containerId);
    this.onIndicatorChange = onIndicatorChange;
    this.currentIndicator = 'universal';
    this.initUI();
  }

  initUI() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="panel-section">
        <h3>Indicador Ácido-Base</h3>
        <div class="indicator-buttons" id="indicator-buttons">
          <button class="btn-indicator active" data-id="universal">Universal (0-14)</button>
          <button class="btn-indicator" data-id="litmus">Tornasol (4.5-8.3)</button>
          <button class="btn-indicator" data-id="phenolphthalein">Fenolftaleína (8.2-10)</button>
          <button class="btn-indicator" data-id="bromothymol_blue">Azul de Bromotimol (6.0-7.6)</button>
        </div>
        <div class="indicator-info" id="indicator-info">
          <div class="info-row">
            <span class="label">Rango activo:</span>
            <span class="value" id="ind-range-val">pH 0 - 14 (Continuo)</span>
          </div>
          <div class="indicator-strip" id="ind-strip">
            <div class="strip-marker" id="ind-marker"></div>
          </div>
          <p class="ind-desc" id="ind-desc">El indicador universal es una mezcla de varios indicadores que produce cambios de color continuos a lo largo de toda la escala de pH.</p>
        </div>
      </div>
    `;

    this.buttons = this.container.querySelectorAll('.btn-indicator');
    this.buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        this.selectIndicator(id);
      });
    });

    this.updateStripGradient();
  }

  selectIndicator(id) {
    this.currentIndicator = id;
    this.buttons.forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-id') === id);
    });

    const ind = PH_DATA.indicators[id];
    document.getElementById('ind-range-val').textContent = ind.range;

    const descriptions = {
      universal: 'El indicador universal es una solución combinada que genera un gradiente continuo desde rojo intenso (pH < 3) pasando por verde (pH 7) hasta violeta (pH > 11).',
      litmus: 'Tornasol: pigmento natural extraído de líquenes. Es rojo en medio ácido (pH < 4.5), púrpura en el rango de viraje y azul en medio alcalino (pH > 8.3).',
      phenolphthalein: 'Fenolftaleína: incolora en medio ácido y neutro (pH < 8.2). En medio básico adquiere un color rosa a fucsia intenso por desprotonación de su anillo quinónico.',
      bromothymol_blue: 'Azul de Bromotimol: indicador ideal para titulación de ácidos y bases fuertes. Amarillo en ácido (pH < 6.0), verde brillante en neutralidad y azul en medio básico.'
    };
    document.getElementById('ind-desc').textContent = descriptions[id] || '';

    this.updateStripGradient();

    if (this.onIndicatorChange) {
      this.onIndicatorChange(id);
    }
  }

  updateStripGradient() {
    const strip = document.getElementById('ind-strip');
    if (!strip) return;

    if (this.currentIndicator === 'universal') {
      strip.style.background = 'linear-gradient(to right, #ef4444 0%, #f97316 25%, #eab308 45%, #22c55e 50%, #06b6d4 65%, #3b82f6 80%, #8b5cf6 100%)';
    } else if (this.currentIndicator === 'litmus') {
      strip.style.background = 'linear-gradient(to right, #dc2626 0%, #dc2626 35%, #9333ea 50%, #2563eb 65%, #2563eb 100%)';
    } else if (this.currentIndicator === 'phenolphthalein') {
      strip.style.background = 'linear-gradient(to right, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.7) 58%, #f43f5e 68%, #e11d48 100%)';
    } else if (this.currentIndicator === 'bromothymol_blue') {
      strip.style.background = 'linear-gradient(to right, #eab308 0%, #eab308 42%, #10b981 50%, #1d4ed8 55%, #1d4ed8 100%)';
    }
  }

  updateMarker(ph) {
    const marker = document.getElementById('ind-marker');
    if (!marker) return;
    const pct = Math.max(0, Math.min(100, (ph / 14) * 100));
    marker.style.left = `${pct}%`;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = IndicatorsPanel;
}
