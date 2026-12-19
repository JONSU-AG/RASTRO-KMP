/**
 * Panel Educativo Científico para la Estructura de la Tierra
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
  }

  showLayer(layer) {
    if (!layer || !this.panel) return;

    this.titleEl.textContent = layer.name;
    this.subtitleEl.textContent = layer.subtitle;
    this.descEl.textContent = layer.description;

    // Tabla de Parámetros Geológicos
    this.detailsEl.innerHTML = '';
    const params = [
      { label: 'Profundidad', value: layer.depth },
      { label: 'Espesor / Volumen', value: layer.thickness },
      { label: 'Estado Físico', value: layer.physicalState },
      { label: 'Temperatura', value: layer.temperature },
      { label: 'Presión', value: layer.pressure },
      { label: 'Composición Química', value: layer.composition },
      { label: 'Comportamiento Sísmico', value: layer.seismicBehavior }
    ];

    params.forEach(p => {
      const item = document.createElement('div');
      item.className = 'detail-item';
      item.innerHTML = `<strong>${p.label}:</strong> <span>${p.value}</span>`;
      this.detailsEl.appendChild(item);
    });

    if (this.keyFactEl) {
      this.keyFactEl.textContent = layer.keyFact ? ` Dato Clave: ${layer.keyFact}` : '';
    }

    this.currentText = `${layer.name}. ${layer.subtitle}. ${layer.description}. Profundidad: ${layer.depth}. Estado físico: ${layer.physicalState}. ${layer.keyFact || ''}`;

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
