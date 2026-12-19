/**
 * Gestor de Interacción y Selección 3D para Geometría Molecular
 * Desarrollado por JOHJNA
 */

class InteractionManager {
  constructor(camera, scene, renderer, builder, onSelect) {
    this.camera = camera;
    this.scene = scene;
    this.renderer = renderer;
    this.builder = builder;
    this.onSelect = onSelect;

    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredObject = null;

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
    const selectables = this.builder.getSelectables();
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
          hit.material.emissive.setHex(0x38bdf8);
          hit.material.emissiveIntensity = 0.8;
        }
      }
    } else {
      this._clearHover();
    }
  }

  _onPointerUp(e) {
    if (!this.pointerDownPos) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 5) return; // Arrastre

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const selectables = this.builder.getSelectables();
    const intersects = this.raycaster.intersectObjects(selectables, false);

    if (intersects.length > 0) {
      const hit = intersects[0].object;
      const u = hit.userData;
      if (this.onSelect) {
        let title = '';
        let subtitle = '';
        let desc = '';

        if (u.type === 'centralAtom') {
          title = `Átomo Central: ${u.atomName} (${u.symbol})`;
          subtitle = 'Núcleo de hibridación y centro de coordinación';
          desc = `Aloja los pares de electrones de valencia según el número estérico del modelo RPECV.`;
        } else if (u.type === 'surroundingAtom') {
          title = `Ligando: ${u.atomName} (${u.symbol})`;
          subtitle = 'Átomo periférico coordinado';
          desc = `Comparte un par electrónico con el átomo central para alcanzar estabilidad química.`;
        } else if (u.type === 'bond') {
          title = u.label || 'Enlace Covalente';
          subtitle = 'Densidad electrónica compartida';
          desc = `Superposición de orbitales atómicos que une a los núcleos mediante atracción electrostática mutua.`;
        } else if (u.type === 'lonePair') {
          title = u.label || 'Par de Electrones Solitario (No Compartido)';
          subtitle = 'Lóbulo de alta densidad de carga negativa';
          desc = `Ocupa mayor volumen angular que un enlace al estar atraído por un único núcleo, ejerciendo una intensa repulsión electrostática.`;
        }

        this.onSelect({ title, subtitle, description: desc });
      }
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
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = InteractionManager;
}
