/**
 * education-panel.js
 * Panel pedagógico astronómico: estado de insolación en tiempo real,
 * variación de fotoperiodo por latitud, desmitificación del perihelio/afelio
 * y cuestionario formativo interactivo.
 */

class EducationPanel {
  constructor(container, scene) {
    this.container = container;
    this.scene = scene;
    this.activeTab = 'current'; // 'current' | 'latitudes' | 'myth' | 'quiz'
    this.userAnswers = {};

    this.render();
  }

  setTab(tab) {
    this.activeTab = tab;
    this.render();
  }

  updateEventInfo() {
    if (this.activeTab === 'current') {
      const body = this.container.querySelector('.panel-body');
      if (body) {
        body.innerHTML = this.renderCurrentEventContent();
      }
    }
  }

  render() {
    const evt = this.scene.getCurrentAstronomicalEvent();

    this.container.innerHTML = `
      <div class="panel-header">
        <div class="panel-badge">Astronomía y Geofísica Terrestre</div>
        <h2 class="panel-title">${evt.name}</h2>
        <div class="panel-subtitle">Latitud subsolar zenital: <strong>${evt.subsolarLatitude}</strong></div>
      </div>

      <div class="panel-tabs">
        <button class="tab-btn ${this.activeTab === 'current' ? 'active' : ''}" data-tab="current">Insolación y Hemisferios</button>
        <button class="tab-btn ${this.activeTab === 'latitudes' ? 'active' : ''}" data-tab="latitudes">Horas de Luz por Latitud</button>
        <button class="tab-btn ${this.activeTab === 'myth' ? 'active' : ''}" data-tab="myth">Desmitificación Distancia</button>
        <button class="tab-btn ${this.activeTab === 'quiz' ? 'active' : ''}" data-tab="quiz">Autoevaluación</button>
      </div>

      <div class="panel-body">
        ${this.renderTabContent()}
      </div>
    `;

    this.bindEvents();
  }

  renderTabContent() {
    switch (this.activeTab) {
      case 'current':
        return this.renderCurrentEventContent();
      case 'latitudes':
        return this.renderLatitudesContent();
      case 'myth':
        return this.renderMythContent();
      case 'quiz':
        return this.renderQuizContent();
      default:
        return '';
    }
  }

  renderCurrentEventContent() {
    const evt = this.scene.getCurrentAstronomicalEvent();
    const deg = this.scene.getOrbitAngleDeg();

    return `
      <div class="hemispheres-grid">
        <div class="hemisphere-card north">
          <div class="hemi-tag">Hemisferio Norte</div>
          <div class="hemi-season">${evt.seasonNorth}</div>
          <p class="hemi-desc">
            ${deg >= 45 && deg <= 135 ?
              'Inclinado hacia el Sol. Rayos más directos, trayectoria solar más alta en el cielo y fotoperiodo extendido (>12 horas de luz).' :
              deg >= 225 && deg <= 315 ?
              'Alejado del Sol. Rayos muy oblicuos, trayectoria solar baja en el cielo y noches más largas que los días (<12 horas de luz).' :
              'Periodo equinoccial de transición. Ambos hemisferios reciben aproximadamente la misma insolación (12 h de luz).'
            }
          </p>
        </div>

        <div class="hemisphere-card south">
          <div class="hemi-tag">Hemisferio Sur</div>
          <div class="hemi-season">${evt.seasonSouth}</div>
          <p class="hemi-desc">
            ${deg >= 225 && deg <= 315 ?
              'Inclinado hacia el Sol. Recibe insolación directa, días prolongados y noches breves; sol continuo de medianoche en el continente antártico.' :
              deg >= 45 && deg <= 135 ?
              'Alejado del Sol. Rayos rasantes de baja concentración térmica, días fríos y noches polares en latitudes altas.' :
              'Periodo equinoccial de transición estacional.'
            }
          </p>
        </div>
      </div>

      <div class="physics-card">
        <h3 class="phy-title"> Mecánica de Insolación y Ángulo Solar</h3>
        <p class="phy-text">${evt.insolationMechanics}</p>
        <div class="law-box">
          <strong>Ley del Coseno de Lambert:</strong> La irradiancia superficial $E$ es proporcional al coseno del ángulo cenital: $E = E_0 \cos(\theta_z)$. Cuando el Sol está a $90^\circ$ (cenit), $\cos(0^\circ) = 1.0$ (100% de concentración energética). Con el Sol a $30^\circ$ sobre el horizonte, la energía se reduce a la mitad ($\sin(30^\circ) = 0.5$) y atraviesa el doble de masa atmosférica.
        </div>
      </div>
    `;
  }

