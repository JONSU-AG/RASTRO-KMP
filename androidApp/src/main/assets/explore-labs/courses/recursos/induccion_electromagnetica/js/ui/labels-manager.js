/**
 * Gestor de Etiquetas 3D y Conectores Dinámicos SVG para Inducción Electromagnética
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
      if (window.indApp) {
        window.indApp.selectLabel(id);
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
    this.labels = [];
    if (this.labelsContainer) this.labelsContainer.innerHTML = '';
    if (this.svgGroup) this.svgGroup.innerHTML = '';
  }

  toggle() {
    this.visible = !this.visible;
    if (this.labelsContainer) {
      this.labelsContainer.style.display = this.visible ? 'block' : 'none';
    }
    const svg = document.getElementById('indicator-svg');
    if (svg) {
      svg.style.display = this.visible ? 'block' : 'none';
    }
    return this.visible;
  }

  highlightLabel(id) {
    this.labels.forEach(l => {
      if (l.id === id) {
        l.element.classList.add('active');
        l.path.classList.add('active');
      } else {
        l.element.classList.remove('active');
        l.path.classList.remove('active');
      }
    });
  }

  update() {
    if (!this.visible || this.labels.length === 0) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const halfW = width / 2;
    const halfH = height / 2;

    this.labels.forEach((lbl) => {
      const worldPos = new THREE.Vector3();
      if (lbl.targetObject) {
        lbl.targetObject.getWorldPosition(worldPos);
      }
      worldPos.add(lbl.offset);

      const screenPos = worldPos.clone().project(this.camera);

      if (screenPos.z > 1) {
        lbl.element.style.display = 'none';
        lbl.path.setAttribute('d', '');
        return;
      }

      lbl.element.style.display = 'block';

      const x = (screenPos.x * halfW) + halfW;
      const y = -(screenPos.y * halfH) + halfH;

      const badgeX = x + 35;
      const badgeY = y - 25;

      lbl.element.style.left = `${badgeX}px`;
      lbl.element.style.top = `${badgeY}px`;

      const d = `M ${Math.round(x)} ${Math.round(y)} L ${Math.round(badgeX)} ${Math.round(badgeY + 12)}`;
      lbl.path.setAttribute('d', d);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LabelsManager;
}
