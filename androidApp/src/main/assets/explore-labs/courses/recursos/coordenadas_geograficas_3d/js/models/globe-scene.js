/**
 * globe-scene.js
 * Globo terráqueo tridimensional interactivo con Three.js r128:
 * Ecuador, Meridiano de Greenwich, red de paralelos y meridianos cada 15°,
 * colocación interactiva de pines mediante Raycasting, antípodas y capas de hemisferios.
 */

class GlobeScene {
  constructor(container) {
    this.container = container;
    this.globeRadius = 4.0;
    this.currentLat = 0.0;
    this.currentLon = 0.0;
    this.activeHemisphereMode = 'all'; // 'all' | 'north' | 'south' | 'east' | 'west'
    this.autoRotate = false;

    this.initThree();
    this.buildGlobe();
    this.buildCoordinateGrid();
    this.buildMarkerPin();
    this.buildAntipodePin();
    this.buildHemisphereOverlays();
    this.setupRaycasting();
    this.setCoordinates(0.0, 0.0); // Inicia en (0°, 0° - Golfo de Guinea)
    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 600;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b14);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 3, 11);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 5;
    this.controls.maxDistance = 22;

    // Iluminación
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xfffaed, 0.6);
    dirLight1.position.set(10, 10, 10);
    this.scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x73a8ff, 0.35);
    dirLight2.position.set(-10, -5, -10);
    this.scene.add(dirLight2);

    window.addEventListener('resize', () => this.onWindowResize());
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  buildGlobe() {
    this.globeGroup = new THREE.Group();
    this.globeGroup.name = 'globe_group';

    // Generar textura cartográfica detallada en canvas 2D
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d');

    // Fondo oceánico azul
    ctx.fillStyle = '#0a233f';
    ctx.fillRect(0, 0, 2048, 1024);

    // Patrón sutil de relieve oceánico
    ctx.fillStyle = '#0d2e53';
    ctx.fillRect(0, 480, 2048, 64); // Ecuador oceánico más templado

    // Dibujar continentes simplificados fieles
    ctx.fillStyle = '#2d6a4f';

    // Eurasia
    ctx.beginPath();
    ctx.ellipse(1150, 320, 380, 160, 0, 0, Math.PI * 2);
    ctx.fill();

    // África
    ctx.beginPath();
    ctx.ellipse(1080, 560, 180, 210, 0, 0, Math.PI * 2);
    ctx.fill();

    // Norteamérica
    ctx.beginPath();
    ctx.ellipse(450, 300, 240, 150, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Sudamérica
    ctx.beginPath();
    ctx.ellipse(560, 640, 140, 210, 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Australia
    ctx.fillStyle = '#b08968';
    ctx.beginPath();
    ctx.ellipse(1680, 700, 110, 85, 0, 0, Math.PI * 2);
    ctx.fill();

    // Antártida
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 930, 2048, 94);

    // Ártico
    ctx.fillRect(0, 0, 2048, 80);

    const texture = new THREE.CanvasTexture(canvas);

    const globeGeo = new THREE.SphereGeometry(this.globeRadius, 64, 64);
    const globeMat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.8,
      metalness: 0.05
    });

    this.globeMesh = new THREE.Mesh(globeGeo, globeMat);
    this.globeMesh.name = 'globe_sphere';
    this.globeGroup.add(this.globeMesh);

    // Eje de Rotación Polar Terrestre
    const axisGeo = new THREE.CylinderGeometry(0.02, 0.02, this.globeRadius * 2.5, 12);
    const axisMat = new THREE.MeshBasicMaterial({ color: 0x64748b });
    const axisMesh = new THREE.Mesh(axisGeo, axisMat);
    this.globeGroup.add(axisMesh);

    // Cono Polo Norte
    const pNorth = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 8), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
    pNorth.position.set(0, this.globeRadius * 1.25, 0);
    this.globeGroup.add(pNorth);

    // Cono Polo Sur
    const pSouth = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.25, 8), new THREE.MeshBasicMaterial({ color: 0x3b82f6 }));
    pSouth.position.set(0, -this.globeRadius * 1.25, 0);
    pSouth.rotation.x = Math.PI;
    this.globeGroup.add(pSouth);

    this.scene.add(this.globeGroup);
  }

  buildCoordinateGrid() {
    this.gridGroup = new THREE.Group();
    this.gridGroup.name = 'grid_group';

    const r = this.globeRadius + 0.012; // Radio ligeramente mayor para evitar z-fighting

    // 1. ECUADOR (0° Latitud) - Paralelo principal prominente
    const eqPoints = [];
    for (let i = 0; i <= 128; i++) {
      const theta = (i / 128) * Math.PI * 2;
      eqPoints.push(new THREE.Vector3(r * Math.cos(theta), 0, r * Math.sin(theta)));
    }
    const eqGeo = new THREE.BufferGeometry().setFromPoints(eqPoints);
    this.equatorMesh = new THREE.Line(eqGeo, new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 2 }));
    this.gridGroup.add(this.equatorMesh);

    // 2. MERIDIANO DE GREENWICH (0° Longitud) - Semicírculo de polo a polo
    const gwPoints = [];
    for (let i = 0; i <= 64; i++) {
      const lat = (i / 64) * Math.PI - Math.PI / 2; // -90° a +90°
      const y = r * Math.sin(lat);
      const radAtLat = r * Math.cos(lat);
      // Greenwich corresponde a lon = 0° (eje Z positivo en nuestro mapeo)
      gwPoints.push(new THREE.Vector3(0, y, radAtLat));
    }
    const gwGeo = new THREE.BufferGeometry().setFromPoints(gwPoints);
    this.greenwichMesh = new THREE.Line(gwGeo, new THREE.LineBasicMaterial({ color: 0x06b6d4, linewidth: 2 }));
    this.gridGroup.add(this.greenwichMesh);

    // 3. ANTIMERIDIANO (180° Longitud) - Semicírculo opuesto
    const antiPoints = [];
    for (let i = 0; i <= 64; i++) {
      const lat = (i / 64) * Math.PI - Math.PI / 2;
      const y = r * Math.sin(lat);
      const radAtLat = r * Math.cos(lat);
      antiPoints.push(new THREE.Vector3(0, y, -radAtLat));
    }
    const antiGeo = new THREE.BufferGeometry().setFromPoints(antiPoints);
    this.antimeridianMesh = new THREE.Line(antiGeo, new THREE.LineDashedMaterial({
      color: 0xa855f7,
      dashSize: 0.2,
      gapSize: 0.1
    }));
    this.antimeridianMesh.computeLineDistances();
    this.gridGroup.add(this.antimeridianMesh);

    // 4. PARALELOS NOTABLES (Trópicos y Círculos Polares)
    const addNotableParallel = (latDeg, color) => {
      const latRad = (latDeg * Math.PI) / 180;
      const y = r * Math.sin(latRad);
      const radAtLat = r * Math.cos(latRad);
      const pts = [];
      for (let i = 0; i <= 96; i++) {
        const theta = (i / 96) * Math.PI * 2;
        pts.push(new THREE.Vector3(radAtLat * Math.sin(theta), y, radAtLat * Math.cos(theta)));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.85 }));
      this.gridGroup.add(line);
      return line;
    };

    this.ringCancer = addNotableParallel(23.44, 0xf59e0b);     // Trópico de Cáncer
    this.ringCapricorn = addNotableParallel(-23.44, 0xf59e0b);  // Trópico de Capricornio
    this.ringArctic = addNotableParallel(66.56, 0x38bdf8);      // Círculo Polar Ártico
    this.ringAntarctic = addNotableParallel(-66.56, 0x38bdf8);  // Círculo Polar Antártico

    // 5. RED DE PARALELOS REGULARES (cada 15°)
    this.regularParallels = [];
    const regularLatMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.45 });
    for (let lat = -75; lat <= 75; lat += 15) {
      if (lat === 0) continue; // ya está el Ecuador
      const latRad = (lat * Math.PI) / 180;
      const y = r * Math.sin(latRad);
      const radAtLat = r * Math.cos(latRad);
      const pts = [];
      for (let i = 0; i <= 64; i++) {
        const theta = (i / 64) * Math.PI * 2;
        pts.push(new THREE.Vector3(radAtLat * Math.sin(theta), y, radAtLat * Math.cos(theta)));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), regularLatMat);
      this.gridGroup.add(line);
      this.regularParallels.push(line);
    }

    // 6. RED DE MERIDIANOS REGULARES (cada 15° / 1 hora)
    this.regularMeridians = [];
    const regularLonMat = new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.45 });
    for (let lon = -165; lon <= 165; lon += 15) {
      if (lon === 0) continue; // ya está Greenwich
      const lonRad = (lon * Math.PI) / 180;
      const pts = [];
      for (let i = 0; i <= 48; i++) {
        const latRad = (i / 48) * Math.PI - Math.PI / 2;
        const y = r * Math.sin(latRad);
        const radAtLat = r * Math.cos(latRad);
        pts.push(new THREE.Vector3(
          radAtLat * Math.sin(lonRad),
          y,
          radAtLat * Math.cos(lonRad)
        ));
      }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), regularLonMat);
      this.gridGroup.add(line);
      this.regularMeridians.push(line);
    }

    this.globeGroup.add(this.gridGroup);
  }

  buildMarkerPin() {
    this.markerGroup = new THREE.Group();
    this.markerGroup.name = 'selected_marker_pin';

    // Pin esférico brillante
    const pinSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 16),
      new THREE.MeshBasicMaterial({ color: 0xff0055 })
    );
    this.markerGroup.add(pinSphere);

    // Mástil vertical hacia el centro del globo
    const mastGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 8);
    const mast = new THREE.Mesh(mastGeo, new THREE.MeshBasicMaterial({ color: 0xff0055 }));
    mast.position.y = -0.25;
    this.markerGroup.add(mast);

    // Anillo pulsante horizontal en la superficie
    const ringGeo = new THREE.RingGeometry(0.14, 0.22, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff0055, side: THREE.DoubleSide, transparent: true, opacity: 0.8 });
    this.pulseRing = new THREE.Mesh(ringGeo, ringMat);
    this.pulseRing.rotation.x = Math.PI / 2;
    this.pulseRing.position.y = -0.48;
    this.markerGroup.add(this.pulseRing);

    this.scene.add(this.markerGroup);

    // Arco activo de Paralelo
    this.activeParallelLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0xffdd00, linewidth: 2 })
    );
    this.scene.add(this.activeParallelLine);

    // Arco activo de Meridiano
    this.activeMeridianLine = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: 0x00f5ff, linewidth: 2 })
    );
    this.scene.add(this.activeMeridianLine);
  }

  buildAntipodePin() {
    this.antipodeGroup = new THREE.Group();
    this.antipodeGroup.name = 'antipode_marker_pin';

    const antiSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x9333ea })
    );
    this.antipodeGroup.add(antiSphere);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8), new THREE.MeshBasicMaterial({ color: 0x9333ea }));
    mast.position.y = -0.2;
    this.antipodeGroup.add(mast);

    this.scene.add(this.antipodeGroup);
  }

  buildHemisphereOverlays() {
    this.hemispheresGroup = new THREE.Group();
    this.hemispheresGroup.name = 'hemispheres_group';

    const r = this.globeRadius + 0.02;

    // Hemisferio Norte (domo superior)
    const northGeo = new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const northMat = new THREE.MeshBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    this.hemiNorthMesh = new THREE.Mesh(northGeo, northMat);
    this.hemispheresGroup.add(this.hemiNorthMesh);

    // Hemisferio Sur (domo inferior)
    const southGeo = new THREE.SphereGeometry(r, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    const southMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    this.hemiSouthMesh = new THREE.Mesh(southGeo, southMat);
    this.hemispheresGroup.add(this.hemiSouthMesh);

    // Hemisferio Oriental (Este: lon 0 a 180)
    const eastGeo = new THREE.SphereGeometry(r, 32, 32, 0, Math.PI, 0, Math.PI);
    const eastMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    this.hemiEastMesh = new THREE.Mesh(eastGeo, eastMat);
    this.hemispheresGroup.add(this.hemiEastMesh);

    // Hemisferio Occidental (Oeste: lon 180 a 360)
    const westGeo = new THREE.SphereGeometry(r, 32, 32, Math.PI, Math.PI, 0, Math.PI);
    const westMat = new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.15, side: THREE.DoubleSide });
    this.hemiWestMesh = new THREE.Mesh(westGeo, westMat);
    this.hemispheresGroup.add(this.hemiWestMesh);

    this.scene.add(this.hemispheresGroup);
    this.setHemisphereMode('all');
  }

  setHemisphereMode(mode) {
    this.activeHemisphereMode = mode;
    this.hemiNorthMesh.visible = (mode === 'north');
    this.hemiSouthMesh.visible = (mode === 'south');
    this.hemiEastMesh.visible = (mode === 'east');
    this.hemiWestMesh.visible = (mode === 'west');
  }

  // Conversión de Lat/Lon a Coordenadas 3D (X, Y, Z)
  latLonToVector3(latDeg, lonDeg, radius = this.globeRadius + 0.05) {
    const latRad = (latDeg * Math.PI) / 180;
    const lonRad = (lonDeg * Math.PI) / 180;

    const y = radius * Math.sin(latRad);
    const rAtLat = radius * Math.cos(latRad);
    // En nuestro sistema: Z = r*cos(lat)*cos(lon), X = r*cos(lat)*sin(lon)
    const x = rAtLat * Math.sin(lonRad);
    const z = rAtLat * Math.cos(lonRad);

    return new THREE.Vector3(x, y, z);
  }

  // Conversión de Vector3 a Lat/Lon
  vector3ToLatLon(v) {
    const norm = v.clone().normalize();
    const latRad = Math.asin(Math.max(-1, Math.min(1, norm.y)));
    const latDeg = (latRad * 180) / Math.PI;

    // lonRad a partir de x y z
    const lonRad = Math.atan2(norm.x, norm.z);
    const lonDeg = (lonRad * 180) / Math.PI;

    return { lat: latDeg, lon: lonDeg };
  }

  setCoordinates(lat, lon, animateCamera = false) {
    this.currentLat = Math.max(-90, Math.min(90, lat));
    this.currentLon = ((lon + 180) % 360 + 360) % 360 - 180;

    // Posición del pin en la superficie
    const markerPos = this.latLonToVector3(this.currentLat, this.currentLon, this.globeRadius + 0.5);
    this.markerGroup.position.copy(markerPos);

    // Orientar el pin radialmente desde el centro
    this.markerGroup.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      markerPos.clone().normalize()
    );

    // Antípoda (-lat, lon ± 180)
    const anti = calculateAntipode(this.currentLat, this.currentLon);
    const antiPos = this.latLonToVector3(anti.lat, anti.lon, this.globeRadius + 0.4);
    this.antipodeGroup.position.copy(antiPos);
    this.antipodeGroup.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      antiPos.clone().normalize()
    );

    // Actualizar arcos activos de paralelo y meridiano
    this.updateActiveCoordinateArcs();

    // Rotar cámara si se solicita
    if (animateCamera) {
      const camTarget = this.latLonToVector3(this.currentLat, this.currentLon, 11);
      this.camera.position.copy(camTarget);
      this.controls.update();
    }

    if (this.onCoordinatesChange) {
      this.onCoordinatesChange(this.currentLat, this.currentLon);
    }
  }

  updateActiveCoordinateArcs() {
    const r = this.globeRadius + 0.03;
    const latRad = (this.currentLat * Math.PI) / 180;
    const y = r * Math.sin(latRad);
    const radAtLat = r * Math.cos(latRad);

    // 1. Círculo completo del paralelo activo
    const parPts = [];
    for (let i = 0; i <= 64; i++) {
      const theta = (i / 64) * Math.PI * 2;
      parPts.push(new THREE.Vector3(radAtLat * Math.sin(theta), y, radAtLat * Math.cos(theta)));
    }
    this.activeParallelLine.geometry.setFromPoints(parPts);

    // 2. Semicírculo del meridiano activo
    const lonRad = (this.currentLon * Math.PI) / 180;
    const merPts = [];
    for (let i = 0; i <= 48; i++) {
      const lRad = (i / 48) * Math.PI - Math.PI / 2;
      const my = r * Math.sin(lRad);
      const mRadAtLat = r * Math.cos(lRad);
      merPts.push(new THREE.Vector3(
        mRadAtLat * Math.sin(lonRad),
        my,
        mRadAtLat * Math.cos(lonRad)
      ));
    }
    this.activeMeridianLine.geometry.setFromPoints(merPts);
  }

  setupRaycasting() {
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    const dom = this.renderer.domElement;
    let isDragging = false;
    let startX = 0;
    let startY = 0;

    dom.addEventListener('mousedown', (e) => {
      isDragging = false;
      startX = e.clientX;
      startY = e.clientY;
    });

    dom.addEventListener('mousemove', (e) => {
      if (Math.abs(e.clientX - startX) > 4 || Math.abs(e.clientY - startY) > 4) {
        isDragging = true;
      }
    });

    dom.addEventListener('mouseup', (e) => {
      if (isDragging) return; // fue un arrastre de rotación de cámara

      const rect = dom.getBoundingClientRect();
      this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObject(this.globeMesh);

      if (intersects.length > 0) {
        const point = intersects[0].point;
        const coords = this.vector3ToLatLon(point);
        this.setCoordinates(coords.lat, coords.lon, false);
      }
    });
  }

  toggleGrid(visible) {
    this.gridGroup.visible = visible;
  }

  toggleAutoRotate(rotate) {
    this.autoRotate = rotate !== undefined ? rotate : !this.autoRotate;
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    if (this.autoRotate) {
      this.globeGroup.rotation.y += 0.003;
    }

    // Efecto de pulso en el anillo de selección
    if (this.pulseRing) {
      const t = performance.now() * 0.004;
      const s = 1.0 + Math.sin(t) * 0.25;
      this.pulseRing.scale.set(s, s, s);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { GlobeScene };
}
