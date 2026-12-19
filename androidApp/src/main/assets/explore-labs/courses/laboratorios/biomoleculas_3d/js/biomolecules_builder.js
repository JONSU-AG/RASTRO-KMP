/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Constructor Gráfico 3D: Biomoléculas 3D
 * Modelado atómico, enlaces covalentes múltiples, puentes de hidrógeno y diferenciación estructural
 */

class BiomoleculesBuilder {
  constructor(scene) {
    this.scene = scene;
    this.moleculeGroup = new THREE.Group();
    this.scene.add(this.moleculeGroup);

    this.currentMolId = 'glucosa';
    this.displayMode = 'ball_stick'; // 'ball_stick' | 'space_fill' | 'stick'
    this.showLabels = true;
    this.autoRotate = true;
    this.selectedAtomId = null;

    this.atomMeshes = new Map();
    this.bondMeshes = [];
    this.labelSprites = [];
    this.selectionRing = null;

    this.initSelectionIndicator();
    this.buildMolecule('glucosa');
  }

  initSelectionIndicator() {
    const ringGeo = new THREE.RingGeometry(0.55, 0.65, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9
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
    this.currentMolId = molId;
    this.displayMode = mode;

    const data = window.BIOMOLECULES_DATA.molecules[molId];
    if (!data) return;

    // 1. Átomos
    data.atoms.forEach(atom => {
      const elemData = window.BIOMOLECULES_DATA.elements[atom.elem] || { color: 0x94a3b8, radiusBall: 0.3, radiusSpace: 0.6 };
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
        metalness: 0.15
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

      // Etiquetas
      if (this.showLabels && this.displayMode !== 'space_fill') {
        const sprite = this.createLabelSprite(atom.elem, elemData.color);
        sprite.position.set(atom.x, atom.y + radius + 0.18, atom.z);
        this.moleculeGroup.add(sprite);
        this.labelSprites.push(sprite);
      }
    });

    // 2. Enlaces
    if (this.displayMode !== 'space_fill') {
      data.bonds.forEach(bond => {
        const a1 = this.atomMeshes.get(bond.u);
        const a2 = this.atomMeshes.get(bond.v);
        if (a1 && a2) {
          this.buildBond(a1.position, a2.position, bond.order, bond.isHydrogenBond);
        }
      });
    }

    // Centrar molécula
    const box = new THREE.Box3().setFromObject(this.moleculeGroup);
    const center = new THREE.Vector3();
    box.getCenter(center);
    this.moleculeGroup.position.sub(center);
  }

  buildBond(p1, p2, order = 1, isHydrogenBond = false) {
    const dir = new THREE.Vector3().subVectors(p2, p1);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);

    let perp = new THREE.Vector3(0, 0, 1);
    if (Math.abs(dir.z) > 0.9 * len) {
      perp.set(0, 1, 0);
    }
    const side = new THREE.Vector3().crossVectors(dir, perp).normalize();

    const bondRadius = isHydrogenBond ? 0.04 : (this.displayMode === 'stick' ? 0.06 : 0.08);
    const bondColor = isHydrogenBond ? 0xfacc15 : 0x94a3b8; // Amarillo punteado para puentes de hidrógeno

    const bondMat = new THREE.MeshStandardMaterial({
      color: bondColor,
      roughness: 0.35,
      metalness: 0.2
    });

    const createCyl = (offsetVec) => {
      const cylGeo = new THREE.CylinderGeometry(bondRadius, bondRadius, len, 16);
      const cyl = new THREE.Mesh(cylGeo, bondMat);

      const orientDir = new THREE.Vector3().copy(dir).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, orientDir);
      cyl.setRotationFromQuaternion(quat);

      cyl.position.copy(mid).add(offsetVec);
      this.moleculeGroup.add(cyl);
      this.bondMeshes.push(cyl);
    };

    if (order === 1) {
      createCyl(new THREE.Vector3(0, 0, 0));
    } else if (order === 2) {
      const sep = 0.12;
      createCyl(new THREE.Vector3().copy(side).multiplyScalar(sep));
      createCyl(new THREE.Vector3().copy(side).multiplyScalar(-sep));
    }
  }

  createLabelSprite(elemSymbol, elemColor) {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(64, 64, 44, 0, Math.PI * 2);
    ctx.fill();

    // Borde con color representativo del elemento
    ctx.strokeStyle = '#' + elemColor.toString(16).padStart(6, '0');
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(elemSymbol, 64, 64);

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
    this.buildMolecule(this.currentMolId, mode);
  }

  setLabelsVisible(visible) {
    this.showLabels = visible;
    this.labelSprites.forEach(s => s.visible = visible);
  }

  update(delta, camera) {
    if (this.autoRotate) {
      this.moleculeGroup.rotation.y += delta * 0.35;
      this.moleculeGroup.rotation.x += delta * 0.12;
    }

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

