/**
 * Modelo 3D Interactivo de Termorregulación Humana con Three.js (r128 local)
 * Visualización de Núcleo Térmico Central vs Cáscara Cutánea, Vasomotilidad,
 * Sudoración por Partículas y Escalofríos por Microvibración
 */

class ThermoModel3D {
  constructor(containerId, onSelectOrgan) {
    this.container = document.getElementById(containerId);
    this.onSelectOrgan = onSelectOrgan || (() => {});
    if (!this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.bodyGroup = null;
    this.coreMesh = null;
    this.skinMeshes = [];
    this.sweatParticles = null;
    this.hypothalamusMesh = null;
    this.shiveringIntensity = 0;
    this.sweatActive = false;
    this.clock = new THREE.Clock();

    this.init();
    this.animate();
  }

  init() {
    const width = this.container.clientWidth || 400;
    const height = this.container.clientHeight || 450;

    // Escena y Cámara
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f1d);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0.8, 4.5);

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(2, 4, 3);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.4);
    dirLight2.position.set(-3, -2, -2);
    this.scene.add(dirLight2);

    // Construcción del modelo anatómico simplificado
    this.buildBody();
    this.buildSweatSystem();

    // Eventos de interacción con el ratón (rotación y zoom)
    this.setupInteraction();

  }

  buildBody() {
    this.bodyGroup = new THREE.Group();
    this.scene.add(this.bodyGroup);

    // Material de la piel (dinámico según vasodilatación / vasoconstricción)
    this.skinMaterial = new THREE.MeshStandardMaterial({
      color: 0xe0a98b,
      roughness: 0.5,
      metalness: 0.1,
      transparent: true,
      opacity: 0.92
    });

    // Material del núcleo térmico profundo
    this.coreMaterial = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.3,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.4
    });

    // 1. Cabeza
    const headGeo = new THREE.SphereGeometry(0.32, 24, 24);
    const headMesh = new THREE.Mesh(headGeo, this.skinMaterial);
    headMesh.position.y = 1.65;
    this.bodyGroup.add(headMesh);
    this.skinMeshes.push(headMesh);

    // Hipotálamo en el centro del encéfalo
    const hypoGeo = new THREE.SphereGeometry(0.08, 16, 16);
    this.hypoMaterial = new THREE.MeshBasicMaterial({ color: 0x818cf8 });
    this.hypothalamusMesh = new THREE.Mesh(hypoGeo, this.hypoMaterial);
    this.hypothalamusMesh.position.set(0, 1.62, 0.05);
    this.bodyGroup.add(this.hypothalamusMesh);

    // 2. Cuello
    const neckGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.22, 16);
    const neckMesh = new THREE.Mesh(neckGeo, this.skinMaterial);
    neckMesh.position.y = 1.34;
    this.bodyGroup.add(neckMesh);
    this.skinMeshes.push(neckMesh);

    // 3. Tronco (Tórax y Abdomen)
    const torsoGeo = new THREE.CylinderGeometry(0.38, 0.32, 1.05, 24);
    const torsoMesh = new THREE.Mesh(torsoGeo, this.skinMaterial);
    torsoMesh.position.y = 0.72;
    this.bodyGroup.add(torsoMesh);
    this.skinMeshes.push(torsoMesh);

    // Núcleo Visceral Profundo (Órganos centrales productores de calor)
    const coreGeo = new THREE.CylinderGeometry(0.24, 0.20, 0.85, 20);
    this.coreMesh = new THREE.Mesh(coreGeo, this.coreMaterial);
    this.coreMesh.position.y = 0.72;
    this.bodyGroup.add(this.coreMesh);

    // 4. Extremidades Superiores
    const armGeo = new THREE.CylinderGeometry(0.09, 0.07, 0.9, 16);
    // Brazo izquierdo
    const leftArm = new THREE.Mesh(armGeo, this.skinMaterial);
    leftArm.position.set(-0.52, 0.72, 0);
    leftArm.rotation.z = 0.18;
    this.bodyGroup.add(leftArm);
    this.skinMeshes.push(leftArm);

    // Brazo derecho
    const rightArm = new THREE.Mesh(armGeo, this.skinMaterial);
    rightArm.position.set(0.52, 0.72, 0);
    rightArm.rotation.z = -0.18;
    this.bodyGroup.add(rightArm);
    this.skinMeshes.push(rightArm);

    // 5. Extremidades Inferiores
    const legGeo = new THREE.CylinderGeometry(0.14, 0.09, 1.15, 16);
    // Pierna izquierda
    const leftLeg = new THREE.Mesh(legGeo, this.skinMaterial);
    leftLeg.position.set(-0.22, -0.42, 0);
    this.bodyGroup.add(leftLeg);
    this.skinMeshes.push(leftLeg);

    // Pierna derecha
    const rightLeg = new THREE.Mesh(legGeo, this.skinMaterial);
    rightLeg.position.set(0.22, -0.42, 0);
    this.bodyGroup.add(rightLeg);
    this.skinMeshes.push(rightLeg);

    // Centrar modelo en la vista
    this.bodyGroup.position.y = -0.35;
  }

  buildSweatSystem() {
    const particleCount = 180;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Posición aleatoria sobre la superficie del cuerpo
      positions[i * 3 + 0] = (Math.random() - 0.5) * 0.9;
      positions[i * 3 + 1] = Math.random() * 1.8 - 0.8;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 0.5 + 0.25;
      speeds[i] = 0.008 + Math.random() * 0.015;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.sweatSpeeds = speeds;

    const material = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.04,
      transparent: true,
      opacity: 0.0
    });

    this.sweatParticles = new THREE.Points(geometry, material);
    this.scene.add(this.sweatParticles);
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.bodyGroup, 2.5, 7);
  }

  updateFromState(state) {
    if (!this.skinMaterial) return;

    const tSkin = state.tSkin || 34.0;
    const error = state.error || 0;
    const sweatRate = state.effectors?.sweatRate || 0;
    const shiveringIntensity = (state.effectors?.shiveringIntensity || 0) / 100;

    this.shiveringIntensity = shiveringIntensity;

    // 1. Color de la piel según temperatura cutánea y tono vascular:
    // Piel fría (vasoconstricción intensa): cian/azul pálido (#7dd3fc / #38bdf8)
    // Piel normal (termoneutralidad): beige rosado (#e0a98b)
    // Piel caliente (vasodilatación profusa): rojo rubor (#f87171 / #ef4444)
    let skinColor = new THREE.Color(0xe0a98b);
    if (tSkin < 32.0) {
      // Hipotermia o vasoconstricción periférica
      const factor = Math.min(1.0, (32.0 - tSkin) / 12.0);
      skinColor.lerp(new THREE.Color(0x38bdf8), factor);
    } else if (tSkin > 35.0) {
      // Vasodilatación periférica por calor
      const factor = Math.min(1.0, (tSkin - 35.0) / 3.5);
      skinColor.lerp(new THREE.Color(0xef4444), factor);
    }
    this.skinMaterial.color = skinColor;

    // 2. Control de gotas de sudor
    if (sweatRate > 80 && this.sweatParticles) {
      this.sweatParticles.material.opacity = Math.min(0.85, (sweatRate - 50) / 400);
      this.sweatActive = true;
    } else if (this.sweatParticles) {
      this.sweatParticles.material.opacity = 0.0;
      this.sweatActive = false;
    }

    // 3. Resplandor hipotalámico (rojo si estimula disipación POAH, cian si estimula conservación posterior)
    if (this.hypothalamusMesh && this.hypoMaterial) {
      if (error > 0.1) {
        this.hypoMaterial.color.setHex(0xef4444);
      } else if (error < -0.1) {
        this.hypoMaterial.color.setHex(0x38bdf8);
      } else {
        this.hypoMaterial.color.setHex(0x818cf8);
      }
    }
  }

  destroy() { this._viewerSession?.dispose(); }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this._viewerSession.requestFrame(() => this.animate());

    const delta = this.clock.getDelta();

    // Rotación lenta ambiental si no se está interactuando
    if (this.bodyGroup) {
      this.bodyGroup.rotation.y += 0.002;

      // Microvibración de escalofríos si hay temblor
      if (this.shiveringIntensity > 0) {
        const shudder = (Math.random() - 0.5) * 0.025 * this.shiveringIntensity;
        this.bodyGroup.position.x = shudder;
      } else {
        this.bodyGroup.position.x = 0;
      }
    }

    // Animación de caída de gotas de sudor
    if (this.sweatActive && this.sweatParticles) {
      const positions = this.sweatParticles.geometry.attributes.position.array;
      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3 + 1] -= this.sweatSpeeds[i];
        if (positions[i * 3 + 1] < -1.1) {
          positions[i * 3 + 1] = 1.4; // reiniciar en la parte superior
        }
      }
      this.sweatParticles.geometry.attributes.position.needsUpdate = true;
    }

    if (this.renderer && this.scene && this.camera) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  onResize() {
    this._viewerSession?.resize();
  }
}

if (typeof window !== 'undefined') {
  window.ThermoModel3D = ThermoModel3D;
}
