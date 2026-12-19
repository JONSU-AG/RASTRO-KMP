/**
 * Panel Educativo y Modal Conceptual de Transferencia de Calor
 * Desarrollado por JOHJNA para RASTRO
 */

class EducationPanel {
  constructor(heatData) {
    this.data = heatData;
    this.currentMode = 'conduction';
    this.card = document.getElementById('education-card');
    this.modal = document.getElementById('distinction-modal');
    this.ttsPlaying = false;
    this._bindEvents();
  }

  _bindEvents() {
    const btnOpenModal = document.getElementById('btn-distinction');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnTts = document.getElementById('btn-tts');

    if (btnOpenModal && this.modal) {
      btnOpenModal.addEventListener('click', () => {
        this.modal.classList.remove('hidden');
      });
    }

    if (btnCloseModal && this.modal) {
      btnCloseModal.addEventListener('click', () => {
        this.modal.classList.add('hidden');
      });
    }

    if (btnTts) {
      btnTts.addEventListener('click', () => this.toggleTTS());
    }
  }

  setMode(mode) {
    this.currentMode = mode;
    this.updateCard();
  }

  updateCard() {
    if (!this.card) return;
    const m = this.data.mechanisms[this.currentMode];

    this.card.innerHTML = `
      <div class="card-header">
        <span class="mech-badge">${m.badge}</span>
        <h3 class="mech-title">${m.name}</h3>
      </div>
      <div class="law-tag">${m.law}</div>
      <div class="formula-box">
        <div class="formula-main">${m.formulaReadable}</div>
        ${m.constants ? `<div class="formula-sub">${m.constants}</div>` : ''}
      </div>
      <p class="mech-desc">${m.description}</p>
      <div class="micro-box">
        <strong>Mecanismo Microscópico:</strong>
        <p>${m.microscopicDetail}</p>
      </div>
      <div class="medium-tag">
        <strong>Medio requerido:</strong> ${m.medium}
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

    const m = this.data.mechanisms[this.currentMode];
    const textToSpeak = `${m.name}. ${m.law}. ${m.description}. Nivel microscópico: ${m.microscopicDetail}`;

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
