/**
 * Gestor de Etiquetas 3D con Líneas Indicadoras SVG Dinámicas
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class LabelsManager {
  constructor(camera, container) {
    this.camera = camera;
    this.container = container;
    this.visible = true;

    this.labelsContainer = document.getElementById('labels-container');
    this.svg = document.getElementById('indicator-svg');

    this.items = []; // { id, text, object3d, element, line, targetOffset }
    this.activeHighlightId = null;
  }

  addLabel(id, text, object3d, targetOffset = new THREE.Vector3()) {
    if (!this.labelsContainer || !this.svg) return;

    // Crear Badge HTML
    const badge = document.createElement('div');
    badge.className = 'label-badge';
    badge.dataset.id = id;
    badge.textContent = text;
    this.labelsContainer.appendChild(badge);

    // Crear Línea SVG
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
      targetOffset,
      screenPos: { x: 0, y: 0 }
    };

    badge.addEventListener('click', () => {
      if (window.atomicApp && window.atomicApp.selectStructure) {
        window.atomicApp.selectStructure(id);
      }
    });

    this.items.push(item);
  }

  highlightLabel(id) {
    this.activeHighlightId = id;
    this.items.forEach(item => {
      if (item.id === id) {
        item.badge.classList.add('active');
        item.path.classList.add('active');
      } else {
        item.badge.classList.remove('active');
        item.path.classList.remove('active');
      }
    });
  }

  toggle() {
    this.visible = !this.visible;
    if (this.labelsContainer) {
      this.labelsContainer.style.display = this.visible ? 'block' : 'none';
    }
    if (this.svg) {
      this.svg.style.display = this.visible ? 'block' : 'none';
    }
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

      // Calcular posición en coordenadas de mundo
      item.object3d.getWorldPosition(tempV);
      tempV.add(item.targetOffset);

      // Comprobar si el punto está detrás de la cámara
      tempV.project(this.camera);

      const isBehind = tempV.z > 1;
      if (isBehind) {
        item.badge.style.display = 'none';
        item.path.style.display = 'none';
        return;
      }

      item.badge.style.display = 'flex';
      item.path.style.display = 'block';

      // Coordenadas de pantalla (origen de la estructura)
      const screenX = (tempV.x * 0.5 + 0.5) * width;
      const screenY = (-(tempV.y * 0.5) + 0.5) * height;

      // Desplazamiento radial para el badge según cuadrante
      const dirX = screenX > width / 2 ? 1 : -1;
      const dirY = screenY > height / 2 ? 1 : -1;
      const badgeX = screenX + dirX * 70;
      const badgeY = screenY + dirY * 45;

      item.badge.style.transform = `translate(${badgeX}px, ${badgeY}px)`;

      // Generar curva vectorial suave
      const midX = (screenX + badgeX) / 2;
      const d = `M ${screenX} ${screenY} Q ${midX} ${screenY} ${badgeX} ${badgeY}`;
      item.path.setAttribute('d', d);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LabelsManager;
}
