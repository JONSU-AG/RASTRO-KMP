/**
 * Modelos 3D del Equipo de Laboratorio para Titulación Ácido-Base
 * Soporte universal, bureta graduada con robinete, matraz Erlenmeyer, agitador magnético y animación de gotas
 * Desarrollado por JOHJNA para RASTRO
 */

class LabEquipment {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'titration_apparatus';
    this.scene.add(this.group);

    this.currentIndicator = 'phenolphthalein';
    this.currentPh = 1.0;
    this.buretteCapacity = 50.0; // mL
    this.buretteVol = 50.0; // Nivel actual en bureta
    this.isDispensing = false;
    this.dispenseRate = 0; // mL/s
    this.droplets = [];
    this.stirrerAngle = 0;

    this.initMaterials();
    this.initStand();
    this.initStirrerPlate();
    this.initErlenmeyer();
    this.initBurette();
    this.initProbe();
    this.initDropletPool();
  }

  initMaterials() {
    this.glassMat = new THREE.MeshPhysicalMaterial({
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

    this.metalStandMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.7,
      roughness: 0.3
    });

    this.chromeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.15
    });

    this.buretteLiquidMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.45,
      roughness: 0.1
    });

    this.flaskLiquidMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0xe6f0ff),
      transparent: true,
      opacity: 0.5,
      roughness: 0.15,
      depthWrite: false
    });
  }

  initStand() {
    // Base rectangular pesada de hierro colado
    const baseGeo = new THREE.BoxGeometry(4.0, 0.4, 2.5);
    const baseMesh = new THREE.Mesh(baseGeo, this.metalStandMat);
    baseMesh.position.set(-1.0, 0.2, 0);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    this.group.add(baseMesh);

    // Varilla vertical cromada
    const rodGeo = new THREE.CylinderGeometry(0.1, 0.1, 10.0, 20);
    const rodMesh = new THREE.Mesh(rodGeo, this.chromeMat);
    rodMesh.position.set(-2.0, 5.2, 0);
    rodMesh.castShadow = true;
    this.group.add(rodMesh);

    // Nuez de fijación inferior
    const bossheadGeo = new THREE.BoxGeometry(0.4, 0.4, 0.4);
    const bossheadMesh = new THREE.Mesh(bossheadGeo, this.metalStandMat);
    bossheadMesh.position.set(-2.0, 6.5, 0);
    this.group.add(bossheadMesh);

    // Brazo y pinza de bureta
    const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.0, 16);
    const armMesh = new THREE.Mesh(armGeo, this.chromeMat);
    armMesh.rotation.z = Math.PI / 2;
    armMesh.position.set(-1.0, 6.5, 0);
    this.group.add(armMesh);

    // Mordaza de la pinza sosteniendo la bureta en x=0
    const clampGeo = new THREE.TorusGeometry(0.3, 0.05, 8, 24, Math.PI * 1.5);
    const clampMesh = new THREE.Mesh(clampGeo, this.metalStandMat);
    clampMesh.rotation.x = Math.PI / 2;
    clampMesh.position.set(0, 6.5, 0);
    this.group.add(clampMesh);
  }

  initStirrerPlate() {
    // Placa agitadora magnética bajo el matraz
    const plateGeo = new THREE.BoxGeometry(2.6, 0.6, 2.6);
    const plateMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.4,
      roughness: 0.4
    });
    this.stirrerMesh = new THREE.Mesh(plateGeo, plateMat);
    this.stirrerMesh.position.set(0, 0.5, 0);
    this.stirrerMesh.castShadow = true;
    this.stirrerMesh.receiveShadow = true;
    this.group.add(this.stirrerMesh);

    // Superficie cerámica blanca del agitador
    const topGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.04, 32);
    const topMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 });
    const topMesh = new THREE.Mesh(topGeo, topMat);
    topMesh.position.set(0, 0.82, 0);
    this.group.add(topMesh);

    // Perilla de velocidad
    const knobGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.15, 16);
    const knobMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8 });
    const knobMesh = new THREE.Mesh(knobGeo, knobMat);
    knobMesh.rotation.x = Math.PI / 2;
    knobMesh.position.set(0, 0.5, 1.35);
    this.group.add(knobMesh);
  }

  initErlenmeyer() {
    this.flaskGroup = new THREE.Group();
    this.flaskGroup.position.set(0, 0.84, 0);

    // Cuerpo cónico del matraz
    const bodyHeight = 2.4;
    const bodyGeo = new THREE.CylinderGeometry(0.55, 1.45, bodyHeight, 32, 1, true);
    const bodyMesh = new THREE.Mesh(bodyGeo, this.glassMat);
    bodyMesh.position.y = bodyHeight / 2;
    this.flaskGroup.add(bodyMesh);

    // Fondo plano del matraz
    const baseGeo = new THREE.CircleGeometry(1.45, 32);
    const baseMesh = new THREE.Mesh(baseGeo, this.glassMat);
    baseMesh.rotation.x = Math.PI / 2;
    baseMesh.position.y = 0.02;
    this.flaskGroup.add(baseMesh);

    // Cuello cilíndrico
    const neckHeight = 1.0;
    const neckGeo = new THREE.CylinderGeometry(0.48, 0.48, neckHeight, 28, 1, true);
    const neckMesh = new THREE.Mesh(neckGeo, this.glassMat);
    neckMesh.position.y = bodyHeight + neckHeight / 2;
    this.flaskGroup.add(neckMesh);

    // Reborde de la boca
    const rimGeo = new THREE.TorusGeometry(0.5, 0.04, 12, 28);
    const rimMesh = new THREE.Mesh(rimGeo, this.glassMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = bodyHeight + neckHeight;
    this.flaskGroup.add(rimMesh);

    // Solución líquida en el matraz (volumen variable)
    const liquidGeo = new THREE.CylinderGeometry(0.9, 1.4, 1.3, 32);
    this.flaskLiquidMesh = new THREE.Mesh(liquidGeo, this.flaskLiquidMat);
    this.flaskLiquidMesh.position.y = 0.65;
    this.flaskGroup.add(this.flaskLiquidMesh);

    // Barra de agitación magnética (pastilla de teflón blanca)
    const pillGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.6, 16);
    const pillMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1 });
    this.stirrerPill = new THREE.Mesh(pillGeo, pillMat);
    this.stirrerPill.rotation.z = Math.PI / 2;
    this.stirrerPill.position.set(0, 0.1, 0);
    this.flaskGroup.add(this.stirrerPill);

    this.group.add(this.flaskGroup);
  }

  initBurette() {
    this.buretteGroup = new THREE.Group();
    this.buretteGroup.position.set(0, 4.4, 0);

    // Tubo de vidrio vertical graduado de la bureta (longitud 5.6 unidades)
    this.tubeHeight = 5.6;
    const tubeRadius = 0.22;
    const tubeGeo = new THREE.CylinderGeometry(tubeRadius, tubeRadius, this.tubeHeight, 24, 1, true);
    const tubeMesh = new THREE.Mesh(tubeGeo, this.glassMat);
    tubeMesh.position.y = this.tubeHeight / 2;
    this.buretteGroup.add(tubeMesh);

    // Graduaciones impresas a lo largo de la bureta
    const marksGroup = new THREE.Group();
    for (let i = 0; i <= 50; i += 5) {
      const y = (1 - i / 50) * (this.tubeHeight - 0.4) + 0.2;
      const ringGeo = new THREE.TorusGeometry(tubeRadius + 0.005, 0.006, 6, 20, Math.PI * 0.9);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      marksGroup.add(ring);
    }
    this.buretteGroup.add(marksGroup);

    // Columna de líquido dentro de la bureta (NaOH)
    const liquidInnerGeo = new THREE.CylinderGeometry(tubeRadius * 0.9, tubeRadius * 0.9, this.tubeHeight - 0.2, 20);
    this.buretteLiquidMesh = new THREE.Mesh(liquidInnerGeo, this.buretteLiquidMat);
    this.buretteLiquidMesh.position.y = (this.tubeHeight - 0.2) / 2 + 0.1;
    this.buretteGroup.add(this.buretteLiquidMesh);

    // Llave de paso / robinete de teflón
    const stopcockGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.35, 16);
    const stopcockMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
    const stopcockBody = new THREE.Mesh(stopcockGeo, stopcockMat);
    stopcockBody.position.y = -0.15;
    this.buretteGroup.add(stopcockBody);

    // Mango giratorio del robinete
    const handleGeo = new THREE.BoxGeometry(0.7, 0.12, 0.15);
    const handleMat = new THREE.MeshStandardMaterial({ color: 0x0369a1 });
    this.stopcockHandle = new THREE.Mesh(handleGeo, handleMat);
    this.stopcockHandle.position.set(0, -0.15, 0.22);
    this.buretteGroup.add(this.stopcockHandle);

    // Punta / pico gotero fino que desciende hacia el matraz
    const tipGeo = new THREE.CylinderGeometry(0.12, 0.04, 0.6, 16);
    const tipMesh = new THREE.Mesh(tipGeo, this.glassMat);
    tipMesh.position.y = -0.6;
    this.buretteGroup.add(tipMesh);

    this.group.add(this.buretteGroup);
  }

  initProbe() {
    // Sonda de electrodo de pH insertada en el matraz
    this.probeGroup = new THREE.Group();
    this.probeGroup.position.set(0.6, 2.4, 0.3);
    this.probeGroup.rotation.z = -0.25;

    const probeShaftGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.4, 16);
    const probeShaftMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
    const probeShaft = new THREE.Mesh(probeShaftGeo, probeShaftMat);
    this.probeGroup.add(probeShaft);

    // Punta sensora de vidrio
    const bulbGeo = new THREE.SphereGeometry(0.1, 14, 14);
    const bulbMat = new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 });
    const bulbMesh = new THREE.Mesh(bulbGeo, bulbMat);
    bulbMesh.position.y = -1.2;
    this.probeGroup.add(bulbMesh);

    this.group.add(this.probeGroup);
  }

  initDropletPool() {
    // Pool de gotas animadas que caen desde la punta de la bureta al matraz
    this.dropletGroup = new THREE.Group();
    this.group.add(this.dropletGroup);

    const dropGeo = new THREE.SphereGeometry(0.045, 10, 10);
    const dropMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.8,
      roughness: 0.1
    });

    this.poolSize = 12;
    for (let i = 0; i < this.poolSize; i++) {
      const mesh = new THREE.Mesh(dropGeo, dropMat);
      mesh.visible = false;
      this.dropletGroup.add(mesh);
      this.droplets.push({
        mesh: mesh,
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(0, -0.05, 0)
      });
    }
  }

  spawnDrop() {
    const drop = this.droplets.find(d => !d.active);
    if (!drop) return;

    // Iniciar gota justo en la punta de la bureta (y = 4.4 - 0.9 = 3.5 aprox)
    drop.pos.set(0, 3.5, 0);
    drop.vel.set(0, -0.04, 0);
    drop.mesh.position.copy(drop.pos);
    drop.mesh.visible = true;
    drop.active = true;
  }

  updateApparatus(state, indicatorId) {
    this.currentPh = state.ph;
    this.currentIndicator = indicatorId;

    // Actualizar nivel de líquido en la bureta (50 mL capacidad)
    const remainingInBurette = Math.max(0, this.buretteCapacity - state.Vb);
    const fractionRemaining = remainingInBurette / this.buretteCapacity;
    const currentLiquidHeight = Math.max(0.01, (this.tubeHeight - 0.2) * fractionRemaining);

    this.buretteLiquidMesh.scale.set(1, fractionRemaining, 1);
    this.buretteLiquidMesh.position.y = currentLiquidHeight / 2 + 0.1;

    // Actualizar color y volumen del líquido en el matraz
    const ind = TITRATION_DATA.indicators[indicatorId] || TITRATION_DATA.indicators.phenolphthalein;
    const colorStr = ind.transitionColor(state.ph);
    const color = new THREE.Color(colorStr);

    this.flaskLiquidMat.color.copy(color);

    // Ajuste sutil de escala de líquido en el matraz según volumen total (Va + Vb)
    const baseVol = 25.0;
    const volScale = Math.min(1.6, 1.0 + (state.Vb / baseVol) * 0.35);
    this.flaskLiquidMesh.scale.set(volScale * 0.95, volScale, volScale * 0.95);
  }

  setStopcockOpen(isOpen) {
    if (this.stopcockHandle) {
      this.stopcockHandle.rotation.y = isOpen ? Math.PI / 2 : 0;
    }
  }

  animate(delta) {
    // Rotación del agitador magnético en el fondo del matraz
    this.stirrerAngle += delta * 15;
    if (this.stirrerPill) {
      this.stirrerPill.rotation.y = this.stirrerAngle;
    }

    // Actualización de física de gotas
    const impactY = 1.9; // Altura de la superficie del matraz
    this.droplets.forEach(d => {
      if (!d.active) return;

      d.vel.y -= 9.8 * 0.0006; // Gravedad
      d.pos.add(d.vel);
      d.mesh.position.copy(d.pos);

      if (d.pos.y <= impactY) {
        d.active = false;
        d.mesh.visible = false;
      }
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = LabEquipment;
}
