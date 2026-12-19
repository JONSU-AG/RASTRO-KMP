/**
 * Constructor de geometrías 3D para el Modelo Atómico Interactivo
 * Desarrollado por JOHJNA - Three.js / WebGL
 * 
 * Implementa tanto la Nube Cuántica de Probabilidad (|ψ|²) como el
 * Modelo Histórico de Niveles de Bohr para fines estrictamente comparativos.
 */

class AtomicBuilder {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.name = 'atomic_model_root';
    this.scene.add(this.group);

    this.selectables = [];
    this.visualMode = 'quantum'; // 'quantum' o 'bohr'
    this.explodeFactor = 0;

    // Estado atómico actual (por defecto Carbono-12)
    this.currentZ = 6;
    this.currentN = 6;
    this.currentElectrons = 6;

    // Subgrupos
    this.nucleusGroup = new THREE.Group();
    this.nucleusGroup.name = 'nucleo_group';
    this.group.add(this.nucleusGroup);

    this.quantumGroup = new THREE.Group();
    this.quantumGroup.name = 'quantum_group';
    this.group.add(this.quantumGroup);

    this.bohrGroup = new THREE.Group();
    this.bohrGroup.name = 'bohr_group';
    this.group.add(this.bohrGroup);
    this.bohrGroup.visible = false;

