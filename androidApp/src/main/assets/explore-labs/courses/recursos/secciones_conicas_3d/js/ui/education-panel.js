/**
 * Panel Educativo de Fórmulas y Condiciones Geométricas de Secciones Cónicas
 * Desarrollado por JOHJNA para RASTRO
 */

class EducationPanel {
  constructor(conicData) {
    this.data = conicData;
    this.card = document.getElementById('education-card');
    this.ttsPlaying = false;
    this.currentConicInfo = null;
    this._bindEvents();
  }

  _bindEvents() {
    const btnTts = document.getElementById('btn-tts');
    if (btnTts) {
      btnTts.addEventListener('click', () => this.toggleTTS());
    }
  }

  updateCard(conicClassification) {
    if (!this.card) return;
    this.currentConicInfo = conicClassification;
    const conicData = this.data.sections[conicClassification.type] || this.data.sections.circle;

    this.card.innerHTML = `
      <div class="card-header">
        <span class="eccentricity-badge">${conicClassification.eccentricity}</span>
        <h3 class="conic-title">${conicClassification.name}</h3>
      </div>
      <div class="geometric-condition">
        <strong>Condición Geométrica:</strong>
        <p>${conicData.geometricCondition}</p>
      </div>

      <div class="formula-group">
        <div class="formula-row">
          <span class="formula-name">Ecuación Canónica:</span>
          <span class="formula-tex">${conicData.canonicalEquation}</span>
        </div>
        <div class="formula-row">
          <span class="formula-name">Ecuación General:</span>
          <span class="formula-tex" style="font-size: 11px;">${conicData.generalEquation}</span>
        </div>
      </div>

      <p class="conic-desc">${conicData.description}</p>

      <div class="elements-box">
        <strong>Elementos Geométricos:</strong>
        <p>${conicData.elements}</p>
      </div>
    `;
  }

  toggleTTS() {
    if (!('speechSynthesis' in window)) {
      alert('Síntesis de voz no disponible.');
      return;
    }

    if (this.ttsPlaying) {
      window.speechSynthesis.cancel();
      this.ttsPlaying = false;
      this._updateTTSButton(false);
      return;
    }

    const info = this.currentConicInfo;
    const conicData = this.data.sections[info.type] || this.data.sections.circle;
    const textToSpeak = `${info.name}. Excentricidad: ${info.eccentricity}. Condición geométrica: ${conicData.geometricCondition}. Descripción: ${conicData.description}. Ecuación canónica: ${conicData.canonicalEquation}`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;

    utterance.onend = () => {
      this.ttsPlaying = false;
      this._updateTTSButton(false);
    };

    utterance.onerror = () => {
      this.ttsPlaying = false;
      this._updateTTSButton(false);
    };

    this.ttsPlaying = true;
    this._updateTTSButton(true);
    window.speechSynthesis.speak(utterance);
  }

  _updateTTSButton(isPlaying) {
    const btn = document.getElementById('btn-tts');
    if (!btn) return;
    btn.innerHTML = isPlaying ? '⏹ Detener audio' : ' Escuchar explicación';
    btn.classList.toggle('active', isPlaying);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EducationPanel;
}
