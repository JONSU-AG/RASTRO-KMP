/**
 * Gestor de Etiquetas 3D Proyectadas
 * Proyecta posiciones 3D a coordenadas de pantalla 2D
 * Desarrollado por JOHJNA para RASTRO
 */

class LabelsManager {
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
      { id: 'lbl-beaker', text: 'Vaso de precipitados (400 mL)', pos: new THREE.Vector3(-2.4, 3.0, 0) },
      { id: 'lbl-electrode', text: 'Electrodo sensor de pH', pos: new THREE.Vector3(1.1, 4.2, 0.6) },
      { id: 'lbl-liquid', text: 'Solución acuosa en equilibrio', pos: new THREE.Vector3(-0.5, 2.0, 1.8) },
      { id: 'lbl-h3o', text: 'Ión Hidronio (H₃O⁺)', pos: new THREE.Vector3(-1.0, 1.2, -0.8) },
      { id: 'lbl-oh', text: 'Ión Hidróxido (OH⁻)', pos: new THREE.Vector3(0.8, 1.0, -1.0) }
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

      // Si está detrás de la cámara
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
  module.exports = LabelsManager;
}
