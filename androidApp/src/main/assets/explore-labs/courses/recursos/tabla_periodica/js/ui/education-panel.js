/**
 * Panel Educativo Científico para Elementos Químicos
 * Desarrollado por JOHJNA
 */

class EducationPanel {
  constructor() {
    this.panel = document.getElementById('element-education-panel');
    this.closeBtn = document.getElementById('btn-close-element-panel');
    this.ttsBtn = document.getElementById('btn-element-tts');

    // Elementos del DOM
    this.heroZ = document.getElementById('hero-elem-z');
    this.heroSymbol = document.getElementById('hero-elem-symbol');
    this.heroName = document.getElementById('hero-elem-name');
    this.heroMass = document.getElementById('hero-elem-mass');
    this.heroCategory = document.getElementById('hero-elem-category');

    this.valConfig = document.getElementById('detail-config');
    this.valEn = document.getElementById('detail-en');
    this.valState = document.getElementById('detail-state');
    this.valGroup = document.getElementById('detail-group');
    this.valPeriod = document.getElementById('detail-period');
    this.valBlock = document.getElementById('detail-block');

    this.descEl = document.getElementById('element-summary');
    this.appEl = document.getElementById('element-application');

    this.isSpeaking = false;
    this.currentText = '';

    this._initEvents();
  }

  _initEvents() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.hide());
    }
    if (this.ttsBtn) {
      this.ttsBtn.addEventListener('click', () => this.toggleSpeech());
    }
  }

  showElement(elem) {
    if (!elem || !this.panel) return;

    const catInfo = window.PERIODIC_TABLE_DATA.categories[elem.category] || { name: elem.category, color: '#0a84ff' };

    this.heroZ.textContent = elem.z;
    this.heroSymbol.textContent = elem.symbol;
    this.heroName.textContent = elem.name;
    this.heroMass.textContent = `Masa: ${elem.mass} u`;

    this.heroCategory.textContent = catInfo.name;
    this.heroCategory.style.backgroundColor = catInfo.color;

    // Propiedades
    this.valConfig.textContent = elem.config || 'No disponible';
    this.valEn.textContent = elem.electronegativity ? `${elem.electronegativity} (Pauling)` : 'Sin electronegatividad definida';
    
    const stateNames = { 'solido': 'Sólido', 'liquido': 'Líquido', 'gas': 'Gas', 'sintetico': 'Sintético / Radiactivo' };
    this.valState.textContent = stateNames[elem.state] || elem.state;

    this.valGroup.textContent = elem.group ? `Grupo ${elem.group}` : 'Lantánido/Actínido';
    this.valPeriod.textContent = `Periodo ${elem.period}`;
    this.valBlock.textContent = `Bloque ${elem.block.toUpperCase()}`;

    // Textos didácticos
    this.descEl.textContent = elem.summary;
    this.appEl.textContent = elem.application;

    this.currentText = `${elem.name}, símbolo ${elem.symbol}, número atómico ${elem.z}. Masa atómica ${elem.mass}. Pertenece a la familia de los ${catInfo.name}. ${elem.summary}. Aplicación práctica: ${elem.application}`;

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsBtn.textContent = ' Escuchar';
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
      if (this.ttsBtn) this.ttsBtn.textContent = ' Escuchar';
    }
  }

  toggleSpeech() {
    if (!('speechSynthesis' in window)) {
      alert('Síntesis de voz no disponible en este navegador.');
      return;
    }

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsBtn.textContent = ' Escuchar';
    } else {
      if (!this.currentText) return;
      const utterance = new SpeechSynthesisUtterance(this.currentText);
      utterance.lang = 'es-ES';
      utterance.rate = 1.0;

      utterance.onend = () => {
        this.isSpeaking = false;
        this.ttsBtn.textContent = ' Escuchar';
      };
      utterance.onerror = () => {
        this.isSpeaking = false;
        this.ttsBtn.textContent = ' Escuchar';
      };

      window.speechSynthesis.speak(utterance);
      this.isSpeaking = true;
      this.ttsBtn.textContent = '⏹ Detener';
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EducationPanel;
}
