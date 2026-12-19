/**
 * education-panel.js
 * Panel pedagógico sismológico: propiedades físicas de ondas P, S, Rayleigh y Love,
 * hipocentro vs epicentro, magnitud vs intensidad y cuestionario formativo.
 */

class EducationPanel {
  constructor(container, scene) {
    this.container = container;
    this.scene = scene;
    this.activeTab = 'waves'; // 'waves' | 'focal' | 'magnitudeIntensity' | 'seismogram' | 'quiz'
    this.userAnswers = {};

    this.render();
  }

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  }

  render() {
    this.container.innerHTML = `
      <div class="panel-header">
        <div class="panel-badge">Geofísica y Sismología</div>
        <h2 class="panel-title">Terremotos y Ondas Sísmicas</h2>
        <div class="panel-subtitle">Física de la deformación elástica y propagación ondulatoria</div>
      </div>

      <div class="panel-tabs">
        <button class="tab-btn ${this.activeTab === 'waves' ? 'active' : ''}" data-tab="waves">Ondas Sísmicas</button>
        <button class="tab-btn ${this.activeTab === 'focal' ? 'active' : ''}" data-tab="focal">Hipocentro y Fallas</button>
        <button class="tab-btn ${this.activeTab === 'magnitudeIntensity' ? 'active' : ''}" data-tab="magnitudeIntensity">Magnitud vs Intensidad</button>
        <button class="tab-btn ${this.activeTab === 'seismogram' ? 'active' : ''}" data-tab="seismogram">Sismograma</button>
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
      case 'waves':
        return this.renderWavesContent();
      case 'focal':
        return this.renderFocalContent();
      case 'magnitudeIntensity':
        return this.renderMagnitudeIntensityContent();
      case 'seismogram':
        return this.renderSeismogramContent();
      case 'quiz':
        return this.renderQuizContent();
      default:
        return '';
    }
  }

  renderWavesContent() {
    const curWave = SEISMIC_DATA.waveTypes.find(w => w.id === this.scene.activeWaveType) || SEISMIC_DATA.waveTypes[0];
    return `
      <div class="wave-detail-card">
        <div class="wave-head">
          <span class="wave-cat">${curWave.category}</span>
          <h3 class="wave-title">${curWave.name}</h3>
        </div>

        <div class="metrics-grid">
          <div class="metric-card">
            <span class="m-val">${curWave.speed}</span>
            <span class="m-lbl">Velocidad de Propagación</span>
          </div>
          <div class="metric-card">
            <span class="m-val">${curWave.media}</span>
            <span class="m-lbl">Medios Capaces de Transmitirla</span>
          </div>
        </div>

        <div class="motion-desc-box">
          <h4 class="box-title">Oscilación de Partículas:</h4>
          <p class="box-p">${curWave.motion}</p>
        </div>

        <div class="motion-desc-box">
          <h4 class="box-title">Importancia Geofísica:</h4>
          <p class="box-p">${curWave.details}</p>
        </div>
      </div>

      <div class="waves-summary-list">
        <h4 class="sec-sub">Catálogo de Ondas Sísmicas:</h4>
        ${SEISMIC_DATA.waveTypes.map(w => `
          <div class="mini-wave-card ${w.id === this.scene.activeWaveType ? 'selected' : ''}" data-id="${w.id}">
            <div class="mw-head">
              <strong>${w.name.split(' (')[0]}</strong>
              <span class="mw-spd">${w.speed.split(' (')[0]}</span>
            </div>
            <div class="mw-desc">${w.motion}</div>
          </div>
        `).join('')}
      </div>
    `;
  }

  renderFocalContent() {
    return `
      <div class="focal-section">
        <div class="focal-duo-grid">
          <div class="focal-card hypo">
            <div class="fc-tag">Interior de la Corteza</div>
            <h3 class="fc-title"> Hipocentro (Foco)</h3>
            <p class="fc-p">${SEISMIC_DATA.focalConcepts.hypocenter.desc}</p>
            <div class="fc-types">${SEISMIC_DATA.focalConcepts.hypocenter.depthTypes}</div>
          </div>

          <div class="focal-card epi">
            <div class="fc-tag">Superficie Terrestre</div>
            <h3 class="fc-title"> Epicentro</h3>
            <p class="fc-p">${SEISMIC_DATA.focalConcepts.epicenter.desc}</p>
            <div class="fc-types">${SEISMIC_DATA.focalConcepts.epicenter.projection}</div>
          </div>
        </div>

        <div class="faults-block">
          <h3 class="sec-title">Mecanismos Focales de Fallas Tectónicas</h3>
          ${SEISMIC_DATA.faultTypes.map(f => `
            <div class="fault-item-card ${f.id === this.scene.activeFault ? 'selected' : ''}">
              <div class="fit-head">
                <strong>${f.name}</strong>
                <span class="fit-stress">${f.stress}</span>
              </div>
              <p class="fit-p"><strong>Cinemática:</strong> ${f.movement}</p>
              <p class="fit-p"><strong>Entorno tectónico:</strong> ${f.tectonicContext}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  renderMagnitudeIntensityContent() {
    const mi = SEISMIC_DATA.magnitudeVsIntensity;
    return `
      <div class="mag-int-section">
        <div class="comp-banner">
           <strong>REGLA CIENTÍFICA CLAVE:</strong> Cada sismo tiene una <strong>única Magnitud</strong>, pero produce <strong>múltiples Intensidades</strong> según el lugar donde se mida.
        </div>

        <div class="mag-int-grid">
          <div class="scale-card mag">
            <div class="sc-badge">ENERGÍA (FÍSICA)</div>
            <h3 class="sc-title">${mi.magnitude.name}</h3>
            <p class="sc-type"><strong>Naturaleza:</strong> ${mi.magnitude.type}</p>
            <p class="sc-prop"><strong>Qué mide:</strong> ${mi.magnitude.property}</p>
            <p class="sc-val"><strong>Valor:</strong> ${mi.magnitude.valueType}</p>
            <p class="sc-desc">${mi.magnitude.scale}</p>
            <div class="sc-inst"> <strong>Medición:</strong> ${mi.magnitude.instrument}</div>
          </div>

          <div class="scale-card int">
            <div class="sc-badge">DAÑO / PERCEPCIÓN (SUPERFICIE)</div>
            <h3 class="sc-title">${mi.intensity.name}</h3>
            <p class="sc-type"><strong>Naturaleza:</strong> ${mi.intensity.type}</p>
            <p class="sc-prop"><strong>Qué mide:</strong> ${mi.intensity.property}</p>
            <p class="sc-val"><strong>Valor:</strong> ${mi.intensity.valueType}</p>
            <p class="sc-desc">${mi.intensity.scale}</p>
            <div class="sc-inst"> <strong>Medición:</strong> ${mi.intensity.instrument}</div>
          </div>
        </div>

        <div class="analogy-box">
           <strong>Analogía Didáctica de la Bombilla:</strong><br>
          La <strong>Magnitud</strong> es la potencia de la bombilla en vatios (ej. 100 W: valor fijo e invariable en el foco).<br>
          La <strong>Intensidad</strong> es el brillo que recibes con tus ojos (muy brillante si estás a 10 cm, tenue si estás a 50 metros).
        </div>
      </div>
    `;
  }

  renderSeismogramContent() {
    return `
      <div class="seismogram-info-section">
        <h3 class="sec-title"> Anatomía del Sismograma y Cálculo de Distancia</h3>
        <p class="desc-p">
          Un sismógrafo moderno de tres componentes (Vertical, Norte-Sur, Este-Oeste) registra la llegada secuencial de las ondas elásticas debido a sus diferentes velocidades.
        </p>

        <div class="phases-timeline">
          <div class="tl-item p-phase">
            <span class="tl-badge">1</span>
            <div>
              <strong>Llegada de la Onda P:</strong> Primer quiebre brusco en el registro. Alta frecuencia y amplitud pequeña/moderada.
            </div>
          </div>
          <div class="tl-item sp-phase">
            <span class="tl-badge">2</span>
            <div>
              <strong>Intervalo S - P ($\Delta t$):</strong> Tiempo transcurrido entre la llegada de la P y la S. Es la base de las curvas dromocrónicas para calcular la distancia al epicentro: $D \\approx \\Delta t \\times 8\\text{ km/s}$.
            </div>
          </div>
          <div class="tl-item s-phase">
            <span class="tl-badge">3</span>
            <div>
              <strong>Llegada de la Onda S:</strong> Sacudida transversal más violenta, menor frecuencia y mayor amplitud.
            </div>
          </div>
          <div class="tl-item surf-phase">
            <span class="tl-badge">4</span>
            <div>
              <strong>Tren de Ondas Superficiales (Rayleigh / Love):</strong> Ondas lentas de período largo y <strong>amplitud máxima</strong> destructiva.
            </div>
          </div>
          <div class="tl-item coda-phase">
            <span class="tl-badge">5</span>
            <div>
              <strong>Coda Sísmica:</strong> Disipación gradual de la energía por dispersión en las heterogeneidades de la corteza.
            </div>
          </div>
        </div>
      </div>
    `;
  }

  renderQuizContent() {
    return `
      <div class="quiz-container">
        <p class="quiz-intro">Demuestra tu dominio conceptual sobre sismología, ondas sísmicas y magnitud vs intensidad.</p>
        ${SEISMIC_DATA.quiz.map((q, idx) => {
          const selected = this.userAnswers[q.id];
          const hasAnswered = selected !== undefined;
          return `
            <div class="quiz-card">
              <div class="q-num">Pregunta ${idx + 1} de ${SEISMIC_DATA.quiz.length}</div>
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
                  <strong>${selected === q.correctIndex ? '¡Correcto!' : 'Respuesta incorrecta.'}</strong>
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

    this.container.querySelectorAll('.mini-wave-card').forEach(card => {
      card.addEventListener('click', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.scene.setWaveType(id);
        this.render();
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
