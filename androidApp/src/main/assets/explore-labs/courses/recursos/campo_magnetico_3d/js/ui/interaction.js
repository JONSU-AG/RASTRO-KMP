/**
 * Gestor de Interacción para Campo Magnético 3D
 * Desarrollado por JOHJNA para RASTRO
 */

class InteractionManager {
  constructor(camera, scene, renderer, builder, onSelectCallback) {
    this.camera = camera;
    this.scene = scene;
    this.renderer = renderer;
    this.builder = builder;
    this.onSelectCallback = onSelectCallback;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.isDraggingCompass = false;

    this._initEvents();
  }

  _initEvents() {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', (e) => this._onPointerMove(e));
    dom.addEventListener('pointerdown', (e) => this._onPointerDown(e));
    window.addEventListener('pointerup', () => this._onPointerUp());
  }

  _getPointerPos(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
      y: -((e.clientY - rect.top) / rect.height) * 2 + 1
    };
  }

  _onPointerMove(e) {
    const pos = this._getPointerPos(e);
    this.mouse.x = pos.x;
    this.mouse.y = pos.y;

    this.raycaster.setFromCamera(this.mouse, this.camera);

    if (this.isDraggingCompass) {
      const intersectionPoint = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.plane, intersectionPoint)) {
        // Limitar rango de movimiento en el plano XZ
        const clampedX = Math.max(-6, Math.min(6, intersectionPoint.x));
        const clampedZ = Math.max(-5, Math.min(5, intersectionPoint.z));
        this.builder.updateCompassPosition(clampedX, 0, clampedZ);
        if (window.magApp) {
          window.magApp.syncSlidersWithCompass();
          window.magApp.updateHUD();
        }
      }
      return;
    }

    const intersects = this.raycaster.intersectObjects(this.builder.selectables, true);
    if (intersects.length > 0) {
      this.renderer.domElement.style.cursor = 'grab';
    } else {
      this.renderer.domElement.style.cursor = 'default';
    }
  }

  _onPointerDown(e) {
    const pos = this._getPointerPos(e);
    this.mouse.x = pos.x;
    this.mouse.y = pos.y;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.builder.selectables, true);

    if (intersects.length > 0) {
      this.isDraggingCompass = true;
      this.renderer.domElement.style.cursor = 'grabbing';
      if (window.magApp && window.magApp.controls) {
        window.magApp.controls.enabled = false;
      }
    }
  }

  _onPointerUp() {
    if (this.isDraggingCompass) {
      this.isDraggingCompass = false;
      this.renderer.domElement.style.cursor = 'default';
      if (window.magApp && window.magApp.controls) {
        window.magApp.controls.enabled = true;
      }
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = InteractionManager;
}
