/**
 * education-panel.js
 * Panel pedagógico oceanográfico: fichas técnicas de corrientes,
 * giros subtropicales, mecánica de afloramiento, variaciones ENSO y autoevaluación.
 */

class EducationPanel {
  constructor(container, map) {
    this.container = container;
    this.map = map;
    this.activeTab = 'selected'; // 'selected' | 'gyres' | 'upwelling' | 'enso' | 'quiz'
    this.userAnswers = {};

    this.render();
  }

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  }

  updateCurrentInfo() {
    if (this.activeTab === 'selected') {
      const body = this.container.querySelector('.panel-body');
      if (body) {
        body.innerHTML = this.renderSelectedCurrentContent();
      }
    }
  }

  render() {
    const cur = CURRENTS_DATA.currents.find(c => c.id === this.map.selectedCurrentId) || CURRENTS_DATA.currents[0];

    this.container.innerHTML = `
      <div class="panel-header">
        <div class="panel-badge ${cur.type === 'warm' ? 'warm' : 'cold'}">
          ${cur.type === 'warm' ? ' Corriente Cálida' : ' Corriente Fría'}
        </div>
        <h2 class="panel-title">${cur.name}</h2>
        <div class="panel-subtitle">${cur.ocean}</div>
      </div>

      <div class="panel-tabs">
        <button class="tab-btn ${this.activeTab === 'selected' ? 'active' : ''}" data-tab="selected">Ficha Corriente</button>
        <button class="tab-btn ${this.activeTab === 'gyres' ? 'active' : ''}" data-tab="gyres">Giros y Termohalina</button>
        <button class="tab-btn ${this.activeTab === 'upwelling' ? 'active' : ''}" data-tab="upwelling">Afloramiento Humboldt</button>
        <button class="tab-btn ${this.activeTab === 'enso' ? 'active' : ''}" data-tab="enso">El Niño (ENSO)</button>
        <button class="tab-btn ${this.activeTab === 'quiz' ? 'active' : ''}" data-tab="quiz">Evaluación</button>
      </div>

      <div class="panel-body">
        ${this.renderTabContent()}
      </div>
    `;

    this.bindEvents();
  }

  renderTabContent() {
    switch (this.activeTab) {
      case 'selected':
        return this.renderSelectedCurrentContent();
      case 'gyres':
        return this.renderGyresContent();
      case 'upwelling':
        return this.renderUpwellingContent();
      case 'enso':
        return this.renderENSOContent();
      case 'quiz':
        return this.renderQuizContent();
      default:
        return '';
    }
  }

  renderSelectedCurrentContent() {
    const cur = CURRENTS_DATA.currents.find(c => c.id === this.map.selectedCurrentId) || CURRENTS_DATA.currents[0];
    return `
      <div class="metrics-grid">
        <div class="metric-card">
          <span class="m-val">${cur.temperature}</span>
          <span class="m-lbl">Temperatura Media</span>
        </div>
        <div class="metric-card">
          <span class="m-val">${cur.flowRate}</span>
          <span class="m-lbl">Caudal Transportado</span>
        </div>
        <div class="metric-card">
          <span class="m-val">${cur.speed}</span>
          <span class="m-lbl">Velocidad Superficial</span>
        </div>
        <div class="metric-card">
          <span class="m-val">${cur.type === 'warm' ? 'Hacia los Polos' : 'Hacia el Ecuador'}</span>
          <span class="m-lbl">Dirección Térmica</span>
        </div>
      </div>

      <div class="desc-card">
        <h3 class="desc-title"> Impacto Climático y Biológico</h3>
        <p class="desc-p">${cur.description}</p>
      </div>

      <div class="note-box">
         <strong>Unidad Sverdrup (Sv):</strong> Equivale a un flujo de $10^6\\text{ m}^3/\\text{s}$ (un millón de metros cúbicos de agua por segundo). ¡Todas las corrientes combinadas superan con creces el caudal de todos los ríos de la Tierra juntos!
      </div>
    `;
  }

  renderGyresContent() {
    return `
      <div class="gyres-section">
        <h3 class="sec-title"> Los 5 Grandes Giros Subtropicales</h3>
        <p class="desc-p">
          Formados por la acción conjunta de los <strong>Vientos Alisios</strong>, los <strong>Westerlies</strong> y la deflexión del <strong>Efecto de Coriolis</strong>.
        </p>

        <div class="gyres-list">
          ${CURRENTS_DATA.gyres.map(g => `
            <div class="gyre-card">
              <div class="gyre-head">
                <span class="gyre-name">${g.name}</span>
                <span class="gyre-dir ${g.direction.includes('Horario') ? 'cw' : 'ccw'}">${g.direction}</span>
              </div>
              <div class="gyre-currents">
                <strong>Corrientes integrantes:</strong> ${g.currents.join(' → ')}
              </div>
            </div>
          `).join('')}
        </div>

        <div class="thermohaline-box">
          <h4 class="thermo-title"> Cinta Transportadora Termohalina Global (AMOC)</h4>
          <p class="desc-p">
            A diferencia de las corrientes superficiales, la circulación profunda es impulsada por diferencias de <strong>densidad</strong> (determinada por la temperatura fría y la alta salinidad). El agua fría y densa se hunde en el Atlántico Norte y fluye lentamente por los fondos oceánicos durante siglos, redistribuyendo el calor de todo el planeta.
          </p>
        </div>
      </div>
    `;
  }

  renderUpwellingContent() {
    const up = CURRENTS_DATA.upwellingMechanisms;
    return `
      <div class="upwelling-section">
        <h3 class="sec-title"> ${up.title}</h3>
        <p class="desc-p">
          El afloramiento costero de la <strong>Corriente de Humboldt</strong> es la base de la mayor riqueza pesquera marina del planeta, sustentando la cadena trófica de la anchoveta peruana.
        </p>

        <div class="steps-flow">
          ${up.steps.map(s => `
            <div class="step-card">
              <div class="step-badge">Paso ${s.step}</div>
              <div class="step-title">${s.title}</div>
              <div class="step-desc">${s.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  renderENSOContent() {
    const enso = CURRENTS_DATA.climateVariationsENSO;
    return `
      <div class="enso-section">
        <h3 class="sec-title"> ${enso.title}</h3>
        <p class="desc-p">
          Es vital diferenciar los <strong>patrones oceanográficos generales</strong> permanentes de las <strong>oscilaciones estacionales e interanuales</strong> como El Niño (ENSO).
        </p>

        <div class="phases-list">
          ${enso.phases.map((ph, idx) => `
            <div class="phase-card ${idx === 1 ? 'el-nino' : (idx === 2 ? 'la-nina' : 'normal')}">
              <div class="phase-name">${ph.name}</div>
              <div class="phase-desc">${ph.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  renderQuizContent() {
    return `
      <div class="quiz-container">
        <p class="quiz-intro">Demuestra tu conocimiento sobre corrientes marinas, giros, Coriolis y el fenómeno de El Niño.</p>
        ${CURRENTS_DATA.quiz.map((q, idx) => {
          const selected = this.userAnswers[q.id];
          const hasAnswered = selected !== undefined;
          return `
            <div class="quiz-card">
              <div class="q-num">Pregunta ${idx + 1} de ${CURRENTS_DATA.quiz.length}</div>
              <div class="q-title">${q.question}</div>
              <div class="q-options">
                ${q.options.map((opt, optIdx) => {
                  let cls = 'quiz-opt-btn';
                  if (hasAnswered) {
                    if (optIdx === q.correctIndex) cls += ' correct';
                    else if (optIdx === selected) cls += ' incorrect';
                  }
                  return `
                    <button class="${cls}" data-qid="${q.id}" data-opt="${optIdx}" ${hasAnswered ? 'disabled' : ''}>
                      ${String.fromCharCode(65 + optIdx)}) ${opt}
                    </button>
                  `;
                }).join('')}
              </div>
              ${hasAnswered ? `
                <div class="quiz-explanation">
                  <strong>${selected === q.correctIndex ? '¡Correcto!' : 'Respuesta errónea.'}</strong>
                  ${q.explanation}
                </div>
              ` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  bindEvents() {
    this.container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const tab = e.currentTarget.getAttribute('data-tab');
        this.setTab(tab);
      });
    });

    this.container.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const qid = e.currentTarget.getAttribute('data-qid');
        const opt = parseInt(e.currentTarget.getAttribute('data-opt'), 10);
        this.userAnswers[qid] = opt;
        this.render();
      });
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { EducationPanel };
}
