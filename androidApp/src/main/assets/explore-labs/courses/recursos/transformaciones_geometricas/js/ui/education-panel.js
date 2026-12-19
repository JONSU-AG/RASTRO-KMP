/**
 * Panel Educativo y Tabla Comparativa de Coordenadas de Transformaciones
 * Desarrollado por JOHJNA para RASTRO
 */

class EducationPanel {
  constructor(transformData) {
    this.data = transformData;
    this.card = document.getElementById('education-card');
    this.tableBody = document.getElementById('coords-tbody');
    this.ttsPlaying = false;
    this.currentInfo = null;
    this._bindEvents();
  }

  _bindEvents() {
    const btnTts = document.getElementById('btn-tts');
    if (btnTts) {
      btnTts.addEventListener('click', () => this.toggleTTS());
    }
  }

  update(transformObj, origVertices, transVertices) {
    this.currentInfo = { transformObj, origVertices, transVertices };
    const tData = this.data.transforms[transformObj.type];

    // Actualizar tarjeta educativa
    if (this.card) {
      this.card.innerHTML = `
        <div class="card-header">
          <span class="category-badge">${tData.category}</span>
          <h3 class="trans-title">${tData.name}</h3>
        </div>
        <p class="trans-desc">${tData.description}</p>

        <div class="matrix-box">
          <div class="matrix-title">Fórmula Matricial:</div>
          <div class="matrix-tex">${tData.formula}</div>
        </div>

        <div class="invariants-box">
          <strong>Propiedades Invariantes:</strong>
          <p>${tData.invariants}</p>
        </div>
      `;
    }

    // Actualizar tabla comparativa de coordenadas
    if (this.tableBody) {
      this.tableBody.innerHTML = '';
      for (let i = 0; i < origVertices.length; i++) {
        const o = origVertices[i];
        const t = transVertices[i] || { x: 0, y: 0 };
        const row = document.createElement('tr');
        row.innerHTML = `
          <td><strong>${o.label}</strong></td>
          <td class="coord-orig">(${o.x.toFixed(1)}, ${o.y.toFixed(1)})</td>
          <td></td>
          <td><strong>${t.label || o.label + "'"}</strong></td>
          <td class="coord-trans">(${t.x.toFixed(1)}, ${t.y.toFixed(1)})</td>
        `;
        this.tableBody.appendChild(row);
      }
    }
  }

  toggleTTS() {
    if (!('speechSynthesis' in window)) {
      alert('Síntesis de voz no disponible.');
      return;
    }

    if (this.ttsPlaying) {
      window.speechSynthesis.cancel();
      this.ttsPlaying = false;
      this._updateTTSButton(false);
      return;
    }

    const { transformObj } = this.currentInfo;
    const tData = this.data.transforms[transformObj.type];
    const textToSpeak = `${tData.name}. ${tData.category}. ${tData.description}. Propiedades invariantes: ${tData.invariants}`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'es-ES';
    utterance.rate = 1.0;

    utterance.onend = () => {
      this.ttsPlaying = false;
      this._updateTTSButton(false);
    };

    utterance.onerror = () => {
      this.ttsPlaying = false;
      this._updateTTSButton(false);
    };

    this.ttsPlaying = true;
    this._updateTTSButton(true);
    window.speechSynthesis.speak(utterance);
  }

  _updateTTSButton(isPlaying) {
    const btn = document.getElementById('btn-tts');
    if (!btn) return;
    btn.innerHTML = isPlaying ? '⏹ Detener audio' : ' Escuchar explicación';
    btn.classList.toggle('active', isPlaying);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EducationPanel;
}
