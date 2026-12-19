/**
 * education-panel.js
 * Panel pedagógico y geodésico: conceptos fundamentales de coordenadas,
 * paralelos y meridianos notables, cálculo de antípodas y cuestionario de autoevaluación.
 */

class EducationPanel {
  constructor(container, scene) {
    this.container = container;
    this.scene = scene;
    this.activeTab = 'fundamentals'; // 'fundamentals' | 'notables' | 'antipodes' | 'quiz'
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
        <div class="panel-badge">Geodesia y Navegación Terrestre</div>
        <h2 class="panel-title">Coordenadas Geográficas</h2>
        <div class="panel-subtitle">Sistema esférico angular de posicionamiento global</div>
      </div>

      <div class="panel-tabs">
        <button class="tab-btn ${this.activeTab === 'fundamentals' ? 'active' : ''}" data-tab="fundamentals">Fundamentos</button>
        <button class="tab-btn ${this.activeTab === 'notables' ? 'active' : ''}" data-tab="notables">Líneas Notables</button>
        <button class="tab-btn ${this.activeTab === 'antipodes' ? 'active' : ''}" data-tab="antipodes">Antípodas</button>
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
      case 'fundamentals':
        return `
          <div class="geo-concept-grid">
            <div class="geo-card lat-card">
              <div class="concept-head">
                <span class="concept-sym">$\phi$</span>
                <span class="concept-name">LATITUD</span>
              </div>
              <p class="concept-desc">
                Distancia angular medida desde el <strong>Ecuador (0°)</strong> hacia el norte (+90°) o sur (-90°).
              </p>
              <ul class="concept-list">
                <li>Se traza mediante <strong>Paralelos</strong> (círculos menores paralelos al Ecuador).</li>
                <li>La distancia métrica de 1° de latitud es prácticamente constante: <strong>~111.1 km</strong> ($40.008\\text{ km} / 360^\circ$).</li>
                <li>Divide al planeta en <strong>Hemisferio Norte</strong> y <strong>Hemisferio Sur</strong>.</li>
              </ul>
            </div>

            <div class="geo-card lon-card">
              <div class="concept-head">
                <span class="concept-sym">$\lambda$</span>
                <span class="concept-name">LONGITUD</span>
              </div>
              <p class="concept-desc">
                Distancia angular medida a lo largo del Ecuador desde el <strong>Meridiano de Greenwich (0°)</strong> hacia el este (+180°) u oeste (-180°).
              </p>
              <ul class="concept-list">
                <li>Se traza mediante <strong>Meridianos</strong> (semicírculos que unen los dos polos).</li>
                <li>La distancia métrica de 1° de longitud <strong>varía con la latitud</strong>: $D = 111.32 \\cos(\\phi)$ km. Es máxima en el Ecuador (~111.3 km) y se anula en los polos (0 km).</li>
                <li>Divide al planeta en <strong>Hemisferio Oriental</strong> y <strong>Hemisferio Occidental</strong>.</li>
              </ul>
            </div>
          </div>

          <div class="info-card">
            <h3 class="info-title">⏱ Husos Horarios y Rotación</h3>
            <p class="info-p">
              Dado que la Tierra completa 360° en 24 horas, cada <strong>15° de longitud</strong> corresponden exactamente a <strong>1 hora</strong> de tiempo solar medio ($360^\circ / 24 = 15^\circ/\\text{h}$).
            </p>
          </div>
        `;

      case 'notables':
        return `
          <div class="info-section">
            <h3 class="sec-title"> Paralelos Astronómicos y Geodésicos Notables</h3>
            <div class="table-responsive">
              <table class="geo-table">
                <thead>
                  <tr>
                    <th>Línea</th>
                    <th>Latitud</th>
                    <th>Definición Científica</th>
                  </tr>
                </thead>
                <tbody>
                  ${COORDINATES_DATA.notableParallels.map(p => `
                    <tr>
                      <td><strong>${p.name}</strong></td>
                      <td><span class="coord-tag">${p.lat >= 0 ? '+' : ''}${p.lat}°</span></td>
                      <td>${p.desc}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <div class="info-section">
            <h3 class="sec-title"> Meridianos de Referencia Mundial</h3>
            <div class="table-responsive">
              <table class="geo-table">
                <thead>
                  <tr>
                    <th>Meridiano</th>
                    <th>Longitud</th>
                    <th>Significado</th>
                  </tr>
                </thead>
                <tbody>
                  ${COORDINATES_DATA.notableMeridians.map(m => `
                    <tr>
                      <td><strong>${m.name}</strong></td>
                      <td><span class="coord-tag lon">${m.lon}°</span></td>
                      <td>${m.desc}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;

      case 'antipodes':
        const anti = calculateAntipode(this.scene.currentLat, this.scene.currentLon);
        return `
          <div class="antipode-expl-card">
            <h3 class="sec-title"> ¿Qué es una Antípoda?</h3>
            <p class="info-p">
              La <strong>antípoda</strong> de cualquier lugar de la Tierra es el punto de la superficie terrestre que es diametralmente opuesto a él. Si trazáramos una línea recta que pasara por el centro de la Tierra, emergería en la antípoda.
            </p>
            <div class="formula-box">
              <strong>Fórmula Matemática:</strong><br>
              $\\text{Latitud Antípoda} = -\\text{Latitud}$<br>
              $\\text{Longitud Antípoda} = \\text{Longitud} \\pm 180^\circ$
            </div>

            <div class="current-antipode-box">
              <div class="anti-pair">
                <span class="anti-lbl">Punto Seleccionado (Rojo):</span>
                <span class="anti-val">${this.scene.currentLat.toFixed(4)}°, ${this.scene.currentLon.toFixed(4)}° (${decimalToDMS(this.scene.currentLat, true)}, ${decimalToDMS(this.scene.currentLon, false)})</span>
              </div>
              <div class="anti-pair">
                <span class="anti-lbl">Antípoda Directa (Violeta):</span>
                <span class="anti-val violet">${anti.lat.toFixed(4)}°, ${anti.lon.toFixed(4)}° (${decimalToDMS(anti.lat, true)}, ${decimalToDMS(anti.lon, false)})</span>
              </div>
            </div>
            <p class="note-anti">
               Curiosidad: La gran mayoría de los puntos continentales tienen su antípoda en medio del océano, debido a que el 71% de la superficie terrestre está cubierta por agua.
            </p>
          </div>
        `;

      case 'quiz':
        return `
          <div class="quiz-container">
            <p class="quiz-intro">Evalúa tus conocimientos sobre coordenadas, paralelos, meridianos y geodesia.</p>
            ${COORDINATES_DATA.quiz.map((q, idx) => {
              const selected = this.userAnswers[q.id];
              const hasAnswered = selected !== undefined;
              return `
                <div class="quiz-card">
                  <div class="q-num">Pregunta ${idx + 1} de ${COORDINATES_DATA.quiz.length}</div>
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

      default:
        return '';
    }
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
