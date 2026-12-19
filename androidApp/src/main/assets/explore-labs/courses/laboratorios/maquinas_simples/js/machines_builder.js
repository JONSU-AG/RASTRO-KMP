/**
 * RECURSOS EDUCATIVOS RASTRO (KMP)
 * Constructor Visual 3D: Palancas, Poleas y Plano Inclinado (Three.js)
 */

class MachinesBuilder {
  constructor(scene) {
    this.scene = scene;

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.initMaterials();

    this.currentMode = 'palanca'; // 'palanca', 'polea', 'plano_inclinado'
    this.tiltAngle = 0.0;
  }

  initMaterials() {
    this.matMetal = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.8,
      roughness: 0.25
    });

    this.matBeam = new THREE.MeshStandardMaterial({
      color: 0x38bdf8, // Cyan palanca
      metalness: 0.6,
      roughness: 0.3
    });

    this.matFulcrum = new THREE.MeshStandardMaterial({
      color: 0xf59e0b, // Ámbar fulcro
      metalness: 0.4,
      roughness: 0.4
    });

    this.matLoad = new THREE.MeshStandardMaterial({
      color: 0xe11d48, // Rojo/Rosa carga
      metalness: 0.5,
      roughness: 0.3
    });

    this.matEffort = new THREE.MeshStandardMaterial({
      color: 0x10b981, // Verde potencia
      metalness: 0.5,
      roughness: 0.3
    });

    this.matRope = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      roughness: 0.8
    });

    this.matRamp = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.3,
      roughness: 0.7
    });
  }

  clear() {
    this.rootGroup.clear();
  }

  // -------------------------------------------------------------
  // 1. MODO PALANCA
  // -------------------------------------------------------------
  buildLever(leverType, dP, dR, loadMass, effortForce) {
    this.clear();
    this.currentMode = 'palanca';

    const info = window.MACHINES_DATA.levers[leverType];
    const fulcrumX = info.fulcrumPos;

    // Suelo
    const floorGeo = new THREE.BoxGeometry(8.0, 0.2, 2.0);
    const floor = new THREE.Mesh(floorGeo, this.matMetal);
    floor.position.set(0, -1.5, 0);
    this.rootGroup.add(floor);

    // Fulcro (Prisma triangular)
    const fulcrumGeo = new THREE.ConeGeometry(0.5, 0.8, 4);
    const fulcrum = new THREE.Mesh(fulcrumGeo, this.matFulcrum);
    fulcrum.rotation.y = Math.PI / 4;
    fulcrum.position.set(fulcrumX, -1.0, 0);
    this.rootGroup.add(fulcrum);

    // Brazo oscilante de la palanca (pivota en el fulcro)
    this.leverPivot = new THREE.Group();
    this.leverPivot.position.set(fulcrumX, -0.6, 0);

    const beamLen = 6.0;
    const beamGeo = new THREE.BoxGeometry(beamLen, 0.15, 0.4);
    const beam = new THREE.Mesh(beamGeo, this.matBeam);
    // Centrar la barra respecto a la escena
    beam.position.set(-fulcrumX, 0, 0);
    this.leverPivot.add(beam);

    // Posiciones relativas al pivote
    // Potencia P
    let effortRelX = 0;
    let loadRelX = 0;

    if (leverType === 'primer_genero') {
      effortRelX = -dP; // A la izquierda del fulcro
      loadRelX = dR;    // A la derecha del fulcro
    } else if (leverType === 'segundo_genero') {
      loadRelX = dR;    // Carga entre fulcro y potencia
      effortRelX = dP;  // Potencia en el extremo
    } else {
      // Tercer género: potencia entre fulcro y carga
      effortRelX = dP;
      loadRelX = dR;
    }

    // Masa de la Carga (Resistencia R)
    const loadGeo = new THREE.BoxGeometry(0.6, 0.6, 0.6);
    this.loadMesh = new THREE.Mesh(loadGeo, this.matLoad);
    this.loadMesh.position.set(loadRelX, 0.38, 0);
    this.leverPivot.add(this.loadMesh);

    // Esfuerzo (Potencia P)
    const effortGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.4, 16);
    this.effortMesh = new THREE.Mesh(effortGeo, this.matEffort);
    this.effortMesh.position.set(effortRelX, 0.28, 0);
    this.leverPivot.add(this.effortMesh);

    // Flechas de fuerza
    // Flecha Peso de la Carga (hacia abajo)
    this.arrowR = new THREE.ArrowHelper(
      new THREE.Vector3(0, -1, 0),
      new THREE.Vector3(loadRelX, 0.8, 0),
      0.9,
      0xe11d48,
      0.2,
      0.1
    );
    this.leverPivot.add(this.arrowR);

    // Flecha Fuerza Aplicada (hacia abajo en 1er género, hacia arriba en 2do y 3ero)
    const pDir = (leverType === 'primer_genero') ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(0, 1, 0);
    this.arrowP = new THREE.ArrowHelper(
      pDir,
      new THREE.Vector3(effortRelX, pDir.y > 0 ? -0.1 : 0.8, 0),
      0.9,
      0x10b981,
      0.2,
      0.1
    );
    this.leverPivot.add(this.arrowP);

    this.rootGroup.add(this.leverPivot);
  }

  // -------------------------------------------------------------
  // 2. MODO POLEA
  // -------------------------------------------------------------
  buildPulleySystem(pulleyType, loadMass) {
    this.clear();
    this.currentMode = 'polea';

    const info = window.MACHINES_DATA.pulleys[pulleyType];

    // Viga superior fija
    const beamGeo = new THREE.BoxGeometry(3.5, 0.2, 0.6);
    const beam = new THREE.Mesh(beamGeo, this.matMetal);
    beam.position.set(0, 2.5, 0);
    this.rootGroup.add(beam);

    if (pulleyType === 'fija') {
      // 1 Polea fija en el centro
      const pulleyGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.15, 24);
      const pulley = new THREE.Mesh(pulleyGeo, this.matFulcrum);
      pulley.rotation.z = Math.PI / 2;
      pulley.position.set(0, 2.0, 0);
      this.rootGroup.add(pulley);

      // Carga en el lado izquierdo
      const loadGeo = new THREE.BoxGeometry(0.65, 0.65, 0.65);
      const load = new THREE.Mesh(loadGeo, this.matLoad);
      load.position.set(-0.45, 0.2, 0);
      this.rootGroup.add(load);

      // Cuerda izquierda
      const rope1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8), this.matRope);
      rope1.position.set(-0.45, 1.1, 0);
      this.rootGroup.add(rope1);

      // Cuerda derecha (Potencia)
      const rope2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8), this.matRope);
      rope2.position.set(0.45, 1.1, 0);
      this.rootGroup.add(rope2);

      // Manija de tracción (Verde)
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.08), this.matEffort);
      handle.position.set(0.45, 0.2, 0);
      this.rootGroup.add(handle);

    } else if (pulleyType === 'movil') {
      // Polea fija superior derecha
      const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.15, 24), this.matFulcrum);
      p1.rotation.z = Math.PI / 2;
      p1.position.set(0.6, 2.0, 0);
      this.rootGroup.add(p1);

      // Anclaje de cuerda superior izquierdo
      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3), this.matMetal);
      hook.position.set(-0.6, 2.35, 0);
      this.rootGroup.add(hook);

      // Polea móvil inferior con carga
      const pMov = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.15, 24), this.matFulcrum);
      pMov.rotation.z = Math.PI / 2;
      pMov.position.set(0, 0.5, 0);
      this.rootGroup.add(pMov);

      const load = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.7, 0.7), this.matLoad);
      load.position.set(0, -0.3, 0);
      this.rootGroup.add(load);

      // Cuerda en U
      const ropeL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.9), this.matRope);
      ropeL.position.set(-0.6, 1.45, 0);
      this.rootGroup.add(ropeL);

      const ropeM = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.5), this.matRope);
      ropeM.position.set(0.3, 1.25, 0);
      this.rootGroup.add(ropeM);

      const ropeEffort = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8), this.matRope);
      ropeEffort.position.set(0.9, 1.1, 0);
      this.rootGroup.add(ropeEffort);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.08), this.matEffort);
      handle.position.set(0.9, 0.2, 0);
      this.rootGroup.add(handle);

    } else {
      // Polipasto de 4 poleas (2 fijas superiores, 2 móviles inferiores)
      [-0.4, 0.4].forEach(x => {
        const pFij = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.12, 24), this.matFulcrum);
        pFij.rotation.z = Math.PI / 2;
        pFij.position.set(x, 2.0, 0);
        this.rootGroup.add(pFij);

        const pMov = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 24), this.matFulcrum);
        pMov.rotation.z = Math.PI / 2;
        pMov.position.set(x, 0.6, 0);
        this.rootGroup.add(pMov);
      });

      // Carga
      const load = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.85), this.matLoad);
      load.position.set(0, -0.3, 0);
      this.rootGroup.add(load);

      // 4 tramos de cuerda
      [-0.55, -0.25, 0.25, 0.55].forEach(x => {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4), this.matRope);
        rope.position.set(x, 1.3, 0);
        this.rootGroup.add(rope);
      });

      // Extremo de tiro
      const ropeEnd = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.8), this.matRope);
      ropeEnd.position.set(0.85, 1.1, 0);
      this.rootGroup.add(ropeEnd);

      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.08), this.matEffort);
      handle.position.set(0.85, 0.2, 0);
      this.rootGroup.add(handle);
    }
  }

  // -------------------------------------------------------------
  // 3. MODO PLANO INCLINADO
  // -------------------------------------------------------------
  buildInclinedPlane(angleDeg, loadMass, frictionCoeff) {
    this.clear();
    this.currentMode = 'plano_inclinado';

    const alpha = (angleDeg * Math.PI) / 180;
    const rampLength = 5.5;
    const baseW = rampLength * Math.cos(alpha);
    const heightH = rampLength * Math.sin(alpha);

    // Suelo
    const floorGeo = new THREE.BoxGeometry(7.5, 0.2, 2.0);
    const floor = new THREE.Mesh(floorGeo, this.matMetal);
    floor.position.set(0, -1.5, 0);
    this.rootGroup.add(floor);

    // Cuña de rampa (Extrusión triangular)
    const rampShape = new THREE.Shape();
    rampShape.moveTo(-baseW / 2, -1.4);
    rampShape.lineTo(baseW / 2, -1.4);
    rampShape.lineTo(baseW / 2, -1.4 + heightH);
    rampShape.closePath();

    const extrudeSettings = { depth: 1.4, bevelEnabled: false };
    const rampGeo = new THREE.ExtrudeGeometry(rampShape, extrudeSettings);
    const ramp = new THREE.Mesh(rampGeo, this.matRamp);
    ramp.position.z = -0.7;
    this.rootGroup.add(ramp);

    // Caja sobre la rampa (a media altura)
    const crateGeo = new THREE.BoxGeometry(0.7, 0.7, 0.7);
    this.crate = new THREE.Mesh(crateGeo, this.matLoad);

    // Posición en la rampa a 45% de la longitud
    const s = rampLength * 0.45;
    const posX = -baseW / 2 + s * Math.cos(alpha) - 0.35 * Math.sin(alpha);
    const posY = -1.4 + s * Math.sin(alpha) + 0.35 * Math.cos(alpha);

    this.crate.position.set(posX, posY, 0);
    this.crate.rotation.z = alpha;
    this.rootGroup.add(this.crate);

    // Vectores sobre la caja:
    // 1. Peso mg (Vertical abajo, rojo)
    const arrowW = new THREE.ArrowHelper(
      new THREE.Vector3(0, -1, 0),
      this.crate.position,
      1.1,
      0xe11d48,
      0.2,
      0.1
    );
    this.rootGroup.add(arrowW);

    // 2. Fuerza Normal N (Perpendicular a la rampa, azul)
    const normalDir = new THREE.Vector3(-Math.sin(alpha), Math.cos(alpha), 0);
    const arrowN = new THREE.ArrowHelper(
      normalDir,
      this.crate.position,
      0.9,
      0x38bdf8,
      0.18,
      0.1
    );
    this.rootGroup.add(arrowN);

    // 3. Fuerza Aplicada P (Paralela a la rampa hacia arriba, verde)
    const parallelDir = new THREE.Vector3(Math.cos(alpha), Math.sin(alpha), 0);
    const arrowP = new THREE.ArrowHelper(
      parallelDir,
      this.crate.position,
      1.0,
      0x10b981,
      0.2,
      0.1
    );
    this.rootGroup.add(arrowP);

    // 4. Fuerza de Rozamiento (si mu > 0, paralela hacia abajo, ámbar)
    if (frictionCoeff > 0) {
      const frDir = new THREE.Vector3(-Math.cos(alpha), -Math.sin(alpha), 0);
      const arrowFr = new THREE.ArrowHelper(
        frDir,
        this.crate.position,
        0.5 + frictionCoeff * 0.8,
        0xf59e0b,
        0.15,
        0.08
      );
      this.rootGroup.add(arrowFr);
    }
  }

  update(delta, netTorque = 0) {
    if (this.currentMode === 'palanca' && this.leverPivot) {
      // Inclinación suave dependiente del torque neto
      // Si tau_net > 0 se inclina hacia un lado, si < 0 al otro
      const targetTilt = Math.max(-0.25, Math.min(0.25, netTorque * 0.015));
      this.tiltAngle += (targetTilt - this.tiltAngle) * 0.1;
      this.leverPivot.rotation.z = this.tiltAngle;
    }
  }
}

window.MachinesBuilder = MachinesBuilder;

