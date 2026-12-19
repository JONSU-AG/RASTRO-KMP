/**
 * Gestor de Interacción y Arrastre del Imán para Inducción Electromagnética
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
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.isDraggingMagnet = false;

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

    if (this.isDraggingMagnet) {
      const intersectionPoint = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.plane, intersectionPoint)) {
        // Pausar oscilación automática si el usuario toma control manual
        if (window.indApp && window.indApp.isOscillating) {
          window.indApp.toggleOscillation();
        }

        const clampedX = Math.max(-6.5, Math.min(6.5, intersectionPoint.x));
        this.builder.updateMagnetPosition(clampedX);

        if (window.indApp) {
          window.indApp.syncSliderWithMagnet();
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
      this.isDraggingMagnet = true;
      this.renderer.domElement.style.cursor = 'grabbing';
      if (window.indApp && window.indApp.controls) {
        window.indApp.controls.enabled = false;
      }
    }
  }

  _onPointerUp() {
    if (this.isDraggingMagnet) {
      this.isDraggingMagnet = false;
      this.renderer.domElement.style.cursor = 'default';
      if (window.indApp && window.indApp.controls) {
        window.indApp.controls.enabled = true;
      }
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = InteractionManager;
}
