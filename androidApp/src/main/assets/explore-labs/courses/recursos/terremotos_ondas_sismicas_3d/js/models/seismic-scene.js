/**
 * seismic-scene.js
 * Visualización 3D con Three.js r128 para Terremotos y Ondas Sísmicas:
 * bloque litosférico estratificado, plano de falla interactivo,
 * hipocentro, epicentro, propagación esférica de frentes de onda y
 * retícula de oscilación de partículas elásticas.
 */

class SeismicScene {
  constructor(container) {
    this.container = container;
    this.activeFault = 'normal'; // 'normal' | 'reverse' | 'strike_slip'
    this.activeWaveType = 'p_wave'; // 'p_wave' | 's_wave' | 'rayleigh_wave' | 'love_wave' | 'all'
    this.hypoDepth = 2.8;
    this.isEarthquakeTriggered = false;
    this.wavefrontProgress = 0.0;
    this.wavefrontSpeed = 0.015;

    this.initThree();
    this.buildCrustBlock();
    this.buildHypoAndEpicenter();
    this.buildWavefronts();
    this.buildParticleLattice();
    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 550;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0f18);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(12, 10, 14);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.target.set(0, -0.5, 0);
    this.controls.minDistance = 6;
    this.controls.maxDistance = 35;

    // Luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.65);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfffae6, 0.85);
    dirLight1.position.set(15, 20, 15);
    dirLight1.castShadow = true;
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x64b5f6, 0.35);
    dirLight2.position.set(-15, -10, -15);
    this.scene.add(dirLight2);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  // ==========================================
  // BLOQUE DE CORTEZA Y PLANO DE FALLA
  // ==========================================
  buildCrustBlock() {
    this.crustGroup = new THREE.Group();
    this.crustGroup.name = 'crust_group';

    // Bloque 1: Bloque de Muro (Footwall - Fijo)
    const footwallGeo = new THREE.BoxGeometry(6.0, 5.0, 8.0);
    const footwallMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.85,
      metalness: 0.1
    });
    this.footwallMesh = new THREE.Mesh(footwallGeo, footwallMat);
    this.footwallMesh.position.set(-3.0, -2.5, 0);
    this.crustGroup.add(this.footwallMesh);

    // Superficie terrestre del Footwall (terreno verde)
    const surfFootGeo = new THREE.PlaneGeometry(6.0, 8.0);
    const surfMat = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.9 });
    const surfFoot = new THREE.Mesh(surfFootGeo, surfMat);
    surfFoot.rotation.x = -Math.PI / 2;
    surfFoot.position.set(-3.0, 0.01, 0);
    this.crustGroup.add(surfFoot);

    // Bloque 2: Bloque de Techo (Hanging wall - Móvil según tipo de falla)
    const hangingGeo = new THREE.BoxGeometry(6.0, 5.0, 8.0);
    const hangingMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.85,
      metalness: 0.1
    });
    this.hangingMesh = new THREE.Mesh(hangingGeo, hangingMat);
    this.hangingMesh.position.set(3.0, -2.5, 0);
    this.crustGroup.add(this.hangingMesh);

    // Superficie del Hanging wall
    const surfHangGeo = new THREE.PlaneGeometry(6.0, 8.0);
    this.surfHang = new THREE.Mesh(surfHangGeo, surfMat);
    this.surfHang.rotation.x = -Math.PI / 2;
    this.surfHang.position.set(3.0, 0.01, 0);
    this.crustGroup.add(this.surfHang);

    // Plano de falla divisorio (interfaz de deslizamiento)
    const faultPlaneGeo = new THREE.PlaneGeometry(0.1, 5.2);
    const faultPlaneMat = new THREE.MeshBasicMaterial({
      color: 0xff3b30,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    this.faultPlane = new THREE.Mesh(faultPlaneGeo, faultPlaneMat);
    this.faultPlane.position.set(0, -2.5, 0);
    this.faultPlane.rotation.y = Math.PI / 2;
    this.crustGroup.add(this.faultPlane);

    this.scene.add(this.crustGroup);
  }

  setFaultType(type) {
    this.activeFault = type;
    // Animar desplazamiento geométrico de bloques
    if (type === 'normal') {
      // Techo desciende
      this.hangingMesh.position.set(3.0, -2.9, 0);
      this.surfHang.position.set(3.0, -0.39, 0);
    } else if (type === 'reverse') {
      // Techo asciende
      this.hangingMesh.position.set(3.0, -2.1, 0);
      this.surfHang.position.set(3.0, 0.41, 0);
    } else if (type === 'strike_slip') {
      // Desplazamiento horizontal lateral
      this.hangingMesh.position.set(3.0, -2.5, 0.8);
      this.surfHang.position.set(3.0, 0.01, 0.8);
    }
  }

  // ==========================================
  // HIPOCENTRO Y EPICENTRO
  // ==========================================
  buildHypoAndEpicenter() {
    this.hypoEpicGroup = new THREE.Group();
    this.hypoEpicGroup.name = 'hypocenter_epicenter';

    // 1. HIPOCENTRO (Foco Sísmico subterráneo)
    const hypoGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const hypoMat = new THREE.MeshBasicMaterial({ color: 0xff0044 });
    this.hypocenterMesh = new THREE.Mesh(hypoGeo, hypoMat);
    this.hypocenterMesh.position.set(0, -this.hypoDepth, 0);
    this.hypoEpicGroup.add(this.hypocenterMesh);

    // Halo brillante del hipocentro
    const haloGeo = new THREE.SphereGeometry(0.55, 16, 16);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xff7043,
      transparent: true,
      opacity: 0.4
    });
    this.hypoHalo = new THREE.Mesh(haloGeo, haloMat);
    this.hypocenterMesh.add(this.hypoHalo);

    // 2. EPICENTRO (Proyección vertical en superficie)
    this.epicenterGroup = new THREE.Group();
    this.epicenterGroup.position.set(0, 0.05, 0);

    // Círculos concéntricos de diana epicentral
    for (let r = 0.3; r <= 1.2; r += 0.4) {
      const ringGeo = new THREE.RingGeometry(r - 0.04, r, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffcc00,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      this.epicenterGroup.add(ring);
    }
    this.hypoEpicGroup.add(this.epicenterGroup);

    // 3. Columna de enlace ortogonal vertical
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -this.hypoDepth, 0),
      new THREE.Vector3(0, 0.05, 0)
    ]);
    const lineMat = new THREE.LineDashedMaterial({
      color: 0xffffff,
      dashSize: 0.2,
      gapSize: 0.1
    });
    this.verticalLink = new THREE.Line(lineGeo, lineMat);
    this.verticalLink.computeLineDistances();
    this.hypoEpicGroup.add(this.verticalLink);

    this.scene.add(this.hypoEpicGroup);
  }

  setHypocenterDepth(depth) {
    this.hypoDepth = depth;
    this.hypocenterMesh.position.y = -depth;
    this.verticalLink.geometry.setFromPoints([
      new THREE.Vector3(0, -depth, 0),
      new THREE.Vector3(0, 0.05, 0)
    ]);
    this.verticalLink.computeLineDistances();
  }

  // ==========================================
  // FRENTES DE ONDA EXPANSIVOS ESFÉRICOS
  // ==========================================
  buildWavefronts() {
    this.wavefrontGroup = new THREE.Group();
    this.wavefrontGroup.name = 'wavefronts_group';

    // Frentes esféricos concéntricos de Onda P (rápidos / amarillos)
    this.pWavefronts = [];
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.SphereGeometry(1.0, 24, 24);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffd54f,
        wireframe: true,
        transparent: true,
        opacity: 0.6
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.wavefrontGroup.add(mesh);
      this.pWavefronts.push(mesh);
    }

    // Frentes esféricos de Onda S (intermedios / rojos)
    this.sWavefronts = [];
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.SphereGeometry(1.0, 24, 24);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff3d00,
        wireframe: true,
        transparent: true,
        opacity: 0.65
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      this.wavefrontGroup.add(mesh);
      this.sWavefronts.push(mesh);
    }

    // Anillos de Ondas Superficiales (Rayleigh / Love)
    this.surfaceWavefronts = [];
    for (let i = 0; i < 3; i++) {
      const geo = new THREE.RingGeometry(0.9, 1.0, 32);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.8
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.y = 0.06;
      mesh.visible = false;
      this.wavefrontGroup.add(mesh);
      this.surfaceWavefronts.push(mesh);
    }

    this.scene.add(this.wavefrontGroup);
  }

  // ==========================================
  // RETÍCULA DE OSCILACIÓN DE PARTÍCULAS
  // ==========================================
  buildParticleLattice() {
    this.latticeGroup = new THREE.Group();
    this.latticeGroup.name = 'particle_lattice';
    this.latticeGroup.position.set(0, 3.2, 0); // situada sobre el bloque para visualización pedagógica clara

    this.particles = [];
    const rows = 5;
    const cols = 9;
    const spacing = 0.7;

    const pGeo = new THREE.SphereGeometry(0.09, 8, 8);
    const pMat = new THREE.MeshStandardMaterial({ color: 0x00e5ff, roughness: 0.5 });

    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const x = (j - cols / 2 + 0.5) * spacing;
        const z = (i - rows / 2 + 0.5) * spacing;
        const p = new THREE.Mesh(pGeo, pMat);
        p.position.set(x, 0, z);
        p.userData = { baseX: x, baseZ: z, baseIndex: j, row: i };
        this.latticeGroup.add(p);
        this.particles.push(p);
      }
    }

    this.scene.add(this.latticeGroup);
  }

  setWaveType(waveType) {
    this.activeWaveType = waveType;
  }

  triggerEarthquake() {
    this.isEarthquakeTriggered = true;
    this.wavefrontProgress = 0.0;

    // Hacer visibles frentes de onda
    this.pWavefronts.forEach(w => { w.visible = true; w.position.set(0, -this.hypoDepth, 0); });
    this.sWavefronts.forEach(w => { w.visible = true; w.position.set(0, -this.hypoDepth, 0); });
    this.surfaceWavefronts.forEach(w => { w.visible = true; w.position.set(0, 0.06, 0); });

    if (this.onEarthquakeTrigger) {
      this.onEarthquakeTrigger();
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const time = performance.now() * 0.005;

    // 1. Dinámica de propagación de frentes de onda
    if (this.isEarthquakeTriggered) {
      this.wavefrontProgress += this.wavefrontSpeed;

      // Ondas P: radio = progress * 10
      this.pWavefronts.forEach((w, idx) => {
        const offset = idx * 0.25;
        const r = Math.max(0.1, (this.wavefrontProgress - offset) * 11.0);
        w.scale.set(r, r, r);
        w.material.opacity = Math.max(0, 0.8 - (r / 12.0));
      });

      // Ondas S: más lentas (~60% de Vp)
      this.sWavefronts.forEach((w, idx) => {
        const offset = idx * 0.25;
        const r = Math.max(0.1, (this.wavefrontProgress - offset) * 6.5);
        w.scale.set(r, r, r);
        w.material.opacity = Math.max(0, 0.8 - (r / 9.0));
      });

      // Ondas Superficiales: expansión horizontal
      this.surfaceWavefronts.forEach((w, idx) => {
        const offset = idx * 0.3;
        const r = Math.max(0.1, (this.wavefrontProgress - offset) * 5.0);
        w.scale.set(r, r, r);
        w.material.opacity = Math.max(0, 0.8 - (r / 7.0));
      });

      if (this.wavefrontProgress > 1.5) {
        this.wavefrontProgress = 0.0; // ciclo continuo mientras esté activo
      }
    }

    // 2. Animación de oscilación de partículas según tipo de onda
    this.particles.forEach(p => {
      const k = 0.8;
      const phase = time - p.userData.baseIndex * k;

      if (this.activeWaveType === 'p_wave') {
        // Onda P: Longitudinal (desplazamiento en X paralelo al avance)
        p.position.x = p.userData.baseX + Math.sin(phase) * 0.22;
        p.position.y = 0;
        p.position.z = p.userData.baseZ;
      } else if (this.activeWaveType === 's_wave') {
        // Onda S: Transversal (desplazamiento en Y o Z perpendicular al avance)
        p.position.x = p.userData.baseX;
        p.position.y = Math.sin(phase) * 0.28;
        p.position.z = p.userData.baseZ;
      } else if (this.activeWaveType === 'rayleigh_wave') {
        // Onda Rayleigh: Elipse retrógrada en X-Y
        p.position.x = p.userData.baseX + Math.cos(phase) * 0.18;
        p.position.y = Math.sin(phase) * 0.24;
        p.position.z = p.userData.baseZ;
      } else if (this.activeWaveType === 'love_wave') {
        // Onda Love: Cizalla horizontal pura en Z (perpendicular a X)
        p.position.x = p.userData.baseX;
        p.position.y = 0;
        p.position.z = p.userData.baseZ + Math.sin(phase) * 0.26;
      } else {
        // Compuesto / Todos
        p.position.x = p.userData.baseX + Math.sin(phase * 0.7) * 0.12;
        p.position.y = Math.sin(phase) * 0.15;
        p.position.z = p.userData.baseZ + Math.cos(phase * 0.8) * 0.12;
      }
    });

    // Pulso del hipocentro
    if (this.hypoHalo) {
      const s = 1.0 + Math.sin(time * 3) * 0.3;
      this.hypoHalo.scale.set(s, s, s);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SeismicScene };
}
