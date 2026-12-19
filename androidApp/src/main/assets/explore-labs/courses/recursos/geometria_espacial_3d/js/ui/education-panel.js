/**
 * Panel Educativo de Fórmulas y Cálculos de Geometría Espacial
 * Desarrollado por JOHJNA para RASTRO
 */

class EducationPanel {
  constructor(geometryData) {
    this.data = geometryData;
    this.currentShapeId = 'cube';
    this.card = document.getElementById('education-card');
    this.ttsPlaying = false;
    this._bindEvents();
  }

  _bindEvents() {
    const btnTts = document.getElementById('btn-tts');
    if (btnTts) {
      btnTts.addEventListener('click', () => this.toggleTTS());
    }
  }

  setShape(shapeId, metrics, params) {
    this.currentShapeId = shapeId;
    this.updateCard(metrics, params);
  }

  updateCard(metrics, params) {
    if (!this.card) return;
    const solid = this.data.solids[this.currentShapeId];

    this.card.innerHTML = `
      <div class="card-header">
        <span class="solid-category">${solid.category}</span>
        <h3 class="solid-title">${solid.name}</h3>
      </div>
      <p class="solid-desc">${solid.description}</p>

      <div class="formula-group">
        <div class="formula-row">
          <span class="formula-name">Volumen (V):</span>
          <span class="formula-tex">${solid.formulaV}</span>
        </div>
        <div class="formula-row">
          <span class="formula-name">Área Lateral (A_L):</span>
          <span class="formula-tex">${solid.formulaAL || 'No aplica'}</span>
        </div>
        <div class="formula-row">
          <span class="formula-name">Área Total (A_T):</span>
          <span class="formula-tex">${solid.formulaAT}</span>
        </div>
        ${solid.slantFormula ? `
          <div class="formula-row" style="border-top: 1px dashed rgba(255,255,255,0.1); padding-top: 4px;">
            <span class="formula-name">Apotema / Generatriz:</span>
            <span class="formula-tex">${solid.slantFormula}</span>
          </div>
        ` : ''}
      </div>

      <div class="net-info-box">
        <strong>Desarrollo Plano:</strong>
        <p>${solid.netDescription}</p>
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

    const solid = this.data.solids[this.currentShapeId];
    const textToSpeak = `${solid.name}. ${solid.category}. ${solid.description}. Fórmulas: Volumen: ${solid.formulaV}. Área total: ${solid.formulaAT}. ${solid.netDescription}`;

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
