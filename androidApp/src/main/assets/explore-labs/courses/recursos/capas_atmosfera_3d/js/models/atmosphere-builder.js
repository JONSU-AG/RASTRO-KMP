/**
 * Constructor del Modelo 3D de las Capas de la Atmósfera y Fenómenos
 * Desarrollado por JOHJNA - Three.js / WebGL
 */

class AtmosphereBuilder {
  constructor(scene) {
    this.scene = scene;
    this.root = new THREE.Group();
    this.root.name = 'atmosphere_root';
    this.scene.add(this.root);

    this.selectables = [];
    this.animatedObjects = [];

    this._createMaterials();
    this._buildEarthSurface();
    this._buildAtmosphericBands();
    this._buildTropospherePhenomena();
    this._buildStratospherePhenomena();
    this._buildMesospherePhenomena();
    this._buildThermospherePhenomena();
    this._buildExospherePhenomena();
  }

  _createMaterials() {
    this.materials = {
      // Corteza terrestre
      earthSurface: new THREE.MeshStandardMaterial({
        color: 0x1e3a8a, // Océano azul
        roughness: 0.6
      }),
      continent: new THREE.MeshStandardMaterial({
        color: 0x15803d, // Continente verde
        roughness: 0.8
      }),
      // Capas atmosféricas difusas (sin límites físicos rígidos)
      troposphereGlow: new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      stratosphereGlow: new THREE.MeshBasicMaterial({
        color: 0x6366f1,
        transparent: true,
        opacity: 0.20,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      mesosphereGlow: new THREE.MeshBasicMaterial({
        color: 0x8b5cf6,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      thermosphereGlow: new THREE.MeshBasicMaterial({
        color: 0xd946ef,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      exosphereGlow: new THREE.MeshBasicMaterial({
        color: 0x0f172a,
        transparent: true,
        opacity: 0.10,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      // Capa de ozono
      ozoneBand: new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      // Nubes y lluvia
      cloudMat: new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.9,
        transparent: true,
        opacity: 0.9
      }),
      rainMat: new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.75
      }),
      // Meteoros
      meteorHead: new THREE.MeshBasicMaterial({
        color: 0xffedd5
      }),
      meteorTail: new THREE.LineBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.85
      }),
      // Auroras
      auroraRibbon: new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      // Satélites y Estación Espacial
      issMetal: new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.8,
        roughness: 0.2
      }),
      issSolarPanel: new THREE.MeshStandardMaterial({
        color: 0x1d4ed8,
        emissive: 0x1e3a8a,
        metalness: 0.9,
        roughness: 0.1
      })
    };
  }

  _buildEarthSurface() {
    this.earthGroup = new THREE.Group();
    this.earthGroup.position.set(0, -18, 0);

    // Esfera terrestre grande de radio 18, de modo que en Y = 0 se percibe una curvatura realista
    const earthGeo = new THREE.SphereGeometry(18, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.35);
    const earthMesh = new THREE.Mesh(earthGeo, this.materials.earthSurface);
    earthMesh.userData = { layerId: 'troposfera' };
    this.earthGroup.add(earthMesh);

    // Relieve continental estilizado
    const contGeo = new THREE.SphereGeometry(18.05, 32, 16, Math.PI * 0.2, Math.PI * 0.6, 0.1, Math.PI * 0.25);
    const contMesh = new THREE.Mesh(contGeo, this.materials.continent);
    this.earthGroup.add(contMesh);

    this.root.add(this.earthGroup);
  }

  _buildAtmosphericBands() {
    this.bandsGroup = new THREE.Group();
    this.bandsGroup.name = 'atmospheric_bands';

    // Generamos las 5 capas con cilindros concéntricos de paredes transparentes con solapamiento suave
    // de modo que no existan fronteras rígidas o sólidas
    const layers = [
      { id: 'troposfera', yMin: 0, yMax: 2.8, mat: this.materials.troposphereGlow },
      { id: 'estratosfera', yMin: 2.5, yMax: 6.2, mat: this.materials.stratosphereGlow },
      { id: 'mesosfera', yMin: 5.9, yMax: 9.8, mat: this.materials.mesosphereGlow },
      { id: 'termosfera', yMin: 9.5, yMax: 13.8, mat: this.materials.thermosphereGlow },
      { id: 'exosfera', yMin: 13.5, yMax: 17.5, mat: this.materials.exosphereGlow }
    ];

    layers.forEach(l => {
      const h = l.yMax - l.yMin;
      const geo = new THREE.CylinderGeometry(7.5, 7.5, h, 36, 1, true);
      geo.translate(0, l.yMin + h / 2, 0);

      const mesh = new THREE.Mesh(geo, l.mat);
      mesh.userData = { layerId: l.id };
      this.bandsGroup.add(mesh);
      this.selectables.push(mesh);
    });

    this.root.add(this.bandsGroup);
  }

