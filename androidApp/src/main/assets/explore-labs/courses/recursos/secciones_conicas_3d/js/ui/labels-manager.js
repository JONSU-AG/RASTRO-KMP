/**
 * Administrador de Etiquetas 3D Proyectadas para Secciones Cónicas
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

  clear() {
    this.container.innerHTML = '';
    this.labels = [];
  }

  addLabel(title, targetPosition, subtitle = '', badge = '') {
    const el = document.createElement('div');
    el.className = 'label-3d';
    el.innerHTML = `
      <div class="label-pin"></div>
      <div class="label-box">
        <div class="label-header">
          ${badge ? `<span class="label-badge">${badge}</span>` : ''}
          <span class="label-title">${title}</span>
        </div>
        ${subtitle ? `<span class="label-sub">${subtitle}</span>` : ''}
      </div>
    `;
    this.container.appendChild(el);

    this.labels.push({
      element: el,
      position: targetPosition.clone()
    });
  }

  setLabels(conicInfo, betaDeg, offsetY) {
    this.clear();

    this.addLabel('Vértice Común', new THREE.Vector3(0, 0, 0), '(0, 0, 0)', 'Ápice');
    this.addLabel('Hoja Superior', new THREE.Vector3(0, 3.2, 0), 'Semicono positivo', 'Cono');
    this.addLabel('Hoja Inferior', new THREE.Vector3(0, -3.2, 0), 'Semicono negativo', 'Cono');
    this.addLabel('Plano Secante', new THREE.Vector3(2.4, offsetY, 0), `β = ${betaDeg}°, d = ${offsetY.toFixed(1)}`, 'Corte');
    this.addLabel(conicInfo.name, new THREE.Vector3(0, offsetY + 0.3, 0), conicInfo.eccentricity, 'Curva Cónica');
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
