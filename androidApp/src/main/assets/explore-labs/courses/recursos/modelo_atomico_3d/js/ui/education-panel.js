/**
 * Panel Educativo Científico y Comparador de Modelos Atómicos
 * Desarrollado por JOHJNA - Three.js / WebGL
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
    this.modelsModal = document.getElementById('models-comparison-modal');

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

    const btnCompare = document.getElementById('btn-compare-models');
    const btnCloseModal = document.getElementById('btn-close-modal');
    if (btnCompare && this.modelsModal) {
      btnCompare.addEventListener('click', () => this.openModelsModal());
    }
    if (btnCloseModal && this.modelsModal) {
      btnCloseModal.addEventListener('click', () => this.closeModelsModal());
    }
  }

  showStructure(data) {
    if (!data || !this.panel) return;

    this.titleEl.textContent = data.name;
    this.subtitleEl.textContent = data.subtitle || '';
    this.descEl.textContent = data.description || '';

    // Funciones
    this.functionsEl.innerHTML = '';
    if (data.functions && data.functions.length > 0) {
      data.functions.forEach(f => {
        const li = document.createElement('li');
        li.textContent = f;
        this.functionsEl.appendChild(li);
      });
    }

    // Detalles físico-químicos
    this.detailsEl.innerHTML = '';
    if (data.details && data.details.length > 0) {
      data.details.forEach(d => {
        const item = document.createElement('div');
        item.className = 'detail-item';
        item.innerHTML = `<strong>${d.label}:</strong> <span>${d.value}</span>`;
        this.detailsEl.appendChild(item);
      });
    }

    // Dato Clave
    if (this.keyFactEl) {
      this.keyFactEl.textContent = data.keyFact ? ` Dato Clave: ${data.keyFact}` : '';
    }

    // Texto para síntesis de voz
    this.currentText = `${data.name}. ${data.subtitle}. ${data.description}. ${data.keyFact || ''}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    // Detener audio previo si estaba hablando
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
      alert('La síntesis de voz no está soportada en este navegador.');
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

  openModelsModal() {
    if (!this.modelsModal) return;
    const container = document.getElementById('models-timeline-container');
    const atomicData = (typeof window !== 'undefined' && window.ATOMIC_DATA) || (typeof ATOMIC_DATA !== 'undefined' ? ATOMIC_DATA : null);
    if (container && atomicData && atomicData.modelsComparison) {
      container.innerHTML = '';
      atomicData.modelsComparison.forEach(m => {
        const card = document.createElement('div');
        card.className = 'timeline-card';
        card.innerHTML = `
          <div class="timeline-header">
            <span class="timeline-year">${m.year}</span>
            <span class="timeline-author">${m.scientist}</span>
          </div>
          <h4>${m.name}</h4>
          <p class="timeline-concept"><strong>Postulado:</strong> ${m.concept}</p>
          <p class="timeline-limit"><strong>Límite o Corrección:</strong> ${m.limitation}</p>
        `;
        container.appendChild(card);
      });
    }
    this.modelsModal.classList.add('active');
  }

  closeModelsModal() {
    if (this.modelsModal) {
      this.modelsModal.classList.remove('active');
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EducationPanel;
}
