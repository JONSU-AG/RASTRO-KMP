/**
 * Gestor de Etiquetas 3D Proyectadas para Equilibrio Químico
 * Desarrollado por JOHJNA para RASTRO
 */

class EquilibriumLabelsManager {
  constructor(containerId, camera, renderer) {
    this.container = document.getElementById(containerId);
    this.camera = camera;
    this.renderer = renderer;
    this.labels = [];
    this.visible = true;

    this.initLabels();
  }

  initLabels() {
    this.labelData = [
      { id: 'lbl-piston', text: 'Pistón móvil regulador de volumen', pos: new THREE.Vector3(0, 4.0, 0) },
      { id: 'lbl-gauge', text: 'Manómetro analógico de presión', pos: new THREE.Vector3(2.8, 2.2, 0) },
      { id: 'lbl-chamber', text: 'Cámara de vidrio con gas en equilibrio', pos: new THREE.Vector3(-2.3, 2.5, 0) },
      { id: 'lbl-jacket', text: 'Camisa térmica (Calor / Frío)', pos: new THREE.Vector3(0, 0.4, 2.4) }
    ];

    if (!this.container) return;
    this.container.innerHTML = '';

    this.labelData.forEach(item => {
      const el = document.createElement('div');
      el.className = 'label-3d';
      el.id = item.id;
      el.textContent = item.text;
      this.container.appendChild(el);
      this.labels.push({ element: el, pos: item.pos });
    });
  }

  toggleVisibility(state) {
    this.visible = state !== undefined ? state : !this.visible;
    if (this.container) {
      this.container.style.display = this.visible ? 'block' : 'none';
    }
  }

  update(pistonHeight) {
    if (!this.visible || !this.camera || !this.renderer) return;

    // Actualizar dinámicamente la posición del label del pistón
    const pistonLabel = this.labels.find(l => l.element.id === 'lbl-piston');
    if (pistonLabel && pistonHeight) {
      pistonLabel.pos.y = pistonHeight + 0.4;
    }

    const canvas = this.renderer.domElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;

    this.labels.forEach(item => {
      const tempV = item.pos.clone();
      tempV.project(this.camera);

      if (tempV.z > 1) {
        item.element.style.display = 'none';
        return;
      }

      item.element.style.display = 'block';
      const x = (tempV.x * 0.5 + 0.5) * width;
      const y = (-(tempV.y * 0.5) + 0.5) * height;

      item.element.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px)`;
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EquilibriumLabelsManager;
}
