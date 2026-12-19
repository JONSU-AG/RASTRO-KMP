// js/models/fermentation-3d.js - Visualizador 3D de Biorreactor Celular y Efervescencia con Three.js

class Fermentation3D {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.width = this.container.clientWidth || 500;
    this.height = this.container.clientHeight || 400;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.bioreactorGroup = null;
    this.cellsGroup = null;
    this.bubbles = [];
    this.mode = 'comparative'; // 'comparative', 'lactic', 'alcoholic'

    this.init();
  }

  init() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060c16);

    this.camera = new THREE.PerspectiveCamera(45, this.width / this.height, 0.1, 1000);
    this.camera.position.set(0, 12, 38);
    this.camera.lookAt(0, 2, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.container.appendChild(this.renderer.domElement);

    this.setupLighting();
    this.buildBioreactor();
    this.buildMicrobialCells();
    this.buildEffervescenceSystem();
    this.setupInteraction();

    this.animate = this.animate.bind(this);
    this.animId = this._viewerSession.requestFrame(() => this.animate());

  }

  setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambient);

    const dirLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    dirLight.position.set(20, 35, 25);
    this.scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0xec4899, 0.7);
    backLight.position.set(-20, -10, -20);
    this.scene.add(backLight);
  }

  buildBioreactor() {
    this.bioreactorGroup = new THREE.Group();
    this.scene.add(this.bioreactorGroup);

    // Vaso cilíndrico de vidrio translúcido
    const glassGeo = new THREE.CylinderGeometry(8, 8, 22, 32, 1, true);
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      roughness: 0.1,
      metalness: 0.1,
      side: THREE.DoubleSide
    });
    const glass = new THREE.Mesh(glassGeo, glassMat);
    glass.position.y = 2;
    this.bioreactorGroup.add(glass);

    // Fondo y tapa metálica del biorreactor
    const capGeo = new THREE.CylinderGeometry(8.4, 8.4, 1.2, 32);
    const capMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 });
    
    const topCap = new THREE.Mesh(capGeo, capMat);
    topCap.position.y = 13.5;
    this.bioreactorGroup.add(topCap);

    const botCap = new THREE.Mesh(capGeo, capMat);
    botCap.position.y = -9.5;
    this.bioreactorGroup.add(botCap);

    // Fluido interno de cultivo
    const fluidGeo = new THREE.CylinderGeometry(7.8, 7.8, 20, 32);
    this.fluidMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Azul/cian por defecto
      transparent: true,
      opacity: 0.45,
      roughness: 0.3
    });
    this.fluidMesh = new THREE.Mesh(fluidGeo, this.fluidMat);
    this.fluidMesh.position.y = 1.5;
    this.bioreactorGroup.add(this.fluidMesh);
  }

  buildMicrobialCells() {
    this.cellsGroup = new THREE.Group();
    this.bioreactorGroup.add(this.cellsGroup);

    // Levaduras (esferoides) y Lactobacilos (bastoncillos)
    const yeastGeo = new THREE.SphereGeometry(1.2, 16, 16);
    const yeastMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.4 }); // Dorado

    const lactoGeo = new THREE.CylinderGeometry(0.5, 0.5, 2.2, 12);
    const lactoMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 }); // Esmeralda

    // Generar células suspendidas
    for (let i = 0; i < 28; i++) {
      const isYeast = i % 2 === 0;
      const mesh = new THREE.Mesh(isYeast ? yeastGeo : lactoGeo, isYeast ? yeastMat : lactoMat);
      
      const r = Math.random() * 6.2;
      const theta = Math.random() * Math.PI * 2;
      mesh.position.set(
        Math.cos(theta) * r,
        (Math.random() - 0.5) * 16 + 1.5,
        Math.sin(theta) * r
      );
      mesh.rotation.set(Math.random(), Math.random(), Math.random());
      this.cellsGroup.add(mesh);
    }
  }

  buildEffervescenceSystem() {
    this.bubblesGroup = new THREE.Group();
    this.bioreactorGroup.add(this.bubblesGroup);

    const bubbleGeo = new THREE.SphereGeometry(0.35, 8, 8);
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.85,
      roughness: 0.1
    });

    const bubbleCount = 45;
    this.bubbles = [];

    for (let i = 0; i < bubbleCount; i++) {
      const mesh = new THREE.Mesh(bubbleGeo, bubbleMat);
      const r = Math.random() * 6.5;
      const theta = Math.random() * Math.PI * 2;
      
      mesh.position.set(
        Math.cos(theta) * r,
        -8 + Math.random() * 18,
        Math.sin(theta) * r
      );
      
      mesh.userData = {
        speedY: 0.08 + Math.random() * 0.12,
        r,
        theta,
        baseScale: 0.5 + Math.random() * 0.8
      };
      mesh.scale.setScalar(mesh.userData.baseScale);
      
      this.bubblesGroup.add(mesh);
      this.bubbles.push(mesh);
    }
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'lactic') {
      // Acidificación: color verde amarillento (pH ~4.5)
      this.fluidMat.color.setHex(0x10b981);
      this.fluidMat.opacity = 0.55;
      this.bubblesGroup.visible = false; // Sin gas
    } else if (mode === 'alcoholic') {
      // Efervescencia intensa y color ambarino/vino
      this.fluidMat.color.setHex(0xd946ef);
      this.fluidMat.opacity = 0.4;
      this.bubblesGroup.visible = true; // Burbujas de CO2 activas
    } else {
      // Comparativo
      this.fluidMat.color.setHex(0x0284c7);
      this.fluidMat.opacity = 0.45;
      this.bubblesGroup.visible = true;
    }
  }

  setupInteraction() {
    this._viewerSession = new RastroViewerSession(this, () => this.bioreactorGroup, 18, 65);
  }

  onResize() {
    this._viewerSession?.resize();
  }

  animate() {
    if (!this._viewerSession?.visible()) return;
    this.animId = this._viewerSession.requestFrame(() => this.animate());
    const time = performance.now() * 0.001;

    if (this.bioreactorGroup) {
      this.bioreactorGroup.rotation.y += 0.003;
    }

    // Ascenso de burbujas de CO2
    if (this.bubblesGroup && this.bubblesGroup.visible) {
      this.bubbles.forEach(b => {
        b.position.y += b.userData.speedY;
        b.position.x += Math.sin(time * 3 + b.position.y) * 0.02;
        if (b.position.y > 11.5) {
          b.position.y = -8.5;
          const newR = Math.random() * 6.5;
          const newTheta = Math.random() * Math.PI * 2;
          b.position.x = Math.cos(newTheta) * newR;
          b.position.z = Math.sin(newTheta) * newR;
        }
      });
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    this._viewerSession?.dispose();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = Fermentation3D;
}
