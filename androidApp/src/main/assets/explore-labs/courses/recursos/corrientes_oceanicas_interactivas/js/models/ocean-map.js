/**
 * ocean-map.js
 * Motor interactivo de simulación cartográfica y vectorial para Corrientes Oceánicas:
 * partículas animadas sobre rutas de flujo, giros oceánicos, transporte de Ekman,
 * sección de afloramiento de Humboldt y modos estacionales/ENSO.
 */

class OceanMap {
  constructor(canvasContainer) {
    this.container = canvasContainer;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.container.appendChild(this.canvas);

    this.activeFilter = 'all'; // 'all' | 'warm' | 'cold' | 'winds' | 'upwelling' | 'enso'
    this.selectedCurrentId = 'humboldt';
    this.isPlaying = true;
    this.particles = [];
    this.particleCount = 180;

    this.initCanvasSize();
    this.initCurrentPaths();
    this.initParticles();
    this.bindInteractions();
    this.animate();

    window.addEventListener('resize', () => this.initCanvasSize());
  }

  initCanvasSize() {
    this.width = this.container.clientWidth || 900;
    this.height = this.container.clientHeight || 520;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  // Rutas geográficas de las corrientes en coordenadas relativas (0..1)
  initCurrentPaths() {
    this.currentPaths = [
      // 1. Corriente de Humboldt (del Perú) - Fría
      {
        id: 'humboldt',
        name: 'Corriente de Humboldt',
        type: 'cold',
        points: [
          { x: 0.28, y: 0.82 },
          { x: 0.27, y: 0.72 },
          { x: 0.255, y: 0.62 },
          { x: 0.23, y: 0.52 },
          { x: 0.20, y: 0.48 }
        ]
      },
      // 2. Corriente del Golfo (Gulf Stream) - Cálida
      {
        id: 'gulfstream',
        name: 'Corriente del Golfo',
        type: 'warm',
        points: [
          { x: 0.24, y: 0.40 },
          { x: 0.27, y: 0.32 },
          { x: 0.33, y: 0.26 },
          { x: 0.40, y: 0.21 },
          { x: 0.47, y: 0.16 }
        ]
      },
      // 3. Corriente de Kuroshio - Cálida
      {
        id: 'kuroshio',
        name: 'Corriente de Kuroshio',
        type: 'warm',
        points: [
          { x: 0.80, y: 0.46 },
          { x: 0.83, y: 0.38 },
          { x: 0.87, y: 0.30 },
          { x: 0.93, y: 0.28 }
        ]
      },
      // 4. Corriente de California - Fría
      {
        id: 'california',
        name: 'Corriente de California',
        type: 'cold',
        points: [
          { x: 0.13, y: 0.20 },
          { x: 0.15, y: 0.28 },
          { x: 0.18, y: 0.38 },
          { x: 0.21, y: 0.44 }
        ]
      },
      // 5. Corriente de Benguela - Fría
      {
        id: 'benguela',
        name: 'Corriente de Benguela',
        type: 'cold',
        points: [
          { x: 0.53, y: 0.80 },
          { x: 0.52, y: 0.70 },
          { x: 0.50, y: 0.60 },
          { x: 0.46, y: 0.52 }
        ]
      },
      // 6. Corriente del Brasil - Cálida
      {
        id: 'brazil',
        name: 'Corriente del Brasil',
        type: 'warm',
        points: [
          { x: 0.34, y: 0.52 },
          { x: 0.35, y: 0.64 },
          { x: 0.34, y: 0.74 }
        ]
      },
      // 7. Corriente de las Canarias - Fría
      {
        id: 'canaries',
        name: 'Corriente de las Canarias',
        type: 'cold',
        points: [
          { x: 0.47, y: 0.26 },
          { x: 0.45, y: 0.34 },
          { x: 0.42, y: 0.44 }
        ]
      },
      // 8. Corriente Circumpolar Antártica - Fría
      {
        id: 'antarctic_circumpolar',
        name: 'Circumpolar Antártica',
        type: 'cold',
        points: [
          { x: 0.05, y: 0.90 },
          { x: 0.25, y: 0.90 },
          { x: 0.50, y: 0.90 },
          { x: 0.75, y: 0.90 },
          { x: 0.95, y: 0.90 }
        ]
      },
      // 9. Corriente de Labrador - Fría
      {
        id: 'labrador',
        name: 'Corriente de Labrador',
        type: 'cold',
        points: [
          { x: 0.37, y: 0.12 },
          { x: 0.35, y: 0.20 },
          { x: 0.33, y: 0.28 }
        ]
      },
      // 10. Corriente de las Agujas - Cálida
      {
        id: 'agulhas',
        name: 'Corriente de las Agujas',
        type: 'warm',
        points: [
          { x: 0.62, y: 0.58 },
          { x: 0.58, y: 0.70 },
          { x: 0.54, y: 0.80 }
        ]
      },
      // 11. Corriente Ecuatorial del Norte - Cálida
      {
        id: 'north_equatorial',
        name: 'Corriente Ecuatorial Norte',
        type: 'warm',
        points: [
          { x: 0.45, y: 0.46 },
          { x: 0.32, y: 0.46 },
          { x: 0.22, y: 0.46 }
        ]
      },
      // 12. Corriente Ecuatorial del Sur - Cálida
      {
        id: 'south_equatorial',
        name: 'Corriente Ecuatorial Sur',
        type: 'warm',
        points: [
          { x: 0.48, y: 0.52 },
          { x: 0.36, y: 0.52 },
          { x: 0.24, y: 0.52 }
        ]
      }
    ];
  }

  initParticles() {
    this.particles = [];
    for (let i = 0; i < this.particleCount; i++) {
      const pathIdx = Math.floor(Math.random() * this.currentPaths.length);
      const path = this.currentPaths[pathIdx];
      this.particles.push({
        path,
        progress: Math.random(),
        speed: 0.002 + Math.random() * 0.003,
        size: 2.0 + Math.random() * 2.0
      });
    }
  }

  setFilter(filterMode) {
    this.activeFilter = filterMode;
  }

  selectCurrent(currentId) {
    this.selectedCurrentId = currentId;
    if (this.onCurrentSelect) {
      this.onCurrentSelect(currentId);
    }
  }

  bindInteractions() {
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clickX = (e.clientX - rect.left) / this.width;
      const clickY = (e.clientY - rect.top) / this.height;

      // Buscar si hizo clic cerca de una corriente
      let closestCurrent = null;
      let minDistance = 0.06;

      this.currentPaths.forEach(cp => {
        cp.points.forEach(pt => {
          const dist = Math.hypot(pt.x - clickX, pt.y - clickY);
          if (dist < minDistance) {
            minDistance = dist;
            closestCurrent = cp.id;
          }
        });
      });

      if (closestCurrent) {
        this.selectCurrent(closestCurrent);
      }
    });
  }

  // ==========================================
  // RENDERIZADO DEL MAPA BASE
  // ==========================================
  drawWorldBase() {
    const w = this.width;
    const h = this.height;
    const ctx = this.ctx;

    // Fondo oceánico
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, '#071629');
    oceanGrad.addColorStop(0.5, '#0a1d35');
    oceanGrad.addColorStop(1, '#08172c');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    // Líneas de latitud (Ecuador y Trópicos sutiles)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    // Ecuador
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();

    // Trópicos
    ctx.strokeStyle = 'rgba(255, 183, 3, 0.12)';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.37); // Trópico de Cáncer
    ctx.lineTo(w, h * 0.37);
    ctx.moveTo(0, h * 0.63); // Trópico de Capricornio
    ctx.lineTo(w, h * 0.63);
    ctx.stroke();

    // Continentes simplificados
    ctx.fillStyle = '#17273d';
    ctx.strokeStyle = '#273c58';
    ctx.lineWidth = 1.5;

    // 1. Norteamérica
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.15);
    ctx.lineTo(w * 0.28, h * 0.15);
    ctx.lineTo(w * 0.29, h * 0.35);
    ctx.lineTo(w * 0.22, h * 0.44);
    ctx.lineTo(w * 0.18, h * 0.38);
    ctx.lineTo(w * 0.11, h * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Sudamérica
    ctx.beginPath();
    ctx.moveTo(w * 0.23, h * 0.45);
    ctx.lineTo(w * 0.33, h * 0.50);
    ctx.lineTo(w * 0.35, h * 0.62);
    ctx.lineTo(w * 0.30, h * 0.82);
    ctx.lineTo(w * 0.25, h * 0.70);
    ctx.lineTo(w * 0.22, h * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3. Eurasia
    ctx.beginPath();
    ctx.moveTo(w * 0.44, h * 0.18);
    ctx.lineTo(w * 0.85, h * 0.18);
    ctx.lineTo(w * 0.88, h * 0.36);
    ctx.lineTo(w * 0.74, h * 0.45);
    ctx.lineTo(w * 0.65, h * 0.40);
    ctx.lineTo(w * 0.52, h * 0.42);
    ctx.lineTo(w * 0.45, h * 0.30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. África
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.37);
    ctx.lineTo(w * 0.58, h * 0.40);
    ctx.lineTo(w * 0.58, h * 0.65);
    ctx.lineTo(w * 0.52, h * 0.78);
    ctx.lineTo(w * 0.46, h * 0.62);
    ctx.lineTo(w * 0.42, h * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5. Australia
    ctx.beginPath();
    ctx.moveTo(w * 0.78, h * 0.65);
    ctx.lineTo(w * 0.88, h * 0.65);
    ctx.lineTo(w * 0.87, h * 0.78);
    ctx.lineTo(w * 0.77, h * 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 6. Antártida
    ctx.fillStyle = '#2a3b50';
    ctx.fillRect(0, h * 0.93, w, h * 0.07);
  }

  // ==========================================
  // RENDERIZADO DE CORRIENTES Y PARTÍCULAS
  // ==========================================
  drawCurrents() {
    const w = this.width;
    const h = this.height;
    const ctx = this.ctx;

    this.currentPaths.forEach(path => {
      // Filtrar según modo activo
      if (this.activeFilter === 'warm' && path.type !== 'warm') return;
      if (this.activeFilter === 'cold' && path.type !== 'cold') return;
      if (this.activeFilter === 'upwelling' && path.id !== 'humboldt') return;

      const isSelected = (path.id === this.selectedCurrentId);
      const isWarm = (path.type === 'warm');

      ctx.save();
      ctx.beginPath();
      const p0 = path.points[0];
      ctx.moveTo(p0.x * w, p0.y * h);

      for (let i = 1; i < path.points.length; i++) {
        const pt = path.points[i];
        ctx.lineTo(pt.x * w, pt.y * h);
      }

      ctx.lineWidth = isSelected ? 4.5 : (isWarm ? 3.0 : 2.5);
      ctx.strokeStyle = isWarm
        ? (isSelected ? '#ff3b30' : 'rgba(255, 87, 34, 0.75)')
        : (isSelected ? '#00e5ff' : 'rgba(41, 182, 246, 0.75)');

      ctx.stroke();

      // Flecha indicadora de dirección en el punto medio
      const midIdx = Math.floor(path.points.length / 2);
      if (midIdx > 0) {
        const pA = path.points[midIdx - 1];
        const pB = path.points[midIdx];
        const dx = (pB.x - pA.x) * w;
        const dy = (pB.y - pA.y) * h;
        const angle = Math.atan2(dy, dx);

        const arrowX = pB.x * w;
        const arrowY = pB.y * h;

        ctx.fillStyle = ctx.strokeStyle;
        ctx.beginPath();
        ctx.moveTo(arrowX, arrowY);
        ctx.lineTo(arrowX - 10 * Math.cos(angle - Math.PI / 6), arrowY - 10 * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(arrowX - 10 * Math.cos(angle + Math.PI / 6), arrowY - 10 * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
      }

      // Nombre de la corriente
      if (isSelected || this.activeFilter !== 'all') {
        const labelPt = path.points[Math.floor(path.points.length / 2)];
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(path.name, labelPt.x * w + 8, labelPt.y * h - 6);
      }

      ctx.restore();
    });

    // Partículas de flujo animadas
    if (this.isPlaying && this.activeFilter !== 'upwelling' && this.activeFilter !== 'enso') {
      this.particles.forEach(p => {
        if (this.activeFilter === 'warm' && p.path.type !== 'warm') return;
        if (this.activeFilter === 'cold' && p.path.type !== 'cold') return;

        p.progress += p.speed;
        if (p.progress >= 1.0) p.progress = 0;

        // Interpolar posición sobre los puntos del camino
        const totalSegments = p.path.points.length - 1;
        const segIdx = Math.min(Math.floor(p.progress * totalSegments), totalSegments - 1);
        const segT = (p.progress * totalSegments) - segIdx;

        const pA = p.path.points[segIdx];
        const pB = p.path.points[segIdx + 1];

        const posX = (pA.x + (pB.x - pA.x) * segT) * w;
        const posY = (pA.y + (pB.y - pA.y) * segT) * h;

        ctx.fillStyle = (p.path.type === 'warm') ? '#ffcc00' : '#80d8ff';
        ctx.beginPath();
        ctx.arc(posX, posY, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }

  // ==========================================
  // CAPA DE VIENTOS Y CORIOLIS
  // ==========================================
  drawWindsAndCoriolis() {
    const w = this.width;
    const h = this.height;
    const ctx = this.ctx;

    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 1.5;

    // 1. Vientos Alisios del Noreste (Hemisferio Norte: 0° a 30° N)
    // Soplan de NE hacia el SO
    for (let x = 0.2; x <= 0.8; x += 0.15) {
      this.drawArrow(x * w, h * 0.42, (x - 0.05) * w, h * 0.48);
    }
    ctx.fillText('Vientos Alisios del NE (HN)', w * 0.4, h * 0.44);

    // 2. Vientos Alisios del Sureste (Hemisferio Sur: 0° a 30° S)
    // Soplan de SE hacia el NO
    for (let x = 0.2; x <= 0.8; x += 0.15) {
      this.drawArrow(x * w, h * 0.58, (x - 0.05) * w, h * 0.52);
    }
    ctx.fillText('Vientos Alisios del SE (HS)', w * 0.4, h * 0.56);

    // 3. Vientos del Oeste (Westerlies: 35° a 60° N y S)
    for (let x = 0.2; x <= 0.8; x += 0.15) {
      this.drawArrow(x * w, h * 0.26, (x + 0.06) * w, h * 0.23);
      this.drawArrow(x * w, h * 0.78, (x + 0.06) * w, h * 0.81);
    }
    ctx.fillText('Vientos del Oeste (Westerlies)', w * 0.4, h * 0.25);

    // Coriolis Indicator Badges
    ctx.fillStyle = '#ffb703';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(' Coriolis HN: Desvío a la Derecha', w * 0.05, h * 0.08);
    ctx.fillText(' Coriolis HS: Desvío a la Izquierda', w * 0.05, h * 0.88);

    ctx.restore();
  }

  // ==========================================
  // VISTA DE SECCIÓN VERTICAL: AFLORAMIENTO DE HUMBOLDT
  // ==========================================
  drawUpwellingCrossSection() {
    const w = this.width;
    const h = this.height;
    const ctx = this.ctx;

    // Fondo dividido: atmósfera arriba, columna de agua abajo
    ctx.fillStyle = '#08101e';
    ctx.fillRect(0, 0, w, h);

    const seaLevel = h * 0.35;
    const coastX = w * 0.75;

    // Perfil costero continental (cordillera de los Andes / plataforma)
    ctx.fillStyle = '#3a2e24';
    ctx.beginPath();
    ctx.moveTo(coastX, seaLevel);
    ctx.lineTo(w, seaLevel - 80);
    ctx.lineTo(w, h);
    ctx.lineTo(coastX - 60, h);
    ctx.lineTo(coastX - 120, seaLevel + 160);
    ctx.closePath();
    ctx.fill();

    // Columna de agua estratificada
    // Capa superficial cálida
    const warmWaterGrad = ctx.createLinearGradient(0, seaLevel, 0, seaLevel + 80);
    warmWaterGrad.addColorStop(0, '#1976d2');
    warmWaterGrad.addColorStop(1, '#0d47a1');
    ctx.fillStyle = warmWaterGrad;
    ctx.fillRect(0, seaLevel, coastX, 80);

    // Capa profunda fría con nutrientes
    const deepWaterGrad = ctx.createLinearGradient(0, seaLevel + 80, 0, h);
    deepWaterGrad.addColorStop(0, '#0a2744');
    deepWaterGrad.addColorStop(1, '#031424');
    ctx.fillStyle = deepWaterGrad;
    ctx.fillRect(0, seaLevel + 80, coastX, h - (seaLevel + 80));

    // Termoclina inclinada
    ctx.strokeStyle = '#ff9800';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, seaLevel + 90);
    ctx.lineTo(coastX - 30, seaLevel + 20); // Termoclina asciende cerca de la costa
    ctx.stroke();
    ctx.setLineDash([]);

    // 1. Viento Alisio a lo largo de la costa (hacia el espectador / hacia el norte)
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(' Viento Alisio (Paralelo a la Costa hacia el Norte)', coastX - 220, seaLevel - 35);
    this.drawArrow(coastX - 50, seaLevel - 20, coastX - 140, seaLevel - 20);

    // 2. Transporte de Ekman hacia mar abierto (hacia la izquierda / oeste)
    ctx.fillStyle = '#ffeb3b';
    ctx.fillText(' Transporte de Ekman (Agua superficial hacia mar abierto)', 60, seaLevel + 40);
    this.drawArrow(coastX - 80, seaLevel + 35, 180, seaLevel + 35);

    // 3. Ascenso vertical compensatorio (AFLORAMIENTO) de aguas profundas ricas en nutrientes
    ctx.strokeStyle = '#00e5ff';
    ctx.fillStyle = '#00e5ff';
    ctx.lineWidth = 3;
    const t = performance.now() * 0.002;
    for (let x = coastX - 110; x <= coastX - 30; x += 30) {
      const arrowY = seaLevel + 140 - ((t * 40) % 80);
      this.drawArrow(x, arrowY + 25, x, arrowY);
    }
    ctx.fillText('⬆ Afloramiento (Upwelling): Aguas Frías ricas en Nitratos y Fosfatos', coastX - 340, seaLevel + 180);

    // 4. Fitoplancton y bancos de peces (anchoveta)
    ctx.fillStyle = '#4ade80';
    ctx.fillText(' Máxima Riqueza Pesquera: Fitoplancton y Anchoveta', coastX - 280, seaLevel + 15);
  }

  // ==========================================
  // VISTA DEL FENÓMENO DE EL NIÑO (ENSO)
  // ==========================================
  drawENSOComparison() {
    const w = this.width;
    const h = this.height;
    const ctx = this.ctx;

    this.drawWorldBase();

    // Lengua anómala de agua cálida cruzando el Pacífico hacia Sudamérica
    const warmTongue = ctx.createRadialGradient(w * 0.22, h * 0.55, 10, w * 0.22, h * 0.55, 140);
    warmTongue.addColorStop(0, 'rgba(255, 23, 68, 0.85)');
    warmTongue.addColorStop(0.5, 'rgba(255, 87, 34, 0.6)');
    warmTongue.addColorStop(1, 'rgba(255, 152, 0, 0)');

    ctx.fillStyle = warmTongue;
    ctx.beginPath();
    ctx.ellipse(w * 0.20, h * 0.54, 130, 60, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Cartel explicativo de El Niño
    ctx.fillStyle = '#ff1744';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(' FENÓMENO DE EL NIÑO (FASE CÁLIDA ANÓMALA)', 30, 40);

    ctx.fillStyle = '#fff';
    ctx.font = '12px sans-serif';
    ctx.fillText('• Alisios debilitados / invertidos: la piscina cálida del Pacífico Oeste invade la costa peruana.', 30, 65);
    ctx.fillText('• La termoclina se profundiza a >100 m: el afloramiento de Humboldt cesa de bombear nutrientes.', 30, 85);
    ctx.fillText('• Consecuencias: colapso masivo de la anchoveta y lluvias torrenciales en el litoral desértico.', 30, 105);
  }

  drawArrow(fromX, fromY, toX, toY) {
    const ctx = this.ctx;
    const headLen = 8;
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headLen * Math.cos(angle - Math.PI / 6), toY - headLen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headLen * Math.cos(angle + Math.PI / 6), toY - headLen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
  }

  togglePlay(play) {
    this.isPlaying = play !== undefined ? play : !this.isPlaying;
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    this.ctx.clearRect(0, 0, this.width, this.height);

    if (this.activeFilter === 'upwelling') {
      this.drawUpwellingCrossSection();
    } else if (this.activeFilter === 'enso') {
      this.drawENSOComparison();
    } else {
      this.drawWorldBase();
      this.drawCurrents();
      if (this.activeFilter === 'winds') {
        this.drawWindsAndCoriolis();
      }
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { OceanMap };
}
