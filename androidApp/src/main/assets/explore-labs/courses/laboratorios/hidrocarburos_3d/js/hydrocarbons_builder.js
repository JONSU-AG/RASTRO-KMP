/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Constructor Gráfico 3D: Hidrocarburos 3D
 * Generación de geometrías moleculares, esferas CPK, cilindros de enlace múltiple y deslocalización aromática
 */

class HydrocarbonsBuilder {
  constructor(scene) {
    this.scene = scene;
    this.moleculeGroup = new THREE.Group();
    this.scene.add(this.moleculeGroup);

    this.currentMoleculeId = 'metano';
    this.displayMode = 'ball_stick'; // 'ball_stick' | 'space_fill' | 'stick'
    this.showLabels = true;
    this.autoRotate = true;
    this.selectedAtomId = null;

    this.atomMeshes = new Map(); // id -> Mesh
    this.bondMeshes = [];
    this.labelSprites = [];
    this.selectionRing = null;

    this.initSelectionIndicator();
    this.buildMolecule('metano');
  }

  initSelectionIndicator() {
    const ringGeo = new THREE.RingGeometry(0.5, 0.58, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    this.selectionRing = new THREE.Mesh(ringGeo, ringMat);
    this.selectionRing.visible = false;
    this.scene.add(this.selectionRing);
  }

  clear() {
    while (this.moleculeGroup.children.length > 0) {
      const obj = this.moleculeGroup.children[0];
      this.moleculeGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
        else obj.material.dispose();
      }
    }
    this.atomMeshes.clear();
    this.bondMeshes = [];
    this.labelSprites = [];
    if (this.selectionRing) this.selectionRing.visible = false;
    this.selectedAtomId = null;
  }

