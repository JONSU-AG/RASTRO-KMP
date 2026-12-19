/**
 * Generador de Geometrías 3D Paramétricas y Cálculos Métricos
 * Desarrollado por JOHJNA para RASTRO con Three.js
 */

class SolidBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'solid_builder_root';
    this.scene.add(this.root);

    this.currentSolidMesh = null;
    this.currentEdgesMesh = null;
    this.dimensionLinesGroup = new THREE.Group();
    this.root.add(this.dimensionLinesGroup);

    this._createMaterials();
  }

  _createMaterials() {
    this.solidMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      metalness: 0.1,
      roughness: 0.3,
      transparent: true,
      opacity: 0.85,
      transmission: 0.15,
      side: THREE.DoubleSide
    });

    this.edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x0284c7,
      linewidth: 2
    });

    this.dimLineMaterial = new THREE.LineDashedMaterial({
      color: 0xf59e0b,
      dashSize: 0.2,
      gapSize: 0.1,
      linewidth: 2
    });

    this.dimArrowMaterial = new THREE.MeshBasicMaterial({
      color: 0xf59e0b
    });
  }

  buildSolid(shapeId, params) {
    // Limpiar sólido anterior
    if (this.currentSolidMesh) {
      this.root.remove(this.currentSolidMesh);
      if (this.currentSolidMesh.geometry) this.currentSolidMesh.geometry.dispose();
      this.currentSolidMesh = null;
    }
    if (this.currentEdgesMesh) {
      this.root.remove(this.currentEdgesMesh);
      if (this.currentEdgesMesh.geometry) this.currentEdgesMesh.geometry.dispose();
      this.currentEdgesMesh = null;
    }
    this.dimensionLinesGroup.clear();

    let geometry = null;

    switch (shapeId) {
      case 'cube': {
        const a = params.edge || 2.5;
        geometry = new THREE.BoxGeometry(a, a, a);
        break;
      }

      case 'prism': {
        const a = params.side || 1.8;
        const h = params.height || 3.5;
        // En un hexágono regular, el radio de la circunferencia circunscrita es igual al lado a
        geometry = new THREE.CylinderGeometry(a, a, h, 6);
        break;
      }

      case 'pyramid': {
        const a = params.side || 2.6;
        const h = params.height || 3.6;
        // Radio circunscrito del cuadrado basal = a / sqrt(2)
        const rCirc = a / Math.SQRT2;
        geometry = new THREE.ConeGeometry(rCirc, h, 4);
        geometry.rotateY(Math.PI / 4); // Alinear caras con los ejes
        break;
      }

      case 'cylinder': {
        const r = params.radius || 1.6;
        const h = params.height || 3.8;
        geometry = new THREE.CylinderGeometry(r, r, h, 36);
        break;
      }

      case 'cone': {
        const r = params.radius || 1.8;
        const h = params.height || 3.8;
        geometry = new THREE.ConeGeometry(r, h, 36);
        break;
      }

      case 'sphere': {
        const r = params.radius || 2.2;
        geometry = new THREE.SphereGeometry(r, 36, 36);
        break;
      }

      case 'frustum_cone': {
        const R = params.radius_bottom || 2.4;
        const r = params.radius_top || 1.2;
        const h = params.height || 3.2;
        geometry = new THREE.CylinderGeometry(r, R, h, 36);
        break;
      }

      case 'frustum_pyramid': {
        const A = params.side_bottom || 3.0;
        const a = params.side_top || 1.5;
        const h = params.height || 3.2;
        geometry = new THREE.CylinderGeometry(a / Math.SQRT2, A / Math.SQRT2, h, 4);
        geometry.rotateY(Math.PI / 4);
        break;
      }

      default:
        geometry = new THREE.BoxGeometry(2, 2, 2);
    }

    this.currentSolidMesh = new THREE.Mesh(geometry, this.solidMaterial);
    this.currentSolidMesh.castShadow = true;
    this.currentSolidMesh.receiveShadow = true;
    this.root.add(this.currentSolidMesh);

    // Malla de aristas destacadas
    const edgesGeo = new THREE.EdgesGeometry(geometry, 15);
    this.currentEdgesMesh = new THREE.LineSegments(edgesGeo, this.edgeMaterial);
    this.root.add(this.currentEdgesMesh);

    return this.calculateMetrics(shapeId, params);
  }

  calculateMetrics(shapeId, params) {
    let V = 0, AL = 0, AT = 0, AB = 0;
    const metrics = {};

    switch (shapeId) {
      case 'cube': {
        const a = params.edge || 2.5;
        V = Math.pow(a, 3);
        AL = 4 * Math.pow(a, 2);
        AT = 6 * Math.pow(a, 2);
        AB = Math.pow(a, 2);
        metrics.diag = a * Math.sqrt(3);
        break;
      }

      case 'prism': {
        const a = params.side || 1.8;
        const h = params.height || 3.5;
        AB = ((3 * Math.sqrt(3)) / 2) * Math.pow(a, 2);
        AL = 6 * a * h;
        AT = AL + 2 * AB;
        V = AB * h;
        metrics.perimBase = 6 * a;
        break;
      }

      case 'pyramid': {
        const a = params.side || 2.6;
        const h = params.height || 3.6;
        const ap = Math.sqrt(Math.pow(h, 2) + Math.pow(a / 2, 2));
        AB = Math.pow(a, 2);
        AL = 2 * a * ap;
        AT = AB + AL;
        V = (1 / 3) * AB * h;
        metrics.slant = ap;
        break;
      }

      case 'cylinder': {
        const r = params.radius || 1.6;
        const h = params.height || 3.8;
        AB = Math.PI * Math.pow(r, 2);
        AL = 2 * Math.PI * r * h;
        AT = 2 * Math.PI * r * (h + r);
        V = Math.PI * Math.pow(r, 2) * h;
        break;
      }

      case 'cone': {
        const r = params.radius || 1.8;
        const h = params.height || 3.8;
        const g = Math.sqrt(Math.pow(r, 2) + Math.pow(h, 2));
        AB = Math.PI * Math.pow(r, 2);
        AL = Math.PI * r * g;
        AT = Math.PI * r * (g + r);
        V = (1 / 3) * Math.PI * Math.pow(r, 2) * h;
        metrics.generatrix = g;
        break;
      }

      case 'sphere': {
        const r = params.radius || 2.2;
        V = (4 / 3) * Math.PI * Math.pow(r, 3);
        AT = 4 * Math.PI * Math.pow(r, 2);
        AL = AT; // En esfera no hay base plana
        break;
      }

      case 'frustum_cone': {
        const R = params.radius_bottom || 2.4;
        const r = params.radius_top || 1.2;
        const h = params.height || 3.2;
        const g = Math.sqrt(Math.pow(h, 2) + Math.pow(R - r, 2));
        const A1 = Math.PI * Math.pow(R, 2);
        const A2 = Math.PI * Math.pow(r, 2);
        AL = Math.PI * (R + r) * g;
        AT = AL + A1 + A2;
        V = (1 / 3) * Math.PI * h * (Math.pow(R, 2) + Math.pow(r, 2) + R * r);
        metrics.generatrix = g;
        metrics.baseBottom = A1;
        metrics.baseTop = A2;
        break;
      }

      case 'frustum_pyramid': {
        const A = params.side_bottom || 3.0;
        const a = params.side_top || 1.5;
        const h = params.height || 3.2;
        const ap = Math.sqrt(Math.pow(h, 2) + Math.pow((A - a) / 2, 2));
        const A1 = Math.pow(A, 2);
        const A2 = Math.pow(a, 2);
        AL = 2 * (A + a) * ap;
        AT = AL + A1 + A2;
        V = (1 / 3) * h * (A1 + A2 + Math.sqrt(A1 * A2));
        metrics.slant = ap;
        metrics.baseBottom = A1;
        metrics.baseTop = A2;
        break;
      }
    }

    metrics.volume = V;
    metrics.areaLateral = AL;
    metrics.areaTotal = AT;
    metrics.areaBase = AB;

    return metrics;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SolidBuilder;
}
