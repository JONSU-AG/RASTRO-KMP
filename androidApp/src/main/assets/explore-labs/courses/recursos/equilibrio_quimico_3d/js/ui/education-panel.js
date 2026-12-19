/**
 * Panel Educativo y Científico para Equilibrio Químico 3D
 * Explicación rigurosa del Principio de Le Châtelier y el Equilibrio Dinámico
 * Desarrollado por JOHJNA para RASTRO
 */

class EquilibriumEducationPanel {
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
          <h2>Equilibrio Químico y Le Châtelier</h2>
          <button id="btn-tts" class="btn-tts" title="Escuchar explicación"> Escuchar</button>
        </div>

        <div class="status-box">
          <div class="status-grid">
            <div class="status-item">
              <span class="lbl">Cociente Qc:</span>
              <span class="val" id="stat-qc">0.120</span>
            </div>
            <div class="status-item">
              <span class="lbl">Constante Kc:</span>
              <span class="val highlight" id="stat-kc">0.120</span>
            </div>
            <div class="status-item">
              <span class="lbl">Velocidad Directa (vd):</span>
              <span class="val text-green" id="stat-vd">0.360 M/s</span>
            </div>
            <div class="status-item">
              <span class="lbl">Velocidad Inversa (vi):</span>
              <span class="val text-purple" id="stat-vi">0.360 M/s</span>
            </div>
          </div>
          <div class="shift-indicator" id="shift-badge">
            <span class="badge-eq">EQUILIBRIO DINÁMICO (vd = vi > 0)</span>
          </div>
          <p class="shift-explanation" id="shift-explanation">
            Las velocidades directa e inversa son idénticas. El sistema no está detenido, sino en continuo intercambio dinámico molecular.
          </p>
        </div>

        <div class="edu-section key-rule-box">
          <h3> Regla Pedagógica Fundamental</h3>
          <p>
            <strong>El equilibrio NO es un estado estático o congelado.</strong> Las moléculas continúan disociándose (\(N_2O_4 \rightarrow 2 NO_2\)) y recombinándose (\(2 NO_2 \rightarrow N_2O_4\)) sin descanso. Debido a que \(v_{\text{directa}} = v_{\text{inversa}}\), las concentraciones macroscópicas se mantienen constantes en el tiempo.
          </p>
        </div>

        <div class="edu-section">
          <h3>Perturbaciones de Le Châtelier</h3>
          <ul class="chatelier-list">
            <li><strong>Temperatura:</strong> Al ser endotérmica (\(\Delta H > 0\)), añadir calor favorece la formación de \(NO_2\) (marrón oscuro) y eleva \(K_c\).</li>
            <li><strong>Presión / Volumen:</strong> Al comprimir (reducir volumen), la presión aumenta y el sistema se desplaza hacia donde hay <em>menos moles de gas</em> (\(N_2O_4\), incoloro).</li>
            <li><strong>Concentración:</strong> Inyectar \(NO_2\) hace \(Q_c > K_c\), forzando una evolución hacia reactivos.</li>
          </ul>
        </div>
      </div>
    `;

    const btnTts = document.getElementById('btn-tts');
    if (btnTts) {
      btnTts.addEventListener('click', () => this.speakContent());
    }
  }

  update(state, evalShift) {
    this.currentState = state;
    this.currentEval = evalShift;

    const statQc = document.getElementById('stat-qc');
    const statKc = document.getElementById('stat-kc');
    const statVd = document.getElementById('stat-vd');
    const statVi = document.getElementById('stat-vi');
    const shiftBadge = document.getElementById('shift-badge');
    const shiftExpl = document.getElementById('shift-explanation');

    if (statQc) statQc.textContent = evalShift.Qc.toFixed(3);
    if (statKc) statKc.textContent = evalShift.Kc.toFixed(3);
    if (statVd) statVd.textContent = `${state.vd.toFixed(3)} M/s`;
    if (statVi) statVi.textContent = `${state.vi.toFixed(3)} M/s`;

    if (shiftBadge) {
      if (evalShift.shift === 'forward') {
        shiftBadge.innerHTML = '<span class="badge-forward">Desplazamiento a la DERECHA (→ NO₂ marrón)</span>';
      } else if (evalShift.shift === 'reverse') {
        shiftBadge.innerHTML = '<span class="badge-reverse">Desplazamiento a la IZQUIERDA (← N₂O₄ incoloro)</span>';
      } else {
        shiftBadge.innerHTML = '<span class="badge-eq">EQUILIBRIO DINÁMICO (vd = vi > 0)</span>';
      }
    }

    if (shiftExpl) {
      shiftExpl.textContent = evalShift.explanation;
    }
  }

  speakContent() {
    if (!this.synth) return;
    if (this.synth.speaking) {
      this.synth.cancel();
      return;
    }

    const state = this.currentState || { concN2O4: 0.6, concNO2: 0.27, tempK: 298 };
    const text = `Simulación de equilibrio químico. La reacción reversible es tetróxido de dinitrógeno en equilibrio con dióxido de nitrógeno. Recuerda que el equilibrio químico es estrictamente dinámico: las moléculas continúan reaccionando en ambos sentidos con velocidades directa e inversa iguales.`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    this.synth.speak(utterance);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EquilibriumEducationPanel;
}
