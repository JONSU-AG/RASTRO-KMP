/**
 * Constructor del Modelo 3D de Fases de la Luna y Eclipses
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class MoonBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'moon_system_root';
    this.scene.add(this.root);

    this.orbitRadius = 9.0;
    this.orbitAngle = 0; // Ángulo orbital en radianes (0 = Luna Nueva)
    this.inclinationDeg = 5.145; // Inclinación orbital real
    this.hasInclination = true;
    this.eclipseMode = false; // Si true, los nodos coinciden con la alineación sizigia (0° y 180°)
    this.nodeRotation = Math.PI / 4; // Ángulo de nodos cuando NO es temporada de eclipses

    this.selectables = [];
    this.animatedObjects = [];

    this._createMaterials();
    this._createSun();
    this._createEarth();
    this._createMoonOrbit();
    this._createMoon();
    this._createShadowCones();

    this.updateOrbitalPosition(0);
  }

  _createMaterials() {
    this.materials = {
      sun: new THREE.MeshBasicMaterial({
        color: 0xffea00
      }),
      sunGlow: new THREE.MeshBasicMaterial({
        color: 0xff9500,
        transparent: true,
        opacity: 0.35,
        side: THREE.BackSide
      }),
      earthAtmosphere: new THREE.MeshStandardMaterial({
        color: 0x64d2ff,
        transparent: true,
        opacity: 0.35,
        roughness: 0.2
      }),
      moonDay: new THREE.MeshStandardMaterial({
        color: 0xd8d8d8,
        roughness: 0.85,
        metalness: 0.05
      }),
      eclipticPlane: new THREE.LineDashedMaterial({
        color: 0x48484a,
        dashSize: 0.5,
        gapSize: 0.3
      }),
      orbitLine: new THREE.LineBasicMaterial({
        color: 0x0a84ff,
        transparent: true,
        opacity: 0.75
      }),
      nodeLine: new THREE.LineBasicMaterial({
        color: 0x30d158,
        linewidth: 2
      }),
      shadowUmbra: new THREE.MeshBasicMaterial({
        color: 0x1c1c1e,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      shadowPenumbra: new THREE.MeshBasicMaterial({
        color: 0x3a3a3c,
        transparent: true,
        opacity: 0.2,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      eclipseRedGlow: new THREE.MeshBasicMaterial({
        color: 0xff3b30,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    };
  }

  _createSun() {
    this.sunGroup = new THREE.Group();
    this.sunGroup.position.set(28, 0, 0);
    this.sunGroup.userData = { structureId: 'sol' };

    // Esfera del Sol (fuente visual)
    const sunGeo = new THREE.SphereGeometry(3.5, 32, 32);
    const sunMesh = new THREE.Mesh(sunGeo, this.materials.sun);
    sunMesh.userData = { structureId: 'sol' };
    this.sunGroup.add(sunMesh);
    this.selectables.push(sunMesh);

    // Corona y resplandor
    const glowGeo = new THREE.SphereGeometry(4.8, 32, 32);
    const glowMesh = new THREE.Mesh(glowGeo, this.materials.sunGlow);
    glowMesh.userData = { structureId: 'sol' };
    this.sunGroup.add(glowMesh);
    this.selectables.push(glowMesh);

    // Rayos indicadores de dirección solar (flechas paralelas)
    for (let z = -6; z <= 6; z += 4) {
      for (let y = -4; y <= 4; y += 4) {
        const arrow = new THREE.ArrowHelper(
          new THREE.Vector3(-1, 0, 0),
          new THREE.Vector3(22, y, z),
          5.0,
          0xffd60a,
          0.8,
          0.4
        );
        this.sunGroup.add(arrow);
      }
    }

    this.root.add(this.sunGroup);
  }

  _createEarth() {
    this.earthGroup = new THREE.Group();
    this.earthGroup.position.set(0, 0, 0);
    this.earthGroup.userData = { structureId: 'tierra' };

    // Inclinación axial terrestre de 23.44°
    const axialTiltRad = (23.439 * Math.PI) / 180;
    this.earthTiltedGroup = new THREE.Group();
    this.earthTiltedGroup.rotation.z = -axialTiltRad;

    // Globo terrestre con textura procedural (continentes y océanos)
    const earthGeo = new THREE.SphereGeometry(1.6, 48, 48);
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');

    // Océano azul profundo
    ctx.fillStyle = '#0a3871';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Continentes estilizados esquemáticos
    ctx.fillStyle = '#2c7a4d';
    // Eurasia / África
    ctx.beginPath();
    ctx.ellipse(560, 220, 150, 110, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(530, 340, 90, 120, 0, 0, Math.PI * 2);
    ctx.fill();
    // América
    ctx.beginPath();
    ctx.ellipse(240, 200, 110, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(300, 350, 80, 130, 0, 0, Math.PI * 2);
    ctx.fill();
    // Australia
    ctx.beginPath();
    ctx.ellipse(820, 370, 70, 50, 0, 0, Math.PI * 2);
    ctx.fill();

    // Casquetes polares
    ctx.fillStyle = '#e8f4f8';
    ctx.fillRect(0, 0, canvas.width, 35);
    ctx.fillRect(0, canvas.height - 35, canvas.width, 35);

    const earthTex = new THREE.CanvasTexture(canvas);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.6,
      metalness: 0.1
    });

    this.earthMesh = new THREE.Mesh(earthGeo, earthMat);
    this.earthMesh.userData = { structureId: 'tierra' };
    this.earthTiltedGroup.add(this.earthMesh);
    this.selectables.push(this.earthMesh);

    // Atmósfera difusa
    const atmoGeo = new THREE.SphereGeometry(1.72, 32, 32);
    const atmoMesh = new THREE.Mesh(atmoGeo, this.materials.earthAtmosphere);
    atmoMesh.userData = { structureId: 'tierra' };
    this.earthTiltedGroup.add(atmoMesh);

    // Eje de rotación (polo norte a polo sur)
    const axisGeo = new THREE.CylinderGeometry(0.04, 0.04, 4.4, 16);
    const axisMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    const axisMesh = new THREE.Mesh(axisGeo, axisMat);
    this.earthTiltedGroup.add(axisMesh);

    this.earthGroup.add(this.earthTiltedGroup);
    this.root.add(this.earthGroup);
  }

  _createMoonOrbit() {
    this.orbitGroup = new THREE.Group();
    this.orbitGroup.name = 'orbit_group';

    // 1. Círculo de referencia de la Eclíptica (plano horizontal Y = 0)
    const eclipticCurve = new THREE.EllipseCurve(0, 0, this.orbitRadius, this.orbitRadius, 0, Math.PI * 2, false, 0);
    const eclipticPoints = eclipticCurve.getPoints(96).map(p => new THREE.Vector3(p.x, 0, p.y));
    const eclipticGeo = new THREE.BufferGeometry().setFromPoints(eclipticPoints);
    const eclipticLine = new THREE.Line(eclipticGeo, this.materials.eclipticPlane);
    this.orbitGroup.add(eclipticLine);

    // 2. Órbita Lunar Inclinada 5.14°
    this.inclinedOrbitGroup = new THREE.Group();
    const orbitCurve = new THREE.EllipseCurve(0, 0, this.orbitRadius, this.orbitRadius, 0, Math.PI * 2, false, 0);
    const orbitPoints = orbitCurve.getPoints(96).map(p => new THREE.Vector3(p.x, 0, p.y));
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(orbitPoints);
    this.orbitLineMesh = new THREE.Line(orbitGeo, this.materials.orbitLine);
    this.orbitLineMesh.userData = { structureId: 'orbita_lunar' };
    this.inclinedOrbitGroup.add(this.orbitLineMesh);
    this.selectables.push(this.orbitLineMesh);

    // 3. Línea de Nodos Orbitales ( y )
    const nodePoints = [
      new THREE.Vector3(-this.orbitRadius * 1.15, 0, 0),
      new THREE.Vector3(this.orbitRadius * 1.15, 0, 0)
    ];
    const nodeGeo = new THREE.BufferGeometry().setFromPoints(nodePoints);
    this.nodeLineMesh = new THREE.Line(nodeGeo, this.materials.nodeLine);
    this.nodeLineMesh.userData = { structureId: 'linea_nodos' };
    this.orbitGroup.add(this.nodeLineMesh);
    this.selectables.push(this.nodeLineMesh);

    // Marcadores de Nodos (Esferas verdes)
    const nodeMarkerGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const nodeMarkerMat = new THREE.MeshBasicMaterial({ color: 0x30d158 });
    this.nodeMarker1 = new THREE.Mesh(nodeMarkerGeo, nodeMarkerMat);
    this.nodeMarker1.position.set(-this.orbitRadius, 0, 0);
    this.nodeMarker1.userData = { structureId: 'linea_nodos' };
    this.nodeMarker2 = new THREE.Mesh(nodeMarkerGeo, nodeMarkerMat);
    this.nodeMarker2.position.set(this.orbitRadius, 0, 0);
    this.nodeMarker2.userData = { structureId: 'linea_nodos' };
    this.orbitGroup.add(this.nodeMarker1);
    this.orbitGroup.add(this.nodeMarker2);

    this.orbitGroup.add(this.inclinedOrbitGroup);
    this.root.add(this.orbitGroup);
  }

  _createMoon() {
    this.moonGroup = new THREE.Group();
    this.moonGroup.userData = { structureId: 'luna' };

    // Esfera lunar con cráteres y mares procedurales
    const moonGeo = new THREE.SphereGeometry(0.55, 36, 36);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    // Regolito gris
    ctx.fillStyle = '#b5b5b8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Mares lunares (basaltos oscuros)
    ctx.fillStyle = '#5c5c60';
    // Mare Tranquillitatis & Serenitatis
    ctx.beginPath();
    ctx.ellipse(220, 100, 45, 35, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(190, 80, 30, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    // Oceanus Procellarum
    ctx.beginPath();
    ctx.ellipse(140, 120, 55, 70, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Mare Imbrium
    ctx.beginPath();
    ctx.ellipse(160, 65, 40, 35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cráter Tycho y rayos eyectados
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(200, 190, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1.5;
    for (let a = 0; a < Math.PI * 2; a += 0.4) {
      ctx.beginPath();
      ctx.moveTo(200, 190);
      ctx.lineTo(200 + Math.cos(a) * 60, 190 + Math.sin(a) * 60);
      ctx.stroke();
    }

    const moonTex = new THREE.CanvasTexture(canvas);
    const moonMat = new THREE.MeshStandardMaterial({
      map: moonTex,
      roughness: 0.9,
      metalness: 0.05
    });

    this.moonMesh = new THREE.Mesh(moonGeo, moonMat);
    this.moonMesh.userData = { structureId: 'luna' };
    this.moonGroup.add(this.moonMesh);
    this.selectables.push(this.moonMesh);

    // Flecha indicadora de la cara visible (acoplamiento de marea)
    const facingArrow = new THREE.ArrowHelper(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(0, 0, 0),
      0.8,
      0x0a84ff,
      0.2,
      0.1
    );
    facingArrow.visible = false;
    this.moonFacingArrow = facingArrow;
    this.moonGroup.add(facingArrow);

    this.root.add(this.moonGroup);
  }

  _createShadowCones() {
    this.shadowsGroup = new THREE.Group();

    // 1. Cono de Umbra de la Tierra (hacia -X)
    // Cono convergente desde radio de la Tierra (1.6) hasta el ápice a X = -18
    const earthUmbraLength = 18.0;
    const earthUmbraGeo = new THREE.ConeGeometry(1.6, earthUmbraLength, 32, 1, true);
    earthUmbraGeo.rotateZ(Math.PI / 2);
    earthUmbraGeo.translate(-earthUmbraLength / 2, 0, 0);
    this.earthUmbraMesh = new THREE.Mesh(earthUmbraGeo, this.materials.shadowUmbra);
    this.earthUmbraMesh.userData = { structureId: 'sombra_tierra' };
    this.shadowsGroup.add(this.earthUmbraMesh);
    this.selectables.push(this.earthUmbraMesh);

    // 2. Cono de Penumbra de la Tierra (divergente hacia -X)
    const earthPenumbraGeo = new THREE.CylinderGeometry(1.6, 3.4, earthUmbraLength, 32, 1, true);
    earthPenumbraGeo.rotateZ(Math.PI / 2);
    earthPenumbraGeo.translate(-earthUmbraLength / 2, 0, 0);
    this.earthPenumbraMesh = new THREE.Mesh(earthPenumbraGeo, this.materials.shadowPenumbra);
    this.earthPenumbraMesh.userData = { structureId: 'sombra_tierra' };
    this.shadowsGroup.add(this.earthPenumbraMesh);

    // 3. Cono de Umbra de la Luna (hacia -X desde la Luna)
    const moonUmbraLength = 9.5;
    const moonUmbraGeo = new THREE.ConeGeometry(0.55, moonUmbraLength, 24, 1, true);
    moonUmbraGeo.rotateZ(Math.PI / 2);
    moonUmbraGeo.translate(-moonUmbraLength / 2, 0, 0);
    this.moonUmbraMesh = new THREE.Mesh(moonUmbraGeo, this.materials.shadowUmbra);
    this.moonUmbraMesh.userData = { structureId: 'sombra_luna' };
    this.moonGroup.add(this.moonUmbraMesh);
    this.selectables.push(this.moonUmbraMesh);

    // Punto de sombra umbral sobre la Tierra durante Eclipse Solar
    const spotGeo = new THREE.CircleGeometry(0.18, 16);
    spotGeo.rotateY(Math.PI / 2);
    this.eclipseSpot = new THREE.Mesh(spotGeo, new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide }));
    this.eclipseSpot.position.set(1.61, 0, 0);
    this.eclipseSpot.visible = false;
    this.earthGroup.add(this.eclipseSpot);

    this.root.add(this.shadowsGroup);
  }

  setInclinationEnabled(enabled) {
    this.hasInclination = enabled;
    this.updateOrbitalPosition(this.orbitAngle);
  }

  setEclipseMode(enabled) {
    this.eclipseMode = enabled;
    this.updateOrbitalPosition(this.orbitAngle);
  }

  updateOrbitalPosition(angleRad) {
    this.orbitAngle = angleRad;
    const tiltRad = this.hasInclination ? (this.inclinationDeg * Math.PI) / 180 : 0;

    // Orientación de la línea de nodos:
    // Si eclipseMode es true, los nodos están en X = 0 (línea a lo largo del eje Z, perpendicular a la luz solar),
    // de modo que en ángulo 0 (entre Tierra y Sol) y PI (opuesta al Sol), la Luna pasa exactamente por Y = 0 (¡Eclipses!).
    // Si eclipseMode es false, rotamos los nodos 45° para que en luna nueva y llena la luna esté desplazada en Y.
    const nodeAngle = this.eclipseMode ? 0 : this.nodeRotation;

    // Rotar la órbita inclinada
    this.inclinedOrbitGroup.rotation.set(0, 0, 0);
    this.inclinedOrbitGroup.rotation.y = nodeAngle;
    this.inclinedOrbitGroup.rotation.x = tiltRad;

    // Rotar la línea de nodos en el plano de la eclíptica
    this.orbitGroup.rotation.y = nodeAngle;

    // Calcular posición 3D de la Luna:
    // Ángulo en su plano orbital:
    const localX = this.orbitRadius * Math.cos(angleRad);
    const localZ = this.orbitRadius * Math.sin(angleRad);

    const moonPos = new THREE.Vector3(localX, 0, localZ);
    // Aplicar inclinación si está activa
    if (this.hasInclination) {
      moonPos.applyAxisAngle(new THREE.Vector3(1, 0, 0), tiltRad);
    }
    // Aplicar rotación de nodos
    moonPos.applyAxisAngle(new THREE.Vector3(0, 1, 0), nodeAngle);

    this.moonGroup.position.copy(moonPos);

    // Rotación síncrona (acoplamiento de marea):
    // La cara visible siempre debe mirar hacia la Tierra (0,0,0)
    this.moonGroup.lookAt(0, moonPos.y, 0);

    // Verificar Eclipses:
    const distToSunAxis = Math.sqrt(moonPos.y * moonPos.y + moonPos.z * moonPos.z);
    const isNewMoon = Math.abs(angleRad) < 0.25 || Math.abs(angleRad - Math.PI * 2) < 0.25;
    const isFullMoon = Math.abs(angleRad - Math.PI) < 0.25;

    // Eclipse Solar: Luna entre Tierra y Sol (X > 0) y altura Y muy baja
    if (isNewMoon && distToSunAxis < 1.2 && moonPos.x > 0) {
      this.eclipseSpot.visible = true;
      this.eclipseSpot.position.set(1.61, moonPos.y * 0.2, moonPos.z * 0.2);
    } else {
      this.eclipseSpot.visible = false;
    }

    // Eclipse Lunar: Luna en la sombra de la Tierra (X < 0)
    if (isFullMoon && distToSunAxis < 1.4 && moonPos.x < 0) {
      // Tono rojizo ("Luna de sangre")
      this.moonMesh.material.color.setHex(0xc0392b);
      this.moonMesh.material.emissive.setHex(0x5c1d11);
    } else {
      this.moonMesh.material.color.setHex(0xd8d8d8);
      this.moonMesh.material.emissive.setHex(0x000000);
    }

    // Actualizar visibilidad de conos de sombra
    this.earthUmbraMesh.visible = true;
    this.earthPenumbraMesh.visible = true;
    this.moonUmbraMesh.visible = true;
  }

  update(delta) {
    // Rotación terrestre continua (día sidéreo)
    if (this.earthMesh) {
      this.earthMesh.rotation.y += delta * 0.2;
    }
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MoonBuilder;
}