    // Paleta de materiales moleculares estandarizada
    this.materials = {
      proton: new THREE.MeshStandardMaterial({
        color: 0xff3b30, // Rojo intenso
        roughness: 0.35,
        metalness: 0.2,
        emissive: 0x4a0e0e,
        emissiveIntensity: 0.3
      }),
      neutron: new THREE.MeshStandardMaterial({
        color: 0x30d158, // Verde azulado / teal neutro
        roughness: 0.45,
        metalness: 0.1,
        emissive: 0x0a2f18,
        emissiveIntensity: 0.2
      }),
      orbital1s: new THREE.MeshPhysicalMaterial({
        color: 0x0a84ff, // Azul cian cuántico
        transparent: true,
        opacity: 0.22,
        roughness: 0.1,
        transmission: 0.6,
        thickness: 1.2,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      orbital2pX: new THREE.MeshPhysicalMaterial({
        color: 0xff9f0a, // Ámbar orbital Px
        transparent: true,
        opacity: 0.28,
        roughness: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      orbital2pY: new THREE.MeshPhysicalMaterial({
        color: 0xbf5af2, // Púrpura orbital Py
        transparent: true,
        opacity: 0.28,
        roughness: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      orbital2pZ: new THREE.MeshPhysicalMaterial({
        color: 0x64d2ff, // Cian orbital Pz
        transparent: true,
        opacity: 0.28,
        roughness: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      bohrRing: new THREE.LineBasicMaterial({
        color: 0x8e8e93,
        transparent: true,
        opacity: 0.55
      }),
      electron: new THREE.MeshStandardMaterial({
        color: 0xffd60a, // Amarillo dorado cuántico
        emissive: 0xffd60a,
        emissiveIntensity: 0.8,
        roughness: 0.2
      })
    };

    // Arrays para animación
    this.animatedParticles = [];
    this.bohrElectrons = [];

    // Construcción inicial
    this.rebuildAtom(this.currentZ, this.currentN, this.currentElectrons);
  }

  /**
   * Reconstruye completamente el núcleo y la corteza electrónica
   */
  rebuildAtom(Z, N, electrons) {
    this.currentZ = Z;
    this.currentN = N;
    this.currentElectrons = electrons;

    this.selectables = [];

    this._buildNucleus(Z, N);
    this._buildQuantumCloud(electrons);
    this._buildBohrLevels(electrons);

    this.setExplodeFactor(this.explodeFactor);
  }

  /**
   * Construye el núcleo empaquetando protones y neutrones en una esfera compacta
   */
  _buildNucleus(Z, N) {
    // Limpiar núcleo anterior
    while (this.nucleusGroup.children.length > 0) {
      const obj = this.nucleusGroup.children[0];
      if (obj.geometry) obj.geometry.dispose();
      this.nucleusGroup.remove(obj);
    }

    const totalNucleons = Z + N;
    if (totalNucleons === 0) return;

    const nucleonRadius = 0.28;
    const sphereGeo = new THREE.SphereGeometry(nucleonRadius, 20, 20);

    // Lista de tipos a empaquetar
    const types = [];
    for (let i = 0; i < Z; i++) types.push('proton');
    for (let i = 0; i < N; i++) types.push('neutron');

    // Mezclar aleatoriamente para empaquetamiento realista
    for (let i = types.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [types[i], types[j]] = [types[j], types[i]];
    }

    // Generar posiciones con distribución esférica de Fibonacci
    const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle
    const coreRadius = Math.max(0.4, Math.pow(totalNucleons, 1 / 3) * 0.38);

    types.forEach((type, index) => {
      const y = 1 - (index / (totalNucleons - 1 || 1)) * 2; // de 1 a -1
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = phi * index;

      const radialDist = coreRadius * (0.4 + 0.6 * Math.cbrt((index + 1) / totalNucleons));
      const posX = Math.cos(theta) * radiusAtY * radialDist;
      const posY = y * radialDist;
      const posZ = Math.sin(theta) * radiusAtY * radialDist;

      const mat = type === 'proton' ? this.materials.proton.clone() : this.materials.neutron.clone();
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(posX, posY, posZ);

      // Guardar posición base para separación (explode)
      mesh.userData = {
        id: type === 'proton' ? 'protones' : 'neutrones',
        name: type === 'proton' ? 'Protón (p⁺)' : 'Neutrón (n⁰)',
        basePos: mesh.position.clone(),
        normDir: mesh.position.clone().normalize()
      };

      this.nucleusGroup.add(mesh);
      this.selectables.push(mesh);
    });

    // Envolvente invisible del núcleo para selección global
    const hitBoxGeo = new THREE.SphereGeometry(coreRadius + nucleonRadius + 0.2, 16, 16);
    const hitBoxMat = new THREE.MeshBasicMaterial({ visible: false });
    const nucleusHitbox = new THREE.Mesh(hitBoxGeo, hitBoxMat);
    nucleusHitbox.userData = {
      id: 'nucleo',
      name: 'Núcleo Atómico',
      isContainer: true
    };
    this.nucleusGroup.add(nucleusHitbox);
    this.selectables.push(nucleusHitbox);
  }

  /**
   * Construye los orbitales cuánticos reales de probabilidad (|ψ|²)
   */
  _buildQuantumCloud(electrons) {
    while (this.quantumGroup.children.length > 0) {
      const obj = this.quantumGroup.children[0];
      if (obj.geometry) obj.geometry.dispose();
      this.quantumGroup.remove(obj);
    }
    this.animatedParticles = [];

    // Orbital 1s (esférico, aloja hasta 2 e⁻)
    const rad1s = 2.2;
    const geo1s = new THREE.SphereGeometry(rad1s, 32, 32);
    const mesh1s = new THREE.Mesh(geo1s, this.materials.orbital1s);
    mesh1s.userData = {
      id: 'orbital_1s',
      name: 'Orbital 1s (Esférico |ψ|²)'
    };
    this.quantumGroup.add(mesh1s);
    this.selectables.push(mesh1s);

    // Nube estocástica de puntos para representar densidad probabilística cuántica 1s
    const pointsCount1s = Math.min(electrons, 2) * 450;
    const pointsGeo1s = new THREE.BufferGeometry();
    const pos1s = new Float32Array(pointsCount1s * 3);

    for (let i = 0; i < pointsCount1s; i++) {
      // Distribución probabilística según |ψ_1s|² ~ exp(-2r/a0)
      const u = Math.random();
      const r = -Math.log(1 - u * 0.96) * (rad1s * 0.42);
      const theta = Math.acos(2 * Math.random() - 1);
      const phi = Math.random() * Math.PI * 2;

      pos1s[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      pos1s[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
      pos1s[i * 3 + 2] = r * Math.cos(theta);
    }
    pointsGeo1s.setAttribute('position', new THREE.BufferAttribute(pos1s, 3));
    const pointsMat1s = new THREE.PointsMaterial({
      color: 0x64d2ff,
      size: 0.05,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    });
    const points1s = new THREE.Points(pointsGeo1s, pointsMat1s);
    points1s.userData = { id: 'nube_cuantica', name: 'Nube de Probabilidad Cuántica' };
    this.quantumGroup.add(points1s);
    this.selectables.push(points1s);

    // Orbitales 2s y 2p si hay más electrones (> 2)
    if (electrons > 2) {
      // Orbital 2s (capa nodal esférica externa)
      const rad2s = 3.6;
      const geo2s = new THREE.SphereGeometry(rad2s, 32, 32);
      const mat2s = new THREE.MeshPhysicalMaterial({
        color: 0x30d158,
        transparent: true,
        opacity: 0.12,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const mesh2s = new THREE.Mesh(geo2s, mat2s);
      mesh2s.userData = { id: 'electrones_valencia', name: 'Nivel Cuántico 2s' };
      this.quantumGroup.add(mesh2s);
      this.selectables.push(mesh2s);
    }

    if (electrons > 4) {
      // Orbitales 2p (2px, 2py, 2pz: bilobulados ortogonales)
      this._buildLobeOrbital('2px', new THREE.Vector3(1, 0, 0), this.materials.orbital2pX);
      if (electrons > 5) this._buildLobeOrbital('2py', new THREE.Vector3(0, 1, 0), this.materials.orbital2pY);
      if (electrons > 6) this._buildLobeOrbital('2pz', new THREE.Vector3(0, 0, 1), this.materials.orbital2pZ);
    }
  }

  /**
   * Construye un par de lóbulos bilobulados para un orbital p
   */
  _buildLobeOrbital(name, axis, material) {
    const lobeDist = 2.4;
    const lobeScale = 1.35;

    // Crear dos lóbulos (uno en +axis y otro en -axis)
    [1, -1].forEach(dir => {
      const lobeGeo = new THREE.SphereGeometry(1, 24, 24);
      // Deformar esfera en forma de gota/elipsoide alargado
      const posAttr = lobeGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let z = posAttr.getZ(i);
        let x = posAttr.getX(i);
        let y = posAttr.getY(i);
        // Alargar en Z y comprimir en la base nodal
        z *= 1.6;
        const taper = 1.0 - (z * 0.25);
        x *= taper;
        y *= taper;
        posAttr.setXYZ(i, x, y, z);
      }
      lobeGeo.computeVertexNormals();

      const lobeMesh = new THREE.Mesh(lobeGeo, material);
      lobeMesh.scale.set(0.9 * lobeScale, 0.9 * lobeScale, 1.2 * lobeScale);

      // Posicionar y orientar a lo largo del eje
      const centerPos = axis.clone().multiplyScalar(dir * (lobeDist * 0.65));
      lobeMesh.position.copy(centerPos);

      // Orientar hacia el eje
      const target = axis.clone().multiplyScalar(dir * 10);
      lobeMesh.lookAt(target);

      lobeMesh.userData = {
        id: 'orbitales_2p',
        name: `Orbital Atómico ${name} (Bilobulado)`
      };

      this.quantumGroup.add(lobeMesh);
      this.selectables.push(lobeMesh);
    });
  }

  /**
   * Construye el Modelo de Bohr Histórico de Niveles Cuantizados
   */
  _buildBohrLevels(electrons) {
    while (this.bohrGroup.children.length > 0) {
      const obj = this.bohrGroup.children[0];
      if (obj.geometry) obj.geometry.dispose();
      this.bohrGroup.remove(obj);
    }
    this.bohrElectrons = [];

    // Distribución por capas cuánticas (2 en n=1, 8 en n=2, 8 en n=3)
    const shellCapacities = [2, 8, 8, 18];
    const shellRadii = [2.2, 3.8, 5.2, 6.6];

    let remainingElectrons = electrons;
    let currentShell = 0;

    while (remainingElectrons > 0 && currentShell < shellCapacities.length) {
      const inThisShell = Math.min(remainingElectrons, shellCapacities[currentShell]);
      const radius = shellRadii[currentShell];

      // Anillo circular de nivel de energía
      const ringGeo = new THREE.RingGeometry(radius - 0.02, radius + 0.02, 64);
      const ringMesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
        color: 0x5ac8fa,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4
      }));
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.userData = {
        id: 'niveles_energia_bohr',
        name: `Nivel de Energía Cuantizado n=${currentShell + 1}`
      };
      this.bohrGroup.add(ringMesh);
      this.selectables.push(ringMesh);

      // Ubicar electrones en la órbita (animables)
      for (let i = 0; i < inThisShell; i++) {
        const angle = (i / inThisShell) * Math.PI * 2;
        const eGeo = new THREE.SphereGeometry(0.16, 16, 16);
        const eMesh = new THREE.Mesh(eGeo, this.materials.electron);
        
        eMesh.position.set(
          Math.cos(angle) * radius,
          0,
          Math.sin(angle) * radius
        );

        eMesh.userData = {
          id: currentShell === 0 ? 'orbital_1s' : 'electrones_valencia',
          name: `Electrón en Nivel n=${currentShell + 1}`,
          shellRadius: radius,
          baseAngle: angle,
          speed: 1.2 / (currentShell + 1)
        };

        this.bohrGroup.add(eMesh);
        this.selectables.push(eMesh);
        this.bohrElectrons.push(eMesh);
      }

      remainingElectrons -= inThisShell;
      currentShell++;
    }
  }

  /**
   * Cambia el modo visual entre cuántico probabilístico y Bohr
   */
  setVisualMode(mode) {
    this.visualMode = mode;
    if (mode === 'bohr') {
      this.quantumGroup.visible = false;
      this.bohrGroup.visible = true;
    } else {
      this.quantumGroup.visible = true;
      this.bohrGroup.visible = false;
    }
  }

  /**
   * Factor de despiece / separación de nucleones
   */
  setExplodeFactor(factor) {
    this.explodeFactor = factor;
    this.nucleusGroup.children.forEach(child => {
      if (child.userData && child.userData.basePos && child.userData.normDir) {
        const offset = child.userData.normDir.clone().multiplyScalar(factor * 1.8);
        child.position.copy(child.userData.basePos).add(offset);
      }
    });
  }

  setExplode(factor) {
    this.setExplodeFactor(factor);
  }

  /**
   * Animación en el render loop
   */
  update(time) {
    // Rotación suave del modelo
    this.quantumGroup.rotation.y = time * 0.15;
    this.quantumGroup.rotation.z = Math.sin(time * 0.1) * 0.05;

    // Animación orbital del modelo Bohr
    if (this.visualMode === 'bohr') {
      this.bohrElectrons.forEach(e => {
        const angle = e.userData.baseAngle + time * e.userData.speed;
        const r = e.userData.shellRadius;
        e.position.x = Math.cos(angle) * r;
        e.position.z = Math.sin(angle) * r;
      });
    }
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AtomicBuilder;
}