  _buildTropospherePhenomena() {
    this.tropoGroup = new THREE.Group();
    this.tropoGroup.userData = { layerId: 'troposfera' };

    // 1. Cúmulos de nubes
    const cloud1 = this._createCloud(1.2);
    cloud1.position.set(-2.5, 1.4, 0.8);
    this.tropoGroup.add(cloud1);

    const cloud2 = this._createCloud(1.4);
    cloud2.position.set(2.8, 1.6, -0.5);
    this.tropoGroup.add(cloud2);

    // 2. Líneas de lluvia cayendo desde la nube
    this.rainParticles = [];
    for (let i = 0; i < 20; i++) {
      const rainGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.25, 4);
      const rainMesh = new THREE.Mesh(rainGeo, this.materials.rainMat);
      rainMesh.position.set(
        -2.5 + (Math.random() - 0.5) * 1.4,
        0.2 + Math.random() * 1.1,
        0.8 + (Math.random() - 0.5) * 0.8
      );
      this.tropoGroup.add(rainMesh);
      this.rainParticles.push(rainMesh);
    }

    // 3. Avión comercial volando en crucero a 11 km (Y = 2.1)
    this.airplane = new THREE.Group();
    this.airplane.position.set(-1.0, 2.1, 1.5);
    this.airplane.userData = { objectId: 'avion_comercial', layerId: 'troposfera' };

