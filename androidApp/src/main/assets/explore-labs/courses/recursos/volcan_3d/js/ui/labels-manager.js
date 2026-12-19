/**
 * Gestor de Etiquetas 3D y Conectores Dinámicos SVG para el Volcán
 * Desarrollado por JOHJNA
 */

class LabelsManager {
  constructor(camera, container) {
    this.camera = camera;
    this.container = container;
    this.labelsContainer = document.getElementById('labels-container');
    this.svgGroup = document.getElementById('lines-group');
    this.labels = [];
    this.visible = true;
  }

  addLabel(id, text, targetObject, offset = new THREE.Vector3()) {
    const badge = document.createElement('div');
    badge.className = 'label-badge';
    badge.textContent = text;
    badge.dataset.id = id;

    badge.addEventListener('click', () => {
      if (window.volcanoApp) {
        window.volcanoApp.selectStructure(id);
      }
    });

    this.labelsContainer.appendChild(badge);

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'indicator-line');
    this.svgGroup.appendChild(path);

    this.labels.push({
      id,
      text,
      targetObject,
      offset,
      element: badge,
      path: path
    });
  }

  clear() {
    this.labels.forEach(l => {
      if (l.element.parentNode) l.element.parentNode.removeChild(l.element);
      if (l.path.parentNode) l.path.parentNode.removeChild(l.path);
    });
    this.labels = [];
  }

  toggle() {
    this.visible = !this.visible;
    this.labelsContainer.style.display = this.visible ? 'block' : 'none';
    if (this.svgGroup.parentNode) {
      this.svgGroup.parentNode.style.display = this.visible ? 'block' : 'none';
    }
    return this.visible;
  }

  highlightLabel(id) {
    this.labels.forEach(l => {
      const match = l.id === id;
      l.element.classList.toggle('active', match);
      l.path.classList.toggle('active', match);
    });
  }

  update() {
    if (!this.visible || this.labels.length === 0) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.labels.forEach(l => {
      const worldPos = new THREE.Vector3();
      if (l.targetObject.getWorldPosition) {
        l.targetObject.getWorldPosition(worldPos);
      } else if (l.targetObject.position) {
        worldPos.copy(l.targetObject.position);
      }
      worldPos.add(l.offset);

      const screenPos = worldPos.clone().project(this.camera);

      // Ocultar si está detrás de la cámara
      if (screenPos.z > 1.0) {
        l.element.style.display = 'none';
        l.path.style.display = 'none';
        return;
      }

      l.element.style.display = 'block';
      l.path.style.display = 'block';

      const x = (screenPos.x * 0.5 + 0.5) * width;
      const y = (-(screenPos.y * 0.5) + 0.5) * height;

      // Desplazamiento dinámico de la etiqueta 2D
      const labelOffsetX = x > width * 0.5 ? 40 : -40;
      const labelOffsetY = -24;
      const lx = x + labelOffsetX;
      const ly = y + labelOffsetY;

      l.element.style.transform = `translate(-50%, -50%) translate(${lx}px, ${ly}px)`;

      // Trazo de línea Bézier suave
      const midX = (x + lx) / 2;
      const d = `M ${x} ${y} Q ${midX} ${y} ${lx} ${ly}`;
      l.path.setAttribute('d', d);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LabelsManager;
}
