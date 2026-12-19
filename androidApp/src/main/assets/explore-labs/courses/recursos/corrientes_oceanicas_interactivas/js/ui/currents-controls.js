/**
 * currents-controls.js
 * Barra de control de corrientes oceánicas: filtros de tipo térmico,
 * visualizador de vientos y Coriolis, modos de afloramiento y ENSO.
 */

class CurrentsControls {
  constructor(container, map) {
    this.container = container;
    this.map = map;

    this.render();
    this.bindEvents();
  }

  render() {
    this.container.innerHTML = `
      <div class="controls-card">
        <div class="filter-modes-row">
          <span class="ctrl-label">Capas y Modos de Visualización:</span>
          <div class="btn-group">
            <button class="mode-btn active" data-mode="all"> Todas las Corrientes</button>
            <button class="mode-btn" data-mode="warm"> Solo Cálidas</button>
            <button class="mode-btn" data-mode="cold"> Solo Frías</button>
            <button class="mode-btn" data-mode="winds"> Vientos y Coriolis</button>
            <button class="mode-btn highlight-btn" data-mode="upwelling"> Afloramiento Humboldt</button>
            <button class="mode-btn alert-btn" data-mode="enso"> El Niño (ENSO)</button>
          </div>
        </div>

        <div class="quick-currents-row">
          <span class="ctrl-label">Seleccionar Corriente:</span>
          <div class="current-chips-list">
            ${CURRENTS_DATA.currents.map(c => `
              <button class="current-chip ${c.id === 'humboldt' ? 'selected' : ''}" data-id="${c.id}" data-type="${c.type}">
                ${c.type === 'warm' ? '' : ''} ${c.name.split(' (')[0]}
              </button>
            `).join('')}
          </div>
        </div>

        <div class="playback-bar">
          <button id="btn-toggle-flow" class="action-btn">⏸ Pausar Flujo</button>
          <span class="legend-note">
            <span class="dot warm"></span> Cálida (hacia los polos) | 
            <span class="dot cold"></span> Fría (hacia el ecuador) | 
            <span class="dot ekman"></span> Transporte de Ekman
          </span>
        </div>
      </div>
    `;
  }

  bindEvents() {
    // Botones de modo
    this.container.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.container.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        const mode = e.currentTarget.getAttribute('data-mode');
        this.map.setFilter(mode);
        if (this.onFilterChange) this.onFilterChange(mode);
      });
    });

    // Chips de selección de corrientes
    this.container.querySelectorAll('.current-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        this.container.querySelectorAll('.current-chip').forEach(c => c.classList.remove('selected'));
        e.currentTarget.classList.add('selected');
        const id = e.currentTarget.getAttribute('data-id');
        this.map.selectCurrent(id);
      });
    });

    // Pausar/Reanudar flujo de partículas
    const btnFlow = this.container.querySelector('#btn-toggle-flow');
    btnFlow.addEventListener('click', () => {
      this.map.togglePlay();
      btnFlow.textContent = this.map.isPlaying ? '⏸ Pausar Flujo' : '▶ Reanudar Flujo';
    });

    // Sincronizar selección de la escena hacia los chips
    this.map.onCurrentSelect = (currentId) => {
      this.container.querySelectorAll('.current-chip').forEach(c => {
        c.classList.toggle('selected', c.getAttribute('data-id') === currentId);
      });
      if (this.onCurrentSelect) this.onCurrentSelect(currentId);
    };
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { CurrentsControls };
}
