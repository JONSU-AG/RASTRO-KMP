/**
 * Punto de Entrada Principal - Tabla Periódica Interactiva
 * Desarrollado por JOHJNA
 */

class PeriodicTableApp {
  constructor() {
    this.tableContainer = document.getElementById('periodic-table-grid');
    this.educationPanel = new EducationPanel();
    this.table = new PeriodicTable(this.tableContainer, (elem) => {
      this.educationPanel.showElement(elem);
    });

    this.initControls();
  }

  initControls() {
    // Búsqueda en tiempo real
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.table.setSearch(e.target.value);
      });
    }

    // Filtros de Familias Químicas
    const categoryChips = document.querySelectorAll('.cat-filter-btn');
    const stateBtns = document.querySelectorAll('.state-filter-btn');
    const blockBtns = document.querySelectorAll('.block-filter-btn');
    const resetBtn = document.getElementById('btn-reset-filters');

    categoryChips.forEach(btn => {
      btn.addEventListener('click', () => {
        categoryChips.forEach(b => b.classList.remove('active'));
        stateBtns.forEach(b => b.classList.remove('active'));
        blockBtns.forEach(b => b.classList.remove('active'));
        if (resetBtn) resetBtn.classList.remove('active');
        btn.classList.add('active');

        this.table.currentStateFilter = 'all';
        this.table.currentBlockFilter = 'all';
        this.table.filterByCategory(btn.dataset.category);
      });
    });

    // Filtros de Estado de Agregación
    stateBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        categoryChips.forEach(b => b.classList.remove('active'));
        stateBtns.forEach(b => b.classList.remove('active'));
        blockBtns.forEach(b => b.classList.remove('active'));
        if (resetBtn) resetBtn.classList.remove('active');
        btn.classList.add('active');

        this.table.currentCategoryFilter = 'all';
        this.table.currentBlockFilter = 'all';
        this.table.filterByState(btn.dataset.state);
      });
    });

    // Filtros de Bloques Orbitales (s, p, d, f)
    blockBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        categoryChips.forEach(b => b.classList.remove('active'));
        stateBtns.forEach(b => b.classList.remove('active'));
        blockBtns.forEach(b => b.classList.remove('active'));
        if (resetBtn) resetBtn.classList.remove('active');
        btn.classList.add('active');

        this.table.currentCategoryFilter = 'all';
        this.table.currentStateFilter = 'all';
        this.table.filterByBlock(btn.dataset.block);
      });
    });

    // Botón de restablecer filtros
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        categoryChips.forEach(b => b.classList.toggle('active', b.dataset.category === 'all'));
        stateBtns.forEach(b => b.classList.toggle('active', b.dataset.state === 'all'));
        blockBtns.forEach(b => b.classList.toggle('active', b.dataset.block === 'all'));
        resetBtn.classList.add('active');
        this.table.setSearch('');
        this.table.filterByCategory('all');
        this.table.filterByState('all');
        this.table.filterByBlock('all');
      });
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.periodicTableApp = new PeriodicTableApp();
});
