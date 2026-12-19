/**
 * seasons-scene.js
 * Visualización interactiva 3D con Three.js r128 para el sistema Sol-Tierra,
 * oblicuidad axial de 23.44° fija en el espacio, traslación orbital,
 * solsticios, equinoccios e iluminación solar.
 */

class SeasonsScene {
  constructor(container) {
    this.container = container;
    this.orbitRadius = 14.0;
    this.orbitAngle = Math.PI / 2; // Inicia en Solsticio de Junio (90°)
    this.axialTiltDeg = 23.44;
    this.axialTiltRad = (23.44 * Math.PI) / 180;
    this.earthRotationAngle = 0;
    this.isPlaying = true;
    this.orbitSpeed = 0.004;
    this.viewMode = 'heliocentric'; // 'heliocentric' | 'earthFocus'
    this.earthRadius = 1.4;

    this.initThree();
    this.buildSun();
    this.buildOrbitAndEcliptic();
    this.buildEarthSystem();
    this.buildSunRays();
    this.updateEarthPosition();
    this.animate();
  }

  initThree() {
    const width = this.container.clientWidth || 800;
    const height = this.container.clientHeight || 600;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x060810);

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(0, 20, 26);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxDistance = 80;
    this.controls.minDistance = 3;
    this.controls.target.set(0, 0, 0);

    // Luz ambiental tenue para ver la cara nocturna sin oscuridad absoluta
    this.ambientLight = new THREE.AmbientLight(0x223355, 0.35);
    this.scene.add(this.ambientLight);

    // Fondo estrellado astronómico
    this.buildStarfield();

