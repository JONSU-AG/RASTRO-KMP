/**
 * Constructor de Bloques Diagrama 3D de Tectónica de Placas
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class TectonicsBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'tectonics_root';
    this.scene.add(this.root);

    this.currentBoundary = 'convergent';
    this.selectables = [];
    this.animatedComponents = [];

    // Paleta de Materiales Geológicos
    this.materials = {
      oceanicCrust: new THREE.MeshStandardMaterial({
        color: 0x3a4f66, // Basalto azulado
        roughness: 0.7,
        metalness: 0.1
      }),
      continentalCrust: new THREE.MeshStandardMaterial({
        color: 0xa67c52, // Granito pardo continental
        roughness: 0.85
      }),
      mountainPeaks: new THREE.MeshStandardMaterial({
        color: 0x4a5568, // Rocas de cumbre
        roughness: 0.9
      }),
      snow: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.3
      }),
      oceanWater: new THREE.MeshPhysicalMaterial({
        color: 0x0077be,
        transparent: true,
        opacity: 0.55,
        transmission: 0.6,
        roughness: 0.1,
        depthWrite: false
      }),
      mantleAsthenosphere: new THREE.MeshStandardMaterial({
        color: 0x7c2d12, // Manto astenosférico rojizo oscuro
        roughness: 0.6
      }),
      magma: new THREE.MeshStandardMaterial({
        color: 0xff3b30,
        emissive: 0xff4500,
        emissiveIntensity: 0.8,
        roughness: 0.2
      }),
      seismicShockwave: new THREE.MeshBasicMaterial({
        color: 0xffd60a,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide
      }),
      road: new THREE.MeshStandardMaterial({
        color: 0x222222,
        roughness: 0.8
      }),
      roadLine: new THREE.MeshBasicMaterial({
        color: 0xffcc00
      })
    };

    this.loadBoundary(this.currentBoundary);
  }

  loadBoundary(boundaryId) {
    this.currentBoundary = boundaryId;
    this.selectables = [];
    this.animatedComponents = [];

    // Limpiar escena anterior
    while (this.root.children.length > 0) {
      const child = this.root.children[0];
      this._deepDispose(child);
      this.root.remove(child);
    }

    switch (boundaryId) {
      case 'convergent':
        this._buildConvergent();
        break;
      case 'divergent':
        this._buildDivergent();
        break;
      case 'transform':
        this._buildTransform();
        break;
    }
  }

  _deepDispose(obj) {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.children) obj.children.forEach(c => this._deepDispose(c));
  }

  /**
   * 1. LÍMITE CONVERGENTE: Subducción de Placa Oceánica bajo Continental + Cordillera y Volcán
   */
  _buildConvergent() {
    // Base astenosférica del manto
    const mantleGeo = new THREE.BoxGeometry(16, 3, 10);
    const mantleMesh = new THREE.Mesh(mantleGeo, this.materials.mantleAsthenosphere);
    mantleMesh.position.set(0, -2.5, 0);
    mantleMesh.userData = { id: 'zona_subduccion', name: 'Astenosfera (Manto Superior Caliente)' };
    this.root.add(mantleMesh);
    this.selectables.push(mantleMesh);

    // Placa Continental (Derecha, x > 0)
    const contGeo = new THREE.BoxGeometry(8, 2.5, 10);
    const contMesh = new THREE.Mesh(contGeo, this.materials.continentalCrust);
    contMesh.position.set(4, 0.25, 0);
    contMesh.userData = { id: 'placa_continental', name: 'Placa Litosférica Continental' };
    this.root.add(contMesh);
    this.selectables.push(contMesh);

    // Cordillera montañosa sobre el continente
    const mountainsGroup = new THREE.Group();
    mountainsGroup.name = 'mountain_range';

    // Volcán cónico principal
    const volcanoGeo = new THREE.ConeGeometry(2.2, 2.8, 24);
    const volcanoMesh = new THREE.Mesh(volcanoGeo, this.materials.mountainPeaks);
    volcanoMesh.position.set(3.2, 2.8, -1.0);
    volcanoMesh.userData = { id: 'arco_volcanico', name: 'Volcán Activo de Arco Continental' };
    mountainsGroup.add(volcanoMesh);
    this.selectables.push(volcanoMesh);

    // Cráter volcánico con magma incandescente
    const craterGeo = new THREE.CylinderGeometry(0.5, 0.2, 0.4, 16);
    const craterMesh = new THREE.Mesh(craterGeo, this.materials.magma);
    craterMesh.position.set(3.2, 4.1, -1.0);
    craterMesh.userData = { id: 'arco_volcanico', name: 'Cráter y Lava Incandescente' };
    mountainsGroup.add(craterMesh);
    this.selectables.push(craterMesh);

    // Picos montañosos orogénicos vecinos
    const peak1 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.2, 16), this.materials.mountainPeaks);
    peak1.position.set(3.5, 2.5, 2.2);
    mountainsGroup.add(peak1);
    this.selectables.push(peak1);

    const peak2 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.8, 16), this.materials.mountainPeaks);
    peak2.position.set(5.2, 2.2, 0.5);
    mountainsGroup.add(peak2);
    this.selectables.push(peak2);

    this.root.add(mountainsGroup);

    // Cámara magmática y conducto ascendente
    const magmaChamber = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 20), this.materials.magma);
    magmaChamber.position.set(3.2, 0.2, -1.0);
    magmaChamber.userData = { id: 'arco_volcanico', name: 'Cámara Magmática Activa' };
    this.root.add(magmaChamber);
    this.selectables.push(magmaChamber);

    const conduitGeo = new THREE.CylinderGeometry(0.22, 0.35, 2.6, 12);
    const conduitMesh = new THREE.Mesh(conduitGeo, this.materials.magma);
    conduitMesh.position.set(3.2, 2.0, -1.0);
    this.root.add(conduitMesh);

    // Placa Oceánica horizontal (Izquierda, x de -8 a -1)
    const oceanPlateGeo = new THREE.BoxGeometry(7, 1.2, 10);
    const oceanPlate = new THREE.Mesh(oceanPlateGeo, this.materials.oceanicCrust);
    oceanPlate.position.set(-4.5, -0.4, 0);
    oceanPlate.userData = { id: 'placa_oceanica', name: 'Placa Litosférica Oceánica (Densa)' };
    this.root.add(oceanPlate);
    this.selectables.push(oceanPlate);

    // Capa de Agua Oceánica sobre la placa
    const waterGeo = new THREE.BoxGeometry(8, 0.9, 10);
    const waterMesh = new THREE.Mesh(waterGeo, this.materials.oceanWater);
    waterMesh.position.set(-4.0, 0.65, 0);
    this.root.add(waterMesh);

    // Losa subducente inclinada (desciende a ~35° bajo el continente)
    const slabGeo = new THREE.BoxGeometry(7.5, 1.2, 10);
    const slabMesh = new THREE.Mesh(slabGeo, this.materials.oceanicCrust);
    slabMesh.position.set(1.5, -2.1, 0);
    slabMesh.rotation.z = -0.62; // ~35 grados
    slabMesh.userData = { id: 'zona_subduccion', name: 'Losa Oceánica en Subducción (Plano de Benioff)' };
    this.root.add(slabMesh);
    this.selectables.push(slabMesh);

    // Fosa Oceánica en el punto de flexión (x ≈ -1.0)
    const trenchMarkerGeo = new THREE.BoxGeometry(1.0, 1.8, 10);
    const trenchMat = new THREE.MeshBasicMaterial({ visible: false });
    const trenchMarker = new THREE.Mesh(trenchMarkerGeo, trenchMat);
    trenchMarker.position.set(-1.0, 0, 0);
    trenchMarker.userData = { id: 'fosa_oceanica', name: 'Fosa Oceánica Abisal (>10,000 m)' };
    this.root.add(trenchMarker);
    this.selectables.push(trenchMarker);

    // Foco Sísmico (Hipocentro de terremoto en la zona de contacto)
    const quakeGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const quakeMesh = new THREE.Mesh(quakeGeo, new THREE.MeshBasicMaterial({ color: 0xffd60a }));
    quakeMesh.position.set(0.5, -1.2, 0);
    quakeMesh.userData = { id: 'foco_sismico', name: 'Hipocentro Sísmico (Plano de Wadati-Benioff)' };
    this.root.add(quakeMesh);
    this.selectables.push(quakeMesh);

    // Onda sísmica animada concéntrica
    const shockwaveGeo = new THREE.RingGeometry(0.5, 0.65, 32);
    const shockwaveMesh = new THREE.Mesh(shockwaveGeo, this.materials.seismicShockwave);
    shockwaveMesh.position.set(0.5, -1.2, 0);
    shockwaveMesh.rotation.y = Math.PI / 2;
    this.root.add(shockwaveMesh);

    this.animatedComponents.push({ type: 'shockwave', mesh: shockwaveMesh, scale: 1.0 });
    this.animatedComponents.push({ type: 'drift', mesh: oceanPlate, dir: new THREE.Vector3(1, 0, 0), speed: 0.1 });
  }

  /**
   * 2. LÍMITE DIVERGENTE: Dorsal Centro-Oceánica con Expansión y Valle de Rift
   */
  _buildDivergent() {
    // Manto astenosférico
    const mantleGeo = new THREE.BoxGeometry(16, 3, 10);
    const mantleMesh = new THREE.Mesh(mantleGeo, this.materials.mantleAsthenosphere);
    mantleMesh.position.set(0, -2.5, 0);
    this.root.add(mantleMesh);

    // Bloque Izquierdo de Placa Oceánica
    const leftPlateGeo = new THREE.BoxGeometry(7, 1.4, 10);
    const leftPlate = new THREE.Mesh(leftPlateGeo, this.materials.oceanicCrust);
    leftPlate.position.set(-4.2, -0.3, 0);
    leftPlate.userData = { id: 'placa_oceanica', name: 'Placa Oceánica Oeste (Se desplaza ←)' };
    this.root.add(leftPlate);
    this.selectables.push(leftPlate);

    // Bloque Derecho de Placa Oceánica
    const rightPlateGeo = new THREE.BoxGeometry(7, 1.4, 10);
    const rightPlate = new THREE.Mesh(rightPlateGeo, this.materials.oceanicCrust);
    rightPlate.position.set(4.2, -0.3, 0);
    rightPlate.userData = { id: 'placa_oceanica', name: 'Placa Oceánica Este (Se desplaza →)' };
    this.root.add(rightPlate);
    this.selectables.push(rightPlate);

    // Valle de Rift central con magma ascendente
    const riftMagmaGeo = new THREE.BoxGeometry(1.4, 2.8, 10);
    const riftMagma = new THREE.Mesh(riftMagmaGeo, this.materials.magma);
    riftMagma.position.set(0, -1.0, 0);
    riftMagma.userData = { id: 'dorsal_oceanica', name: 'Ascenso de Magma Basáltico en el Rift' };
    this.root.add(riftMagma);
    this.selectables.push(riftMagma);

    // Capa de Agua Oceánica profunda
    const waterGeo = new THREE.BoxGeometry(16, 1.2, 10);
    const waterMesh = new THREE.Mesh(waterGeo, this.materials.oceanWater);
    waterMesh.position.set(0, 0.9, 0);
    this.root.add(waterMesh);

    // Focos sísmicos someros a lo largo del rift
    [-2, 2].forEach(z => {
      const qMesh = new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffd60a }));
      qMesh.position.set(0, -0.2, z);
      qMesh.userData = { id: 'foco_sismico', name: 'Sismo Somero de Tensión en la Dorsal' };
      this.root.add(qMesh);
      this.selectables.push(qMesh);
    });

    this.animatedComponents.push({ type: 'diverge', left: leftPlate, right: rightPlate, speed: 0.15 });
  }

  /**
   * 3. LÍMITE TRANSFORMANTE: Falla de Desgarre Lateral (Tipo San Andrés)
   */
  _buildTransform() {
    // Manto basal
    const mantleGeo = new THREE.BoxGeometry(16, 2.5, 12);
    const mantleMesh = new THREE.Mesh(mantleGeo, this.materials.mantleAsthenosphere);
    mantleMesh.position.set(0, -2.25, 0);
    this.root.add(mantleMesh);

    // Bloque 1 (Oeste / Pacífico): se desplaza hacia +Z (adelante)
    const block1Geo = new THREE.BoxGeometry(7.8, 2.2, 12);
    const block1 = new THREE.Mesh(block1Geo, this.materials.continentalCrust);
    block1.position.set(-4.0, 0, 0);
    block1.userData = { id: 'placa_continental', name: 'Placa Pacífica (Desplazamiento al Noroeste ↑)' };
    this.root.add(block1);
    this.selectables.push(block1);

    // Bloque 2 (Este / Norteamericana): se desplaza hacia -Z (atrás)
    const block2Geo = new THREE.BoxGeometry(7.8, 2.2, 12);
    const block2 = new THREE.Mesh(block2Geo, new THREE.MeshStandardMaterial({
      color: 0x936a44,
      roughness: 0.85
    }));
    block2.position.set(4.0, 0, 0);
    block2.userData = { id: 'placa_continental', name: 'Placa Norteamericana (Desplazamiento relativo ↓)' };
    this.root.add(block2);
    this.selectables.push(block2);

    // Carretera transversal que cruza la falla y se encuentra quebrada / desplazada
    const roadMat = this.materials.road;
    const lineMat = this.materials.roadLine;

    // Segmento de carretera en Bloque 1
    const road1 = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.05, 1.2), roadMat);
    road1.position.set(-4.0, 1.12, 0.8);
    block1.add(road1);

    // Segmento de carretera desplazado en Bloque 2 (offset de 1.6 metros en Z)
    const road2 = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.05, 1.2), roadMat);
    road2.position.set(4.0, 1.12, -0.8);
    block2.add(road2);

    // Línea de la Falla Transformante central
    const faultPlaneGeo = new THREE.BoxGeometry(0.2, 2.6, 12);
    const faultMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.6 });
    const faultMesh = new THREE.Mesh(faultPlaneGeo, faultMat);
    faultMesh.position.set(0, 0, 0);
    faultMesh.userData = { id: 'falla_transformante', name: 'Plano de Falla de San Andrés (Cizalladura)' };
    this.root.add(faultMesh);
    this.selectables.push(faultMesh);

    // Hipocentro de terremoto somero en la falla
    const quakeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffd60a }));
    quakeMesh.position.set(0, 0.4, 0);
    quakeMesh.userData = { id: 'foco_sismico', name: 'Hipocentro Sísmico Somero por Fricción' };
    this.root.add(quakeMesh);
    this.selectables.push(quakeMesh);

    this.animatedComponents.push({ type: 'transform_drift', b1: block1, b2: block2, speed: 0.2 });
  }

  update(delta) {
    this.animatedComponents.forEach(comp => {
      if (comp.type === 'shockwave') {
        comp.scale += delta * 1.8;
        if (comp.scale > 3.0) comp.scale = 1.0;
        comp.mesh.scale.set(comp.scale, comp.scale, 1);
        comp.mesh.material.opacity = Math.max(0, 1.0 - (comp.scale - 1.0) / 2.0);
      } else if (comp.type === 'transform_drift') {
        // Oscilación cíclica suave para mostrar el deslizamiento relativo de placas
        const time = performance.now() * 0.001;
        const offset = Math.sin(time * comp.speed) * 0.45;
        comp.b1.position.z = offset;
        comp.b2.position.z = -offset;
      } else if (comp.type === 'diverge') {
        const time = performance.now() * 0.001;
        const offset = Math.abs(Math.sin(time * comp.speed)) * 0.35;
        comp.left.position.x = -4.2 - offset;
        comp.right.position.x = 4.2 + offset;
      }
    });
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TectonicsBuilder;
}
