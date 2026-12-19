/**
 * Panel Educativo Científico para Capas de la Atmósfera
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

  showLayer(data) {
    if (!data || !this.panel) return;

    this.titleEl.textContent = data.name;
    this.subtitleEl.textContent = `Altitud: ${data.rangeKm} | Límite: ${data.boundaryName}`;
    this.descEl.textContent = data.description || '';

    // Fenómenos característicos
    this.functionsEl.innerHTML = '';
    if (data.phenomena && data.phenomena.length > 0) {
      data.phenomena.forEach(p => {
        const li = document.createElement('li');
        li.textContent = p;
        this.functionsEl.appendChild(li);
      });
    }

    // Parámetros físicos cuantitativos
    this.detailsEl.innerHTML = '';
    if (data.details && data.details.length > 0) {
      data.details.forEach(d => {
        const item = document.createElement('div');
        item.className = 'detail-item';
        item.innerHTML = `<strong>${d.label}:</strong> <span>${d.value}</span>`;
        this.detailsEl.appendChild(item);
      });
    }

    if (this.keyFactEl) {
      this.keyFactEl.textContent = data.keyFact ? ` Dato Clave: ${data.keyFact}` : '';
    }

    this.currentText = `${data.name}. Altura de ${data.rangeKm}. ${data.description}. ${data.keyFact || ''}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
    }
  }

  showObject(objData) {
    if (!objData || !this.panel) return;

    this.titleEl.textContent = objData.name;
    this.subtitleEl.textContent = objData.layer;
    this.descEl.textContent = objData.description;

    this.functionsEl.innerHTML = `
      <li>Elemento astronómico o tecnológico característico de esta altitud.</li>
      <li>Interactúa directamente con la densidad y radiación de su capa atmosférica.</li>
    `;

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Ubicación:</strong> <span>${objData.layer}</span></div>
      <div class="detail-item"><strong>Categoría:</strong> <span>Fenómeno / Vehículo Aeroespacial</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ` ${objData.name} ejemplifica las condiciones físicas y operativas presentes a esta altitud.`;
    }

    this.currentText = `${objData.name}. Localizado en ${objData.layer}. ${objData.description}`;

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
