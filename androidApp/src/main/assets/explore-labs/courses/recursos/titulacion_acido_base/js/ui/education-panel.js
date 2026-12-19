/**
 * Panel Educativo y Científico para Titulación Ácido-Base
 * Desarrollado por JOHJNA para RASTRO
 */

class TitrationEducationPanel {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.synth = window.speechSynthesis;
    this.initUI();
  }

  initUI() {
    if (!this.container) return;

    this.container.innerHTML = `
      <div class="edu-card">
        <div class="card-header">
          <h2>Laboratorio de Titulación Ácido-Base</h2>
          <button id="btn-tts" class="btn-tts" title="Escuchar explicación"> Escuchar</button>
        </div>

        <div class="live-status-box">
          <div class="status-grid">
            <div class="status-item">
              <span class="lbl">Volumen NaOH (Vb):</span>
              <span class="val highlight" id="stat-vb">0.00 mL</span>
            </div>
            <div class="status-item">
              <span class="lbl">pH Solución:</span>
              <span class="val highlight" id="stat-ph">1.00</span>
            </div>
            <div class="status-item">
              <span class="lbl">Vol. Equivalencia (Ve):</span>
              <span class="val" id="stat-ve">25.00 mL</span>
            </div>
            <div class="status-item">
              <span class="lbl">Especie Predominante:</span>
              <span class="val" id="stat-species">H⁺ (Ácido)</span>
            </div>
          </div>
        </div>

        <div class="edu-section">
          <h3>Punto de Equivalencia vs. Punto Final</h3>
          <p>
            El <strong>Punto de Equivalencia</strong> es la condición estequiométrica teórica exacta donde moles de ácido = moles de base (\(n_A = n_B\)). El <strong>Punto Final</strong> es la señal experimental física observable (como el viraje cromático del indicador) que avisa al analista que debe cerrar el robinete.
          </p>
        </div>

        <div class="edu-section">
          <h3>Salto de pH en Fuerte-Fuerte</h3>
          <p>
            En la titulación de HCl con NaOH, la curva experimenta una pendiente extrema en el entorno de \(V_e\). Una fracción de gota (\(0.05\text{ mL}\)) hace variar el pH desde \(3.7\) hasta más de \(10.0\). Por este motivo, tanto la <strong>fenolftaleína</strong> como el <strong>azul de bromotimol</strong> presentan un error de titulación prácticamente nulo.
          </p>
        </div>

        <div class="edu-section stoichiometry-box">
          <h3>Reacción Estequiométrica</h3>
          <div class="reaction-eq">HCl (ac) + NaOH (ac) → NaCl (ac) + H₂O (l)</div>
          <div class="reaction-ionic">H₃O⁺ (ac) + OH⁻ (ac) ⇌ 2 H₂O (l) &emsp; [Kw = 1.0 × 10⁻¹⁴]</div>
        </div>
      </div>
    `;

    const btnTts = document.getElementById('btn-tts');
    if (btnTts) {
      btnTts.addEventListener('click', () => this.speakContent());
    }
  }

  update(state) {
    this.currentState = state;

    const statVb = document.getElementById('stat-vb');
    const statPh = document.getElementById('stat-ph');
    const statVe = document.getElementById('stat-ve');
    const statSpecies = document.getElementById('stat-species');

    if (statVb) statVb.textContent = `${state.Vb.toFixed(2)} mL`;
    if (statPh) statPh.textContent = state.ph.toFixed(2);
    if (statVe) statVe.textContent = `${state.Ve.toFixed(2)} mL`;
    if (statSpecies) {
      statSpecies.textContent = state.excessSpecies;
      if (state.isEquivalent) {
        statSpecies.className = 'val badge-equiv';
      } else {
        statSpecies.className = 'val';
      }
    }
  }

  speakContent() {
    if (!this.synth) return;
    if (this.synth.speaking) {
      this.synth.cancel();
      return;
    }

    const state = this.currentState || { Vb: 0, ph: 1.0, Ve: 25.0 };
    const text = `Titulación ácido base. Actualmente se han añadido ${state.Vb.toFixed(1)} mililitros de hidróxido de sodio. El pH en el matraz es de ${state.ph.toFixed(2)}. El punto de equivalencia teórico se alcanza a los ${state.Ve.toFixed(1)} mililitros con un pH neutro de 7.00.`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    this.synth.speak(utterance);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TitrationEducationPanel;
}
