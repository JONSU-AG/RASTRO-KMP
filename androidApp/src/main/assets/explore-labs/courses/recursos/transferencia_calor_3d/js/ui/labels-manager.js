/**
 * Administrador de Etiquetas 3D Proyectadas para Transferencia de Calor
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

  setLabelsForMode(mode, heatBuilder) {
    this.clear();

    if (mode === 'conduction') {
      const p = heatBuilder.condParams;
      this.addLabel('Foco Térmico Izquierdo', new THREE.Vector3(-3.8, 1.6, 0), `T1 = ${p.T1} K`, 'Fuente/Sumidero');
      this.addLabel('Foco Térmico Derecho', new THREE.Vector3(3.8, 1.6, 0), `T2 = ${p.T2} K`, 'Fuente/Sumidero');
      this.addLabel('Red Cristalina', new THREE.Vector3(0, 1.8, 0), 'Vibraciones atómicas (fonones)', 'Conducción');
      this.addLabel('Vector Flujo de Calor', new THREE.Vector3(0, -1.6, 0), 'dQ/dt de mayor a menor T', 'Segunda Ley');
    } else if (mode === 'convection') {
      const p = heatBuilder.convParams;
      this.addLabel('Placa Calefactora', new THREE.Vector3(0, -2.1, 0), `T = ${p.Tsource} K`, 'Fuente');
      this.addLabel('Corriente Ascendente', new THREE.Vector3(0, 0.4, 0), 'Fluido caliente (menor densidad)', 'Empuje Arquímedes');
      this.addLabel('Corriente Descendente', new THREE.Vector3(1.8, 0, 0), 'Fluido frío (mayor densidad)', 'Gravedad');
    } else if (mode === 'radiation') {
      const p = heatBuilder.radParams;
      this.addLabel('Cuerpo Emisor Térmico', new THREE.Vector3(0, 1.2, 0), `T = ${p.Temitter} K`, 'Stefan-Boltzmann');
      this.addLabel('Fotones Infrarrojos', new THREE.Vector3(1.8, 0.8, 0), 'Ondas electromagnéticas', 'Sin medio material');
      this.addLabel('Absorbedor / Entorno', new THREE.Vector3(3.6, -0.6, 0), `T0 = ${p.Tenv} K`, 'Vacío');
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
