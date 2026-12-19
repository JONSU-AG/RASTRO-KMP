/**
 * Panel Educativo Científico para Cuerpos del Sistema Solar
 * Desarrollado por JOHJNA
 */

class EducationPanel {
  constructor() {
    this.panel = document.getElementById('education-panel');
    this.titleEl = document.getElementById('panel-title');
    this.subtitleEl = document.getElementById('panel-subtitle');
    this.descEl = document.getElementById('panel-desc');
    this.detailsEl = document.getElementById('panel-details');
    this.keyFactEl = document.getElementById('panel-key-fact');

    this.ttsButton = document.getElementById('btn-tts');
    this.closeButton = document.getElementById('btn-close-panel');
    this.focusButton = document.getElementById('btn-focus-body');

    this.currentBodyId = null;
    this.isSpeaking = false;
    this.currentText = '';

    this._initEvents();
  }

  _initEvents() {
    if (this.closeButton) {
      this.closeButton.addEventListener('click', () => this.hide());
    }
    if (this.ttsButton) {
      this.ttsButton.addEventListener('click', () => this.toggleSpeech());
    }
    if (this.focusButton) {
      this.focusButton.addEventListener('click', () => {
        if (window.solarApp && this.currentBodyId) {
          window.solarApp.focusBody(this.currentBodyId);
        }
      });
    }
  }

  showBody(body) {
    if (!body || !this.panel) return;

    this.currentBodyId = body.id;
    this.titleEl.textContent = body.name;
    this.subtitleEl.textContent = body.type;
    this.descEl.textContent = body.description;

    // Tabla de Parámetros Astronómicos
    this.detailsEl.innerHTML = '';
    const params = [
      { label: 'Diámetro Real', value: body.realDiameter },
      { label: 'Distancia al Sol', value: body.realDistance },
      { label: 'Periodo Orbital (Año)', value: body.orbitalPeriod },
      { label: 'Periodo de Rotación (Día)', value: body.rotationalPeriod },
      { label: 'Temperatura Superficial', value: body.surfaceTemp },
      { label: 'Masa', value: body.mass },
      { label: 'Composición', value: body.composition }
    ];

    params.forEach(p => {
      const item = document.createElement('div');
      item.className = 'detail-item';
      item.innerHTML = `<strong>${p.label}:</strong> <span>${p.value}</span>`;
      this.detailsEl.appendChild(item);
    });

    if (this.keyFactEl) {
      this.keyFactEl.textContent = body.keyFact ? ` Dato Clave: ${body.keyFact}` : '';
    }

    this.currentText = `${body.name}, ${body.type}. ${body.description}. Diámetro: ${body.realDiameter}. Distancia media al Sol: ${body.realDistance}. ${body.keyFact || ''}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar';
    }
  }

  hide() {
    if (this.panel) {
      this.panel.classList.remove('visible');
      this.panel.classList.add('hidden');
    }
    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      if (this.ttsButton) this.ttsButton.textContent = ' Escuchar';
    }
  }

  toggleSpeech() {
    if (!('speechSynthesis' in window)) {
      alert('Síntesis de voz no disponible.');
      return;
    }

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar';
    } else {
      if (!this.currentText) return;
      const utterance = new SpeechSynthesisUtterance(this.currentText);
      utterance.lang = 'es-ES';
      utterance.rate = 1.0;

      utterance.onend = () => {
        this.isSpeaking = false;
        this.ttsButton.textContent = ' Escuchar';
      };
      utterance.onerror = () => {
        this.isSpeaking = false;
        this.ttsButton.textContent = ' Escuchar';
      };

      window.speechSynthesis.speak(utterance);
      this.isSpeaking = true;
      this.ttsButton.textContent = '⏹ Detener';
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EducationPanel;
}
