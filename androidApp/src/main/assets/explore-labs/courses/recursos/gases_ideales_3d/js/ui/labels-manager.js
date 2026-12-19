/**
 * Administrador de Etiquetas 3D Proyectadas para Gases Ideales
 * Desarrollado por JOHJNA para RASTRO
 */

class LabelsManager {
  constructor(scene, camera, containerElement) {
    this.scene = scene;
    this.camera = camera;
    this.container = containerElement;
    this.labels = [];
    this.visible = true;
  }

  addLabel(text, targetPosition, subtext = '') {
    const el = document.createElement('div');
    el.className = 'label-3d';
    el.innerHTML = `
      <div class="label-pin"></div>
      <div class="label-box">
        <span class="label-title">${text}</span>
        ${subtext ? `<span class="label-sub">${subtext}</span>` : ''}
      </div>
    `;
    this.container.appendChild(el);

    this.labels.push({
      element: el,
      position: targetPosition.clone()
    });
  }

  updateLabelPosition(index, newPos) {
    if (this.labels[index]) {
      this.labels[index].position.copy(newPos);
    }
  }

  toggleVisibility(show) {
    this.visible = show;
    this.labels.forEach(l => {
      l.element.style.display = show ? 'flex' : 'none';
    });
  }

  update() {
    if (!this.visible) return;

    const widthHalf = window.innerWidth / 2;
    const heightHalf = window.innerHeight / 2;

    this.labels.forEach(item => {
      const pos = item.position.clone();
      pos.project(this.camera);

      // Si está detrás de la cámara, ocultar
      if (pos.z > 1) {
        item.element.style.display = 'none';
        return;
      }

      item.element.style.display = 'flex';
      const screenX = (pos.x * widthHalf) + widthHalf;
      const screenY = -(pos.y * heightHalf) + heightHalf;

      item.element.style.transform = `translate(-50%, -100%) translate(${screenX}px, ${screenY}px)`;
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LabelsManager;
}
