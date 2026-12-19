/**
 * Gestor de Interacción Táctil y Raycasting 3D
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class InteractionManager {
  constructor(camera, scene, renderer, atomicBuilder, onSelect) {
    this.camera = camera;
    this.scene = scene;
    this.renderer = renderer;
    this.atomicBuilder = atomicBuilder;
    this.onSelect = onSelect;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.hoveredObject = null;
    this.selectedId = null;

    this._initEvents();
  }

  _initEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointermove', (e) => this._onPointerMove(e));
    dom.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    dom.addEventListener('pointerup', (e) => this._onPointerUp(e));
  }

  _onPointerMove(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const selectables = this.atomicBuilder.getSelectables();
    const intersects = this.raycaster.intersectObjects(selectables, false);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      if (this.hoveredObject !== hit) {
        this._clearHover();
        this.hoveredObject = hit;
        this.renderer.domElement.style.cursor = 'pointer';
        if (hit.material && hit.material.emissive) {
          hit.userData._origEmissive = hit.material.emissive.getHex();
          hit.userData._origEmissiveInt = hit.material.emissiveIntensity || 0;
          hit.material.emissive.setHex(0x5ac8fa);
          hit.material.emissiveIntensity = 0.8;
        }
      }
    } else {
      this._clearHover();
    }
  }

  _clearHover() {
    if (this.hoveredObject) {
      if (this.hoveredObject.material && this.hoveredObject.material.emissive) {
        this.hoveredObject.material.emissive.setHex(this.hoveredObject.userData._origEmissive || 0x000000);
        this.hoveredObject.material.emissiveIntensity = this.hoveredObject.userData._origEmissiveInt || 0;
      }
      this.hoveredObject = null;
      this.renderer.domElement.style.cursor = 'default';
    }
  }

  _onPointerUp(e) {
    if (!this.pointerDownPos) return;
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 8) return; // Arrastre de cámara orbital

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const selectables = this.atomicBuilder.getSelectables();
    const intersects = this.raycaster.intersectObjects(selectables, false);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      if (hit.userData && hit.userData.id) {
        this.onSelect(hit.userData.id);
      }
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = InteractionManager;
}
