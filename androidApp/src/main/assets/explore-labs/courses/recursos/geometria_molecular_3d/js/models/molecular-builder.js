/**
 * Constructor de Moléculas 3D y Geometría RPECV (VSEPR)
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class MolecularBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'molecule_root';
    this.scene.add(this.root);

    this.currentGeometry = null;
    this.selectables = [];
    this.showLonePairs = true;
    this.showBondAngles = true;

    this._createMaterials();
  }

  _createMaterials() {
    this.materials = {
      bondSingle: new THREE.MeshStandardMaterial({
        color: 0x94a3b8, // Gris plateado
        metalness: 0.3,
        roughness: 0.4
      }),
      bondDouble: new THREE.MeshStandardMaterial({
        color: 0x64748b,
        metalness: 0.4,
        roughness: 0.3
      }),
      lonePairLobe: new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.45,
        transmission: 0.5,
        roughness: 0.2,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      electronDot: new THREE.MeshBasicMaterial({
        color: 0xfacc15 // Amarillo brillante para los electrones solitarios
      }),
      angleArc: new THREE.LineBasicMaterial({
        color: 0xf43f5e,
        linewidth: 2
      })
    };
  }

  loadGeometry(geomId) {
    const data = MOLECULAR_DATA.geometries.find(g => g.id === geomId);
    if (!data) return;
    this.currentGeometry = data;

    // Limpiar escena anterior
    while (this.root.children.length > 0) {
      const obj = this.root.children[0];
      this.root.remove(obj);
    }
    this.selectables = [];

    // 1. Átomo central
    const centralGeo = new THREE.SphereGeometry(data.centralAtom.radius, 32, 32);
    const centralMat = new THREE.MeshStandardMaterial({
      color: data.centralAtom.color,
      roughness: 0.35,
      metalness: 0.15
    });
    const centralMesh = new THREE.Mesh(centralGeo, centralMat);
    centralMesh.userData = {
      type: 'centralAtom',
      atomName: data.centralAtom.name,
      symbol: data.centralAtom.symbol,
      geomId: data.id
    };
    this.root.add(centralMesh);
    this.selectables.push(centralMesh);

    // 2. Átomos circundantes (ligandos)
    this.surroundingMeshes = [];
    data.surroundingAtoms.forEach((atom, idx) => {
      const atomGeo = new THREE.SphereGeometry(atom.radius, 28, 28);
      const atomMat = new THREE.MeshStandardMaterial({
        color: atom.color,
        roughness: 0.4,
        metalness: 0.1
      });
      const atomMesh = new THREE.Mesh(atomGeo, atomMat);
      atomMesh.position.set(atom.pos[0], atom.pos[1], atom.pos[2]);
      atomMesh.userData = {
        type: 'surroundingAtom',
        atomName: atom.name,
        symbol: atom.symbol,
        index: idx,
        geomId: data.id
      };
      this.root.add(atomMesh);
      this.selectables.push(atomMesh);
      this.surroundingMeshes.push(atomMesh);
    });

    // 3. Enlaces covalentes (cilindros)
    data.bonds.forEach((bond, idx) => {
      const from = new THREE.Vector3(...bond.from);
      const to = new THREE.Vector3(...bond.to);

      if (bond.type === 'double') {
        // Doble enlace: dos cilindros paralelos desplazados
        const offsetAxis = new THREE.Vector3(0, 0, 0.14);
        [-1, 1].forEach(side => {
          const p1 = from.clone().add(offsetAxis.clone().multiplyScalar(side));
          const p2 = to.clone().add(offsetAxis.clone().multiplyScalar(side));
          this._createCylinderBond(p1, p2, 0.08, this.materials.bondDouble, `Enlace Doble C=O (${idx + 1})`);
        });
      } else {
        // Enlace simple estándar
        this._createCylinderBond(from, to, 0.12, this.materials.bondSingle, `Enlace Covalente Simple (${idx + 1})`);
      }
    });

    // 4. Lóbulos de Pares Solitarios (si existen)
    if (this.showLonePairs && data.lonePairLobes.length > 0) {
      data.lonePairLobes.forEach((lobe, idx) => {
        const lobeGroup = new THREE.Group();
        const dir = new THREE.Vector3(...lobe.dir).normalize();
        const dist = 1.8;

        // Geometría en forma de lóbulo alargado (lágrima / elipsoide)
        const lobeGeo = new THREE.SphereGeometry(0.55, 20, 20);
        lobeGeo.scale(0.8, 1.4, 0.8);
        const lobeMesh = new THREE.Mesh(lobeGeo, this.materials.lonePairLobe);

        // Orientar hacia el vector de dirección
        lobeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        lobeMesh.position.copy(dir.clone().multiplyScalar(dist * 0.65));
        lobeMesh.userData = {
          type: 'lonePair',
          label: lobe.label,
          geomId: data.id
        };
        lobeGroup.add(lobeMesh);
        this.selectables.push(lobeMesh);

        // Dos esferitas amarillas representando el par de electrones no compartidos
        [-0.14, 0.14].forEach(offset => {
          const dotGeo = new THREE.SphereGeometry(0.08, 12, 12);
          const dotMesh = new THREE.Mesh(dotGeo, this.materials.electronDot);
          const dotPos = dir.clone().multiplyScalar(dist * 0.95);
          dotPos.x += offset;
          dotMesh.position.copy(dotPos);
          dotMesh.userData = { type: 'lonePair', label: 'Electrón del Par Solitario' };
          lobeGroup.add(dotMesh);
        });

        this.root.add(lobeGroup);
      });
    }

    // 5. Arcos indicadores de ángulos de enlace
    if (this.showBondAngles && data.surroundingAtoms.length >= 2) {
      this._buildAngleArc(data);
    }
  }

  _createCylinderBond(p1, p2, radius, material, label) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const length = dir.length();
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

    const geo = new THREE.CylinderGeometry(radius, radius, length, 16);
    geo.translate(0, length / 2, 0);

    const mesh = new THREE.Mesh(geo, material);
    mesh.position.copy(p1);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    mesh.userData = {
      type: 'bond',
      label: label,
      geomId: this.currentGeometry.id
    };
    this.root.add(mesh);
    this.selectables.push(mesh);
  }

  _buildAngleArc(data) {
    // Tomamos los primeros dos átomos enlazados para trazar el arco de ángulo representativo
    const v1 = new THREE.Vector3(...data.surroundingAtoms[0].pos).normalize();
    const v2 = new THREE.Vector3(...data.surroundingAtoms[1].pos).normalize();

    const arcRadius = 1.1;
    const points = [];
    const segments = 24;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      // Interpolación esférica suave (slerp)
      const q = new THREE.Quaternion().setFromUnitVectors(v1, v2);
      const intermediate = v1.clone().applyQuaternion(
        new THREE.Quaternion().slerp(q, t)
      );
      points.push(intermediate.multiplyScalar(arcRadius));
    }

    const arcGeo = new THREE.BufferGeometry().setFromPoints(points);
    const arcLine = new THREE.Line(arcGeo, this.materials.angleArc);
    arcLine.userData = { type: 'angleArc', angleText: data.idealAngle };
    this.root.add(arcLine);
  }

  toggleLonePairs(visible) {
    this.showLonePairs = visible;
    if (this.currentGeometry) {
      this.loadGeometry(this.currentGeometry.id);
    }
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MolecularBuilder;
}
