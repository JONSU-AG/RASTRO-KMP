/**
 * Panel Educativo Científico para Geometría Molecular y Teoría RPECV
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

  showGeometry(data) {
    if (!data || !this.panel) return;

    this.titleEl.textContent = data.name;
    this.subtitleEl.textContent = `Notación: ${data.vseprFormula} | Ejemplo: ${data.exampleFormula}`;
    this.descEl.textContent = data.description || '';

    // Características y Fundamentos RPECV
    this.functionsEl.innerHTML = `
      <li><strong>Ángulo Característico:</strong> ${data.idealAngle}.</li>
      <li><strong>Hibridación Orbital:</strong> ${data.hybridization} en el átomo central (${data.centralAtom.name}).</li>
      <li><strong>Pares de Electrones:</strong> ${data.bondingPairs} pares enlazantes + ${data.lonePairs} pares solitarios (NE = ${data.stericNumber}).</li>
      <li><strong>Polaridad Molecular:</strong> ${data.polarity}.</li>
    `;

    // Parámetros cuantitativos
    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Fórmula Tipo:</strong> <span>${data.vseprFormula}</span></div>
      <div class="detail-item"><strong>Número Estérico (NE):</strong> <span>${data.stericNumber}</span></div>
      <div class="detail-item"><strong>Ángulo de Enlace:</strong> <span>${data.idealAngle}</span></div>
      <div class="detail-item"><strong>Hibridación:</strong> <span>${data.hybridization}</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = data.keyFact ? ` Dato Clave: ${data.keyFact}` : '';
    }

    this.currentText = `${data.name}. Ejemplo: ${data.exampleFormula}. Notación VSEPR: ${data.vseprFormula}. Ángulo de enlace: ${data.idealAngle}. ${data.description} ${data.keyFact || ''}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
    }
  }

  showVSEPRTheory(theory) {
    if (!theory || !this.panel) return;

    this.titleEl.textContent = theory.title;
    this.subtitleEl.textContent = `Propuesta por ${theory.developedBy}`;
    this.descEl.textContent = theory.corePrinciple;

    this.functionsEl.innerHTML = `
      <li><strong>Jerarquía de Repulsión Electrostática:</strong> ${theory.repulsionHierarchy}.</li>
      <li><strong>Regla de los Pares Solitarios:</strong> Los electrones no compartidos ocupan un volumen angular mayor al estar atraídos por un solo núcleo, comprimiendo los ángulos entre enlaces adyacentes.</li>
      <li><strong>${theory.notationFormula}</strong></li>
      <li><strong>${theory.stericNumber}</strong></li>
    `;

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Principio:</strong> <span>Minimización de repulsión electrostática de Coulomb</span></div>
      <div class="detail-item"><strong>Mayor Repulsión:</strong> <span>Par Solitario vs Par Solitario (LP-LP)</span></div>
      <div class="detail-item"><strong>Menor Repulsión:</strong> <span>Par Enlazante vs Par Enlazante (BP-BP)</span></div>
      <div class="detail-item"><strong>Poder Predictivo:</strong> <span>Predice formas moleculares en base a estructuras de Lewis</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ' La teoría RPECV demuestra que la forma 3D de una molécula no depende de "dibujarla plana en un papel", sino del equilibrio de fuerzas electrostáticas en el espacio.';
    }

    this.currentText = `${theory.title}. ${theory.corePrinciple}. La jerarquía de repulsión establece que los pares solitarios repelen con más fuerza que los pares enlazantes, determinando las desviaciones en los ángulos de enlace ideales.`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
    }
  }

  showItem(itemData) {
    if (!itemData || !this.panel) return;

    this.titleEl.textContent = itemData.title;
    this.subtitleEl.textContent = itemData.subtitle || '';
    this.descEl.textContent = itemData.description || '';

    this.functionsEl.innerHTML = `
      <li>Componente químico activo dentro de la estructura tridimensional.</li>
    `;

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Elemento:</strong> <span>${itemData.title}</span></div>
      <div class="detail-item"><strong>Rol Molecular:</strong> <span>${itemData.subtitle || 'Átomo / Enlace'}</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ` Participa en la configuración de la densidad electrónica de la molécula.`;
    }

    this.currentText = `${itemData.title}. ${itemData.description}`;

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
