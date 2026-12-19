/**
 * Panel Educativo Científico para Campo Magnético 3D
 * Desarrollado por JOHJNA para RASTRO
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

  showConfiguration(config) {
    if (!config || !this.panel) return;

    this.titleEl.textContent = config.name;
    this.subtitleEl.textContent = `Modelo: ${config.symbol} • Ecuación: ${config.equation}`;
    this.descEl.textContent = config.description;

    this.functionsEl.innerHTML = `
      <li><strong>Fuente del Campo:</strong> ${config.source}</li>
      <li><strong>Dirección y Sentido de B:</strong> ${config.fieldDirection}</li>
      <li><strong>Comportamiento de la Brújula:</strong> ${config.compassBehavior}</li>
    `;

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Ecuación Teórica:</strong> <span>${config.equation}</span></div>
      <div class="detail-item"><strong>Parámetros Típicos:</strong> <span>${Object.values(config.parameters).join(' | ')}</span></div>
      <div class="detail-item"><strong>Topología de Líneas:</strong> <span>Bucles cerrados continuos (∇ · B = 0)</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ` Dato Clave: ${config.keyFact}`;
    }

    this.currentText = `${config.name}. ${config.description} ${config.fieldDirection} ${config.keyFact}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
    }
  }

  showFaradayLinesPrinciple() {
    if (!this.panel) return;

    this.titleEl.textContent = 'Naturaleza de las Líneas de Campo Magnético';
    this.subtitleEl.textContent = 'Herramienta Geométrica de Faraday vs. Objeto Material';
    this.descEl.textContent = 'Las líneas de campo magnético NO son filamentos u objetos físicos materiales existentes en el vacío; son herramientas pedagógicas y modelos geométricos ideales para visualizar un campo vectorial continuo en el espacio.';

    this.functionsEl.innerHTML = `
      <li><strong>Tangencia Vectorial:</strong> En cada punto del espacio, el vector inducción magnética B es estrictamente tangente a la línea de campo correspondiente.</li>
      <li><strong>Densidad Espacial:</strong> El número de líneas por unidad de superficie perpendicular representa la intensidad o módulo |B| del campo.</li>
      <li><strong>Continuidad Imposible de Romper:</strong> A diferencia de las cargas eléctricas que actúan como sumideros o fuentes (líneas abiertas), las líneas magnéticas jamás nacen ni mueren en un punto porque no existen monopolos magnéticos (Ley de Gauss del magnetismo: ∇ · B = 0).</li>
    `;

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Concepto Creado Por:</strong> <span>Michael Faraday (1831)</span></div>
      <div class="detail-item"><strong>Formalizado Por:</strong> <span>James Clerk Maxwell (1865)</span></div>
      <div class="detail-item"><strong>Propiedad Matemática:</strong> <span>Campo solenoidal / Divergencia nula</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ' Las limaduras de hierro sobre un papel no "crean" líneas; se polarizan por inducción y se alinean como diminutas brújulas a lo largo del campo continuo preexistente.';
    }

    this.currentText = 'Naturaleza de las líneas de campo magnético. Son representaciones geométricas ideales, no objetos materiales. El vector B es tangente a la línea en cada punto y las líneas forman bucles continuos y cerrados.';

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
