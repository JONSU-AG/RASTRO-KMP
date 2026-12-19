/**
 * Constructor del Sistema Solar 3D
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class SolarBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'solar_system_root';
    this.scene.add(this.root);

    this.selectables = [];
    this.planetObjects = new Map(); // id -> { mesh, pivot, data, currentAngle, ring }
    this.orbitLinesGroup = new THREE.Group();
    this.root.add(this.orbitLinesGroup);

    this.speedFactor = 1.0;
    this.isPaused = false;
    this.viewMode = 'orbits'; // 'orbits' o 'comparison'

    this._buildSun();
    this._buildPlanets();
  }

  _buildSun() {
    const sunData = SOLAR_DATA.bodies[0];
    const sunGeo = new THREE.SphereGeometry(sunData.radiusVisual, 36, 36);
    const sunMat = new THREE.MeshBasicMaterial({
      color: 0xffbb00
    });
    const sunMesh = new THREE.Mesh(sunGeo, sunMat);
    sunMesh.userData = { id: sunData.id, name: sunData.name };
    this.root.add(sunMesh);
    this.selectables.push(sunMesh);

    // Halo solar / Corona brillante
    const coronaGeo = new THREE.SphereGeometry(sunData.radiusVisual * 1.18, 32, 32);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: 0xff7700,
      transparent: true,
      opacity: 0.28,
      side: THREE.BackSide
    });
    const corona = new THREE.Mesh(coronaGeo, coronaMat);
    sunMesh.add(corona);

    this.sunMesh = sunMesh;
    this.planetObjects.set('sun', { mesh: sunMesh, pivot: null, data: sunData, currentAngle: 0 });
  }

  _buildPlanets() {
    const bodies = SOLAR_DATA.bodies.slice(1); // Mercurio a Neptuno

    bodies.forEach(body => {
      // Línea de órbita
      const orbitCurve = new THREE.EllipseCurve(
        0, 0,
        body.orbitRadiusVisual, body.orbitRadiusVisual,
        0, 2 * Math.PI,
        false, 0
      );
      const points = orbitCurve.getPoints(120);
      const orbitGeo = new THREE.BufferGeometry().setFromPoints(
        points.map(p => new THREE.Vector3(p.x, 0, p.y))
      );
      const orbitMat = new THREE.LineBasicMaterial({
        color: 0x3a4454,
        transparent: true,
        opacity: 0.5
      });
      const orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
      this.orbitLinesGroup.add(orbitLine);

      // Pivot orbital para traslación alrededor del Sol
      const pivot = new THREE.Group();
      pivot.name = `pivot_${body.id}`;
      this.root.add(pivot);

      // Malla del planeta
      const planetGeo = new THREE.SphereGeometry(body.radiusVisual, 32, 32);
      const planetMat = new THREE.MeshStandardMaterial({
        color: body.color,
        roughness: 0.6,
        metalness: 0.1
      });
      const planetMesh = new THREE.Mesh(planetGeo, planetMat);
      planetMesh.position.set(body.orbitRadiusVisual, 0, 0);

      // Inclinación axial si existe
      if (body.axialTilt) {
        planetMesh.rotation.z = (body.axialTilt * Math.PI) / 180;
      }

      planetMesh.userData = { id: body.id, name: body.name };
      pivot.add(planetMesh);
      this.selectables.push(planetMesh);

      // Anillos de Saturno y Urano
      if (body.hasRings) {
        const innerR = body.radiusVisual * 1.35;
        const outerR = body.radiusVisual * 2.3;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 48);
        const ringMat = new THREE.MeshStandardMaterial({
          color: body.id === 'saturn' ? 0xd4b276 : 0x769ad4,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
          roughness: 0.5
        });
        const ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2;
        planetMesh.add(ringMesh);
      }

      // Luna en la Tierra
      if (body.id === 'earth') {
        const moonGeo = new THREE.SphereGeometry(body.radiusVisual * 0.27, 16, 16);
        const moonMat = new THREE.MeshStandardMaterial({ color: 0xcccccc, roughness: 0.8 });
        const moonMesh = new THREE.Mesh(moonGeo, moonMat);
        moonMesh.position.set(1.4, 0.2, 0);
        moonMesh.userData = { id: 'moon', name: 'La Luna' };
        planetMesh.add(moonMesh);
        this.selectables.push(moonMesh);
      }

      // Ángulo orbital inicial aleatorio para que no salgan alineados en fila
      const initialAngle = Math.random() * Math.PI * 2;
      pivot.rotation.y = initialAngle;

      this.planetObjects.set(body.id, {
        mesh: planetMesh,
        pivot: pivot,
        orbitLine: orbitLine,
        data: body,
        currentAngle: initialAngle
      });
    });
  }

  setSpeed(speed) {
    if (speed === 0) {
      this.isPaused = true;
    } else {
      this.isPaused = false;
      this.speedFactor = speed;
    }
  }

  setViewMode(mode) {
    this.viewMode = mode;

    if (mode === 'comparison') {
      // Ocultar líneas de órbita
      this.orbitLinesGroup.visible = false;

      // Alinear los cuerpos en fila por tamaño ordenado para comparación visual directa
      let currentX = -22;
      SOLAR_DATA.bodies.forEach(body => {
        const pObj = this.planetObjects.get(body.id);
        if (!pObj) return;

        if (body.id === 'sun') {
          pObj.mesh.position.set(currentX, 0, 0);
          currentX += body.radiusVisual * 2 + 1.5;
        } else {
          // Desacoplar del pivot orbital
          pObj.pivot.rotation.y = 0;
          pObj.mesh.position.set(currentX, 0, 0);
          currentX += body.radiusVisual * 2 + 1.2;
        }
      });
    } else {
      // Modo orbital estándar
      this.orbitLinesGroup.visible = true;
      SOLAR_DATA.bodies.forEach(body => {
        const pObj = this.planetObjects.get(body.id);
        if (!pObj) return;

        if (body.id === 'sun') {
          pObj.mesh.position.set(0, 0, 0);
        } else {
          pObj.mesh.position.set(body.orbitRadiusVisual, 0, 0);
          pObj.pivot.rotation.y = pObj.currentAngle;
        }
      });
    }
  }

  update(delta) {
    // Rotación del Sol sobre su eje
    if (this.sunMesh) {
      this.sunMesh.rotation.y += delta * 0.1;
    }

    if (this.isPaused || this.viewMode === 'comparison') return;

    const baseSpeed = 0.4 * this.speedFactor;

    this.planetObjects.forEach((pObj, id) => {
      if (id === 'sun') return;

      // Traslación orbital
      const dAngle = baseSpeed * pObj.data.orbitSpeed * delta;
      pObj.currentAngle += dAngle;
      pObj.pivot.rotation.y = pObj.currentAngle;

      // Rotación sobre su propio eje
      pObj.mesh.rotation.y += baseSpeed * pObj.data.rotationSpeed * delta * 2.5;
    });
  }

  getWorldPosition(id) {
    const pObj = this.planetObjects.get(id);
    if (!pObj) return new THREE.Vector3();
    const pos = new THREE.Vector3();
    pObj.mesh.getWorldPosition(pos);
    return pos;
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = SolarBuilder;
}
