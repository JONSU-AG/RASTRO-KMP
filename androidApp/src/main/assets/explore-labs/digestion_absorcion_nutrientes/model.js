/**
 * Modelo Tridimensional Interactivo de Vellosidad Intestinal y Ribete en Cepillo con Three.js
 * Visualización de Epitelio Enterocitario, Red Capilar Sanguínea (Porta),
 * Vaso Quilífero Linfático Central (Lacteal) y Flujo Selectivo de Nutrientes
 */

class Villus3D {
  constructor(containerId, onSelectPart) {
    this.container = document.getElementById(containerId);
    this.onSelectPart = onSelectPart || (() => {});
    if (!this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.villusGroup = null;
    this.lactealMesh = null;
    this.bloodVessels = [];
    this.nutrientParticles = null;
    this.activeNutrient = 'carbohydrates';
    this.clock = new THREE.Clock();

    this.init();
    this.animate();
  }

  init() {
    const width = this.container.clientWidth || 450;
    const height = this.container.clientHeight || 450;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f1d);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0.5, 7.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight1.position.set(4, 8, 6);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x38bdf8, 0.4);
    dirLight2.position.set(-4, -4, -4);
    this.scene.add(dirLight2);

    this.buildVillus();
    this.buildNutrientParticles();
    this.setupInteraction();

  }

  buildVillus() {
    this.villusGroup = new THREE.Group();
    this.scene.add(this.villusGroup);

    // 1. Base Mucosa / Criptas de Lieberkühn
    const baseGeo = new THREE.CylinderGeometry(2.4, 2.6, 0.6, 32);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x831843,
      roughness: 0.7,
      metalness: 0.1
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -2.2;
    this.villusGroup.add(baseMesh);

    // 2. Vellosidad Central (Epitelio cilíndrico simple con ribete en cepillo)
    // Geometría digitiforme (cilindro con domo esférico en la punta)
    const villusBodyGeo = new THREE.CylinderGeometry(0.9, 1.0, 3.2, 32);
    const villusDomeGeo = new THREE.SphereGeometry(0.9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);

    this.villusMat = new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      roughness: 0.4,
      metalness: 0.1,
      transparent: true,
      opacity: 0.65 // semitransparente para ver vasos internos
    });

    const villusBody = new THREE.Mesh(villusBodyGeo, this.villusMat);
    villusBody.position.y = -0.3;
    this.villusGroup.add(villusBody);

    const villusDome = new THREE.Mesh(villusDomeGeo, this.villusMat);
    villusDome.position.y = 1.3;
    this.villusGroup.add(villusDome);

    // Microvellosidades apicales (anillo texturado en la punta)
    const brushGeo = new THREE.TorusGeometry(0.88, 0.05, 12, 32);
    const brushMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.2 });
    const brushMesh = new THREE.Mesh(brushGeo, brushMat);
    brushMesh.position.y = 1.3;
    brushMesh.rotation.x = Math.PI / 2;
    this.villusGroup.add(brushMesh);

    // 3. Vaso Quilífero Linfático Central (Lacteal)
    const lactealGeo = new THREE.CylinderGeometry(0.22, 0.25, 3.1, 16);
    const lactealDome = new THREE.SphereGeometry(0.22, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const lactealMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.85
    });

    this.lactealMesh = new THREE.Group();
    const lBody = new THREE.Mesh(lactealGeo, lactealMat);
    lBody.position.y = -0.35;
    const lDome = new THREE.Mesh(lactealDome, lactealMat);
    lDome.position.y = 1.2;
    this.lactealMesh.add(lBody);
    this.lactealMesh.add(lDome);

    this.villusGroup.add(this.lactealMesh);

    // 4. Red Capilar Sanguínea (Arteria roja ascendente y Vena azul descendente)
    const artPoints = [
      new THREE.Vector3(-0.45, -2.1, 0.2),
      new THREE.Vector3(-0.55, -0.5, 0.3),
      new THREE.Vector3(-0.5, 0.8, 0.2),
      new THREE.Vector3(0, 1.35, 0.2) // puente apical
    ];
    const artCurve = new THREE.CatmullRomCurve3(artPoints);
    const artGeo = new THREE.TubeGeometry(artCurve, 24, 0.07, 8, false);
    const artMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
    const artMesh = new THREE.Mesh(artGeo, artMat);
    this.villusGroup.add(artMesh);
    this.bloodVessels.push(artMesh);

    const venPoints = [
      new THREE.Vector3(0, 1.35, 0.2),
      new THREE.Vector3(0.5, 0.8, 0.2),
      new THREE.Vector3(0.55, -0.5, 0.3),
      new THREE.Vector3(0.45, -2.1, 0.2)
    ];
    const venCurve = new THREE.CatmullRomCurve3(venPoints);
    const venGeo = new THREE.TubeGeometry(venCurve, 24, 0.08, 8, false);
    const venMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.3 });
    const venMesh = new THREE.Mesh(venGeo, venMat);
    this.villusGroup.add(venMesh);
    this.bloodVessels.push(venMesh);

    // Capilares anastomóticos perimetrales
    for (let y = -1.2; y <= 0.6; y += 0.6) {
      const ringGeo = new THREE.TorusGeometry(0.55, 0.035, 8, 24);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.7 });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.y = y;
      ringMesh.rotation.x = Math.PI / 2;
      this.villusGroup.add(ringMesh);
    }

    this.villusGroup.position.set(0, -0.2, 0);
  }

  buildNutrientParticles() {
    const count = 90;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    this.particleData = [];
    for (let i = 0; i < count; i++) {
      // Inician en la luz intestinal (fuera de la vellosidad)
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.3 + Math.random() * 0.5;
      const y = Math.random() * 2.5 - 1.0;
      positions[i * 3 + 0] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      this.particleData.push({
        origAngle: angle,
        origRadius: radius,
        origY: y,
        progress: Math.random()
      });
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    this.particleMaterial = new THREE.PointsMaterial({
      color: 0xf59e0b, // color de carbohidratos por defecto
      size: 0.14,
      transparent: true,
      opacity: 0.85
    });

    this.nutrientParticles = new THREE.Points(geometry, this.particleMaterial);
    this.villusGroup.add(this.nutrientParticles);
  }

  setNutrient(nutrientId) {
    this.activeNutrient = nutrientId;
    if (!this.particleMaterial) return;

    if (nutrientId === 'carbohydrates') {
      this.particleMaterial.color = new THREE.Color(0xf59e0b); // dorado
      this.particleMaterial.size = 0.12;
    } else if (nutrientId === 'proteins') {
      this.particleMaterial.color = new THREE.Color(0xef4444); // rojo
      this.particleMaterial.size = 0.11;
    } else if (nutrientId === 'lipids') {
      this.particleMaterial.color = new THREE.Color(0x10b981); // verde esmeralda (quilomicrones)
      this.particleMaterial.size = 0.18; // más voluminosos
    }
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.villusGroup, 4, 11);
  }

  destroy() { this._viewerSession?.dispose(); }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this._viewerSession.requestFrame(() => this.animate());

    const delta = this.clock.getDelta();

    if (this.villusGroup) {
      this.villusGroup.rotation.y += 0.0018;
    }

    // Animación de partículas de absorción hacia el vaso correspondiente
    if (this.nutrientParticles && this.particleData) {
      const positions = this.nutrientParticles.geometry.attributes.position.array;
      const isLipid = this.activeNutrient === 'lipids';

      for (let i = 0; i < this.particleData.length; i++) {
        const p = this.particleData[i];
        p.progress = (p.progress + delta * 0.25) % 1.0;

        // Fase 1 (0 -> 0.4): Acercamiento a la microvellosidad
        // Fase 2 (0.4 -> 0.7): Paso transenterocitario
        // Fase 3 (0.7 -> 1.0): Penetración en capilar (si carbo/proteína) o en quilífero (si lípido)
        let targetRadius = isLipid ? 0.15 : 0.52; // quilífero central vs capilar perimetral
        let currentR = p.origRadius * (1 - p.progress) + targetRadius * p.progress;
        let currentY = p.origY - p.progress * 0.8; // descienden hacia la salida basal

        positions[i * 3 + 0] = Math.cos(p.origAngle) * currentR;
        positions[i * 3 + 1] = currentY;
        positions[i * 3 + 2] = Math.sin(p.origAngle) * currentR;
      }
      this.nutrientParticles.geometry.attributes.position.needsUpdate = true;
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
  window.Villus3D = Villus3D;
}
