/**
 * Constructor 3D de Campos Magnéticos, Líneas de Fuerza y Brújula Interactiva
 * Desarrollado por JOHJNA para RASTRO con Three.js / WebGL
 */

class MagneticBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'magnetic_root';
    this.scene.add(this.root);

    this.currentConfigId = 'iman_barra';
    this.compassPos = new THREE.Vector3(2.5, 0, 1.5);
    this.selectables = [];

    this._createMaterials();
    this._buildBarMagnet();
    this._buildStraightWire();
    this._buildSolenoid();
    this._buildInteractiveCompass();

    this.setConfig('iman_barra');
  }

  _createMaterials() {
    this.materials = {
      northPole: new THREE.MeshStandardMaterial({
        color: 0xef4444, // Rojo intenso
        metalness: 0.35,
        roughness: 0.3
      }),
      southPole: new THREE.MeshStandardMaterial({
        color: 0x2563eb, // Azul cobalto
        metalness: 0.35,
        roughness: 0.3
      }),
      magnetCenter: new THREE.MeshStandardMaterial({
        color: 0x64748b, // Gris intermedio
        metalness: 0.5,
        roughness: 0.25
      }),
      copperWire: new THREE.MeshStandardMaterial({
        color: 0xb45309, // Cobre brillante
        metalness: 0.75,
        roughness: 0.25
      }),
      currentArrow: new THREE.MeshBasicMaterial({
        color: 0xfacc15 // Amarillo brillante para la corriente I
      }),
      fieldLine: new THREE.LineBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.55
      }),
      fieldLineStrong: new THREE.LineBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.85
      }),
      fieldArrow: new THREE.MeshBasicMaterial({
        color: 0x38bdf8
      }),
      compassCase: new THREE.MeshStandardMaterial({
        color: 0xca8a04, // Latón / bronce
        metalness: 0.8,
        roughness: 0.25
      }),
      compassGlass: new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
        roughness: 0.1,
        transmission: 0.9,
        depthWrite: false
      }),
      needleNorth: new THREE.MeshStandardMaterial({
        color: 0xef4444,
        metalness: 0.4,
        roughness: 0.3
      }),
      needleSouth: new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        metalness: 0.5,
        roughness: 0.3
      }),
      compassPivot: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.9,
        roughness: 0.1
      })
    };
  }

  _buildBarMagnet() {
    this.barMagnetGroup = new THREE.Group();
    this.root.add(this.barMagnetGroup);

    // Cuerpo del Imán de Barra (Longitud total = 4.8 unidades, ancho = 1.2, alto = 0.8)
    const poleLength = 2.4;
    const width = 1.2;
    const height = 0.8;

    // Polo Norte (+X, Rojo)
    const northGeo = new THREE.BoxGeometry(poleLength, height, width);
    this.northMesh = new THREE.Mesh(northGeo, this.materials.northPole);
    this.northMesh.position.x = poleLength / 2;
    this.barMagnetGroup.add(this.northMesh);

    // Polo Sur (-X, Azul)
    const southGeo = new THREE.BoxGeometry(poleLength, height, width);
    this.southMesh = new THREE.Mesh(southGeo, this.materials.southPole);
    this.southMesh.position.x = -poleLength / 2;
    this.barMagnetGroup.add(this.southMesh);

    // Líneas de Campo Dipolar del Imán de Barra
    this.barFieldLinesGroup = new THREE.Group();
    this.barMagnetGroup.add(this.barFieldLinesGroup);

    // Múltiples bucles elípticos de campo en el plano XY y XZ
    const loopRadii = [
      { rx: 2.2, ry: 1.2 },
      { rx: 3.2, ry: 2.0 },
      { rx: 4.4, ry: 3.1 },
      { rx: 5.8, ry: 4.4 }
    ];

    loopRadii.forEach((r, idx) => {
      // Bucles en plano XY
      this._createDipolarLoop(this.barFieldLinesGroup, r.rx, r.ry, 0);
      this._createDipolarLoop(this.barFieldLinesGroup, r.rx, -r.ry, 0);

      // Bucles en plano XZ
      this._createDipolarLoop(this.barFieldLinesGroup, r.rx, 0, r.ry);
      this._createDipolarLoop(this.barFieldLinesGroup, r.rx, 0, -r.ry);
    });

    // Líneas internas rectas que cierran el campo (continuidad Sur -> Norte)
    const intGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-poleLength, 0, 0),
      new THREE.Vector3(poleLength, 0, 0)
    ]);
    const intLine = new THREE.Line(intGeo, this.materials.fieldLineStrong);
    this.barFieldLinesGroup.add(intLine);
  }

  _createDipolarLoop(parentGroup, rx, ry, rz) {
    const points = [];
    const segments = 48;
    const isZ = Math.abs(rz) > Math.abs(ry);
    const radiusYorZ = isZ ? rz : ry;

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI;
      const x = rx * Math.cos(theta);
      const yz = radiusYorZ * Math.sin(theta);
      if (isZ) {
        points.push(new THREE.Vector3(x, 0, yz));
      } else {
        points.push(new THREE.Vector3(x, yz, 0));
      }
    }

    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(geom, this.materials.fieldLine);
    parentGroup.add(line);

    // Flecha indicadora de dirección en el vértice de la curva (sale del Norte hacia el Sur)
    const midIdx = Math.floor(segments / 2);
    const midPoint = points[midIdx];
    const coneGeom = new THREE.ConeGeometry(0.09, 0.22, 12);
    const cone = new THREE.Mesh(coneGeom, this.materials.fieldArrow);
    cone.position.copy(midPoint);

    // Orientar flecha en la tangente (hacia -X en el exterior)
    cone.rotation.z = Math.PI / 2;
    if (isZ) {
      cone.rotation.y = rz > 0 ? -Math.PI / 2 : Math.PI / 2;
    } else {
      if (ry < 0) cone.rotation.z = -Math.PI / 2;
    }
    parentGroup.add(cone);
  }

  _buildStraightWire() {
    this.straightWireGroup = new THREE.Group();
    this.root.add(this.straightWireGroup);

    // Hilo Conductor Rectilíneo a lo largo del eje Y
    const wireGeom = new THREE.CylinderGeometry(0.18, 0.18, 12, 24);
    const wireMesh = new THREE.Mesh(wireGeom, this.materials.copperWire);
    this.straightWireGroup.add(wireMesh);

    // Flechas de corriente eléctrica (+Y)
    for (let y = -4; y <= 4; y += 2) {
      const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.6, 16), this.materials.currentArrow);
      arrowCone.position.set(0, y, 0);
      this.straightWireGroup.add(arrowCone);
    }

    // Anillos circulares concéntricos de campo B en planos horizontales (plano XZ)
    this.wireFieldLinesGroup = new THREE.Group();
    this.straightWireGroup.add(this.wireFieldLinesGroup);

    const radii = [1.2, 2.2, 3.4, 4.8];
    const heights = [-2.0, 0, 2.0];

    heights.forEach(h => {
      radii.forEach(r => {
        const ringGeom = new THREE.BufferGeometry();
        const pts = [];
        const segs = 48;
        for (let i = 0; i <= segs; i++) {
          const phi = (i / segs) * Math.PI * 2;
          pts.push(new THREE.Vector3(r * Math.cos(phi), h, r * Math.sin(phi)));
        }
        ringGeom.setFromPoints(pts);
        const ring = new THREE.Line(ringGeom, this.materials.fieldLine);
        this.wireFieldLinesGroup.add(ring);

        // Flecha tangencial (Regla de la mano derecha para corriente hacia +Y: antihorario en plano XZ visto desde arriba)
        const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 12), this.materials.fieldArrow);
        arrow.position.set(r, h, 0);
        arrow.rotation.x = -Math.PI / 2; // Apunta en +Z en x = r
        this.wireFieldLinesGroup.add(arrow);
      });
    });

    this.straightWireGroup.visible = false;
  }

  _buildSolenoid() {
    this.solenoidGroup = new THREE.Group();
    this.root.add(this.solenoidGroup);

    // Arrollamiento helicoidal de cobre
    const turns = 18;
    const length = 7.0;
    const radius = 1.3;
    const helixPoints = [];
    const totalPoints = 300;

    for (let i = 0; i <= totalPoints; i++) {
      const t = i / totalPoints;
      const angle = t * Math.PI * 2 * turns;
      const x = (t - 0.5) * length;
      const y = radius * Math.cos(angle);
      const z = radius * Math.sin(angle);
      helixPoints.push(new THREE.Vector3(x, y, z));
    }

    const helixCurve = new THREE.CatmullRomCurve3(helixPoints);
    const tubeGeom = new THREE.TubeGeometry(helixCurve, 200, 0.08, 12, false);
    const solenoidCoil = new THREE.Mesh(tubeGeom, this.materials.copperWire);
    this.solenoidGroup.add(solenoidCoil);

    // Líneas de Campo en el Solenoide
    this.solenoidFieldGroup = new THREE.Group();
    this.solenoidGroup.add(this.solenoidFieldGroup);

    // Líneas interiores uniformes paralelas al eje X
    for (let y = -0.7; y <= 0.7; y += 0.35) {
      for (let z = -0.7; z <= 0.7; z += 0.35) {
        if (y * y + z * z < radius * radius * 0.7) {
          const lGeo = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-length * 0.65, y, z),
            new THREE.Vector3(length * 0.65, y, z)
          ]);
          const lMesh = new THREE.Line(lGeo, this.materials.fieldLineStrong);
          this.solenoidFieldGroup.add(lMesh);
        }
      }
    }

    // Lazos exteriores de retorno dipolar
    const solLoops = [
      { rx: 5.5, ry: 2.8 },
      { rx: 7.2, ry: 4.2 }
    ];
    solLoops.forEach(l => {
      this._createDipolarLoop(this.solenoidFieldGroup, l.rx, l.ry, 0);
      this._createDipolarLoop(this.solenoidFieldGroup, l.rx, -l.ry, 0);
    });

    this.solenoidGroup.visible = false;
  }

  _buildInteractiveCompass() {
    this.compassGroup = new THREE.Group();
    this.compassGroup.name = 'compass';
    this.root.add(this.compassGroup);

    // Carcasa cilíndrica de latón
    const caseGeom = new THREE.CylinderGeometry(0.7, 0.7, 0.22, 32);
    const caseMesh = new THREE.Mesh(caseGeom, this.materials.compassCase);
    this.compassGroup.add(caseMesh);

    // Fondo blanco con rosa de los vientos
    const dialGeom = new THREE.CircleGeometry(0.66, 32);
    dialGeom.rotateX(-Math.PI / 2);
    const dialMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const dialMesh = new THREE.Mesh(dialGeom, dialMat);
    dialMesh.position.y = 0.08;
    this.compassGroup.add(dialMesh);

    // Tapa de cristal protectora
    const glassGeom = new THREE.CylinderGeometry(0.68, 0.68, 0.05, 32);
    const glassMesh = new THREE.Mesh(glassGeom, this.materials.compassGlass);
    glassMesh.position.y = 0.12;
    this.compassGroup.add(glassMesh);

    // Pivote central
    const pivotGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.18, 16);
    const pivot = new THREE.Mesh(pivotGeom, this.materials.compassPivot);
    pivot.position.y = 0.09;
    this.compassGroup.add(pivot);

    // Aguja imantada giratoria
    this.needleGroup = new THREE.Group();
    this.needleGroup.position.y = 0.1;
    this.compassGroup.add(this.needleGroup);

    // Mitad Norte (Rombo rojo alargado hacia +Z)
    const nShape = new THREE.Shape();
    nShape.moveTo(0, 0.55);
    nShape.lineTo(0.12, 0);
    nShape.lineTo(0, 0);
    nShape.lineTo(-0.12, 0);
    nShape.closePath();
    const nGeom = new THREE.ShapeGeometry(nShape);
    nGeom.rotateX(-Math.PI / 2);
    const needleN = new THREE.Mesh(nGeom, this.materials.needleNorth);
    this.needleGroup.add(needleN);

    // Mitad Sur (Rombo plateado hacia -Z)
    const sShape = new THREE.Shape();
    sShape.moveTo(0, -0.55);
    sShape.lineTo(0.12, 0);
    sShape.lineTo(0, 0);
    sShape.lineTo(-0.12, 0);
    sShape.closePath();
    const sGeom = new THREE.ShapeGeometry(sShape);
    sGeom.rotateX(-Math.PI / 2);
    const needleS = new THREE.Mesh(sGeom, this.materials.needleSouth);
    this.needleGroup.add(needleS);

    // Posición inicial de la brújula
    this.updateCompassPosition(this.compassPos.x, this.compassPos.y, this.compassPos.z);
    this.selectables.push(this.compassGroup);
  }

  setConfig(configId) {
    this.currentConfigId = configId;

    this.barMagnetGroup.visible = (configId === 'iman_barra');
    this.straightWireGroup.visible = (configId === 'conductor_rectilineo');
    this.solenoidGroup.visible = (configId === 'solenoide');

    this.updateCompassOrientation();
  }

  updateCompassPosition(x, y, z) {
    this.compassPos.set(x, y, z);
    this.compassGroup.position.copy(this.compassPos);
    this.updateCompassOrientation();
  }

  calculateMagneticField(pos) {
    const B = new THREE.Vector3();

    if (this.currentConfigId === 'iman_barra') {
      // Dipolo magnético centrado en (0,0,0) con momento m a lo largo del eje +X
      const m = new THREE.Vector3(1, 0, 0);
      const rVec = pos.clone();
      const r = Math.max(0.8, rVec.length());
      const rHat = rVec.clone().normalize();

      // B = (3(m·rHat)rHat - m) / r^3
      const mDotR = m.dot(rHat);
      B.copy(rHat).multiplyScalar(3 * mDotR).sub(m).divideScalar(r * r * r);
    } else if (this.currentConfigId === 'conductor_rectilineo') {
      // Hilo a lo largo del eje Y con corriente I hacia +Y
      // B es azimutal en el plano XZ: B = (-z, 0, x) / (x^2 + z^2)
      const rSq = Math.max(0.5, pos.x * pos.x + pos.z * pos.z);
      B.set(-pos.z, 0, pos.x).divideScalar(rSq);
    } else if (this.currentConfigId === 'solenoide') {
      // Solenoide cilíndrico a lo largo de X (longitud = 7.0, radio = 1.3)
      if (Math.abs(pos.x) < 3.5 && (pos.y * pos.y + pos.z * pos.z) < 1.3 * 1.3) {
        // Interior: campo axial uniforme hacia +X
        B.set(1.5, 0, 0);
      } else {
        // Exterior: dipolo equivalente
        const m = new THREE.Vector3(1.2, 0, 0);
        const rVec = pos.clone();
        const r = Math.max(1.5, rVec.length());
        const rHat = rVec.clone().normalize();
        const mDotR = m.dot(rHat);
        B.copy(rHat).multiplyScalar(3 * mDotR).sub(m).divideScalar(r * r * r);
      }
    }

    return B;
  }

  updateCompassOrientation() {
    const B = this.calculateMagneticField(this.compassPos);
    if (B.lengthSq() > 0.0001) {
      // Calcular ángulo en el plano horizontal XZ
      const angle = Math.atan2(B.x, B.z);
      this.needleGroup.rotation.y = angle;
    }
  }

  getCompassReadings() {
    const B = this.calculateMagneticField(this.compassPos);
    const magnitude = B.length();
    const angleDeg = ((Math.atan2(B.x, B.z) * 180 / Math.PI) + 360) % 360;
    return {
      magnitude,
      angleDeg,
      vector: B,
      position: this.compassPos
    };
  }

  update(delta) {
    // Mantener la aguja sincronizada
    this.updateCompassOrientation();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MagneticBuilder;
}
