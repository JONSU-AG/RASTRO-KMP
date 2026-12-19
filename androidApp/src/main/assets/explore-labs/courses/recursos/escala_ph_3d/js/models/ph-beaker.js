/**
 * Modelo 3D del Vaso de Precipitados, Solución Acuosa, Electrodo de pH e Iones H3O+ / OH-
 * Desarrollado por JOHJNA para RASTRO
 */

class PhBeaker {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'beaker_system';
    this.scene.add(this.group);

    this.currentPh = 7.0;
    this.currentIndicator = 'universal';
    this.ionsH3O = [];
    this.ionsOH = [];
    this.maxIons = 80;

    this.initBeaker();
    this.initLiquid();
    this.initElectrode();
    this.initIons();
    this.updateSolution(this.currentPh, this.currentIndicator);
  }

  initBeaker() {
    // Vaso de precipitados de vidrio transparente
    const beakerRadius = 2.4;
    const beakerHeight = 4.8;
    const wallThickness = 0.08;

    // Cuerpo cilíndrico exterior
    const outerGeo = new THREE.CylinderGeometry(beakerRadius, beakerRadius * 0.96, beakerHeight, 32, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      roughness: 0.1,
      metalness: 0.05,
      transmission: 0.85,
      ior: 1.5,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.beakerBody = new THREE.Mesh(outerGeo, glassMat);
    this.beakerBody.position.y = beakerHeight / 2;
    this.beakerBody.castShadow = true;
    this.group.add(this.beakerBody);

    // Fondo del vaso
    const baseGeo = new THREE.CylinderGeometry(beakerRadius * 0.96, beakerRadius * 0.96, wallThickness, 32);
    const baseMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.45,
      roughness: 0.15,
      side: THREE.DoubleSide
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = wallThickness / 2;
    this.group.add(baseMesh);

    // Borde superior / labio del vaso
    const lipGeo = new THREE.TorusGeometry(beakerRadius, 0.08, 16, 32);
    const lipMesh = new THREE.Mesh(lipGeo, glassMat);
    lipMesh.rotation.x = Math.PI / 2;
    lipMesh.position.y = beakerHeight;
    this.group.add(lipMesh);

    // Graduaciones en ml (100ml, 200ml, 300ml, 400ml)
    this.graduationsGroup = new THREE.Group();
    for (let ml = 100; ml <= 400; ml += 100) {
      const y = (ml / 500) * beakerHeight;
      const ringGeo = new THREE.TorusGeometry(beakerRadius + 0.01, 0.015, 8, 32, Math.PI * 0.8);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, opacity: 0.6, transparent: true });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.rotation.z = Math.PI * 0.1;
      ring.position.y = y;
      this.graduationsGroup.add(ring);
    }
    this.group.add(this.graduationsGroup);
  }

  initLiquid() {
    const liquidRadius = 2.32;
    this.liquidHeight = 3.6; // 350 ml aprox

    const liquidGeo = new THREE.CylinderGeometry(liquidRadius, liquidRadius * 0.96, this.liquidHeight, 32);
    this.liquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#22c55e'),
      transparent: true,
      opacity: 0.72,
      roughness: 0.15,
      transmission: 0.45,
      depthWrite: false
    });

    this.liquidMesh = new THREE.Mesh(liquidGeo, this.liquidMat);
    this.liquidMesh.position.y = this.liquidHeight / 2 + 0.05;
    this.group.add(this.liquidMesh);

    // Menisco superior del líquido
    const meniscusGeo = new THREE.CircleGeometry(liquidRadius, 32);
    const meniscusMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#22c55e'),
      transparent: true,
      opacity: 0.85,
      roughness: 0.1
    });
    this.meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
    this.meniscusMesh.rotation.x = -Math.PI / 2;
    this.meniscusMesh.position.y = this.liquidHeight + 0.04;
    this.group.add(this.meniscusMesh);
  }

  initElectrode() {
    // Sonda de electrodo de pH sumergida
    this.electrodeGroup = new THREE.Group();
    this.electrodeGroup.position.set(1.1, 3.8, 0.6);

    // Cuerpo cilíndrico del electrodo (plástico oscuro)
    const shaftGeo = new THREE.CylinderGeometry(0.2, 0.2, 3.6, 20);
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.4,
      metalness: 0.6
    });
    const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
    shaftMesh.position.y = 1.0;
    this.electrodeGroup.add(shaftMesh);

    // Bulbo de vidrio sensor inferior (sensible a H+)
    const bulbGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const bulbMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.75,
      roughness: 0.1,
      metalness: 0.1
    });
    const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
    bulbMesh.position.y = -0.7;
    this.electrodeGroup.add(bulbMesh);

    // Collar o banda metálica del electrodo
    const collarGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.2, 20);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      metalness: 0.8,
      roughness: 0.2
    });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.position.y = 2.4;
    this.electrodeGroup.add(collarMesh);

    // Cable superior que sale del sensor
    const cableCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 2.8, 0),
      new THREE.Vector3(0.5, 3.8, 0.5),
      new THREE.Vector3(2.5, 4.2, 1.2)
    );
    const cableGeo = new THREE.TubeGeometry(cableCurve, 20, 0.05, 8, false);
    const cableMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    const cableMesh = new THREE.Mesh(cableGeo, cableMat);
    this.electrodeGroup.add(cableMesh);

    this.group.add(this.electrodeGroup);
  }

  initIons() {
    this.ionsGroup = new THREE.Group();
    this.group.add(this.ionsGroup);

    // Geometría y materiales para iones H3O+ (rojo luminiscente) y OH- (azul cian)
    const h3oGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const ohGeo = new THREE.SphereGeometry(0.08, 12, 12);

    this.h3oMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xb91c1c,
      emissiveIntensity: 0.6,
      roughness: 0.3
    });

    this.ohMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.6,
      roughness: 0.3
    });

    // Pool de partículas de iones
    for (let i = 0; i < this.maxIons; i++) {
      // H3O+
      const meshH = new THREE.Mesh(h3oGeo, this.h3oMat);
      meshH.visible = false;
      this.ionsGroup.add(meshH);
      this.ionsH3O.push({
        mesh: meshH,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02
        )
      });

      // OH-
      const meshOH = new THREE.Mesh(ohGeo, this.ohMat);
      meshOH.visible = false;
      this.ionsGroup.add(meshOH);
      this.ionsOH.push({
        mesh: meshOH,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02,
          (Math.random() - 0.5) * 0.02
        )
      });
    }

    this.resetIonPositions();
  }

  resetIonPositions() {
    const rBound = 1.8;
    const yMin = 0.4;
    const yMax = this.liquidHeight - 0.3;

    const placeIon = (ion) => {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * rBound;
      ion.pos.set(Math.cos(angle) * r, yMin + Math.random() * (yMax - yMin), Math.sin(angle) * r);
      ion.mesh.position.copy(ion.pos);
    };

    this.ionsH3O.forEach(placeIon);
    this.ionsOH.forEach(placeIon);
  }

  updateSolution(ph, indicatorKey) {
    this.currentPh = ph;
    this.currentIndicator = indicatorKey;

    // Calcular color según indicador
    const ind = PH_DATA.indicators[indicatorKey] || PH_DATA.indicators.universal;
    const colorHex = ind.getColor(ph);
    const targetColor = new THREE.Color(colorHex);

    this.liquidMat.color.copy(targetColor);
    this.meniscusMesh.material.color.copy(targetColor);

    // Calcular proporción de iones visibles según pH
    // A pH 7: 20 H3O+ y 20 OH-
    // A pH 0: 70 H3O+ y 1 OH-
    // A pH 14: 1 H3O+ y 70 OH-
    let numH3O = Math.round(1 + 69 * (14 - ph) / 14);
    let numOH = Math.round(1 + 69 * ph / 14);

    if (Math.abs(ph - 7.0) < 0.1) {
      numH3O = 25;
      numOH = 25;
    }

    this.ionsH3O.forEach((ion, idx) => {
      ion.mesh.visible = idx < numH3O;
    });

    this.ionsOH.forEach((ion, idx) => {
      ion.mesh.visible = idx < numOH;
    });
  }

  animate(delta) {
    // Movimiento browniano dentro del vaso
    const rBound = 1.9;
    const yMin = 0.3;
    const yMax = this.liquidHeight - 0.2;

    const updateParticles = (ionList) => {
      for (let i = 0; i < ionList.length; i++) {
        const ion = ionList[i];
        if (!ion.mesh.visible) continue;

        ion.pos.add(ion.vel);

        // Rebotes en frontera cilíndrica
        const rCurrent = Math.sqrt(ion.pos.x * ion.pos.x + ion.pos.z * ion.pos.z);
        if (rCurrent > rBound) {
          const normalX = ion.pos.x / rCurrent;
          const normalZ = ion.pos.z / rCurrent;
          ion.vel.x = -ion.vel.x * 0.9;
          ion.vel.z = -ion.vel.z * 0.9;
          ion.pos.x = normalX * rBound;
          ion.pos.z = normalZ * rBound;
        }

        // Rebotes en altura
        if (ion.pos.y < yMin) {
          ion.pos.y = yMin;
          ion.vel.y = Math.abs(ion.vel.y);
        } else if (ion.pos.y > yMax) {
          ion.pos.y = yMax;
          ion.vel.y = -Math.abs(ion.vel.y);
        }

        // Perturbación browniana suave
        ion.vel.x += (Math.random() - 0.5) * 0.003;
        ion.vel.y += (Math.random() - 0.5) * 0.003;
        ion.vel.z += (Math.random() - 0.5) * 0.003;

        // Amortiguamiento
        ion.vel.clampLength(0.002, 0.025);

        ion.mesh.position.copy(ion.pos);
      }
    };

    updateParticles(this.ionsH3O);
    updateParticles(this.ionsOH);

    // Suave oscilación del menisco
    if (this.meniscusMesh) {
      this.meniscusMesh.position.y = this.liquidHeight + 0.04 + Math.sin(Date.now() * 0.003) * 0.01;
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PhBeaker;
}
