/**
 * Panel Educativo Científico para Inducción Electromagnética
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

  showFaradayLenz() {
    if (!this.panel) return;

    this.titleEl.textContent = 'Leyes de Faraday y Lenz';
    this.subtitleEl.textContent = 'Ecuación Fundamental: ℰ = -N · (dΦ_B / dt)';
    this.descEl.textContent = 'La inducción electromagnética describe cómo una variación temporal en el flujo magnético que atraviesa una bobina engendra una fuerza electromotriz inducida. El signo negativo impuesto por la Ley de Lenz garantiza el principio universal de conservación de la energía.';

    this.functionsEl.innerHTML = `
      <li><strong>Ley de Faraday:</strong> La FEM inducida es directamente proporcional al número N de espiras y a la rapidez con que se desplaza el imán (|dΦ_B/dt|).</li>
      <li><strong>Ley de Lenz (Oposición Dinámica):</strong> El sentido de la corriente inducida genera un campo magnético que se opone al movimiento del imán. Si acercas el polo Norte, la cara de la bobina se convierte en polo Norte para repelerlo; si lo alejas, se convierte en polo Sur para atraerlo.</li>
      <li><strong>Efecto de la Inmovilidad:</strong> Si el imán se detiene por completo (v = 0), la derivada temporal dΦ_B/dt se anula y la FEM inducida cae instantáneamente a CERO, sin importar la fuerza del imán.</li>
    `;

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Ley de Faraday:</strong> <span>ℰ = -N · (dΦ_B / dt) [Voltios]</span></div>
      <div class="detail-item"><strong>Ley de Ohm en Circuito:</strong> <span>I = ℰ / R [Amperios]</span></div>
      <div class="detail-item"><strong>Flujo Magnético (Weber):</strong> <span>Φ_B = ∫ B · dA</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ' Toda la red eléctrica moderna (alternadores hidroeléctricos, aerogeneradores, centrales nucleares y transformadores) opera bajo este principio descubierto por Faraday en 1831.';
    }

    this.currentText = 'Leyes de Faraday y Lenz. La variación del flujo magnético engendra una fuerza electromotriz inducida proporcional al número de espiras y a la velocidad del imán. La ley de Lenz establece que el campo magnético inducido siempre se opone a la variación del flujo original.';

    this.panel.classList.remove('hidden');
    this.panel.classList.add('visible');

    if (this.isSpeaking) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.ttsButton.textContent = ' Escuchar Resumen';
    }
  }

  showFEMvsCurrentDistinction() {
    if (!this.panel) return;

    this.titleEl.textContent = 'Diferencia Crítica: FEM (ℰ) vs. Corriente (I)';
    this.subtitleEl.textContent = 'Inducción de Voltaje vs. Flujo de Carga Dependiente del Circuito';
    this.descEl.textContent = 'Es un error común en física confundir la Fuerza Electromotriz inducida con la corriente eléctrica resultante. Son magnitudes físicas cualitativa y cuantitativamente distintas.';

    this.functionsEl.innerHTML = `
      <li><strong>Fuerza Electromotriz (ℰ, Voltios):</strong> Es la diferencia de potencial electroquímico o electrodinámico originada por la variación del flujo magnético dΦ_B/dt. Existe SIEMPRE que haya movimiento del imán, incluso si el circuito está cortado o abierto (R → ∞).</li>
      <li><strong>Corriente Inducida (I, Amperios):</strong> Es la circulación real de electrones a través del conductor. Depende OBLIGATORIAMENTE de las características externas del circuito, en particular de su resistencia eléctrica R (según la Ley de Ohm: I = ℰ / R).</li>
      <li><strong>Demostración Práctica:</strong> Al abrir el interruptor del circuito, la aguja del voltímetro sigue registrando la FEM generada, pero la bombilla se apaga completamente porque la corriente I es nula al no existir un camino conductor cerrado.</li>
    `;

    this.detailsEl.innerHTML = `
      <div class="detail-item"><strong>Magnitud Causa:</strong> <span>Fuerza Electromotriz (ℰ, Voltios)</span></div>
      <div class="detail-item"><strong>Magnitud Efecto:</strong> <span>Corriente Eléctrica (I, Amperios)</span></div>
      <div class="detail-item"><strong>Circuito Abierto (R = ∞):</strong> <span>ℰ ≠ 0, pero I = 0</span></div>
      <div class="detail-item"><strong>Circuito Cerrado (R = 10 Ω):</strong> <span>I = ℰ / 10 Ω</span></div>
    `;

    if (this.keyFactEl) {
      this.keyFactEl.textContent = ' La FEM representa la capacidad de realizar trabajo por unidad de carga; la corriente es la respuesta real del medio material a esa fuerza impulsora.';
    }

    this.currentText = 'Diferenciación estricta entre fuerza electromotriz inducida y corriente. La FEM inducida se genera exclusivamente por la variación del flujo magnético y existe incluso con el circuito abierto. La corriente inducida depende de las condiciones del circuito y de su resistencia eléctrica según la ley de Ohm.';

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
