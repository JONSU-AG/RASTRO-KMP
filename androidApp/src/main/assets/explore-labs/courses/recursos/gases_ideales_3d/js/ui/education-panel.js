/**
 * Panel Educativo y Modal de Postulados Cinéticos de Gases Ideales
 * Desarrollado por JOHJNA para RASTRO
 */

class EducationPanel {
  constructor(gasData) {
    this.data = gasData;
    this.currentMode = 'ideal_general';
    this.container = document.getElementById('education-card');
    this.assumptionsModal = document.getElementById('assumptions-modal');
    this.ttsPlaying = false;
    this._bindEvents();
  }

  _bindEvents() {
    const btnOpenAssumptions = document.getElementById('btn-assumptions');
    const btnCloseAssumptions = document.getElementById('btn-close-modal');
    const btnTts = document.getElementById('btn-tts');

    if (btnOpenAssumptions && this.assumptionsModal) {
      btnOpenAssumptions.addEventListener('click', () => {
        this.assumptionsModal.classList.remove('hidden');
      });
    }

    if (btnCloseAssumptions && this.assumptionsModal) {
      btnCloseAssumptions.addEventListener('click', () => {
        this.assumptionsModal.classList.add('hidden');
      });
    }

    if (btnTts) {
      btnTts.addEventListener('click', () => this.toggleTTS());
    }
  }

  setMode(modeId) {
    this.currentMode = modeId;
    this.updateCard();
  }

  updateCard() {
    if (!this.container) return;
    const modeInfo = this.data.laws.find(l=>l.id===this.currentMode) || this.data.laws.find(l=>l.id==='ideal_general');

    this.container.innerHTML = `
      <div class="card-header">
        <span class="law-badge">${modeInfo.name}</span>
        <h3 class="law-title">${modeInfo.name}</h3>
      </div>
      <div class="formula-box">
        <div class="formula-main">${modeInfo.formula}</div>
        <div class="formula-constants"><strong>Condición constante:</strong> ${modeInfo.condition}</div>
      </div>
      <p class="law-desc">${modeInfo.description}</p>
    `;
  }

  toggleTTS() {
    if (!('speechSynthesis' in window)) {
      alert('Síntesis de voz no soportada en este navegador.');
      return;
    }

    if (this.ttsPlaying) {
      window.speechSynthesis.cancel();
      this.ttsPlaying = false;
      this._updateTTSButton(false);
      return;
    }

    const modeInfo = this.data.laws.find(l=>l.id===this.currentMode) || this.data.laws.find(l=>l.id==='ideal_general');
    const textToSpeak = `${modeInfo.name}. ${modeInfo.description}`;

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
