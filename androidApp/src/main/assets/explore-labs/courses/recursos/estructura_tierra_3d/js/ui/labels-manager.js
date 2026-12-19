/**
 * Gestor de Etiquetas 3D y Líneas SVG para la Estructura de la Tierra
 * Desarrollado por JOHJNA
 */

class LabelsManager {
  constructor(camera, container) {
    this.camera = camera;
    this.container = container;
    this.visible = true;

    this.labelsContainer = document.getElementById('labels-container');
    this.svg = document.getElementById('indicator-svg');

    this.items = [];
    this.activeHighlightId = null;
  }

  addLabel(id, text, object3d, targetOffset = new THREE.Vector3()) {
    if (!this.labelsContainer || !this.svg) return;

    const badge = document.createElement('div');
    badge.className = 'label-badge';
    badge.dataset.id = id;
    badge.textContent = text;
    this.labelsContainer.appendChild(badge);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'indicator-line');
    path.setAttribute('fill', 'none');
    this.svg.appendChild(path);

    const item = {
      id,
      text,
      object3d,
      badge,
      path,
      targetOffset
    };

    badge.addEventListener('click', () => {
      if (window.earthApp && window.earthApp.selectLayer) {
        window.earthApp.selectLayer(id);
      }
    });

    this.items.push(item);
  }

  highlightLabel(id) {
    this.activeHighlightId = id;
    this.items.forEach(item => {
      const match = item.id === id;
      item.badge.classList.toggle('active', match);
      item.path.classList.toggle('active', match);
    });
  }

  toggle() {
    this.visible = !this.visible;
    if (this.labelsContainer) this.labelsContainer.style.display = this.visible ? 'block' : 'none';
    if (this.svg) this.svg.style.display = this.visible ? 'block' : 'none';
    return this.visible;
  }

  clear() {
    if (this.labelsContainer) this.labelsContainer.innerHTML = '';
    if (this.svg) this.svg.innerHTML = '';
    this.items = [];
    this.activeHighlightId = null;
  }

  update() {
    if (!this.visible || this.items.length === 0) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const tempV = new THREE.Vector3();

    this.items.forEach(item => {
      if (!item.object3d) return;

      item.object3d.updateWorldMatrix(true, false);
      tempV.copy(item.targetOffset).applyMatrix4(item.object3d.matrixWorld);
      tempV.project(this.camera);

      if (tempV.z > 1) {
        item.badge.style.display = 'none';
        item.path.style.display = 'none';
        return;
      }

      item.badge.style.display = 'flex';
      item.path.style.display = 'block';

      const screenX = (tempV.x * 0.5 + 0.5) * width;
      const screenY = (-(tempV.y * 0.5) + 0.5) * height;

      const dirX = screenX > width / 2 ? 1 : -1;
      const dirY = screenY > height / 2 ? 1 : -1;
      const badgeX = screenX + dirX * 70;
      const badgeY = screenY + dirY * 42;

      item.badge.style.transform = `translate(${badgeX}px, ${badgeY}px)`;

      const midX = (screenX + badgeX) / 2;
      const d = `M ${screenX} ${screenY} Q ${midX} ${screenY} ${badgeX} ${badgeY}`;
      item.path.setAttribute('d', d);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LabelsManager;
}
