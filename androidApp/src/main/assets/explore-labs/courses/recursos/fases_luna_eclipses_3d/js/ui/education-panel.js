/**
 * Panel Educativo Científico para Fases de la Luna y Eclipses
 * Desarrollado por JOHJNA
 */

class EducationPanel {
  constructor() {
    this.panel = document.getElementById('education-panel');
    this.titleEl = document.getElementById('panel-title');
    this.subtitleEl = document.getElementById('panel-subtitle');
    this.descEl = document.getElementById('panel-desc');
    this.functionsEl = document.getElementById('panel-functions');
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

  showStructure(data) {
    if (!data || !this.panel) return;

    this.titleEl.textContent = data.name;
    this.subtitleEl.textContent = data.type || data.subtitle || data.geometry || '';
    this.descEl.textContent = data.description || '';

    // Puntos didácticos / Funciones
    this.functionsEl.innerHTML = '';
    const points = data.functions || [
      `Visibilidad astronómica: ${data.visibility || 'Observable según fase.'}`,
      `Iluminación aparente: ${data.illumination || 'Variable'}.`,
      `Elongación orbital: ${data.elongation || 'Varía a lo largo del mes sinódico.'}`
    ];
    points.forEach(p => {
      const li = document.createElement('li');
      li.textContent = p;
      this.functionsEl.appendChild(li);
    });

    // Parámetros numéricos
    this.detailsEl.innerHTML = '';
    const details = data.details || [
      { label: 'Día del Ciclo', value: `Día ~${data.dayApprox || 0} de 29.5 días` },
      { label: 'Ángulo Orbital', value: `${data.angleDeg || 0}°` },
      { label: 'Porcentaje Iluminado', value: data.illumination || '0%' },
      { label: 'Elongación Solar', value: data.elongation || '0°' }
    ];
    details.forEach(d => {
      const item = document.createElement('div');
      item.className = 'detail-item';
      item.innerHTML = `<strong>${d.label}:</strong> <span>${d.value}</span>`;
      this.detailsEl.appendChild(item);
    });

    if (this.keyFactEl) {
      this.keyFactEl.textContent = data.keyFact ? ` Dato Clave: ${data.keyFact}` : '';
    }

    this.currentText = `${data.name}. ${data.description}. ${data.keyFact || ''}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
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
      this.ttsButton.textContent = ' Escuchar Resumen';
    }
  }

  toggleSpeech() {
    if (!('speechSynthesis' in window)) {
      alert('La síntesis de voz no es soportada en este navegador.');
      return;
    }

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
    } else {
      if (!this.currentText) return;
      const utterance = new SpeechSynthesisUtterance(this.currentText);
      utterance.lang = 'es-ES';
      utterance.rate = 1.0;
      utterance.onend = () => {
        this.isSpeaking = false;
        this.ttsButton.textContent = ' Escuchar Resumen';
      };
      utterance.onerror = () => {
        this.isSpeaking = false;
        this.ttsButton.textContent = ' Escuchar Resumen';
      };
      window.speechSynthesis.speak(utterance);
      this.isSpeaking = true;
      this.ttsButton.textContent = '⏹ Detener Voz';
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EducationPanel;
}
