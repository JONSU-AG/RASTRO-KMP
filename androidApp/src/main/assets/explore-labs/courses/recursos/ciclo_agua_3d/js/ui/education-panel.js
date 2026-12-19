/**
 * Panel Educativo Científico para el Ciclo del Agua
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

  showProcess(data) {
    if (!data || !this.panel) return;

    this.titleEl.textContent = data.name;
    this.subtitleEl.textContent = data.subtitle || '';
    this.descEl.textContent = data.mechanism || '';

    // Puntos del proceso
    this.functionsEl.innerHTML = '';
    if (data.functions && data.functions.length > 0) {
      data.functions.forEach(f => {
        const li = document.createElement('li');
        li.textContent = f;
        this.functionsEl.appendChild(li);
      });
    }

    // Parámetros hidrológicos cuantitativos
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

    this.currentText = `${data.name}. ${data.subtitle || ''}. ${data.functions ? data.functions.join('. ') : ''}. ${data.keyFact || ''}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
    }
  }

  showGlobalBalance(generalData) {
    if (!generalData || !this.panel) return;

    this.titleEl.textContent = generalData.title;
    this.subtitleEl.textContent = 'Balance Hídrico y Distribución Planetaria';
    this.descEl.textContent = generalData.solarEnergyPower;

    this.functionsEl.innerHTML = '';
    generalData.distribution.forEach(d => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${d.category}:</strong> ${d.percentage} (${d.type})`;
      this.functionsEl.appendChild(li);
    });

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Volumen Total:</strong> <span>${generalData.totalWaterEarth}</span></div>
      <div class="detail-item"><strong>Motor Energético:</strong> <span>Radiación Solar (23% de energía incidente)</span></div>
      <div class="detail-item"><strong>Estado Dinámico:</strong> <span>Conservación de masa cerrada (Masa constante)</span></div>
      <div class="detail-item"><strong>Tiempo de Reciclaje:</strong> <span>9 días en atmósfera a 3,000 años en océano</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ' Toda el agua dulce que consumimos hoy es exactamente la misma que se ha reciclado sin cesar en la Tierra durante más de cuatro mil millones de años.';
    }

    this.currentText = `${generalData.title}. El volumen total de agua en la Tierra es de aproximadamente 1,386 millones de kilómetros cúbicos. El 96.5% corresponde a océanos y mares, mientras que del agua dulce restante, casi el 69% está congelada en glaciares y el 30% se almacena bajo tierra en acuíferos.`;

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
