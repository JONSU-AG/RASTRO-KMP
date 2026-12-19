/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Constructor Visual 3D: Carril de Aire, Deslizadores y Vectores de Velocidad (Three.js)
 */

class CollisionBuilder {
  constructor(scene, physics) {
    this.scene = scene;
    this.physics = physics;

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.trackY = 0.0;
    this.cartY = 0.35;

    this.initMaterials();
    this.buildTrack();
    this.buildCarts();
    this.buildVectors();
  }

  initMaterials() {
    this.matTrack = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.8,
      roughness: 0.25
    });

    this.matRailSurface = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.9,
      roughness: 0.15
    });

    this.matCart1 = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Cyan/Azul Carro 1
      metalness: 0.5,
      roughness: 0.3
    });

    this.matCart2 = new THREE.MeshStandardMaterial({
      color: 0xe11d48, // Rosa/Rojo Carro 2
      metalness: 0.5,
      roughness: 0.3
    });

    this.matBumper = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.7,
      roughness: 0.2
    });
  }

  buildTrack() {
    // 1. Riel principal horizontal (10 metros de longitud)
    const trackGeo = new THREE.BoxGeometry(10.2, 0.25, 0.8);
    const trackMesh = new THREE.Mesh(trackGeo, this.matTrack);
    trackMesh.position.set(0, this.trackY, 0);
    this.rootGroup.add(trackMesh);

    // Superficie brillante superior de deslizamiento
    const topGeo = new THREE.BoxGeometry(10.0, 0.02, 0.6);
    const topMesh = new THREE.Mesh(topGeo, this.matRailSurface);
    topMesh.position.set(0, this.trackY + 0.13, 0);
    this.rootGroup.add(topMesh);

    // 2. Marcas métricas en el carril
    for (let x = -4.5; x <= 4.5; x += 0.5) {
      const isMeter = Math.abs(x % 1.0) < 0.05;
      const markGeo = new THREE.BoxGeometry(isMeter ? 0.03 : 0.015, 0.005, isMeter ? 0.45 : 0.25);
      const markMat = new THREE.MeshBasicMaterial({ color: isMeter ? 0xffffff : 0x94a3b8 });
      const mark = new THREE.Mesh(markGeo, markMat);
      mark.position.set(x, this.trackY + 0.142, 0);
      this.rootGroup.add(mark);
    }

    // 3. Topes amortiguadores de los extremos
    [-5.0, 5.0].forEach(x => {
      const bumperGeo = new THREE.BoxGeometry(0.2, 0.6, 0.7);
      const bumperMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
      const bumper = new THREE.Mesh(bumperGeo, bumperMat);
      bumper.position.set(x, this.trackY + 0.3, 0);
      this.rootGroup.add(bumper);

      // Muelle de rebote de extremo
      const springGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.2, 12);
      const springMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9 });
      const spring = new THREE.Mesh(springGeo, springMat);
      spring.rotation.z = Math.PI / 2;
      spring.position.set(x > 0 ? x - 0.15 : x + 0.15, this.trackY + 0.35, 0);
      this.rootGroup.add(spring);
    });

    // 4. Patas de soporte del carril
    [-4.0, 0, 4.0].forEach(x => {
      const legGeo = new THREE.CylinderGeometry(0.06, 0.06, 1.2, 16);
      const leg = new THREE.Mesh(legGeo, this.matTrack);
      leg.position.set(x, this.trackY - 0.65, 0);
      this.rootGroup.add(leg);

      const footGeo = new THREE.CylinderGeometry(0.2, 0.25, 0.08, 16);
      const foot = new THREE.Mesh(footGeo, this.matTrack);
      foot.position.set(x, this.trackY - 1.25, 0);
      this.rootGroup.add(foot);
    });
  }

  buildCarts() {
    // Carro 1
    this.cart1 = new THREE.Group();
    this.bodyMesh1 = new THREE.Mesh(new THREE.BoxGeometry(1, 0.35, 0.55), this.matCart1);
    this.cart1.add(this.bodyMesh1);

    // Parachoques frontal derecho del Carro 1
    this.bumperMesh1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12), this.matBumper);
    this.bumperMesh1.rotation.z = Math.PI / 2;
    this.cart1.add(this.bumperMesh1);

    this.cart1.position.set(this.physics.x1, this.cartY, 0);
    this.rootGroup.add(this.cart1);

    // Carro 2
    this.cart2 = new THREE.Group();
    this.bodyMesh2 = new THREE.Mesh(new THREE.BoxGeometry(1, 0.35, 0.55), this.matCart2);
    this.cart2.add(this.bodyMesh2);

    // Parachoques frontal izquierdo del Carro 2
    this.bumperMesh2 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.12, 12), this.matBumper);
    this.bumperMesh2.rotation.z = Math.PI / 2;
    this.cart2.add(this.bumperMesh2);

    this.cart2.position.set(this.physics.x2, this.cartY, 0);
    this.rootGroup.add(this.cart2);

    this.updateCartGeometries();
  }

  buildVectors() {
    this.vectorGroup = new THREE.Group();

    // Flecha Velocidad 1 (Azul/Cyan)
    this.arrow1 = new THREE.ArrowHelper(
      new THREE.Vector3(1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      0x38bdf8,
      0.18,
      0.1
    );
    this.vectorGroup.add(this.arrow1);

    // Flecha Velocidad 2 (Rosa/Rojo)
    this.arrow2 = new THREE.ArrowHelper(
      new THREE.Vector3(-1, 0, 0),
      new THREE.Vector3(0, 0, 0),
      1.0,
      0xf43f5e,
      0.18,
      0.1
    );
    this.vectorGroup.add(this.arrow2);

    this.rootGroup.add(this.vectorGroup);
  }

  updateCartGeometries() {
    const w1 = this.physics.w1;
    const w2 = this.physics.w2;

    // Escalar carro 1
    this.bodyMesh1.scale.set(w1, 1, 1);
    this.bumperMesh1.position.set(0.5 * w1 + 0.05, 0, 0);

    // Escalar carro 2
    this.bodyMesh2.scale.set(w2, 1, 1);
    this.bumperMesh2.position.set(-0.5 * w2 - 0.05, 0, 0);
  }

  update() {
    const st = this.physics.getCurrentState();

    // Actualizar posiciones de los carros
    this.cart1.position.x = st.x1;
    this.cart2.position.x = st.x2;

    // Actualizar vectores de velocidad
    const v1 = st.v1;
    const v2 = st.v2;

    // Flecha 1
    const v1Len = Math.min(2.5, Math.abs(v1) * 0.45);
    const v1Dir = v1 >= 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);
    this.arrow1.position.set(st.x1, this.cartY + 0.45, 0);
    this.arrow1.setDirection(v1Dir);
    this.arrow1.setLength(Math.max(0.01, v1Len));

    // Flecha 2
    const v2Len = Math.min(2.5, Math.abs(v2) * 0.45);
    const v2Dir = v2 >= 0 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(-1, 0, 0);
    this.arrow2.position.set(st.x2, this.cartY + 0.45, 0);
    this.arrow2.setDirection(v2Dir);
    this.arrow2.setLength(Math.max(0.01, v2Len));
  }
}

window.CollisionBuilder = CollisionBuilder;

