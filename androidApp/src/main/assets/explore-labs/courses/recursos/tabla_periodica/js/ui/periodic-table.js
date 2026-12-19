/**
 * Componente de Cuadrícula Interactiva de la Tabla Periódica
 * Desarrollado por JOHJNA - HTML5 / CSS Grid / JS
 */

class PeriodicTable {
  constructor(container, onSelectElement) {
    this.container = container;
    this.onSelectElement = onSelectElement;
    this.data = window.PERIODIC_TABLE_DATA;

    this.currentCategoryFilter = 'all';
    this.currentStateFilter = 'all';
    this.currentBlockFilter = 'all';
    this.searchQuery = '';
    this.selectedZ = 6; // Carbono por defecto

    this.elementCards = new Map(); // Z -> DOM element

    this.render();
  }

  render() {
    this.container.innerHTML = '';

    // Renderizar cabeceras de columnas (Grupos 1 a 18)
    for (let col = 1; col <= 18; col++) {
      const colHeader = document.createElement('div');
      colHeader.className = 'grid-header-col';
      colHeader.style.gridRow = '1';
      colHeader.style.gridColumn = String(col + 1); // Col + 1 por la columna de periodos
      colHeader.textContent = col;
      this.container.appendChild(colHeader);
    }

    // Renderizar cabeceras de filas (Periodos 1 a 7)
    for (let row = 1; row <= 7; row++) {
      const rowHeader = document.createElement('div');
      rowHeader.className = 'grid-header-row';
      rowHeader.style.gridRow = String(row + 1);
      rowHeader.style.gridColumn = '1';
      rowHeader.textContent = row;
      this.container.appendChild(rowHeader);
    }

    // Marcadores para filas de Lantánidos y Actínidos
    const lantLabel = document.createElement('div');
    lantLabel.className = 'grid-series-label';
    lantLabel.style.gridRow = '9';
    lantLabel.style.gridColumn = '1 / 3';
    lantLabel.textContent = 'Lantánidos *';
    this.container.appendChild(lantLabel);

    const actLabel = document.createElement('div');
    actLabel.className = 'grid-series-label';
    actLabel.style.gridRow = '10';
    actLabel.style.gridColumn = '1 / 3';
    actLabel.textContent = 'Actínidos **';
    this.container.appendChild(actLabel);

    // Casillas de llamada en la tabla principal
    const lantPlaceholder = document.createElement('div');
    lantPlaceholder.className = 'element-cell placeholder-cell';
    lantPlaceholder.style.gridRow = '7'; // Periodo 6
    lantPlaceholder.style.gridColumn = '4'; // Grupo 3 (+ 1 de offset)
    lantPlaceholder.innerHTML = '<span class="cell-symbol">57-71</span><span class="cell-name">La-Lu *</span>';
    lantPlaceholder.addEventListener('click', () => this.filterByCategory('lantanido'));
    this.container.appendChild(lantPlaceholder);

    const actPlaceholder = document.createElement('div');
    actPlaceholder.className = 'element-cell placeholder-cell';
    actPlaceholder.style.gridRow = '8'; // Periodo 7
    actPlaceholder.style.gridColumn = '4'; // Grupo 3 (+ 1 de offset)
    actPlaceholder.innerHTML = '<span class="cell-symbol">89-103</span><span class="cell-name">Ac-Lr **</span>';
    actPlaceholder.addEventListener('click', () => this.filterByCategory('actinido'));
    this.container.appendChild(actPlaceholder);

    // Renderizar los 118 elementos
    this.data.elements.forEach(elem => {
      const cell = document.createElement('div');
      cell.className = `element-cell cat-${elem.category} block-${elem.block} state-${elem.state}`;
      cell.dataset.z = elem.z;
      cell.dataset.symbol = elem.symbol;
      cell.dataset.name = elem.name.toLowerCase();

      // Posicionamiento en CSS Grid (+1 fila por encabezados de grupo, +1 col por periodos)
      const r = elem.gridRow >= 8 ? elem.gridRow : elem.gridRow + 1;
      const c = elem.gridCol + 1;
      cell.style.gridRow = String(r);
      cell.style.gridColumn = String(c);

      cell.innerHTML = `
        <span class="cell-z">${elem.z}</span>
        <span class="cell-symbol">${elem.symbol}</span>
        <span class="cell-name">${elem.name}</span>
        <span class="cell-mass">${elem.mass}</span>
      `;

      cell.addEventListener('click', () => {
        this.selectElement(elem.z);
      });

      this.container.appendChild(cell);
      this.elementCards.set(elem.z, cell);
    });

    // Seleccionar elemento inicial
    this.selectElement(this.selectedZ);
  }

  selectElement(z) {
    this.selectedZ = z;
    const elem = this.data.elements.find(e => e.z === z);
    if (!elem) return;

    // Actualizar clase activa en la tabla
    this.elementCards.forEach((cell, cellZ) => {
      cell.classList.toggle('selected', cellZ === z);
    });

    if (this.onSelectElement) {
      this.onSelectElement(elem);
    }
  }

  filterByCategory(category) {
    this.currentCategoryFilter = category;
    this._applyFilters();
  }

  filterByState(state) {
    this.currentStateFilter = state;
    this._applyFilters();
  }

  filterByBlock(block) {
    this.currentBlockFilter = block;
    this._applyFilters();
  }

  setSearch(query) {
    this.searchQuery = (query || '').trim().toLowerCase();
    this._applyFilters();
  }

  _applyFilters() {
    const q = this.searchQuery;

    this.data.elements.forEach(elem => {
      const cell = this.elementCards.get(elem.z);
      if (!cell) return;

      const matchCategory = this.currentCategoryFilter === 'all' || elem.category === this.currentCategoryFilter;
      const matchState = this.currentStateFilter === 'all' || elem.state === this.currentStateFilter;
      const matchBlock = this.currentBlockFilter === 'all' || elem.block === this.currentBlockFilter;
      
      let matchSearch = true;
      if (q.length > 0) {
        const matchZ = String(elem.z) === q;
        const matchSym = elem.symbol.toLowerCase() === q;
        const matchName = elem.name.toLowerCase().includes(q);
        matchSearch = matchZ || matchSym || matchName;
      }

      const isVisible = matchCategory && matchState && matchBlock && matchSearch;

      cell.classList.toggle('dimmed', !isVisible);
      cell.classList.toggle('highlighted', isVisible && q.length > 0);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PeriodicTable;
}
