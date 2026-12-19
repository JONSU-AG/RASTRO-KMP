/**
 * Constructor del Modelo 3D del Volcán con Corte Transversal y Erupción
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class VolcanoBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'volcano_root';
    this.scene.add(this.root);

    this.isErupting = false;
    this.isCutawayOpen = true;
    this.selectables = [];
    this.animatedParticles = [];
    this.bombs = [];

    this._createMaterials();
    this._buildSubterraneanCrust();
    this._buildMagmaChamber();
    this._buildConduits();
    this._buildStratifiedCone();
    this._buildCrater();
    this._buildLavaFlows();
    this._buildEruptionSystem();
  }

  _createMaterials() {
    this.materials = {
      // Corteza y terreno base
      crustRock: new THREE.MeshStandardMaterial({
        color: 0x27272a, // Roca basáltica oscura
        roughness: 0.9,
        metalness: 0.1
      }),
      crustSection: new THREE.MeshStandardMaterial({
        color: 0x44403c, // Cara de corte geológico
        roughness: 0.8
      }),
      // Capas estratificadas internas (corte)
      strataLava: new THREE.MeshStandardMaterial({
        color: 0x1c1917, // Colada antigua solidificada
        roughness: 0.7
      }),
      strataTephra: new THREE.MeshStandardMaterial({
        color: 0x78350f, // Capa de piroclastos y toba parda
        roughness: 0.95
      }),
      // Magma activo subterráneo
      magmaCore: new THREE.MeshStandardMaterial({
        color: 0xff3b30,
        emissive: 0xff4500,
        emissiveIntensity: 1.0,
        roughness: 0.3
      }),
      magmaGlow: new THREE.MeshBasicMaterial({
        color: 0xff7a00,
        transparent: true,
        opacity: 0.45,
        side: THREE.BackSide
      }),
      // Lava superficial
      lavaCrust: new THREE.MeshStandardMaterial({
        color: 0xff4500,
        emissive: 0xff2200,
        emissiveIntensity: 0.85,
        roughness: 0.5
      }),
      lavaHot: new THREE.MeshBasicMaterial({
        color: 0xffd60a
      }),
      // Cono volcánico exterior
      flankRock: new THREE.MeshStandardMaterial({
        color: 0x3f3f46,
        roughness: 0.95
      }),
      vegetationBase: new THREE.MeshStandardMaterial({
        color: 0x1e3a1e, // Falda baja con vegetación
        roughness: 0.9
      }),
      snowSummit: new THREE.MeshStandardMaterial({
        color: 0xe4e4e7, // Nieve en cumbre alta
        roughness: 0.4
      }),
      // Nube piroclástica y ceniza
      ashCloud: new THREE.MeshStandardMaterial({
        color: 0x52525b,
        transparent: true,
        opacity: 0.82,
        roughness: 1.0
      }),
      ashDark: new THREE.MeshStandardMaterial({
        color: 0x27272a,
        transparent: true,
        opacity: 0.9,
        roughness: 1.0
      }),
      // Bombas volcánicas incandescentes
      bombMaterial: new THREE.MeshBasicMaterial({
        color: 0xff9500
      })
    };
  }

  _buildSubterraneanCrust() {
    this.crustGroup = new THREE.Group();
    this.crustGroup.name = 'crust_group';

    // Bloque base de corteza con corte a 90° (cuadrante frontal derecho abierto)
    // Usamos 3 prismas para dejar el cuadrante (X > 0, Z > 0) visible en sección transversal
    const blockMat = this.materials.crustRock;
    const sectionMat = this.materials.crustSection;

    // Bloque posterior (-Z)
    const backGeo = new THREE.BoxGeometry(16, 5, 8);
    const backMesh = new THREE.Mesh(backGeo, [blockMat, blockMat, blockMat, blockMat, sectionMat, blockMat]);
    backMesh.position.set(0, -2.5, -4);
    backMesh.userData = { structureId: 'corte_estratigrafico' };
    this.crustGroup.add(backMesh);
    this.selectables.push(backMesh);

    // Bloque lateral izquierdo (-X, +Z)
    const leftGeo = new THREE.BoxGeometry(8, 5, 8);
    const leftMesh = new THREE.Mesh(leftGeo, [sectionMat, blockMat, blockMat, blockMat, blockMat, blockMat]);
    leftMesh.position.set(-4, -2.5, 4);
    leftMesh.userData = { structureId: 'corte_estratigrafico' };
    this.crustGroup.add(leftMesh);
    this.selectables.push(leftMesh);

    // Cuadrante desmontable / móvil (+X, +Z)
    this.frontCrustQuadrant = new THREE.Group();
    const frontGeo = new THREE.BoxGeometry(8, 5, 8);
    const frontMesh = new THREE.Mesh(frontGeo, blockMat);
    frontMesh.position.set(4, -2.5, 4);
    frontMesh.userData = { structureId: 'corte_estratigrafico' };
    this.frontCrustQuadrant.add(frontMesh);
    this.selectables.push(frontMesh);
    this.crustGroup.add(this.frontCrustQuadrant);

    this.root.add(this.crustGroup);
  }

  _buildMagmaChamber() {
    this.magmaChamberGroup = new THREE.Group();
    this.magmaChamberGroup.position.set(0, -3.2, 0);
    this.magmaChamberGroup.userData = { structureId: 'camara_magmatica' };

    // Depósito elipsoidal de magma
    const chamberGeo = new THREE.SphereGeometry(2.4, 32, 24);
    chamberGeo.scale(1.2, 0.75, 1.2);
    this.magmaChamberMesh = new THREE.Mesh(chamberGeo, this.materials.magmaCore);
    this.magmaChamberMesh.userData = { structureId: 'camara_magmatica' };
    this.magmaChamberGroup.add(this.magmaChamberMesh);
    this.selectables.push(this.magmaChamberMesh);

    // Resplandor térmico perimetral
    const glowGeo = new THREE.SphereGeometry(2.7, 24, 20);
    glowGeo.scale(1.2, 0.75, 1.2);
    const glowMesh = new THREE.Mesh(glowGeo, this.materials.magmaGlow);
    glowMesh.userData = { structureId: 'camara_magmatica' };
    this.magmaChamberGroup.add(glowMesh);

    // Luz puntual emitida por el magma subterráneo
    this.magmaLight = new THREE.PointLight(0xff5500, 2.5, 9);
    this.magmaChamberGroup.add(this.magmaLight);

    this.root.add(this.magmaChamberGroup);
  }

  _buildConduits() {
    this.conduitsGroup = new THREE.Group();

    // 1. Chimenea Principal (Cilindro vertical desde la cámara hasta la cumbre Y = 4.2)
    const mainHeight = 7.6;
    const mainGeo = new THREE.CylinderGeometry(0.55, 0.75, mainHeight, 24, 1, false);
    mainGeo.translate(0, mainHeight / 2 - 3.2, 0);

    this.mainConduitMesh = new THREE.Mesh(mainGeo, this.materials.magmaCore);
    this.mainConduitMesh.userData = { structureId: 'chimenea_principal' };
    this.conduitsGroup.add(this.mainConduitMesh);
    this.selectables.push(this.mainConduitMesh);

    // 2. Chimenea Secundaria (Conducto parásito ramificado hacia el flanco)
    const secCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.5, 0),
      new THREE.Vector3(1.2, 0.8, -0.6),
      new THREE.Vector3(3.2, 1.8, -1.2)
    ]);
    const secGeo = new THREE.TubeGeometry(secCurve, 20, 0.28, 12, false);
    this.secConduitMesh = new THREE.Mesh(secGeo, this.materials.magmaCore);
    this.secConduitMesh.userData = { structureId: 'chimenea_secundaria' };
    this.conduitsGroup.add(this.secConduitMesh);
    this.selectables.push(this.secConduitMesh);

    // Cono adventicio parásito en el flanco exterior
    const advConeGeo = new THREE.ConeGeometry(1.2, 1.4, 16);
    advConeGeo.translate(0, 0.7, 0);
    const advConeMesh = new THREE.Mesh(advConeGeo, this.materials.flankRock);
    advConeMesh.position.set(3.2, 1.2, -1.2);
    advConeMesh.userData = { structureId: 'chimenea_secundaria' };
    this.conduitsGroup.add(advConeMesh);
    this.selectables.push(advConeMesh);

    // Cráter del cono adventicio
    const advCraterGeo = new THREE.CylinderGeometry(0.3, 0.1, 0.4, 12);
    const advCraterMesh = new THREE.Mesh(advCraterGeo, this.materials.magmaCore);
    advCraterMesh.position.set(3.2, 2.5, -1.2);
    advCraterMesh.userData = { structureId: 'chimenea_secundaria' };
    this.conduitsGroup.add(advCraterMesh);

    this.root.add(this.conduitsGroup);
  }

  _buildStratifiedCone() {
    this.coneGroup = new THREE.Group();
    this.coneGroup.name = 'cone_group';

    // Construimos el cono principal con un corte de 90° (arco de 0 a 1.5 * PI)
    // El estratovolcán se compone de capas alternadas de lava y piroclastos
    const coneHeight = 4.4;
    const baseRadius = 7.5;
    const summitRadius = 1.35;

    // Cuerpo principal de 270 grados (con corte transversal permanente visible)
    const mainConeGeo = new THREE.CylinderGeometry(summitRadius, baseRadius, coneHeight, 36, 6, false, 0, Math.PI * 1.5);
    mainConeGeo.translate(0, coneHeight / 2, 0);

    this.coneMesh = new THREE.Mesh(mainConeGeo, this.materials.flankRock);
    this.coneMesh.userData = { structureId: 'cono_volcanico' };
    this.coneGroup.add(this.coneMesh);
    this.selectables.push(this.coneMesh);

    // Caras de corte geológico transversal que muestran los estratos alternados
    this._buildCrossSectionStrata(coneHeight, baseRadius, summitRadius);

    // Cuadrante frontal móvil de 90° (para abrir o cerrar el corte transversal)
    this.frontConeQuadrant = new THREE.Group();
    const frontConeGeo = new THREE.CylinderGeometry(summitRadius, baseRadius, coneHeight, 16, 6, false, Math.PI * 1.5, Math.PI * 0.5);
    frontConeGeo.translate(0, coneHeight / 2, 0);
    const frontConeMesh = new THREE.Mesh(frontConeGeo, this.materials.flankRock);
    frontConeMesh.userData = { structureId: 'cono_volcanico' };
    this.frontConeQuadrant.add(frontConeMesh);
    this.selectables.push(frontConeMesh);
    this.coneGroup.add(this.frontConeQuadrant);

    this.root.add(this.coneGroup);
  }

  _buildCrossSectionStrata(height, rBase, rSummit) {
    // Genera franjas estratificadas de colores alternos en las dos caras planas del corte
    // Cara 1: Plano X = 0 (ángulo 0)
    // Cara 2: Plano Z = 0 (ángulo 1.5 * PI = -90°)
    const strataGroup = new THREE.Group();
    strataGroup.userData = { structureId: 'corte_estratigrafico' };

    const layers = 8;
    for (let i = 0; i < layers; i++) {
      const yBottom = (i / layers) * height;
      const yTop = ((i + 1) / layers) * height;
      const mat = (i % 2 === 0) ? this.materials.strataLava : this.materials.strataTephra;

      // Cara a lo largo de +X (plano Z = 0)
      const r1 = rBase - (rBase - rSummit) * (yBottom / height);
      const r2 = rBase - (rBase - rSummit) * (yTop / height);

      const shape1 = new THREE.Shape();
      shape1.moveTo(0.55, yBottom);
      shape1.lineTo(r1, yBottom);
      shape1.lineTo(r2, yTop);
      shape1.lineTo(0.55, yTop);
      shape1.closePath();

      const geom1 = new THREE.ShapeGeometry(shape1);
      const mesh1 = new THREE.Mesh(geom1, mat);
      mesh1.userData = { structureId: 'corte_estratigrafico' };
      strataGroup.add(mesh1);
      this.selectables.push(mesh1);

      // Cara a lo largo de +Z (plano X = 0)
      const shape2 = new THREE.Shape();
      shape2.moveTo(0.55, yBottom);
      shape2.lineTo(r1, yBottom);
      shape2.lineTo(r2, yTop);
      shape2.lineTo(0.55, yTop);
      shape2.closePath();

      const geom2 = new THREE.ShapeGeometry(shape2);
      geom2.rotateY(Math.PI / 2);
      const mesh2 = new THREE.Mesh(geom2, mat);
      mesh2.userData = { structureId: 'corte_estratigrafico' };
      strataGroup.add(mesh2);
      this.selectables.push(mesh2);
    }

    this.coneGroup.add(strataGroup);
  }

  _buildCrater() {
    this.craterGroup = new THREE.Group();
    this.craterGroup.position.set(0, 4.4, 0);
    this.craterGroup.userData = { structureId: 'crater' };

    // Cráter en forma de embudo invertido cóncavo
    const craterGeo = new THREE.ConeGeometry(1.3, 0.9, 24, 1, true);
    craterGeo.rotateX(Math.PI);
    craterGeo.translate(0, -0.45, 0);

    this.craterMesh = new THREE.Mesh(craterGeo, this.materials.flankRock);
    this.craterMesh.userData = { structureId: 'crater' };
    this.craterGroup.add(this.craterMesh);
    this.selectables.push(this.craterMesh);

    // Fondo del cráter con lago de lava incandescente
    const lakeGeo = new THREE.CircleGeometry(0.55, 16);
    lakeGeo.rotateX(-Math.PI / 2);
    lakeGeo.translate(0, -0.85, 0);
    this.craterLakeMesh = new THREE.Mesh(lakeGeo, this.materials.magmaCore);
    this.craterLakeMesh.userData = { structureId: 'crater' };
    this.craterGroup.add(this.craterLakeMesh);
    this.selectables.push(this.craterLakeMesh);

    this.root.add(this.craterGroup);
  }

  _buildLavaFlows() {
    this.lavaGroup = new THREE.Group();
    this.lavaGroup.userData = { structureId: 'colada_lava' };

    // Tres lenguas de lava que descienden por las laderas exteriores (-Z y -X)
    const paths = [
      // Colada 1 (Noroeste)
      [
        new THREE.Vector3(0, 4.3, 0),
        new THREE.Vector3(-1.0, 3.6, -0.9),
        new THREE.Vector3(-2.2, 2.6, -1.8),
        new THREE.Vector3(-3.8, 1.4, -2.9),
        new THREE.Vector3(-5.8, 0.2, -4.2)
      ],
      // Colada 2 (Norte)
      [
        new THREE.Vector3(0, 4.3, 0),
        new THREE.Vector3(0.5, 3.5, -1.2),
        new THREE.Vector3(0.8, 2.2, -2.8),
        new THREE.Vector3(1.4, 1.1, -4.5),
        new THREE.Vector3(1.8, 0.2, -6.2)
      ],
      // Colada 3 (Oeste)
      [
        new THREE.Vector3(0, 4.3, 0),
        new THREE.Vector3(-1.2, 3.4, 0.4),
        new THREE.Vector3(-2.9, 2.1, 0.8),
        new THREE.Vector3(-4.8, 0.9, 1.4),
        new THREE.Vector3(-6.5, 0.2, 1.8)
      ]
    ];

    paths.forEach(pts => {
      const curve = new THREE.CatmullRomCurve3(pts);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.26, 8, false);
      const tubeMesh = new THREE.Mesh(tubeGeo, this.materials.lavaCrust);
      tubeMesh.userData = { structureId: 'colada_lava' };
      this.lavaGroup.add(tubeMesh);
      this.selectables.push(tubeMesh);
    });

    this.root.add(this.lavaGroup);
  }

  _buildEruptionSystem() {
    this.eruptionGroup = new THREE.Group();
    this.eruptionGroup.name = 'eruption_group';

    // 1. Columna eruptiva de ceniza (Conjunto de esferas de gas y ceniza que ascienden)
    this.ashPlumeParticles = [];
    const plumeParticleCount = 28;
    for (let i = 0; i < plumeParticleCount; i++) {
      const size = 0.4 + Math.random() * 0.7;
      const sphereGeo = new THREE.SphereGeometry(size, 8, 8);
      const mat = Math.random() > 0.4 ? this.materials.ashCloud : this.materials.ashDark;
      const mesh = new THREE.Mesh(sphereGeo, mat);

      mesh.position.set(
        (Math.random() - 0.5) * 0.8,
        4.4 + Math.random() * 7.5,
        (Math.random() - 0.5) * 0.8
      );
      mesh.userData = {
        structureId: 'columna_ceniza',
        baseScale: size,
        speedY: 1.8 + Math.random() * 2.2,
        wobbleSpeed: 2.0 + Math.random() * 3.0,
        driftX: (Math.random() - 0.5) * 0.8,
        driftZ: (Math.random() - 0.5) * 0.8,
        initY: 4.4
      };

      this.eruptionGroup.add(mesh);
      this.ashPlumeParticles.push(mesh);
      this.selectables.push(mesh);
    }

    // 2. Bombas volcánicas (Piroclastos balísticos incandescentes)
    this.bombs = [];
    const bombCount = 14;
    for (let i = 0; i < bombCount; i++) {
      const bombGeo = new THREE.DodecahedronGeometry(0.18 + Math.random() * 0.14, 0);
      const bombMesh = new THREE.Mesh(bombGeo, this.materials.bombMaterial);
      bombMesh.userData = {
        structureId: 'bombas_volcanicas',
        active: false,
        velocity: new THREE.Vector3(),
        gravity: -9.8,
        life: 0,
        maxLife: 2.5
      };
      bombMesh.visible = false;
      this.eruptionGroup.add(bombMesh);
      this.bombs.push(bombMesh);
      this.selectables.push(bombMesh);
    }

    // Luz de resplandor eruptivo en el cráter
    this.craterLight = new THREE.PointLight(0xff4500, 3.5, 15);
    this.craterLight.position.set(0, 5.0, 0);
    this.eruptionGroup.add(this.craterLight);

    // Por defecto en reposo (la columna está en modo fumarola suave)
    this.setErupting(false);

    this.root.add(this.eruptionGroup);
  }

  setCutaway(isOpen) {
    this.isCutawayOpen = isOpen;
    const targetOffset = isOpen ? 4.5 : 0;

    // Desplazar cuadrante frontal para abrir/cerrar
    if (this.frontCrustQuadrant && this.frontConeQuadrant) {
      this.frontCrustQuadrant.position.set(targetOffset, 0, targetOffset);
      this.frontConeQuadrant.position.set(targetOffset, 0, targetOffset);
      this.frontCrustQuadrant.visible = !isOpen || targetOffset > 0;
      this.frontConeQuadrant.visible = !isOpen || targetOffset > 0;
    }
  }

  setErupting(erupting) {
    this.isErupting = erupting;
    this.craterLight.intensity = erupting ? 5.5 : 1.2;

    if (erupting) {
      this.materials.magmaCore.emissiveIntensity = 1.6;
      this.materials.lavaCrust.emissiveIntensity = 1.3;
      // Lanzar ráfagas de bombas volcánicas
      this.bombs.forEach(b => this._launchBomb(b));
    } else {
      this.materials.magmaCore.emissiveIntensity = 0.9;
      this.materials.lavaCrust.emissiveIntensity = 0.7;
      this.bombs.forEach(b => {
        b.visible = false;
        b.userData.active = false;
      });
    }
  }

  _launchBomb(bomb) {
    bomb.visible = true;
    bomb.userData.active = true;
    bomb.userData.life = 0;
    bomb.position.set((Math.random() - 0.5) * 0.4, 4.4, (Math.random() - 0.5) * 0.4);

    // Vector de lanzamiento balístico divergente
    const angle = Math.random() * Math.PI * 2;
    const spread = 2.5 + Math.random() * 3.5;
    const upward = 6.5 + Math.random() * 4.5;

    bomb.userData.velocity.set(
      Math.cos(angle) * spread,
      upward,
      Math.sin(angle) * spread
    );
  }

  update(delta) {
    const time = performance.now() * 0.001;

    // 1. Pulsación de calor en la cámara magmática y conductos
    const pulse = 1.0 + Math.sin(time * 3.5) * 0.25;
    if (this.magmaLight) {
      this.magmaLight.intensity = (this.isErupting ? 3.8 : 2.2) * pulse;
    }

    // 2. Animación de la columna de ceniza y fumarola
    this.ashPlumeParticles.forEach(p => {
      const u = p.userData;
      p.position.y += u.speedY * delta * (this.isErupting ? 1.8 : 0.6);
      p.position.x += Math.sin(time * u.wobbleSpeed + p.position.y) * 0.015 + u.driftX * delta * 0.4;
      p.position.z += Math.cos(time * u.wobbleSpeed + p.position.y) * 0.015 + u.driftZ * delta * 0.4;

      // Al subir, se ensancha formando la nube de hongo / paraguas
      const heightRatio = Math.min((p.position.y - u.initY) / 7.5, 1.0);
      const scaleExp = u.baseScale * (1.0 + heightRatio * (this.isErupting ? 3.5 : 1.5));
      p.scale.set(scaleExp, scaleExp * 0.85, scaleExp);

      // Reiniciar al alcanzar el tope
      if (p.position.y > 12.5) {
        p.position.y = u.initY + Math.random() * 0.3;
        p.position.x = (Math.random() - 0.5) * 0.4;
        p.position.z = (Math.random() - 0.5) * 0.4;
      }
    });

    // 3. Animación balística de bombas volcánicas si está en erupción
    if (this.isErupting) {
      this.bombs.forEach(b => {
        if (!b.userData.active) {
          if (Math.random() < 0.03) this._launchBomb(b);
          return;
        }

        b.userData.life += delta;
        b.position.x += b.userData.velocity.x * delta;
        b.position.y += b.userData.velocity.y * delta;
        b.position.z += b.userData.velocity.z * delta;

        // Gravedad
        b.userData.velocity.y += b.userData.gravity * delta;

        // Rotación de caída libre
        b.rotation.x += delta * 5.0;
        b.rotation.y += delta * 6.0;

        // Si toca el suelo o expira vida, reiniciar
        if (b.position.y < 0.2 || b.userData.life > b.userData.maxLife) {
          b.userData.active = false;
          b.visible = false;
        }
      });
    }
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = VolcanoBuilder;
}
