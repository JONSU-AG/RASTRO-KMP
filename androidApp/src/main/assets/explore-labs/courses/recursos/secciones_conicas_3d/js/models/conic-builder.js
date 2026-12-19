/**
 * Generador 3D de Cono Doble, Plano de Corte y Curva de Intersección Cónica
 * Desarrollado por JOHJNA para RASTRO con Three.js
 */

class ConicBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'conic_builder_root';
    this.scene.add(this.root);

    // Parámetros geométricos del cono
    this.alpha = (30 * Math.PI) / 180; // 30°
    this.tanAlpha = Math.tan(this.alpha);
    this.coneHeight = 4.2;
    this.coneBaseRadius = this.coneHeight * this.tanAlpha; // ≈ 2.425

    // Estado del plano de corte
    this.betaDeg = 0; // Inclinación en grados (0° horizontal a 90° vertical)
    this.offsetY = 1.6; // Desplazamiento vertical d

    this.intersectionCurveMesh = null;

    this._createMaterials();
    this._buildDoubleCone();
    this._buildCuttingPlane();
    this.updatePlane(0, 1.6);
  }

  _createMaterials() {
    this.coneMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.3,
      roughness: 0.2,
      transmission: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide
    });

    this.coneWireMaterial = new THREE.LineBasicMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.4
    });

    this.planeMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.45,
      roughness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    this.planeEdgeMaterial = new THREE.LineBasicMaterial({
      color: 0xd97706,
      linewidth: 2
    });

    this.conicCurveMaterial = new THREE.LineBasicMaterial({
      color: 0xffdd00,
      linewidth: 3
    });
  }

  _buildDoubleCone() {
    this.doubleConeGroup = new THREE.Group();
    this.root.add(this.doubleConeGroup);

    // Cono superior (hoja superior: vértice en 0, base en +H)
    const upperGeo = new THREE.ConeGeometry(this.coneBaseRadius, this.coneHeight, 48, 1, true);
    // ConeGeometry se crea centrado en y=0 con vértice en +H/2 y base en -H/2
    // Para que el vértice esté en (0,0,0) y la base arriba (+H), invertimos y desplazamos:
    upperGeo.rotateX(Math.PI);
    upperGeo.translate(0, this.coneHeight / 2, 0);

    const upperCone = new THREE.Mesh(upperGeo, this.coneMaterial);
    this.doubleConeGroup.add(upperCone);

    // Cono inferior (hoja inferior: vértice en 0, base en -H)
    const lowerGeo = new THREE.ConeGeometry(this.coneBaseRadius, this.coneHeight, 48, 1, true);
    lowerGeo.translate(0, -this.coneHeight / 2, 0);

    const lowerCone = new THREE.Mesh(lowerGeo, this.coneMaterial);
    this.doubleConeGroup.add(lowerCone);

    // Generatrices y anillos para mejorar la percepción 3D
    const upperWire = new THREE.LineSegments(new THREE.WireframeGeometry(upperGeo), this.coneWireMaterial);
    const lowerWire = new THREE.LineSegments(new THREE.WireframeGeometry(lowerGeo), this.coneWireMaterial);
    this.doubleConeGroup.add(upperWire);
    this.doubleConeGroup.add(lowerWire);

    // Punto del vértice en (0,0,0)
    const apexGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const apexMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const apexMesh = new THREE.Mesh(apexGeo, apexMat);
    this.doubleConeGroup.add(apexMesh);
  }

  _buildCuttingPlane() {
    this.planeGroup = new THREE.Group();
    this.root.add(this.planeGroup);

    const pSize = 6.8;
    const planeGeo = new THREE.PlaneGeometry(pSize, pSize);
    planeGeo.rotateX(Math.PI / 2); // Inicialmente horizontal (normal en +Y)

    this.planeMesh = new THREE.Mesh(planeGeo, this.planeMaterial);
    this.planeGroup.add(this.planeMesh);

    const edges = new THREE.EdgesGeometry(planeGeo);
    const edgesMesh = new THREE.LineSegments(edges, this.planeEdgeMaterial);
    this.planeGroup.add(edgesMesh);
  }

  updatePlane(betaDeg, offsetY) {
    this.betaDeg = betaDeg;
    this.offsetY = offsetY;

    const betaRad = (betaDeg * Math.PI) / 180;

    // Posición y orientación del plano
    this.planeGroup.position.set(0, offsetY, 0);
    this.planeGroup.rotation.set(0, 0, betaRad); // Inclinación alrededor del eje Z

    this._computeIntersectionCurve();

    return this.classifyCurrentSection();
  }

  _computeIntersectionCurve() {
    if (this.intersectionCurveMesh) {
      this.root.remove(this.intersectionCurveMesh);
      if (this.intersectionCurveMesh.geometry) this.intersectionCurveMesh.geometry.dispose();
      this.intersectionCurveMesh = null;
    }

    const beta = (this.betaDeg * Math.PI) / 180;
    const d = this.offsetY;
    const tanA = this.tanAlpha;

    // Ecuación del cono: x² + z² = (y · tanA)²
    // Ecuación del plano: El plano pasa por (0, d, 0) y su normal está inclinada por β en el plano XY:
    // Puntos en el plano local (u, v):
    // r(u, v) = (u · cosβ, d - u · sinβ, v)
    // Sustituyendo en la ecuación del cono:
    // (u · cosβ)² + v² = ((d - u · sinβ) · tanA)²
    // v² = (d - u · sinβ)² · tanA² - u² · cos²β

    const points = [];
    const numSteps = 120;
    const uMax = 4.0;
    const du = (2 * uMax) / numSteps;

    // Calcular ramas
    const branch1 = [];
    const branch2 = [];

    for (let u = -uMax; u <= uMax; u += du) {
      const yVal = d - u * Math.sin(beta);
      if (Math.abs(yVal) > this.coneHeight) continue;

      const rightSide = Math.pow((d - u * Math.sin(beta)) * tanA, 2) - Math.pow(u * Math.cos(beta), 2);
      if (rightSide >= 0) {
        const v = Math.sqrt(rightSide);
        const ptPos = new THREE.Vector3(u * Math.cos(beta), yVal, v);
        const ptNeg = new THREE.Vector3(u * Math.cos(beta), yVal, -v);

        if (yVal > 0) {
          branch1.push({ ptPos, ptNeg, u });
        } else {
          branch2.push({ ptPos, ptNeg, u });
        }
      }
    }

    // Construir curvas continuas
    const curveGeo = new THREE.BufferGeometry();
    const vertices = [];

    const buildBranchVertices = (branchList) => {
      if (branchList.length === 0) return;
      // Parte superior
      for (let i = 0; i < branchList.length; i++) {
        vertices.push(branchList[i].ptPos.x, branchList[i].ptPos.y, branchList[i].ptPos.z);
      }
      // Parte inferior en reversa
      for (let i = branchList.length - 1; i >= 0; i--) {
        vertices.push(branchList[i].ptNeg.x, branchList[i].ptNeg.y, branchList[i].ptNeg.z);
      }
      // Cerrar si es elipse o circunferencia
      if (this.betaDeg < 60 && branchList.length > 2) {
        vertices.push(branchList[0].ptPos.x, branchList[0].ptPos.y, branchList[0].ptPos.z);
      }
    };

    buildBranchVertices(branch1);
    buildBranchVertices(branch2);

    if (vertices.length > 0) {
      curveGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
      this.intersectionCurveMesh = new THREE.Line(curveGeo, this.conicCurveMaterial);
      this.root.add(this.intersectionCurveMesh);
    } else {
      // Caso singular degenerado en el vértice (punto o recta singular)
      curveGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0.01, 0], 3));
      this.intersectionCurveMesh = new THREE.Line(curveGeo, this.conicCurveMaterial);
      this.root.add(this.intersectionCurveMesh);
    }
  }

  classifyCurrentSection() {
    const beta = this.betaDeg;
    const d = this.offsetY;
    const genAngle = 60; // 90° - 30°

    if (Math.abs(d) < 0.05) {
      return {
        type: 'degenerate',
        name: 'Cónica Degenerada',
        eccentricity: 'Singular (0 / recta)',
        condition: 'Plano pasa exactamente por el vértice (d = 0)',
        details: beta < genAngle ? 'Colapsa en un solo punto (el vértice).' : (beta === genAngle ? 'Colapsa en una recta generatriz.' : 'Dos rectas secantes concurrentes en el vértice.')
      };
    }

    if (beta === 0) {
      const r = Math.abs(d) * this.tanAlpha;
      return {
        type: 'circle',
        name: 'Circunferencia',
        eccentricity: 'e = 0',
        radius: r,
        condition: 'β = 0° (Plano perpendicular al eje de revolución)',
        details: `Círculo perfecto de radio r = ${r.toFixed(2)} cm en una sola hoja.`
      };
    } else if (beta < genAngle) {
      // Elipse: e = sin(beta) / sin(90° - alpha) = sin(beta) / cos(alpha)
      const e = Math.sin((beta * Math.PI) / 180) / Math.cos(this.alpha);
      return {
        type: 'ellipse',
        name: 'Elipse',
        eccentricity: `e = ${e.toFixed(3)}`,
        eVal: e,
        condition: `0° < β < 60° (β = ${beta}°)`,
        details: `Curva cerrada ovalada con excentricidad 0 < e < 1 cortando todas las generatrices de una hoja.`
      };
    } else if (Math.abs(beta - genAngle) < 1.0) {
      return {
        type: 'parabola',
        name: 'Parábola',
        eccentricity: 'e = 1.000',
        eVal: 1.0,
        condition: `β = 60° (Plano paralelo a una generatriz del cono)`,
        details: `Curva abierta hacia el infinito que interseca una sola hoja del cono.`
      };
    } else {
      const e = Math.sin((beta * Math.PI) / 180) / Math.cos(this.alpha);
      return {
        type: 'hyperbola',
        name: 'Hipérbola',
        eccentricity: `e = ${e.toFixed(3)}`,
        eVal: e,
        condition: `60° < β ≤ 90° (β = ${beta}°)`,
        details: `Curva abierta de dos ramas simétricas independientes cortando AMBAS hojas del cono doble.`
      };
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ConicBuilder;
}
