/**
 * Gestor de Etiquetas 3D Proyectadas para Titulación Ácido-Base
 * Desarrollado por JOHJNA para RASTRO
 */

class TitrationLabelsManager {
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
      { id: 'lbl-burette', text: 'Bureta graduada (50 mL)', pos: new THREE.Vector3(0.5, 7.5, 0) },
      { id: 'lbl-stopcock', text: 'Robinete de teflón', pos: new THREE.Vector3(0.6, 4.3, 0.2) },
      { id: 'lbl-tip', text: 'Pico gotero dosificador', pos: new THREE.Vector3(0.4, 3.7, 0) },
      { id: 'lbl-flask', text: 'Matraz Erlenmeyer (250 mL)', pos: new THREE.Vector3(1.3, 2.0, 0) },
      { id: 'lbl-stirrer', text: 'Agitador magnético cerámico', pos: new THREE.Vector3(-1.3, 0.5, 1.2) },
      { id: 'lbl-probe', text: 'Sonda electrodo de pH', pos: new THREE.Vector3(0.9, 2.9, 0.3) }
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

  update() {
    if (!this.visible || !this.camera || !this.renderer) return;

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
  module.exports = TitrationLabelsManager;
}