    // Fuselaje
    const fusGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.9, 12);
    fusGeo.rotateZ(Math.PI / 2);
    const planeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.3 });
    const fuselage = new THREE.Mesh(fusGeo, planeMat);
    fuselage.userData = { objectId: 'avion_comercial' };
    this.airplane.add(fuselage);

    // Alas
    const wingGeo = new THREE.BoxGeometry(0.2, 0.02, 1.1);
    const wings = new THREE.Mesh(wingGeo, planeMat);
    wings.userData = { objectId: 'avion_comercial' };
    this.airplane.add(wings);

    this.selectables.push(fuselage);
    this.tropoGroup.add(this.airplane);

    this.root.add(this.tropoGroup);
  }

  _createCloud(scale) {
    const cloud = new THREE.Group();
    const count = 5;
    for (let i = 0; i < count; i++) {
      const geo = new THREE.SphereGeometry(0.35 + Math.random() * 0.2, 10, 10);
      const mesh = new THREE.Mesh(geo, this.materials.cloudMat);
      mesh.position.set(
        (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 0.2,
        (Math.random() - 0.5) * 0.5
      );
      cloud.add(mesh);
    }
    cloud.scale.set(scale, scale * 0.6, scale * 0.8);
    return cloud;
  }

  _buildStratospherePhenomena() {
    this.stratoGroup = new THREE.Group();
    this.stratoGroup.userData = { layerId: 'estratosfera' };

    // 1. Capa de Ozono (O3) - Banda toroidal difusa brillante (20-35 km -> Y = 3.8 a 4.8)
    const ozoneGeo = new THREE.CylinderGeometry(7.4, 7.4, 1.2, 32, 1, true);
    ozoneGeo.translate(0, 4.3, 0);
    this.ozoneMesh = new THREE.Mesh(ozoneGeo, this.materials.ozoneBand);
    this.ozoneMesh.userData = { objectId: 'capa_ozono', layerId: 'estratosfera' };
    this.stratoGroup.add(this.ozoneMesh);
    this.selectables.push(this.ozoneMesh);

    // 2. Globo Estratosférico / Meteorológico (a 35 km -> Y = 5.0)
    this.balloonGroup = new THREE.Group();
    this.balloonGroup.position.set(2.8, 5.0, 1.0);
    this.balloonGroup.userData = { objectId: 'globo_estratosferico', layerId: 'estratosfera' };

    // Globo inflado
    const balloonGeo = new THREE.SphereGeometry(0.45, 16, 16);
    balloonGeo.scale(1.0, 1.25, 1.0);
    const balloonMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
    const balloonMesh = new THREE.Mesh(balloonGeo, balloonMat);
    balloonMesh.userData = { objectId: 'globo_estratosferico' };
    this.balloonGroup.add(balloonMesh);

    // Cesta de instrumentos sonda
    const payloadGeo = new THREE.BoxGeometry(0.12, 0.12, 0.12);
    payloadGeo.translate(0, -0.85, 0);
    const payloadMesh = new THREE.Mesh(payloadGeo, new THREE.MeshBasicMaterial({ color: 0xff9500 }));
    payloadMesh.userData = { objectId: 'globo_estratosferico' };
    this.balloonGroup.add(payloadMesh);

    // Hilos de suspensión
    const stringPoints = [new THREE.Vector3(0, -0.4, 0), new THREE.Vector3(0, -0.8, 0)];
    const stringGeo = new THREE.BufferGeometry().setFromPoints(stringPoints);
    const stringLine = new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: 0xcccccc }));
    this.balloonGroup.add(stringLine);

    this.selectables.push(balloonMesh);
    this.stratoGroup.add(this.balloonGroup);

    this.root.add(this.stratoGroup);
  }

  _buildMesospherePhenomena() {
    this.mesoGroup = new THREE.Group();
    this.mesoGroup.userData = { layerId: 'mesosfera' };

    // Meteoroides incandescentes ("Estrellas Fugaces") desintegrándose a 75 km (Y = 7.5 a 8.5)
    this.meteors = [];
    for (let i = 0; i < 3; i++) {
      const meteor = new THREE.Group();
      meteor.position.set(-2.0 + i * 2.5, 8.2 + i * 0.4, (Math.random() - 0.5) * 2.0);
      meteor.rotation.z = Math.PI * 0.25;
      meteor.userData = { objectId: 'meteoro', layerId: 'mesosfera' };

      // Cabeza brillante
      const headGeo = new THREE.SphereGeometry(0.12, 8, 8);
      const head = new THREE.Mesh(headGeo, this.materials.meteorHead);
      head.userData = { objectId: 'meteoro' };
      meteor.add(head);

      // Estela luminosa cónica
      const tailPoints = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-1.8, -0.6, 0)];
      const tailGeo = new THREE.BufferGeometry().setFromPoints(tailPoints);
      const tail = new THREE.Line(tailGeo, this.materials.meteorTail);
      meteor.add(tail);

      this.selectables.push(head);
      this.mesoGroup.add(meteor);
      this.meteors.push(meteor);
    }

    this.root.add(this.mesoGroup);
  }

  _buildThermospherePhenomena() {
    this.thermoGroup = new THREE.Group();
    this.thermoGroup.userData = { layerId: 'termosfera' };

    // 1. Auroras Polares ondulantes a 150-250 km (Y = 10.5 a 11.5)
    this.auroraRibbons = [];
    const ribbonCount = 3;
    for (let r = 0; r < ribbonCount; r++) {
      const curvePts = [];
      for (let x = -5.0; x <= 5.0; x += 1.0) {
        curvePts.push(new THREE.Vector3(x, 10.8 + Math.sin(x * 0.8 + r) * 0.5, -1.5 + r * 1.2));
      }
      const curve = new THREE.CatmullRomCurve3(curvePts);
      const ribbonGeo = new THREE.TubeGeometry(curve, 24, 0.25, 6, false);
      const ribbonMat = new THREE.MeshBasicMaterial({
        color: r % 2 === 0 ? 0x22c55e : 0xa855f7,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const ribbon = new THREE.Mesh(ribbonGeo, ribbonMat);
      ribbon.userData = { objectId: 'aurora_boreal', layerId: 'termosfera' };
      this.thermoGroup.add(ribbon);
      this.auroraRibbons.push(ribbon);
      this.selectables.push(ribbon);
    }

    // 2. Estación Espacial Internacional (ISS) a 415 km (Y = 12.2)
    this.issGroup = new THREE.Group();
    this.issGroup.position.set(0.5, 12.2, 1.2);
    this.issGroup.scale.set(0.7, 0.7, 0.7);
    this.issGroup.userData = { objectId: 'estacion_espacial', layerId: 'termosfera' };

    // Módulo presurizado central
    const moduleGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.8, 12);
    moduleGeo.rotateZ(Math.PI / 2);
    const moduleMesh = new THREE.Mesh(moduleGeo, this.materials.issMetal);
    moduleMesh.userData = { objectId: 'estacion_espacial' };
    this.issGroup.add(moduleMesh);

    // Viga estructural principal (Truss)
    const trussGeo = new THREE.BoxGeometry(0.04, 0.04, 2.8);
    const trussMesh = new THREE.Mesh(trussGeo, this.materials.issMetal);
    trussMesh.userData = { objectId: 'estacion_espacial' };
    this.issGroup.add(trussMesh);

    // Paneles solares dobles a ambos extremos
    [-1.1, 1.1].forEach(zPos => {
      const panelGeo = new THREE.BoxGeometry(0.5, 0.02, 0.45);
      const panel1 = new THREE.Mesh(panelGeo, this.materials.issSolarPanel);
      panel1.position.set(0, 0, zPos);
      panel1.userData = { objectId: 'estacion_espacial' };
      this.issGroup.add(panel1);
    });

    this.selectables.push(moduleMesh);
    this.thermoGroup.add(this.issGroup);

    this.root.add(this.thermoGroup);
  }

  _buildExospherePhenomena() {
    this.exoGroup = new THREE.Group();
    this.exoGroup.userData = { layerId: 'exosfera' };

    // 1. Satélite de Comunicaciones a gran altitud (Y = 15.5)
    this.satellite = new THREE.Group();
    this.satellite.position.set(-2.2, 15.5, -0.8);
    this.satellite.userData = { objectId: 'satelite_geo', layerId: 'exosfera' };

    // Cuerpo cúbico del satélite
    const satBodyGeo = new THREE.BoxGeometry(0.35, 0.35, 0.35);
    const satBodyMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 });
    const satBody = new THREE.Mesh(satBodyGeo, satBodyMat);
    satBody.userData = { objectId: 'satelite_geo' };
    this.satellite.add(satBody);

    // Paneles solares extendidos
    const wingGeo = new THREE.BoxGeometry(1.4, 0.02, 0.3);
    const wingMesh = new THREE.Mesh(wingGeo, this.materials.issSolarPanel);
    wingMesh.userData = { objectId: 'satelite_geo' };
    this.satellite.add(wingMesh);

    // Antena parabólica paraboloide
    const dishGeo = new THREE.SphereGeometry(0.2, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
    dishGeo.rotateX(-Math.PI / 2);
    dishGeo.translate(0, 0.25, 0);
    const dish = new THREE.Mesh(dishGeo, this.materials.issMetal);
    dish.userData = { objectId: 'satelite_geo' };
    this.satellite.add(dish);

    this.selectables.push(satBody);
    this.exoGroup.add(this.satellite);

    this.root.add(this.exoGroup);
  }

  update(delta) {
    const time = performance.now() * 0.001;

    // 1. Lluvia en la troposfera
    this.rainParticles.forEach(p => {
      p.position.y -= delta * 2.5;
      if (p.position.y < 0.1) {
        p.position.y = 1.3 + Math.random() * 0.2;
      }
    });

    // 2. Avión comercial volando lentamente
    if (this.airplane) {
      this.airplane.position.x = -1.0 + Math.sin(time * 0.4) * 0.6;
    }

    // 3. Globo estratosférico oscilando suavemente con la brisa
    if (this.balloonGroup) {
      this.balloonGroup.position.x = 2.8 + Math.sin(time * 0.6) * 0.15;
      this.balloonGroup.position.y = 5.0 + Math.cos(time * 0.5) * 0.1;
    }

    // 4. Parpadeo y avance de meteoros mesosféricos
    this.meteors.forEach((m, idx) => {
      m.position.x -= delta * (3.0 + idx * 0.5);
      m.position.y -= delta * (1.5 + idx * 0.3);
      if (m.position.x < -4.5 || m.position.y < 6.2) {
        m.position.x = 3.5 + Math.random() * 1.5;
        m.position.y = 9.2 + Math.random() * 0.5;
      }
    });

    // 5. Ondulación de auroras boreales en la termosfera
    this.auroraRibbons.forEach((r, idx) => {
      r.rotation.y = Math.sin(time * 0.8 + idx) * 0.12;
      r.position.y = Math.sin(time * 1.2 + idx) * 0.15;
    });

    // 6. Órbita de la Estación Espacial Internacional (ISS)
    if (this.issGroup) {
      this.issGroup.position.x = 0.5 + Math.cos(time * 0.5) * 2.2;
      this.issGroup.position.z = 1.2 + Math.sin(time * 0.5) * 1.2;
      this.issGroup.rotation.y = time * 0.2;
    }

    // 7. Rotación del satélite en la exosfera
    if (this.satellite) {
      this.satellite.rotation.y += delta * 0.3;
    }
  }

  getSelectables() {
    return this.selectables;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = AtmosphereBuilder;
}
