/**
 * Constructor de Modelos Tridimensionales de Enlaces Químicos
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class ChemicalBondsBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'chemical_bonds_root';
    this.scene.add(this.root);

    this.currentModelId = 'water';
    this.selectables = [];
    this.animatedParticles = null;

    // Materiales moleculares
    this.materials = {
      oxygen: new THREE.MeshStandardMaterial({
        color: 0xff3b30, // Rojo CPK
        roughness: 0.3,
        metalness: 0.1
      }),
      hydrogen: new THREE.MeshStandardMaterial({
        color: 0xffffff, // Blanco CPK
        roughness: 0.2,
        metalness: 0.05
      }),
      carbon: new THREE.MeshStandardMaterial({
        color: 0x3a3a3c, // Gris grafito CPK
        roughness: 0.4,
        metalness: 0.2
      }),
      sodium: new THREE.MeshStandardMaterial({
        color: 0xbf5af2, // Violeta iónico
        roughness: 0.3,
        metalness: 0.4
      }),
      chlorine: new THREE.MeshStandardMaterial({
        color: 0x30d158, // Verde cloruro CPK
        roughness: 0.35,
        metalness: 0.1
      }),
      copper: new THREE.MeshStandardMaterial({
        color: 0xff9f0a, // Cobre / ámbar metálico
        roughness: 0.2,
        metalness: 0.8
      }),
      covalentBond: new THREE.MeshStandardMaterial({
        color: 0xd1d1d6,
        roughness: 0.3,
        metalness: 0.1
      }),
      dipoleVector: new THREE.MeshBasicMaterial({
        color: 0x64d2ff
      }),
      fieldLine: new THREE.LineDashedMaterial({
        color: 0xffd60a,
        dashSize: 0.15,
        gapSize: 0.08,
        linewidth: 2
      })
    };

    this.loadModel(this.currentModelId);
  }

  loadModel(modelId) {
    this.currentModelId = modelId;
    this.selectables = [];
    this.animatedParticles = null;

    // Limpiar escena previa
    while (this.root.children.length > 0) {
      const child = this.root.children[0];
      this._deepDispose(child);
      this.root.remove(child);
    }

    switch (modelId) {
      case 'water':
        this._buildWater();
        break;
      case 'nacl':
        this._buildNaCl();
        break;
      case 'methane':
        this._buildMethane();
        break;
      case 'co2':
        this._buildCO2();
        break;
      case 'metallic':
        this._buildMetallicLattice();
        break;
    }
  }

  _deepDispose(obj) {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.children) {
      obj.children.forEach(c => this._deepDispose(c));
    }
  }

  /**
   * 1. AGUA (H2O): Covalente Polar, Geometría Angular 104.5°
   */
  _buildWater() {
    const oPos = new THREE.Vector3(0, 0.4, 0);
    const bondLength = 1.6;
    const halfAngle = (104.5 * Math.PI) / 360;

    const h1Pos = new THREE.Vector3(
      Math.sin(halfAngle) * bondLength,
      0.4 - Math.cos(halfAngle) * bondLength,
      0
    );
    const h2Pos = new THREE.Vector3(
      -Math.sin(halfAngle) * bondLength,
      0.4 - Math.cos(halfAngle) * bondLength,
      0
    );

    // Átomo de Oxígeno (central)
    const oMesh = new THREE.Mesh(new THREE.SphereGeometry(0.7, 32, 32), this.materials.oxygen);
    oMesh.position.copy(oPos);
    oMesh.userData = { id: 'atomo_oxigeno', name: 'Átomo de Oxígeno (δ⁻)' };
    this.root.add(oMesh);
    this.selectables.push(oMesh);

    // Átomos de Hidrógeno
    const hGeo = new THREE.SphereGeometry(0.42, 24, 24);
    const h1Mesh = new THREE.Mesh(hGeo, this.materials.hydrogen);
    h1Mesh.position.copy(h1Pos);
    h1Mesh.userData = { id: 'atomo_hidrogeno', name: 'Átomo de Hidrógeno 1 (δ⁺)' };
    this.root.add(h1Mesh);
    this.selectables.push(h1Mesh);

    const h2Mesh = new THREE.Mesh(hGeo, this.materials.hydrogen);
    h2Mesh.position.copy(h2Pos);
    h2Mesh.userData = { id: 'atomo_hidrogeno', name: 'Átomo de Hidrógeno 2 (δ⁺)' };
    this.root.add(h2Mesh);
    this.selectables.push(h2Mesh);

    // Enlaces covalentes (Cilindros)
    this._addCylinderBond(oPos, h1Pos, 0.12, 'enlace_covalente_polar', 'Enlace Covalente Polar (O-H)');
    this._addCylinderBond(oPos, h2Pos, 0.12, 'enlace_covalente_polar', 'Enlace Covalente Polar (O-H)');

    // Vector de Momento Dipolar Neto (μ) apuntando hacia el Oxígeno
    this._addDipoleArrow(new THREE.Vector3(0, -1.0, 0), new THREE.Vector3(0, 1.6, 0), 'vector_momento_dipolar', 'Vector Momento Dipolar Neto (μ = 1.85 D)');

    // Arco de Geometría Angular 104.5°
    this._addAngleArc(oPos, h1Pos, h2Pos, 0.8, '104.5°');
  }

  /**
   * 2. CLORURO DE SODIO (NaCl): Enlace Iónico
   */
  _buildNaCl() {
    const naPos = new THREE.Vector3(-1.8, 0, 0);
    const clPos = new THREE.Vector3(1.8, 0, 0);

    // Catión Na+ (más pequeño, 102 pm)
    const naMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), this.materials.sodium);
    naMesh.position.copy(naPos);
    naMesh.userData = { id: 'atomo_sodio', name: 'Catión Sodio (Na⁺, Carga +1)' };
    this.root.add(naMesh);
    this.selectables.push(naMesh);

    // Anión Cl- (más grande, 181 pm)
    const clMesh = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 32), this.materials.chlorine);
    clMesh.position.copy(clPos);
    clMesh.userData = { id: 'atomo_cloro', name: 'Anión Cloruro (Cl⁻, Carga -1)' };
    this.root.add(clMesh);
    this.selectables.push(clMesh);

    // Líneas de campo de atracción electrostática
    const fieldGroup = new THREE.Group();
    fieldGroup.name = 'electrostatic_field';
    const linesCount = 8;
    for (let i = 0; i < linesCount; i++) {
      const angle = (i / linesCount) * Math.PI * 2;
      const arcHeight = 0.6 * Math.sin(angle);
      const arcWidth = 0.6 * Math.cos(angle);

      const curve = new THREE.QuadraticBezierCurve3(
        naPos.clone().add(new THREE.Vector3(0.5, 0, 0)),
        new THREE.Vector3(0, arcHeight, arcWidth),
        clPos.clone().add(new THREE.Vector3(-0.8, 0, 0))
      );

      const pts = curve.getPoints(24);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({
        color: 0xffd60a,
        transparent: true,
        opacity: 0.65
      }));
      fieldGroup.add(line);
    }

    // Cilindro interactivo invisible para selección del enlace iónico
    const hitGeo = new THREE.CylinderGeometry(0.6, 0.6, 3.2, 16);
    hitGeo.rotateZ(Math.PI / 2);
    const hitMesh = new THREE.Mesh(hitGeo, new THREE.MeshBasicMaterial({ visible: false }));
    hitMesh.position.set(0, 0, 0);
    hitMesh.userData = { id: 'enlace_ionico', name: 'Atracción Electrostática Iónica (Coulomb)' };
    this.root.add(hitMesh);
    this.selectables.push(hitMesh);

    this.root.add(fieldGroup);
  }

  /**
   * 3. METANO (CH4): Covalente Apolar, Tetraédrico 109.5°
   */
  _buildMethane() {
    const cPos = new THREE.Vector3(0, 0, 0);
    const d = 1.45;

    // Vértices del tetraedro regular
    const hPositions = [
      new THREE.Vector3(1, 1, 1).normalize().multiplyScalar(d),
      new THREE.Vector3(1, -1, -1).normalize().multiplyScalar(d),
      new THREE.Vector3(-1, 1, -1).normalize().multiplyScalar(d),
      new THREE.Vector3(-1, -1, 1).normalize().multiplyScalar(d)
    ];

    // Carbono central
    const cMesh = new THREE.Mesh(new THREE.SphereGeometry(0.65, 32, 32), this.materials.carbon);
    cMesh.position.copy(cPos);
    cMesh.userData = { id: 'geometria_molecular', name: 'Átomo Central de Carbono (sp³)' };
    this.root.add(cMesh);
    this.selectables.push(cMesh);

    // Hidrógenos
    const hGeo = new THREE.SphereGeometry(0.38, 24, 24);
    hPositions.forEach((pos, idx) => {
      const hMesh = new THREE.Mesh(hGeo, this.materials.hydrogen);
      hMesh.position.copy(pos);
      hMesh.userData = { id: 'atomo_hidrogeno', name: `Hidrógeno ${idx + 1}` };
      this.root.add(hMesh);
      this.selectables.push(hMesh);

      // Enlace covalente C-H
      this._addCylinderBond(cPos, pos, 0.1, 'enlace_covalente_apolar', 'Enlace Covalente C-H (Apolar)');
    });

    // Marco alámbrico de geometría tetraédrica
    const tetraGeo = new THREE.TetrahedronGeometry(d);
    const wireGeo = new THREE.WireframeGeometry(tetraGeo);
    const wireMesh = new THREE.LineSegments(wireGeo, new THREE.LineBasicMaterial({
      color: 0x30d158,
      transparent: true,
      opacity: 0.35
    }));
    wireMesh.userData = { id: 'geometria_molecular', name: 'Geometría Tetraédrica Regular (109.5°)' };
    this.root.add(wireMesh);
    this.selectables.push(wireMesh);
  }

  /**
   * 4. DIÓXIDO DE CARBONO (CO2): Covalente Doble, Lineal 180°
   */
  _buildCO2() {
    const cPos = new THREE.Vector3(0, 0, 0);
    const o1Pos = new THREE.Vector3(-2.1, 0, 0);
    const o2Pos = new THREE.Vector3(2.1, 0, 0);

    // Carbono central (sp)
    const cMesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), this.materials.carbon);
    cMesh.position.copy(cPos);
    cMesh.userData = { id: 'geometria_molecular', name: 'Carbono Central (Hibridación sp)' };
    this.root.add(cMesh);
    this.selectables.push(cMesh);

    // Dos oxígenos colineales
    const oGeo = new THREE.SphereGeometry(0.7, 32, 32);
    const o1Mesh = new THREE.Mesh(oGeo, this.materials.oxygen);
    o1Mesh.position.copy(o1Pos);
    o1Mesh.userData = { id: 'atomo_oxigeno', name: 'Oxígeno 1 (δ⁻)' };
    this.root.add(o1Mesh);
    this.selectables.push(o1Mesh);

    const o2Mesh = new THREE.Mesh(oGeo, this.materials.oxygen);
    o2Mesh.position.copy(o2Pos);
    o2Mesh.userData = { id: 'atomo_oxigeno', name: 'Oxígeno 2 (δ⁻)' };
    this.root.add(o2Mesh);
    this.selectables.push(o2Mesh);

    // Dobles enlaces (pares de cilindros paralelos)
    this._addDoubleBond(cPos, o1Pos, 0.08, 0.15, 'enlace_covalente_polar', 'Enlace Doble C=O (σ + π)');
    this._addDoubleBond(cPos, o2Pos, 0.08, 0.15, 'enlace_covalente_polar', 'Enlace Doble C=O (σ + π)');

    // Dos vectores de momento dipolar en sentidos opuestos que se anulan
    this._addDipoleArrow(new THREE.Vector3(-0.3, 0.7, 0), new THREE.Vector3(-1.9, 0.7, 0), 'vector_momento_dipolar', 'Dipolo de Enlace C=O (←)');
    this._addDipoleArrow(new THREE.Vector3(0.3, 0.7, 0), new THREE.Vector3(1.9, 0.7, 0), 'vector_momento_dipolar', 'Dipolo de Enlace C=O (→, Se anulan: μ=0)');
  }

  /**
   * 5. ENLACE METÁLICO: Red de Cationes + "Mar de Electrones"
   */
  _buildMetallicLattice() {
    const spacing = 1.35;
    const nx = 3, ny = 3, nz = 2;
    const offsetX = ((nx - 1) * spacing) / 2;
    const offsetY = ((ny - 1) * spacing) / 2;
    const offsetZ = ((nz - 1) * spacing) / 2;

    const cationGeo = new THREE.SphereGeometry(0.32, 20, 20);

    // Red de cationes fijos
    for (let x = 0; x < nx; x++) {
      for (let y = 0; y < ny; y++) {
        for (let z = 0; z < nz; z++) {
          const mesh = new THREE.Mesh(cationGeo, this.materials.copper);
          mesh.position.set(
            x * spacing - offsetX,
            y * spacing - offsetY,
            z * spacing - offsetZ
          );
          mesh.userData = { id: 'enlace_metalico_mar', name: 'Catión Metálico Fijo (Cu²⁺)' };
          this.root.add(mesh);
          this.selectables.push(mesh);
        }
      }
    }

    // Mar de electrones deslocalizados móviles (Points)
    const eCount = 350;
    const pos = new Float32Array(eCount * 3);
    const vel = [];

    for (let i = 0; i < eCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * (nx * spacing * 1.3);
      pos[i * 3 + 1] = (Math.random() - 0.5) * (ny * spacing * 1.3);
      pos[i * 3 + 2] = (Math.random() - 0.5) * (nz * spacing * 1.3);

      vel.push(new THREE.Vector3(
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.8
      ));
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pointsMat = new THREE.PointsMaterial({
      color: 0x64d2ff,
      size: 0.08,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    const electronCloud = new THREE.Points(pointsGeo, pointsMat);
    electronCloud.userData = {
      id: 'enlace_metalico_mar',
      name: 'Mar de Electrones de Fermi Deslocalizados'
    };
    this.root.add(electronCloud);
    this.selectables.push(electronCloud);

    this.animatedParticles = { points: electronCloud, velocities: vel, bounds: { nx, ny, nz, spacing } };
  }

  _addCylinderBond(p1, p2, radius, id, name) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const geo = new THREE.CylinderGeometry(radius, radius, len, 16);
    const mesh = new THREE.Mesh(geo, this.materials.covalentBond);

    // Posición intermedia y orientación
    mesh.position.copy(p1).add(dir.clone().multiplyScalar(0.5));
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

    mesh.userData = { id, name };
    this.root.add(mesh);
    this.selectables.push(mesh);
  }

  _addDoubleBond(p1, p2, radius, separation, id, name) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const up = new THREE.Vector3(0, 1, 0);

    const normal = new THREE.Vector3().crossVectors(dir, up).normalize().multiplyScalar(separation * 0.5);

    [-1, 1].forEach(sign => {
      const geo = new THREE.CylinderGeometry(radius, radius, len, 16);
      const mesh = new THREE.Mesh(geo, this.materials.covalentBond);
      const offset = normal.clone().multiplyScalar(sign);

      mesh.position.copy(p1).add(dir.clone().multiplyScalar(0.5)).add(offset);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

      mesh.userData = { id, name };
      this.root.add(mesh);
      this.selectables.push(mesh);
    });
  }

  _addDipoleArrow(from, to, id, name) {
    const dir = new THREE.Vector3().subVectors(to, from);
    const len = dir.length();
    const arrow = new THREE.ArrowHelper(dir.clone().normalize(), from, len, 0x64d2ff, 0.25, 0.15);
    arrow.userData = { id, name };
    this.root.add(arrow);
  }

  _addAngleArc(center, p1, p2, radius, labelText) {
    const v1 = new THREE.Vector3().subVectors(p1, center).normalize();
    const v2 = new THREE.Vector3().subVectors(p2, center).normalize();
    const curve = new THREE.QuadraticBezierCurve3(
      center.clone().add(v1.clone().multiplyScalar(radius)),
      center.clone().add(new THREE.Vector3(0, -radius * 0.8, 0)),
      center.clone().add(v2.clone().multiplyScalar(radius))
    );
    const pts = curve.getPoints(20);
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const arc = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x30d158 }));
    arc.userData = { id: 'geometria_molecular', name: `Ángulo de Enlace: ${labelText}` };
    this.root.add(arc);
    this.selectables.push(arc);
  }

  update(delta) {
    // Si estamos en modelo metálico, animar los electrones del "mar"
    if (this.animatedParticles) {
      const posAttr = this.animatedParticles.points.geometry.attributes.position;
      const vels = this.animatedParticles.velocities;
      const b = this.animatedParticles.bounds;
      const maxX = (b.nx * b.spacing * 1.2) / 2;
      const maxY = (b.ny * b.spacing * 1.2) / 2;
      const maxZ = (b.nz * b.spacing * 1.2) / 2;

      for (let i = 0; i < vels.length; i++) {
        let x = posAttr.getX(i) + vels[i].x * delta;
        let y = posAttr.getY(i) + vels[i].y * delta;
        let z = posAttr.getZ(i) + vels[i].z * delta;

        // Rebote en caja delimitadora elástica
        if (Math.abs(x) > maxX) vels[i].x *= -1;
        if (Math.abs(y) > maxY) vels[i].y *= -1;
        if (Math.abs(z) > maxZ) vels[i].z *= -1;

        posAttr.setXYZ(i, x, y, z);
      }
      posAttr.needsUpdate = true;
    }
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ChemicalBondsBuilder;
}