  renderLatitudesContent() {
    return `
      <div class="table-responsive">
        <table class="season-table">
          <thead>
            <tr>
              <th>Región y Latitud</th>
              <th>Horas Luz (Junio)</th>
              <th>Altura Mediodía (Junio)</th>
              <th>Horas Luz (Diciembre)</th>
              <th>Altura Mediodía (Dic.)</th>
            </tr>
          </thead>
          <tbody>
            ${SEASONS_DATA.latitudinalData.map(row => `
              <tr>
                <td><strong>${row.label}</strong></td>
                <td><span class="day-badge day-jun">${row.juneDay}</span></td>
                <td>${row.juneAlt}</td>
                <td><span class="day-badge day-dec">${row.decDay}</span></td>
                <td>${row.decAlt}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div class="note-box">
         En los <strong>Equinoccios</strong> de Marzo y Septiembre, TODAS las latitudes experimentan exactamente 12.0 horas de día y 12.0 horas de noche.
      </div>
    `;
  }

  renderMythContent() {
    const myth = SEASONS_DATA.mythDebunk;
    return `
      <div class="myth-container">
        <div class="myth-alert-banner">
           <strong>IDEA ERRÓNEA POPULAR:</strong> "Hace calor en verano porque la Tierra está más cerca del Sol".
        </div>

        <div class="fact-boxes">
          <div class="fact-card perihelion">
            <div class="fact-head"> PERIHELIO (Distancia Mínima)</div>
            <div class="fact-dist">147.100.000 km</div>
            <div class="fact-date">~3 de Enero de cada año</div>
            <div class="fact-expl">¡Ocurre en pleno invierno del Hemisferio Norte! Si la distancia fuera la causante, enero sería el mes más caluroso del año en Europa y Norteamérica.</div>
          </div>

          <div class="fact-card aphelion">
            <div class="fact-head"> AFELIO (Distancia Máxima)</div>
            <div class="fact-dist">152.100.000 km</div>
            <div class="fact-date">~4 de Julio de cada año</div>
            <div class="fact-expl">¡Ocurre en pleno verano del Hemisferio Norte! La Tierra está a 5 millones de kilómetros más lejos del Sol, pero es la época de mayor temperatura estival boreal.</div>
          </div>
        </div>

        <div class="myth-points-list">
          ${myth.points.map(pt => `
            <div class="myth-point-item">
              <div class="pt-title"> ${pt.concept}</div>
              <div class="pt-detail">${pt.detail}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  renderQuizContent() {
    return `
      <div class="quiz-container">
        <p class="quiz-intro">Demuestra tu dominio conceptual sobre la mecánica astronómica de las estaciones.</p>
        ${SEASONS_DATA.quiz.map((q, idx) => {
          const selected = this.userAnswers[q.id];
          const hasAnswered = selected !== undefined;
          return `
            <div class="quiz-card">
              <div class="q-num">Pregunta ${idx + 1} de ${SEASONS_DATA.quiz.length}</div>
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
                  <strong>${selected === q.correctIndex ? '¡Excelente!' : 'Incorrecto.'}</strong>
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
