/**
 * Administrador de Etiquetas 3D de Cotas y Dimensiones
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

  setLabelsForSolid(shapeId, params, metrics) {
    this.clear();

    switch (shapeId) {
      case 'cube': {
        const a = params.edge || 2.5;
        this.addLabel(`Arista a = ${a.toFixed(1)} cm`, new THREE.Vector3(a / 2 + 0.3, 0, a / 2), '', 'Longitud');
        this.addLabel(`Diagonal d = ${metrics.diag.toFixed(2)} cm`, new THREE.Vector3(0, a / 2 + 0.3, 0), 'd = a√3', 'Diagonal');
        break;
      }

      case 'prism': {
        const a = params.side || 1.8;
        const h = params.height || 3.5;
        this.addLabel(`Altura h = ${h.toFixed(1)} cm`, new THREE.Vector3(a + 0.4, 0, 0), '', 'Eje');
        this.addLabel(`Lado base a = ${a.toFixed(1)} cm`, new THREE.Vector3(0, -h / 2 - 0.3, a), '', 'Base Hexagonal');
        break;
      }

      case 'pyramid': {
        const a = params.side || 2.6;
        const h = params.height || 3.6;
        this.addLabel(`Vértice / Cúspide`, new THREE.Vector3(0, h / 2 + 0.3, 0), '', 'Ápice');
        this.addLabel(`Altura h = ${h.toFixed(1)} cm`, new THREE.Vector3(a / 2 + 0.3, 0, 0), '', 'Cota');
        this.addLabel(`Apotema ap = ${metrics.slant.toFixed(2)} cm`, new THREE.Vector3(0, 0, a / 2 + 0.2), '', 'Cara Lateral');
        break;
      }

      case 'cylinder': {
        const r = params.radius || 1.6;
        const h = params.height || 3.8;
        this.addLabel(`Radio r = ${r.toFixed(1)} cm`, new THREE.Vector3(r / 2, h / 2 + 0.2, 0), '', 'Base Circular');
        this.addLabel(`Altura h = ${h.toFixed(1)} cm`, new THREE.Vector3(r + 0.4, 0, 0), '', 'Generatriz');
        break;
      }

      case 'cone': {
        const r = params.radius || 1.8;
        const h = params.height || 3.8;
        this.addLabel(`Radio r = ${r.toFixed(1)} cm`, new THREE.Vector3(r / 2, -h / 2 - 0.2, 0), '', 'Base');
        this.addLabel(`Altura h = ${h.toFixed(1)} cm`, new THREE.Vector3(0, 0.2, 0), '', 'Eje');
        this.addLabel(`Generatriz g = ${metrics.generatrix.toFixed(2)} cm`, new THREE.Vector3(r / 2 + 0.3, 0, 0), '', 'Hipotenusa');
        break;
      }

      case 'sphere': {
        const r = params.radius || 2.2;
        this.addLabel(`Radio r = ${r.toFixed(1)} cm`, new THREE.Vector3(r / 2, 0, 0), '', 'Centro-Superficie');
        this.addLabel(`Diámetro D = ${(2 * r).toFixed(1)} cm`, new THREE.Vector3(0, r + 0.3, 0), '', 'Cuerda Máxima');
        break;
      }

      case 'frustum_cone': {
        const R = params.radius_bottom || 2.4;
        const r = params.radius_top || 1.2;
        const h = params.height || 3.2;
        this.addLabel(`Radio Mayor R = ${R.toFixed(1)} cm`, new THREE.Vector3(R / 2, -h / 2 - 0.3, 0), '', 'Base Inferior');
        this.addLabel(`Radio Menor r = ${r.toFixed(1)} cm`, new THREE.Vector3(r / 2, h / 2 + 0.3, 0), '', 'Base Superior');
        this.addLabel(`Generatriz g = ${metrics.generatrix.toFixed(2)} cm`, new THREE.Vector3((R + r) / 2 + 0.3, 0, 0), '', 'Tronco');
        break;
      }

      case 'frustum_pyramid': {
        const A = params.side_bottom || 3.0;
        const a = params.side_top || 1.5;
        const h = params.height || 3.2;
        this.addLabel(`Base Mayor A = ${A.toFixed(1)} cm`, new THREE.Vector3(0, -h / 2 - 0.3, A / 2), '', 'Inferior');
        this.addLabel(`Base Menor a = ${a.toFixed(1)} cm`, new THREE.Vector3(0, h / 2 + 0.3, a / 2), '', 'Superior');
        this.addLabel(`Apotema ap = ${metrics.slant.toFixed(2)} cm`, new THREE.Vector3((A + a) / 4 + 0.3, 0, 0), '', 'Trapecio');
        break;
      }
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
