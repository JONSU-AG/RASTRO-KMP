/**
 * Panel Educativo de Cuadrantes, Signos e Identidades Trigonométricas
 * Desarrollado por JOHJNA para RASTRO
 */

class EducationPanel {
  constructor(trigData) {
    this.data = trigData;
    this.card = document.getElementById('education-card');
    this.ttsPlaying = false;
    this.currentData = null;
    this._bindEvents();
  }

  _bindEvents() {
    const btnTts = document.getElementById('btn-tts');
    if (btnTts) {
      btnTts.addEventListener('click', () => this.toggleTTS());
    }
  }

  updateCard(angleDeg, angleRad, quadId) {
    if (!this.card) return;
    const quad = this.data.quadrants[quadId];
    this.currentData = { angleDeg, angleRad, quadId, quad };

    // Buscar si es ángulo notable
    const notable = this.data.notableAngles.find(a => Math.abs(a.deg - Math.round(angleDeg)) < 0.5);

    this.card.innerHTML = `
      <div class="card-header">
        <span class="quad-badge">Cuadrante ${quadId}</span>
        <h3 class="quad-title">${quad.name}</h3>
      </div>
      <p class="quad-desc">${quad.description}</p>

      ${notable ? `
        <div class="notable-badge-box">
          <span class="star-icon">⭐</span>
          <div>
            <strong>Ángulo Notable: ${notable.deg}° (${notable.radText} rad)</strong>
            <div class="notable-vals">sen = ${notable.sinExact} | cos = ${notable.cosExact} | tan = ${notable.tanExact}</div>
          </div>
        </div>
      ` : ''}

      <div class="signs-table-box">
        <div class="table-title">Matriz de Signos por Cuadrante</div>
        <table class="signs-table">
          <thead>
            <tr>
              <th>Cuadrante</th>
              <th>sen</th>
              <th>cos</th>
              <th>tan</th>
              <th>cot</th>
              <th>sec</th>
              <th>csc</th>
            </tr>
          </thead>
          <tbody>
            <tr class="${quadId === 'I' ? 'active-row' : ''}">
              <td><strong>I</strong> (0°-90°)</td>
              <td class="sign-pos">+</td>
              <td class="sign-pos">+</td>
              <td class="sign-pos">+</td>
              <td class="sign-pos">+</td>
              <td class="sign-pos">+</td>
              <td class="sign-pos">+</td>
            </tr>
            <tr class="${quadId === 'II' ? 'active-row' : ''}">
              <td><strong>II</strong> (90°-180°)</td>
              <td class="sign-pos">+</td>
              <td class="sign-neg">-</td>
              <td class="sign-neg">-</td>
              <td class="sign-neg">-</td>
              <td class="sign-neg">-</td>
              <td class="sign-pos">+</td>
            </tr>
            <tr class="${quadId === 'III' ? 'active-row' : ''}">
              <td><strong>III</strong> (180°-270°)</td>
              <td class="sign-neg">-</td>
              <td class="sign-neg">-</td>
              <td class="sign-pos">+</td>
              <td class="sign-pos">+</td>
              <td class="sign-neg">-</td>
              <td class="sign-neg">-</td>
            </tr>
            <tr class="${quadId === 'IV' ? 'active-row' : ''}">
              <td><strong>IV</strong> (270°-360°)</td>
              <td class="sign-neg">-</td>
              <td class="sign-pos">+</td>
              <td class="sign-neg">-</td>
              <td class="sign-neg">-</td>
              <td class="sign-pos">+</td>
              <td class="sign-neg">-</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="identity-box">
        <strong>Identidad Fundamental Pitagórica:</strong>
        <p class="identity-tex">sen²(θ) + cos²(θ) = 1</p>
      </div>
    `;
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

    const { angleDeg, angleRad, quadId, quad } = this.currentData;
    const sinVal = Math.sin(angleRad).toFixed(3);
    const cosVal = Math.cos(angleRad).toFixed(3);

    const textToSpeak = `Ángulo de ${Math.round(angleDeg)} grados en el ${quad.name}. Seno: ${sinVal}. Coseno: ${cosVal}. ${quad.description}.`;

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
