/**
 * Constructor del Globo Terráqueo 3D con Corte Transversal y Despiece
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class EarthBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'earth_structure_root';
    this.scene.add(this.root);

    this.selectables = [];
    this.layers = new Map(); // id -> { group, basePos, normDir, mesh }
    this.explodeFactor = 0;

    // Paleta de Materiales Geológicos
    this.materials = {
      crustSurface: new THREE.MeshStandardMaterial({
        color: 0x1d4e89, // Océanos
        roughness: 0.6,
        metalness: 0.1
      }),
      crustSection: new THREE.MeshStandardMaterial({
        color: 0x6e5d4f, // Rocas de corteza
        roughness: 0.8
      }),
      mantle: new THREE.MeshStandardMaterial({
        color: 0xd9531e, // Manto superior / astenosfera naranja
        roughness: 0.45,
        emissive: 0x5a1805,
        emissiveIntensity: 0.3
      }),
      outerCore: new THREE.MeshStandardMaterial({
        color: 0xffaa00, // Núcleo externo líquido amarillo brillante
        roughness: 0.25,
        metalness: 0.3,
        emissive: 0xaa5500,
        emissiveIntensity: 0.5
      }),
      innerCore: new THREE.MeshStandardMaterial({
        color: 0xffffff, // Núcleo interno sólido blanco incandescente
        roughness: 0.2,
        metalness: 0.4,
        emissive: 0xffd700,
        emissiveIntensity: 0.7
      }),
      discontinuityMoho: new THREE.LineBasicMaterial({
        color: 0x64d2ff,
        linewidth: 2
      }),
      discontinuityGutenberg: new THREE.LineBasicMaterial({
        color: 0xff3b30,
        linewidth: 2
      }),
      discontinuityLehmann: new THREE.LineBasicMaterial({
        color: 0x30d158,
        linewidth: 2
      })
    };

    this._buildEarth();
  }

  _buildEarth() {
    // Radios relativos proporcionales a las profundidades terrestres (Radio Tierra = 3.2 unidades Three.js)
    // R_tierra = 6371 km -> 3.20 u
    // R_manto = 2890 km prof -> radio = 3481 km -> 1.75 u
    // R_nucleo_int = 5150 km prof -> radio = 1221 km -> 0.65 u
    const rEarth = 3.2;
    const rMantle = 1.75;
    const rInnerCore = 0.65;

    // 1. Núcleo Interno Sólido (Esfera central con corte de cuadrante)
    this._buildLayerSlice('nucleo_interno', 'Núcleo Interno Sólido', 0, rInnerCore, this.materials.innerCore, new THREE.Vector3(1, 1, 1).normalize());

    // 2. Núcleo Externo Líquido (Capa hueca entre 0.65 y 1.75)
    this._buildLayerSlice('nucleo_externo', 'Núcleo Externo Líquido', rInnerCore, rMantle, this.materials.outerCore, new THREE.Vector3(1, 1, 1).normalize());

    // 3. Manto Terrestre (Capa gruesa entre 1.75 y 3.1)
    this._buildLayerSlice('manto', 'Manto Terrestre', rMantle, rEarth - 0.12, this.materials.mantle, new THREE.Vector3(1, 1, 1).normalize());

    // 4. Corteza Terrestre (Cáscara exterior delgada entre 3.08 y 3.2)
    this._buildLayerSlice('corteza', 'Corteza Terrestre', rEarth - 0.12, rEarth, this.materials.crustSurface, new THREE.Vector3(1, 1, 1).normalize());

    // 5. Crear Líneas de Discontinuidades en el plano de corte
    this._buildDiscontinuityRings(rEarth - 0.12, rMantle, rInnerCore);

    // 6. Añadir continentes procedurales decorativos en la superficie exterior
    this._addContinentsDecals(rEarth);
  }

  /**
   * Construye una capa con corte en cuadrante de 90° abierto para ver el interior
   */
  _buildLayerSlice(id, name, innerR, outerR, material, normDir) {
    const group = new THREE.Group();
    group.name = `layer_${id}`;

    // Geometría con corte de cuadrante (de 0 a 1.5 * PI, dejando 90° abiertos)
    const phiStart = 0;
    const phiLength = Math.PI * 1.5; // 270 grados
    const thetaStart = 0;
    const thetaLength = Math.PI;

    // Superficie exterior
    const outerGeo = new THREE.SphereGeometry(outerR, 48, 48, phiStart, phiLength, thetaStart, thetaLength);
    const outerMesh = new THREE.Mesh(outerGeo, material);
    outerMesh.userData = { id, name };
    group.add(outerMesh);
    this.selectables.push(outerMesh);

    // Tapas planas del corte transversal (dos semicírculos o rectángulos en el corte de 90°)
    if (innerR === 0) {
      // Corte para esfera central
      const cutPlane1 = this._createFlatWedge(0, outerR, 0, material);
      cutPlane1.userData = { id, name };
      group.add(cutPlane1);
      this.selectables.push(cutPlane1);

      const cutPlane2 = this._createFlatWedge(0, outerR, Math.PI * 1.5, material);
      cutPlane2.userData = { id, name };
      group.add(cutPlane2);
      this.selectables.push(cutPlane2);
    } else {
      // Corte para anillo esférico
      const cutRing1 = this._createRingWedge(innerR, outerR, 0, material);
      cutRing1.userData = { id, name };
      group.add(cutRing1);
      this.selectables.push(cutRing1);

      const cutRing2 = this._createRingWedge(innerR, outerR, Math.PI * 1.5, material);
      cutRing2.userData = { id, name };
      group.add(cutRing2);
      this.selectables.push(cutRing2);
    }

    this.root.add(group);
    this.layers.set(id, {
      group,
      basePos: new THREE.Vector3(0, 0, 0),
      normDir: normDir.clone(),
      outerR,
      innerR
    });
  }

  _createFlatWedge(innerR, outerR, angle, material) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, -Math.PI / 2, Math.PI / 2, false);
    shape.lineTo(0, 0);
    const geo = new THREE.ShapeGeometry(shape, 32);
    const mesh = new THREE.Mesh(geo, material);
    mesh.rotation.y = angle + Math.PI;
    mesh.material = material.clone();
    mesh.material.side = THREE.DoubleSide;
    return mesh;
  }

  _createRingWedge(innerR, outerR, angle, material) {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, outerR, -Math.PI / 2, Math.PI / 2, false);
    shape.lineTo(0, innerR);
    shape.absarc(0, 0, innerR, Math.PI / 2, -Math.PI / 2, true);
    shape.closePath();
    const geo = new THREE.ShapeGeometry(shape, 32);
    const mesh = new THREE.Mesh(geo, material);
    mesh.rotation.y = angle + Math.PI;
    mesh.material = material.clone();
    mesh.material.side = THREE.DoubleSide;
    return mesh;
  }

  _buildDiscontinuityRings(rMoho, rGutenberg, rLehmann) {
    const discontinuities = [
      { id: 'discontinuidad_moho', name: 'Discontinuidad de Mohorovičić (Moho)', r: rMoho, mat: this.materials.discontinuityMoho },
      { id: 'discontinuidad_gutenberg', name: 'Discontinuidad de Gutenberg', r: rGutenberg, mat: this.materials.discontinuityGutenberg },
      { id: 'discontinuidad_lehmann', name: 'Discontinuidad de Lehmann', r: rLehmann, mat: this.materials.discontinuityLehmann }
    ];

    discontinuities.forEach(disc => {
      const group = new THREE.Group();
      group.name = disc.id;

      // Arco en el plano de corte 1 (angle 0)
      const curve1 = new THREE.EllipseCurve(0, 0, disc.r, disc.r, -Math.PI / 2, Math.PI / 2, false, 0);
      const pts1 = curve1.getPoints(40);
      const geo1 = new THREE.BufferGeometry().setFromPoints(pts1.map(p => new THREE.Vector3(p.x, p.y, 0)));
      const line1 = new THREE.Line(geo1, disc.mat);
      line1.userData = { id: disc.id, name: disc.name };
      group.add(line1);
      this.selectables.push(line1);

      // Arco en el plano de corte 2 (angle 1.5 * PI)
      const line2 = line1.clone();
      line1.rotation.y = Math.PI;
      line2.rotation.y = Math.PI * 2.5;
      line2.userData = { id: disc.id, name: disc.name };
      group.add(line2);
      this.selectables.push(line2);

      this.root.add(group);
      this.layers.set(disc.id, {
        group,
        basePos: new THREE.Vector3(0, 0, 0),
        normDir: new THREE.Vector3(1, 1, 1).normalize()
      });
    });
  }

  _addContinentsDecals(rEarth) {
    // Parches de continentes verdes sobre la superficie oceánica para dar aspecto de Tierra
    const continentGeo = new THREE.SphereGeometry(rEarth + 0.015, 32, 32, 0.4, 0.9, 0.6, 0.8);
    const continentMat = new THREE.MeshStandardMaterial({
      color: 0x2e7d32, // Verde vegetación continental
      roughness: 0.9
    });
    const c1 = new THREE.Mesh(continentGeo, continentMat);
    c1.userData = { id: 'corteza', name: 'Corteza Continental' };
    this.root.add(c1);
    this.selectables.push(c1);

    const c2 = new THREE.Mesh(
      new THREE.SphereGeometry(rEarth + 0.015, 32, 32, 1.8, 1.1, 0.9, 1.0),
      continentMat
    );
    c2.userData = { id: 'corteza', name: 'Corteza Continental' };
    this.root.add(c2);
    this.selectables.push(c2);

    // Casquetes polares blancos
    const iceMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const polarNorth = new THREE.Mesh(
      new THREE.SphereGeometry(rEarth + 0.02, 32, 16, 0, Math.PI * 1.5, 0, 0.35),
      iceMat
    );
    polarNorth.userData = { id: 'corteza', name: 'Casquete Polar Ártico' };
    this.root.add(polarNorth);
    this.selectables.push(polarNorth);
  }

  /**
   * Despiece radial concéntrico
   */
  setExplodeFactor(factor) {
    this.explodeFactor = factor;
    // Multiplicador escalonado por capas
    const order = ['corteza', 'discontinuidad_moho', 'manto', 'discontinuidad_gutenberg', 'nucleo_externo', 'discontinuidad_lehmann', 'nucleo_interno'];
    const scaleMultipliers = {
      'corteza': 2.2,
      'discontinuidad_moho': 1.9,
      'manto': 1.3,
      'discontinuidad_gutenberg': 0.8,
      'nucleo_externo': 0.5,
      'discontinuidad_lehmann': 0.2,
      'nucleo_interno': 0.0
    };

    this.layers.forEach((layerObj, id) => {
      const mult = scaleMultipliers[id] || 0.5;
      const offset = layerObj.normDir.clone().multiplyScalar(factor * mult * 1.6);
      layerObj.group.position.copy(layerObj.basePos).add(offset);
    });
  }

  setExplode(factor) {
    this.setExplodeFactor(factor);
  }

  update(delta) {
    // Rotación suave del globo terráqueo cuando no está en despiece
    if (this.explodeFactor === 0) {
      this.root.rotation.y += delta * 0.15;
    }
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EarthBuilder;
}