    window.addEventListener('resize', () => this.onWindowResize());
  }

  onWindowResize() {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  buildStarfield() {
    const starsGeo = new THREE.BufferGeometry();
    const starCount = 1200;
    const starPos = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i += 3) {
      const r = 120 + Math.random() * 80;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPos[i] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPos[i + 2] = r * Math.cos(phi);
    }

    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starsMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.8, transparent: true, opacity: 0.8 });
    this.stars = new THREE.Points(starsGeo, starsMat);
    this.scene.add(this.stars);
  }

  buildSun() {
    this.sunGroup = new THREE.Group();
    this.sunGroup.name = 'sun_group';

    // Núcleo solar brillante
    const sunGeo = new THREE.SphereGeometry(2.4, 32, 32);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffcc33 });
    this.sunMesh = new THREE.Mesh(sunGeo, sunMat);
    this.sunGroup.add(this.sunMesh);

    // Corona / halo solar translúcido
    const coronaGeo = new THREE.SphereGeometry(2.9, 32, 32);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: 0xff9900,
      transparent: true,
      opacity: 0.35,
      side: THREE.BackSide
    });
    const corona = new THREE.Mesh(coronaGeo, coronaMat);
    this.sunGroup.add(corona);

    // Fuente de luz puntual y direccional solar
    this.sunLight = new THREE.PointLight(0xfffae6, 2.2, 100);
    this.sunLight.castShadow = true;
    this.sunGroup.add(this.sunLight);

    this.scene.add(this.sunGroup);
  }

  buildOrbitAndEcliptic() {
    this.eclipticGroup = new THREE.Group();
    this.eclipticGroup.name = 'ecliptic_group';

    // Línea orbital elíptica / circular
    const orbitCurve = new THREE.EllipseCurve(
      0, 0,
      this.orbitRadius, this.orbitRadius,
      0, 2 * Math.PI,
      false,
      0
    );
    const points = orbitCurve.getPoints(120);
    const orbitGeo = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(p.x, 0, p.y)));
    const orbitMat = new THREE.LineBasicMaterial({ color: 0x4fc3f7, transparent: true, opacity: 0.65 });
    this.orbitLine = new THREE.Line(orbitGeo, orbitMat);
    this.eclipticGroup.add(this.orbitLine);

    // Disco translúcido del Plano de la Eclíptica
    const eclipticGeo = new THREE.CircleGeometry(this.orbitRadius + 2, 64);
    const eclipticMat = new THREE.MeshBasicMaterial({
      color: 0x0d47a1,
      transparent: true,
      opacity: 0.08,
      side: THREE.DoubleSide
    });
    this.eclipticDisc = new THREE.Mesh(eclipticGeo, eclipticMat);
    this.eclipticDisc.rotation.x = Math.PI / 2;
    this.eclipticGroup.add(this.eclipticDisc);

    // Marcadores de puntos cardinales astronómicos sobre la órbita
    const cardinalEvents = [
      { name: 'Solsticio de Junio', angle: Math.PI / 2, color: 0xff7043 },
      { name: 'Equinoccio de Septiembre', angle: Math.PI, color: 0x81c784 },
      { name: 'Solsticio de Diciembre', angle: 3 * Math.PI / 2, color: 0x4fc3f7 },
      { name: 'Equinoccio de Marzo', angle: 0, color: 0xffd54f }
    ];

    cardinalEvents.forEach(evt => {
      const x = this.orbitRadius * Math.cos(evt.angle);
      const z = this.orbitRadius * Math.sin(evt.angle);

      const marker = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 12, 12),
        new THREE.MeshBasicMaterial({ color: evt.color })
      );
      marker.position.set(x, 0, z);
      this.eclipticGroup.add(marker);
    });

    this.scene.add(this.eclipticGroup);
  }

  buildEarthSystem() {
    this.earthSystem = new THREE.Group();
    this.earthSystem.name = 'earth_system';

    // Grupo de orientación axial: mantiene la inclinación de 23.44° FIJA en el espacio inercial
    // Al trasladarse la Tierra, este grupo NO cambia su inclinación espacial
    this.earthTiltGroup = new THREE.Group();
    this.earthTiltGroup.name = 'earth_tilt_group';
    // Inclinación de 23.44° en el plano X-Z (rotación sobre Z para que el norte apunte hacia Z positivo)
    this.earthTiltGroup.rotation.z = this.axialTiltRad;

    // Globo Terráqueo con corteza diurna y nocturna
    const earthGeo = new THREE.SphereGeometry(this.earthRadius, 48, 48);

    // Procedural Earth surface canvas
    const earthCanvas = document.createElement('canvas');
    earthCanvas.width = 1024;
    earthCanvas.height = 512;
    const ctx = earthCanvas.getContext('2d');

    // Fondo oceánico azul profundo
    ctx.fillStyle = '#0f2b46';
    ctx.fillRect(0, 0, 1024, 512);

    // Continentes estilizados precisos
    ctx.fillStyle = '#2e7d32';
    // Eurasia y África
    ctx.beginPath();
    ctx.ellipse(550, 180, 180, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(520, 310, 100, 120, 0, 0, Math.PI * 2);
    ctx.fill();
    // América del Norte y del Sur
    ctx.fillStyle = '#388e3c';
    ctx.beginPath();
    ctx.ellipse(220, 160, 110, 80, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(280, 340, 75, 110, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Australia y Antártida
    ctx.fillStyle = '#c0a060';
    ctx.beginPath();
    ctx.ellipse(820, 360, 60, 45, 0, 0, Math.PI * 2);
    ctx.fill();
    // Casquetes polares glaciares
    ctx.fillStyle = '#f0f4f8';
    ctx.fillRect(0, 0, 1024, 45); // Ártico
    ctx.fillRect(0, 470, 1024, 42); // Antártida

    const earthTexture = new THREE.CanvasTexture(earthCanvas);

    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.75,
      metalness: 0.05
    });

    this.earthSphere = new THREE.Mesh(earthGeo, earthMat);
    this.earthSphere.castShadow = true;
    this.earthSphere.receiveShadow = true;
    this.earthTiltGroup.add(this.earthSphere);

    // Eje de Rotación Terrestre (Polo Norte a Polo Sur)
    const axisLength = this.earthRadius * 3.2;
    const axisGeo = new THREE.CylinderGeometry(0.025, 0.025, axisLength, 12);
    const axisMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    this.axisMesh = new THREE.Mesh(axisGeo, axisMat);
    this.earthTiltGroup.add(this.axisMesh);

    // Conos indicadores de polos
    const northCone = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 12), new THREE.MeshBasicMaterial({ color: 0xff3333 }));
    northCone.position.set(0, axisLength / 2, 0);
    this.earthTiltGroup.add(northCone);

    const southCone = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 12), new THREE.MeshBasicMaterial({ color: 0x3388ff }));
    southCone.position.set(0, -axisLength / 2, 0);
    southCone.rotation.x = Math.PI;
    this.earthTiltGroup.add(southCone);

    // Paralelos de referencia astronómica
    this.buildLatitudeRings();

    this.earthSystem.add(this.earthTiltGroup);

    // Punto subsolar (donde el Sol incide a 90° en el cenit)
    this.subsolarMarker = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffff00 })
    );
    this.earthSystem.add(this.subsolarMarker);

    this.scene.add(this.earthSystem);
  }

  buildLatitudeRings() {
    this.ringsGroup = new THREE.Group();
    this.ringsGroup.name = 'latitude_rings';

    const createRing = (latDeg, color, isDashed = false) => {
      const latRad = (latDeg * Math.PI) / 180;
      const r = this.earthRadius * Math.cos(latRad) + 0.015;
      const y = this.earthRadius * Math.sin(latRad);

      const circlePoints = [];
      for (let i = 0; i <= 64; i++) {
        const theta = (i / 64) * Math.PI * 2;
        circlePoints.push(new THREE.Vector3(r * Math.cos(theta), y, r * Math.sin(theta)));
      }

      const ringGeo = new THREE.BufferGeometry().setFromPoints(circlePoints);
      const ringMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.8
      });
      return new THREE.Line(ringGeo, ringMat);
    };

    // 1. Ecuador (0°)
    this.ringEquator = createRing(0, 0x00e676);
    this.ringsGroup.add(this.ringEquator);

    // 2. Trópico de Cáncer (+23.44° N)
    this.ringCancer = createRing(23.44, 0xff9100);
    this.ringsGroup.add(this.ringCancer);

    // 3. Trópico de Capricornio (-23.44° S)
    this.ringCapricorn = createRing(-23.44, 0xff9100);
    this.ringsGroup.add(this.ringCapricorn);

    // 4. Círculo Polar Ártico (+66.56° N)
    this.ringArctic = createRing(66.56, 0x00e5ff, true);
    this.ringsGroup.add(this.ringArctic);

    // 5. Círculo Polar Antártico (-66.56° S)
    this.ringAntarctic = createRing(-66.56, 0x00e5ff, true);
    this.ringsGroup.add(this.ringAntarctic);

    this.earthTiltGroup.add(this.ringsGroup);
  }

  buildSunRays() {
    this.raysGroup = new THREE.Group();
    this.raysGroup.name = 'sun_rays';

    // 5 Rayos paralelos dorados desde el Sol apuntando hacia la Tierra
    this.rayLines = [];
    const rayMat = new THREE.LineBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.65 });

    for (let i = -2; i <= 2; i++) {
      const geo = new THREE.BufferGeometry();
      const line = new THREE.Line(geo, rayMat);
      line.userData = { offsetRatio: i * 0.45 };
      this.raysGroup.add(line);
      this.rayLines.push(line);
    }
    this.scene.add(this.raysGroup);
  }

  updateEarthPosition() {
    const x = this.orbitRadius * Math.cos(this.orbitAngle);
    const z = this.orbitRadius * Math.sin(this.orbitAngle);
    this.earthSystem.position.set(x, 0, z);

    // IMPORTANTE ASTRONOMÍA:
    // El eje terrestre mantiene su inclinación hacia el Polo Norte celeste (dirección fija constante)
    // No gira con la órbita. Por tanto, earthTiltGroup.rotation.z permanece en 23.44° en coordenadas locales.
    // La rotación diurna terrestre sobre su propio eje:
    this.earthSphere.rotation.y = this.earthRotationAngle;

    // Actualizar rayos solares paralelos
    const sunPos = new THREE.Vector3(0, 0, 0);
    const earthPos = this.earthSystem.position.clone();
    const dirToEarth = earthPos.clone().sub(sunPos).normalize();
    const upVector = new THREE.Vector3(0, 1, 0);
    const sideVector = new THREE.Vector3().crossVectors(dirToEarth, upVector).normalize();

    this.rayLines.forEach(line => {
      const offset = sideVector.clone().multiplyScalar(line.userData.offsetRatio * 1.5);
      const start = sunPos.clone().add(offset).add(dirToEarth.clone().multiplyScalar(2.6));
      const end = earthPos.clone().add(offset).sub(dirToEarth.clone().multiplyScalar(this.earthRadius + 0.1));
      line.geometry.setFromPoints([start, end]);
    });

    // Calcular posición del punto subsolar
    // El vector desde la Tierra hacia el Sol es -dirToEarth
    const subsolarVector = dirToEarth.clone().negate().multiplyScalar(this.earthRadius + 0.05);
    this.subsolarMarker.position.copy(subsolarVector);

    // Si la cámara está en modo enfocado en la Tierra, centrar los controles
    if (this.viewMode === 'earthFocus') {
      this.controls.target.copy(this.earthSystem.position);
    }
  }

  setOrbitAngle(deg) {
    this.orbitAngle = (deg * Math.PI) / 180;
    this.updateEarthPosition();
  }

  getOrbitAngleDeg() {
    let deg = (this.orbitAngle * 180) / Math.PI;
    deg = ((deg % 360) + 360) % 360;
    return deg;
  }

  getCurrentAstronomicalEvent() {
    const deg = this.getOrbitAngleDeg();
    // Umbral de proximidad de ±15°
    if (Math.abs(deg - 90) < 15) return SEASONS_DATA.events.solsticeJune;
    if (Math.abs(deg - 180) < 15) return SEASONS_DATA.events.equinoxSept;
    if (Math.abs(deg - 270) < 15) return SEASONS_DATA.events.solsticeDec;
    if (deg < 15 || deg > 345) return SEASONS_DATA.events.equinoxMarch;

    // Estado intermedio
    let seasonN = 'Transición';
    let seasonS = 'Transición';
    if (deg > 0 && deg < 90) {
      seasonN = 'Primavera hacia Verano';
      seasonS = 'Otoño hacia Invierno';
    } else if (deg > 90 && deg < 180) {
      seasonN = 'Verano hacia Otoño';
      seasonS = 'Invierno hacia Primavera';
    } else if (deg > 180 && deg < 270) {
      seasonN = 'Otoño hacia Invierno';
      seasonS = 'Primavera hacia Verano';
    } else {
      seasonN = 'Invierno hacia Primavera';
      seasonS = 'Verano hacia Otoño';
    }

    const subsolarLat = (Math.sin(this.orbitAngle) * this.axialTiltDeg).toFixed(1);

    return {
      name: `Posición Orbital: ${deg.toFixed(1)}°`,
      orbitalAngleDeg: deg,
      subsolarLatitude: `${subsolarLat}° ${subsolarLat >= 0 ? 'Norte' : 'Sur'}`,
      seasonNorth: seasonN,
      seasonSouth: seasonS,
      insolationMechanics: `Declinación solar actual de ${subsolarLat}°. La energía solar se distribuye según la inclinación orbital constante.`
    };
  }

  setViewMode(mode) {
    this.viewMode = mode;
    if (mode === 'earthFocus') {
      const targetPos = this.earthSystem.position;
      this.camera.position.set(targetPos.x + 3, targetPos.y + 2, targetPos.z + 5);
      this.controls.target.copy(targetPos);
    } else {
      this.camera.position.set(0, 20, 26);
      this.controls.target.set(0, 0, 0);
    }
    this.controls.update();
  }

  togglePlay(play) {
    this.isPlaying = play !== undefined ? play : !this.isPlaying;
  }

  setSpeed(speed) {
    this.orbitSpeed = speed;
  }

  toggleElements({ axis, rings, rays, ecliptic }) {
    if (axis !== undefined) this.axisMesh.visible = axis;
    if (rings !== undefined) this.ringsGroup.visible = rings;
    if (rays !== undefined) this.raysGroup.visible = rays;
    if (ecliptic !== undefined) this.eclipticGroup.visible = ecliptic;
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    if (this.isPlaying) {
      this.orbitAngle += this.orbitSpeed;
      if (this.orbitAngle > Math.PI * 2) this.orbitAngle -= Math.PI * 2;

      // Rotación diurna terrestre (más rápida que la traslación anual)
      this.earthRotationAngle += 0.035;

      this.updateEarthPosition();

      // Notificar a observadores si existen
      if (this.onOrbitUpdate) {
        this.onOrbitUpdate(this.getOrbitAngleDeg());
      }
    }

    // Rotación sutil del Sol y sus llamaradas
    if (this.sunMesh) {
      this.sunMesh.rotation.y += 0.002;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SeasonsScene };
}
