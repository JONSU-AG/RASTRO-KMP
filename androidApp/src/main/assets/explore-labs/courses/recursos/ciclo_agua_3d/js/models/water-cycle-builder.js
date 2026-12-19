/**
 * Constructor del Paisaje 3D y Sistema de Partículas del Ciclo del Agua
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class WaterCycleBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'water_cycle_root';
    this.scene.add(this.root);

    this.activeProcess = null;
    this.selectables = [];
    this.particles = [];

    this._createMaterials();
    this._buildLandscape();
    this._buildOcean();
    this._buildRiver();
    this._buildAquiferCutaway();
    this._buildForest();
    this._buildSunAndClouds();
    this._buildParticleSystems();
  }

  _createMaterials() {
    this.materials = {
      // Océano y agua superficial
      oceanWater: new THREE.MeshPhysicalMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.75,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.6,
        depthWrite: false
      }),
      riverWater: new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.2,
        metalness: 0.1
      }),
      // Terreno
      grassPlain: new THREE.MeshStandardMaterial({
        color: 0x15803d, // Pradera verde costera
        roughness: 0.85
      }),
      mountainRock: new THREE.MeshStandardMaterial({
        color: 0x4b5563, // Roca alpina gris
        roughness: 0.9
      }),
      mountainSnow: new THREE.MeshStandardMaterial({
        color: 0xf8fafc, // Glaciar y cumbres nevadas
        roughness: 0.4
      }),
      beachSand: new THREE.MeshStandardMaterial({
        color: 0xd97706, // Arena de playa
        roughness: 0.95
      }),
      // Subsuelo y acuífero (corte geológico)
      topsoil: new THREE.MeshStandardMaterial({
        color: 0x78350f, // Suelo fértil no saturado
        roughness: 0.9
      }),
      aquiferRock: new THREE.MeshStandardMaterial({
        color: 0xa8a29e, // Estrato poroso permeable
        roughness: 0.85
      }),
      waterTablePlane: new THREE.MeshStandardMaterial({
        color: 0x0ea5e9, // Nivel freático saturado
        transparent: true,
        opacity: 0.55
      }),
      bedrock: new THREE.MeshStandardMaterial({
        color: 0x1c1917, // Basamento impermeable
        roughness: 0.95
      }),
      // Nubes y atmósfera
      cloudMat: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.9,
        transparent: true,
        opacity: 0.88
      }),
      sunCore: new THREE.MeshBasicMaterial({
        color: 0xfacc15
      }),
      sunGlow: new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.35,
        side: THREE.BackSide
      })
    };
  }

  _buildLandscape() {
    this.landscapeGroup = new THREE.Group();
    this.landscapeGroup.name = 'landscape';

    // Modelamos el relieve mediante una malla de terreno modificada (Grid de 40x30)
    const gridX = 40;
    const gridZ = 30;
    const width = 20;
    const depth = 14;
    const terrainGeo = new THREE.PlaneGeometry(width, depth, gridX, gridZ);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);

      let y = 0;
      if (x < -3.5) {
        // Cuenca oceánica profunda
        y = -1.2;
      } else if (x < -2.0) {
        // Playa y costa suave
        const t = (x - (-3.5)) / 1.5;
        y = -1.2 + t * 1.4;
      } else if (x < 3.0) {
        // Llanura y colinas onduladas
        y = 0.2 + Math.sin(x * 1.2) * 0.3 + Math.cos(z * 0.8) * 0.25;
      } else {
        // Cadena montañosa empinada
        const t = (x - 3.0) / 7.0;
        const mountainRidge = Math.sin(t * Math.PI * 0.7) * 4.8;
        const ridges = Math.cos(z * 1.1) * 0.8;
        y = 0.5 + mountainRidge + ridges;
      }

      // Cauce del río (depresión sinusoidal)
      if (x > -3.5 && x < 6.5) {
        const riverZ = Math.sin(x * 0.8) * 1.8;
        const distToRiver = Math.abs(z - riverZ);
        if (distToRiver < 0.9) {
          y -= (0.9 - distToRiver) * 0.5;
        }
      }

      pos.setY(i, y);
    }
    terrainGeo.computeVertexNormals();

    this.terrainMesh = new THREE.Mesh(terrainGeo, this.materials.grassPlain);
    this.terrainMesh.userData = { processId: 'escorrentia' };
    this.landscapeGroup.add(this.terrainMesh);
    this.selectables.push(this.terrainMesh);

    // Cumbres nevadas / Glaciar (X > 5.5, Y > 3.2)
    const snowGeo = new THREE.ConeGeometry(3.5, 3.8, 16);
    snowGeo.translate(0, 1.9, 0);
    const snowMesh1 = new THREE.Mesh(snowGeo, this.materials.mountainSnow);
    snowMesh1.position.set(7.2, 2.8, -1.8);
    snowMesh1.userData = { processId: 'almacenamiento' };
    this.landscapeGroup.add(snowMesh1);
    this.selectables.push(snowMesh1);

    const snowMesh2 = new THREE.Mesh(snowGeo, this.materials.mountainSnow);
    snowMesh2.position.set(6.5, 2.5, 2.2);
    snowMesh2.scale.set(0.85, 0.85, 0.85);
    snowMesh2.userData = { processId: 'almacenamiento' };
    this.landscapeGroup.add(snowMesh2);
    this.selectables.push(snowMesh2);

    this.root.add(this.landscapeGroup);
  }

  _buildOcean() {
    this.oceanGroup = new THREE.Group();
    this.oceanGroup.userData = { processId: 'almacenamiento' };

    // Malla horizontal del agua del océano
    const waterGeo = new THREE.PlaneGeometry(8, 14, 20, 20);
    waterGeo.rotateX(-Math.PI / 2);
    this.oceanWaterMesh = new THREE.Mesh(waterGeo, this.materials.oceanWater);
    this.oceanWaterMesh.position.set(-6.5, -0.05, 0);
    this.oceanWaterMesh.userData = { processId: 'almacenamiento' };
    this.oceanGroup.add(this.oceanWaterMesh);
    this.selectables.push(this.oceanWaterMesh);

    this.root.add(this.oceanGroup);
  }

  _buildRiver() {
    this.riverGroup = new THREE.Group();
    this.riverGroup.userData = { processId: 'escorrentia' };

    // Línea de meandro del río desde la nieve hasta el océano
    const riverPoints = [
      new THREE.Vector3(6.5, 2.6, -1.2),
      new THREE.Vector3(4.5, 1.6, 0.2),
      new THREE.Vector3(2.5, 0.7, 1.4),
      new THREE.Vector3(0.5, 0.4, 0.8),
      new THREE.Vector3(-1.5, 0.2, -0.6),
      new THREE.Vector3(-3.5, 0.0, -0.2),
      new THREE.Vector3(-4.5, -0.05, 0.0)
    ];

    const riverCurve = new THREE.CatmullRomCurve3(riverPoints);
    const riverGeo = new THREE.TubeGeometry(riverCurve, 40, 0.28, 8, false);
    this.riverMesh = new THREE.Mesh(riverGeo, this.materials.riverWater);
    this.riverMesh.userData = { processId: 'escorrentia' };
    this.riverGroup.add(this.riverMesh);
    this.selectables.push(this.riverMesh);

    this.root.add(this.riverGroup);
  }

  _buildAquiferCutaway() {
    this.aquiferGroup = new THREE.Group();
    this.aquiferGroup.position.set(0, 0, 7.0); // Borde frontal de corte
    this.aquiferGroup.userData = { processId: 'infiltracion' };

    // 1. Capa de Suelo Superior (Infiltración no saturada)
    const soilGeo = new THREE.BoxGeometry(20, 0.8, 0.2);
    soilGeo.translate(0, -0.4, 0);
    const soilMesh = new THREE.Mesh(soilGeo, this.materials.topsoil);
    soilMesh.userData = { processId: 'infiltracion' };
    this.aquiferGroup.add(soilMesh);
    this.selectables.push(soilMesh);

    // 2. Acuífero Poroso Permeable
    const aquiferGeo = new THREE.BoxGeometry(20, 1.8, 0.2);
    aquiferGeo.translate(0, -1.7, 0);
    const aquiferMesh = new THREE.Mesh(aquiferGeo, this.materials.aquiferRock);
    aquiferMesh.userData = { processId: 'almacenamiento' };
    this.aquiferGroup.add(aquiferMesh);
    this.selectables.push(aquiferMesh);

    // 3. Nivel Freático (Línea/plano de saturación de agua subterránea)
    const wtGeo = new THREE.BoxGeometry(14, 0.08, 0.25);
    wtGeo.translate(3.0, -1.3, 0);
    const wtMesh = new THREE.Mesh(wtGeo, this.materials.waterTablePlane);
    wtMesh.userData = { processId: 'infiltracion' };
    this.aquiferGroup.add(wtMesh);
    this.selectables.push(wtMesh);

    // 4. Basamento Rocoso Impermeable (Fondo)
    const bedGeo = new THREE.BoxGeometry(20, 1.2, 0.2);
    bedGeo.translate(0, -3.2, 0);
    const bedMesh = new THREE.Mesh(bedGeo, this.materials.bedrock);
    this.aquiferGroup.add(bedMesh);

    this.root.add(this.aquiferGroup);
  }

  _buildForest() {
    this.forestGroup = new THREE.Group();
    this.forestGroup.userData = { processId: 'transpiracion' };

    // Pequeño bosque de pinos en las laderas y llanura
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
    const treeLeavesMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8 });

    const treePositions = [
      { x: 1.2, y: 0.5, z: -2.8 },
      { x: 1.8, y: 0.7, z: -3.6 },
      { x: 0.5, y: 0.4, z: -2.2 },
      { x: 2.5, y: 1.1, z: -1.8 },
      { x: 2.9, y: 1.4, z: 2.8 },
      { x: 1.8, y: 0.8, z: 3.2 },
      { x: 0.8, y: 0.5, z: 2.4 }
    ];

    treePositions.forEach(p => {
      const tree = new THREE.Group();
      tree.position.set(p.x, p.y, p.z);
      tree.userData = { processId: 'transpiracion' };

      // Tronco
      const trunkGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.6, 8);
      trunkGeo.translate(0, 0.3, 0);
      const trunk = new THREE.Mesh(trunkGeo, treeTrunkMat);
      trunk.userData = { processId: 'transpiracion' };
      tree.add(trunk);

      // Copa cónica
      const foliageGeo = new THREE.ConeGeometry(0.55, 1.2, 8);
      foliageGeo.translate(0, 1.1, 0);
      const foliage = new THREE.Mesh(foliageGeo, treeLeavesMat);
      foliage.userData = { processId: 'transpiracion' };
      tree.add(foliage);
      this.selectables.push(foliage);

      this.forestGroup.add(tree);
    });

    this.root.add(this.forestGroup);
  }

  _buildSunAndClouds() {
    this.skyGroup = new THREE.Group();

    // 1. El Sol (Fuente de energía del ciclo)
    this.sunGroup = new THREE.Group();
    this.sunGroup.position.set(-7.5, 9.2, -4.0);
    this.sunGroup.userData = { processId: 'evaporacion' };

    const sunGeo = new THREE.SphereGeometry(1.6, 24, 24);
    const sunMesh = new THREE.Mesh(sunGeo, this.materials.sunCore);
    sunMesh.userData = { processId: 'evaporacion' };
    this.sunGroup.add(sunMesh);
    this.selectables.push(sunMesh);

    const glowGeo = new THREE.SphereGeometry(2.3, 20, 20);
    const glowMesh = new THREE.Mesh(glowGeo, this.materials.sunGlow);
    glowMesh.userData = { processId: 'evaporacion' };
    this.sunGroup.add(glowMesh);

    this.skyGroup.add(this.sunGroup);

    // 2. Nubes Cúmulos Condensadas
    this.cloudCluster1 = this._createCloudCluster(3.8);
    this.cloudCluster1.position.set(-2.0, 7.2, -1.0);
    this.cloudCluster1.userData = { processId: 'condensacion' };
    this.skyGroup.add(this.cloudCluster1);

    this.cloudCluster2 = this._createCloudCluster(4.5);
    this.cloudCluster2.position.set(4.2, 6.8, 0.5);
    this.cloudCluster2.userData = { processId: 'precipitacion' };
    this.skyGroup.add(this.cloudCluster2);

    this.root.add(this.skyGroup);
  }

  _createCloudCluster(scale) {
    const cloud = new THREE.Group();
    const sphereCount = 7;
    for (let i = 0; i < sphereCount; i++) {
      const r = 0.5 + Math.random() * 0.45;
      const sphereGeo = new THREE.SphereGeometry(r, 12, 12);
      const mesh = new THREE.Mesh(sphereGeo, this.materials.cloudMat);
      mesh.position.set(
        (Math.random() - 0.5) * 1.5,
        (Math.random() - 0.5) * 0.5,
        (Math.random() - 0.5) * 1.0
      );
      cloud.add(mesh);
      this.selectables.push(mesh);
    }
    cloud.scale.set(scale * 0.5, scale * 0.35, scale * 0.45);
    return cloud;
  }

  _buildParticleSystems() {
    this.particlesGroup = new THREE.Group();
    this.particles = [];

    // 1. Partículas de Evaporación (Océano -> Nubes)
    const evapCount = 28;
    for (let i = 0; i < evapCount; i++) {
      const geo = new THREE.SphereGeometry(0.12, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.8 });
      const p = new THREE.Mesh(geo, mat);
      p.userData = {
        type: 'evaporacion',
        processId: 'evaporacion',
        speedY: 1.2 + Math.random() * 0.8,
        driftX: 0.4 + Math.random() * 0.4,
        minY: 0.1,
        maxY: 7.0,
        startX: -7.5 + Math.random() * 3.5,
        startZ: -4.0 + Math.random() * 8.0
      };
      p.position.set(p.userData.startX, p.userData.minY + Math.random() * 6.5, p.userData.startZ);
      this.particlesGroup.add(p);
      this.particles.push(p);
    }

    // 2. Partículas de Transpiración (Bosque -> Nubes)
    const transpCount = 18;
    for (let i = 0; i < transpCount; i++) {
      const geo = new THREE.SphereGeometry(0.1, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.85 });
      const p = new THREE.Mesh(geo, mat);
      p.userData = {
        type: 'transpiracion',
        processId: 'transpiracion',
        speedY: 1.0 + Math.random() * 0.7,
        driftX: 0.3 + Math.random() * 0.3,
        minY: 0.8,
        maxY: 6.8,
        startX: 1.0 + Math.random() * 2.0,
        startZ: -3.0 + Math.random() * 6.0
      };
      p.position.set(p.userData.startX, p.userData.minY + Math.random() * 5.0, p.userData.startZ);
      this.particlesGroup.add(p);
      this.particles.push(p);
    }

    // 3. Partículas de Precipitación (Lluvia / Nieve desde las nubes)
    const rainCount = 45;
    for (let i = 0; i < rainCount; i++) {
      const geo = new THREE.CylinderGeometry(0.03, 0.03, 0.35, 6);
      const mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85 });
      const p = new THREE.Mesh(geo, mat);
      p.userData = {
        type: 'precipitacion',
        processId: 'precipitacion',
        speedY: -(3.5 + Math.random() * 2.5),
        minY: 0.5,
        maxY: 6.8,
        startX: 2.5 + Math.random() * 4.5,
        startZ: -3.5 + Math.random() * 7.0
      };
      p.position.set(p.userData.startX, p.userData.minY + Math.random() * 6.0, p.userData.startZ);
      this.particlesGroup.add(p);
      this.particles.push(p);
    }

    // 4. Partículas de Infiltración y Flujo Subterráneo (Suelo -> Acuífero -> Océano)
    const infiltCount = 20;
    for (let i = 0; i < infiltCount; i++) {
      const geo = new THREE.SphereGeometry(0.09, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0x0284c7 });
      const p = new THREE.Mesh(geo, mat);
      p.userData = {
        type: 'infiltracion',
        processId: 'infiltracion',
        speedX: -(0.8 + Math.random() * 0.6),
        speedY: -(0.3 + Math.random() * 0.3),
        minX: -4.0,
        maxX: 6.0,
        yFloor: -2.2,
        yStart: 0.2
      };
      p.position.set(p.userData.maxX - Math.random() * 8.0, -1.0 - Math.random() * 1.0, 6.95);
      this.particlesGroup.add(p);
      this.particles.push(p);
    }

    this.root.add(this.particlesGroup);
  }

  highlightProcess(processId) {
    this.activeProcess = processId;

    this.particles.forEach(p => {
      const isMatch = !processId || p.userData.processId === processId;
      p.visible = isMatch;
      if (p.material) {
        p.material.opacity = isMatch ? 1.0 : 0.2;
      }
    });
  }

  update(delta) {
    const time = performance.now() * 0.001;

    // 1. Oleaje sutil del océano
    if (this.oceanWaterMesh) {
      this.oceanWaterMesh.position.y = -0.05 + Math.sin(time * 2.0) * 0.03;
    }

    // 2. Desplazamiento lento de nubes
    if (this.cloudCluster1) {
      this.cloudCluster1.position.x = -2.0 + Math.sin(time * 0.5) * 0.6;
    }
    if (this.cloudCluster2) {
      this.cloudCluster2.position.x = 4.2 + Math.cos(time * 0.4) * 0.5;
    }

    // 3. Animación del flujo continuo de partículas del ciclo
    this.particles.forEach(p => {
      const u = p.userData;

      if (u.type === 'evaporacion' || u.type === 'transpiracion') {
        p.position.y += u.speedY * delta;
        p.position.x += u.driftX * delta;
        if (p.position.y > u.maxY) {
          p.position.y = u.minY;
          p.position.x = u.startX;
        }
      } else if (u.type === 'precipitacion') {
        p.position.y += u.speedY * delta;
        if (p.position.y < u.minY) {
          p.position.y = u.maxY;
          p.position.x = u.startX + (Math.random() - 0.5) * 0.5;
        }
      } else if (u.type === 'infiltracion') {
        p.position.x += u.speedX * delta;
        if (p.position.x < u.minX) {
          p.position.x = u.maxX;
          p.position.y = -1.0 - Math.random() * 0.8;
        }
      }
    });
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = WaterCycleBuilder;
}