  buildMolecule(molId, mode = this.displayMode) {
    this.clear();
    this.currentMoleculeId = molId;
    this.displayMode = mode;

    const data = window.HYDROCARBONS_DATA.molecules[molId];
    if (!data) return;

    // 1. Construir Átomos
    data.atoms.forEach(atom => {
      const elemData = window.HYDROCARBONS_DATA.elements[atom.elem];
      let radius = elemData.radiusBall;
      if (this.displayMode === 'space_fill') {
        radius = elemData.radiusSpace;
      } else if (this.displayMode === 'stick') {
        radius = 0.12;
      }

      const sphereGeo = new THREE.SphereGeometry(radius, 32, 32);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: elemData.color,
        roughness: atom.elem === 'C' ? 0.35 : 0.2,
        metalness: atom.elem === 'C' ? 0.25 : 0.05
      });

      const atomMesh = new THREE.Mesh(sphereGeo, sphereMat);
      atomMesh.position.set(atom.x, atom.y, atom.z);
      atomMesh.userData = {
        atomId: atom.id,
        elem: atom.elem,
        name: atom.name,
        molId: molId
      };

      this.moleculeGroup.add(atomMesh);
      this.atomMeshes.set(atom.id, atomMesh);

      // Etiquetas atómicas
      if (this.showLabels && this.displayMode !== 'space_fill') {
        const sprite = this.createLabelSprite(atom.elem);
        sprite.position.set(atom.x, atom.y + radius + 0.18, atom.z);
        this.moleculeGroup.add(sprite);
        this.labelSprites.push(sprite);
      }
    });

    // 2. Construir Enlaces (ocultos en space_fill)
    if (this.displayMode !== 'space_fill') {
      data.bonds.forEach(bond => {
        const atom1 = this.atomMeshes.get(bond.u);
        const atom2 = this.atomMeshes.get(bond.v);
        if (atom1 && atom2) {
          this.buildBond(atom1.position, atom2.position, bond.order);
        }
      });
    }

    // 3. Anillo aromático para Benceno
    if (data.hasAromaticRing && this.displayMode !== 'space_fill') {
      this.buildAromaticTorus();
    }

    // Centrar la molécula en el origen
    const box = new THREE.Box3().setFromObject(this.moleculeGroup);
    const center = new THREE.Vector3();
    box.getCenter(center);
    this.moleculeGroup.position.sub(center);
  }

  buildBond(p1, p2, order = 1) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

    // Vector normal para separar enlaces múltiples
    let perp = new THREE.Vector3(0, 0, 1);
    if (Math.abs(dir.z) > 0.9 * len) {
      perp.set(0, 1, 0);
    }
    const side = new THREE.Vector3().crossVectors(dir, perp).normalize();

    const bondRadius = this.displayMode === 'stick' ? 0.06 : 0.08;
    const bondMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.4,
      metalness: 0.2
    });

    const createCylinder = (offsetVec) => {
      const cylGeo = new THREE.CylinderGeometry(bondRadius, bondRadius, len, 16);
      const cyl = new THREE.Mesh(cylGeo, bondMat);

      // Orientar cilindro a lo largo de dir
      const orientDir = new THREE.Vector3().copy(dir).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, orientDir);
      cyl.setRotationFromQuaternion(quat);

      cyl.position.copy(mid).add(offsetVec);
      this.moleculeGroup.add(cyl);
      this.bondMeshes.push(cyl);
    };

    if (order === 1) {
      createCylinder(new THREE.Vector3(0, 0, 0));
    } else if (order === 2) {
      const sep = 0.12;
      createCylinder(new THREE.Vector3().copy(side).multiplyScalar(sep));
      createCylinder(new THREE.Vector3().copy(side).multiplyScalar(-sep));
    } else if (order === 3) {
      const sep = 0.15;
      createCylinder(new THREE.Vector3(0, 0, 0));
      createCylinder(new THREE.Vector3().copy(side).multiplyScalar(sep));
      createCylinder(new THREE.Vector3().copy(side).multiplyScalar(-sep));
    }
  }

  buildAromaticTorus() {
    // Toroide representativo de la nube electrónica deslocalizada π del benceno
    const torusGeo = new THREE.TorusGeometry(0.95, 0.05, 16, 64);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.6,
      wireframe: false
    });
    const torus = new THREE.Mesh(torusGeo, torusMat);
    // Orientado coplanar al hexágono
    this.moleculeGroup.add(torus);
    this.bondMeshes.push(torus);
  }

  createLabelSprite(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = text === 'C' ? '#0f172a' : '#475569';
    ctx.beginPath();
    ctx.arc(64, 64, 42, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(0.35, 0.35, 1.0);
    return sprite;
  }

  selectAtom(atomId) {
    this.selectedAtomId = atomId;
    const mesh = this.atomMeshes.get(atomId);
    if (!mesh) {
      if (this.selectionRing) this.selectionRing.visible = false;
      return null;
    }

    if (this.selectionRing) {
      this.selectionRing.visible = true;
      const worldPos = new THREE.Vector3();
      mesh.getWorldPosition(worldPos);
      this.selectionRing.position.copy(worldPos);
    }

    return mesh.userData;
  }

  clearSelection() {
    this.selectedAtomId = null;
    if (this.selectionRing) this.selectionRing.visible = false;
  }

  setDisplayMode(mode) {
    this.displayMode = mode;
    this.buildMolecule(this.currentMoleculeId, mode);
  }

  setLabelsVisible(visible) {
    this.showLabels = visible;
    this.labelSprites.forEach(s => s.visible = visible);
  }

  update(delta, camera) {
    if (this.autoRotate) {
      this.moleculeGroup.rotation.y += delta * 0.4;
      this.moleculeGroup.rotation.x += delta * 0.15;
    }

    // El anillo de selección debe orientarse hacia la cámara
    if (this.selectionRing && this.selectionRing.visible && camera) {
      if (this.selectedAtomId) {
        const mesh = this.atomMeshes.get(this.selectedAtomId);
        if (mesh) {
          const worldPos = new THREE.Vector3();
          mesh.getWorldPosition(worldPos);
          this.selectionRing.position.copy(worldPos);
        }
      }
      this.selectionRing.quaternion.copy(camera.quaternion);
    }
  }
}

