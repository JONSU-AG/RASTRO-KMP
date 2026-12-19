/**
 * Panel Educativo y Científico para la Escala de pH
 * Explicación logarítmica, concentraciones molares, temperatura y accesibilidad TTS
 * Desarrollado por JOHJNA para RASTRO
 */

class EducationPanel {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.currentPh = 7.0;
    this.currentSolution = null;
    this.synth = window.speechSynthesis;
    this.initUI();
  }

  initUI() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="edu-card">
        <div class="card-header">
          <h2>Fundamentos del pH y Equilibrio Iónico</h2>
          <button id="btn-tts" class="btn-tts" title="Escuchar explicación"> Escuchar</button>
        </div>

        <div class="math-box">
          <div class="formula-row">
            <span class="formula">pH = -log₁₀[H₃O⁺]</span>
            <span class="formula">pOH = -log₁₀[OH⁻]</span>
            <span class="formula">pH + pOH = 14.00 (a 25 °C)</span>
          </div>
          <div class="values-grid">
            <div class="value-item">
              <span class="val-label">[H₃O⁺] Hidronio:</span>
              <span class="val-number" id="val-h3o">1.00 × 10⁻⁷ M</span>
            </div>
            <div class="value-item">
              <span class="val-label">[OH⁻] Hidróxido:</span>
              <span class="val-number" id="val-oh">1.00 × 10⁻⁷ M</span>
            </div>
            <div class="value-item">
              <span class="val-label">Carácter Químico:</span>
              <span class="val-badge badge-neutral" id="val-nature">Neutro</span>
            </div>
            <div class="value-item">
              <span class="val-label">Producto Iónico Kw:</span>
              <span class="val-number" id="val-kw">1.00 × 10⁻¹⁴ M²</span>
            </div>
          </div>
        </div>

        <div class="edu-section">
          <h3>Naturaleza Logarítmica</h3>
          <p id="edu-log-desc">
            Cada incremento de 1 unidad en la escala representa un cambio por un factor de <strong>10 veces</strong> en la concentración molar de iones hidronio [H₃O⁺]. Una solución de pH 3 es diez veces más ácida que una de pH 4 y cien veces más ácida que una de pH 5.
          </p>
        </div>

        <div class="edu-section solution-info" id="solution-info-box">
          <h3>Solución Seleccionada</h3>
          <div class="sol-title" id="sol-name">Agua Pura Desionizada</div>
          <p class="sol-desc" id="sol-desc">[H₃O⁺] = [OH⁻] = 1.0 × 10⁻⁷ M a 25 °C.</p>
        </div>

        <div class="edu-section temp-notice">
          <div class="temp-header">
            <strong> Dependencia Térmica de Kw</strong>
          </div>
          <p class="temp-text">
            La neutralidad exacta a pH 7.00 rige <strong>estrictamente a 25 °C</strong>. Como la autoionización del agua (2 H₂O ⇌ H₃O⁺ + OH⁻) es un proceso endotérmico, al aumentar la temperatura a 60 °C Kw se eleva a 9.6 × 10⁻¹⁴, situando el pH neutro en ≈ 6.51. En dicha condición, la concentración de H₃O⁺ y OH⁻ continúa siendo idéntica.
          </p>
        </div>
      </div>
    `;

    const btnTts = document.getElementById('btn-tts');
    if (btnTts) {
      btnTts.addEventListener('click', () => this.speakContent());
    }
  }

  update(ph, solution) {
    this.currentPh = ph;
    this.currentSolution = solution;

    // Calcular concentraciones molares
    const h3oConc = Math.pow(10, -ph);
    const poh = 14.0 - ph;
    const ohConc = Math.pow(10, -poh);

    const valH3o = document.getElementById('val-h3o');
    const valOh = document.getElementById('val-oh');
    const valNature = document.getElementById('val-nature');

    if (valH3o) valH3o.textContent = this.formatScientific(h3oConc) + ' M';
    if (valOh) valOh.textContent = this.formatScientific(ohConc) + ' M';

    if (valNature) {
      if (ph < 6.5) {
        valNature.textContent = ph < 3.0 ? 'Fuertemente Ácido' : 'Ácido';
        valNature.className = 'val-badge badge-acid';
      } else if (ph <= 7.5) {
        valNature.textContent = 'Neutro';
        valNature.className = 'val-badge badge-neutral';
      } else {
        valNature.textContent = ph > 11.5 ? 'Fuertemente Básico' : 'Básico (Alcalino)';
        valNature.className = 'val-badge badge-base';
      }
    }

    // Actualizar datos de solución si coincide o si es personalizada
    const solName = document.getElementById('sol-name');
    const solDesc = document.getElementById('sol-desc');
    if (solution) {
      if (solName) solName.textContent = solution.name + ` (pH ${solution.ph.toFixed(1)})`;
      if (solDesc) solDesc.textContent = solution.desc;
    } else {
      if (solName) solName.textContent = `Solución Ajustada (pH ${ph.toFixed(1)})`;
      if (solDesc) solDesc.textContent = `Concentración de [H₃O⁺] = ${this.formatScientific(h3oConc)} M y [OH⁻] = ${this.formatScientific(ohConc)} M.`;
    }
  }

  formatScientific(val) {
    if (val === 0) return '0.00';
    const exponent = Math.floor(Math.log10(val));
    const mantissa = val / Math.pow(10, exponent);
    return `${mantissa.toFixed(2)} × 10^${exponent}`;
  }

  speakContent() {
    if (!this.synth) return;
    if (this.synth.speaking) {
      this.synth.cancel();
      return;
    }

    const solName = this.currentSolution ? this.currentSolution.name : `solución con pH ${this.currentPh.toFixed(1)}`;
    const text = `Escala de pH. La solución actual es ${solName}. Su valor de pH es de ${this.currentPh.toFixed(1)}. La concentración de iones hidronio es de ${this.formatScientific(Math.pow(10, -this.currentPh))} molar. Recuerda que la escala es logarítmica y una variación de una unidad representa diez veces más o menos concentración de hidronio.`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;
    this.synth.speak(utterance);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EducationPanel;
}
