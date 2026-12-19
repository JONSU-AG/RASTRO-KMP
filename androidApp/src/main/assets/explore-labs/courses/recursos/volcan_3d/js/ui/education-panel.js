/**
 * Panel Educativo Científico para Volcán 3D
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
    this.subtitleEl.textContent = data.subtitle || '';
    this.descEl.textContent = data.description || '';

    // Puntos didácticos
    this.functionsEl.innerHTML = '';
    if (data.functions && data.functions.length > 0) {
      data.functions.forEach(f => {
        const li = document.createElement('li');
        li.textContent = f;
        this.functionsEl.appendChild(li);
      });
    }

    // Parámetros geodinámicos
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

  showMagmaVsLava(data) {
    if (!data || !this.panel) return;

    this.titleEl.textContent = data.title;
    this.subtitleEl.textContent = 'Fundamento Vulcanológico y Fisicoquímico';
    this.descEl.textContent = 'La distinción entre magma y lava reside en su ubicación geológica, presión litostática y grado de retención de gases volátiles.';

    this.functionsEl.innerHTML = '';

    // Sección Magma
    const hMagma = document.createElement('li');
    hMagma.innerHTML = `<strong>${data.magma.name}:</strong> ${data.magma.definition}`;
    this.functionsEl.appendChild(hMagma);
    data.magma.features.forEach(feat => {
      const li = document.createElement('li');
      li.textContent = feat;
      this.functionsEl.appendChild(li);
    });

    // Sección Lava
    const hLava = document.createElement('li');
    hLava.innerHTML = `<strong>${data.lava.name}:</strong> ${data.lava.definition}`;
    this.functionsEl.appendChild(hLava);
    data.lava.features.forEach(feat => {
      const li = document.createElement('li');
      li.textContent = feat;
      this.functionsEl.appendChild(li);
    });

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Ubicación:</strong> <span>Magma (Subterráneo) vs Lava (Superficial)</span></div>
      <div class="detail-item"><strong>Gases:</strong> <span>Magma (Atrapados a alta P) vs Lava (Desgasificado al aire)</span></div>
      <div class="detail-item"><strong>Enfriamiento:</strong> <span>Magma (Lento, plutónico) vs Lava (Rápido, volcánico)</span></div>
      <div class="detail-item"><strong>Rocas Típicas:</strong> <span>Granito / Gabro (Magma) vs Basalto / Riolita (Lava)</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ' En resumen: La lava es magma que ha salido al exterior y ha perdido la mayor parte de sus gases disueltos.';
    }

    this.currentText = 'Diferencia entre Magma y Lava. El magma es roca fundida subterránea que conserva todos sus gases atrapados a alta presión. La lava es magma que ha alcanzado la superficie, liberando violentamente sus gases a la atmósfera y fluyendo como coladas incandescentes.';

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
