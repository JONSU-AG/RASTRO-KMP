/**
 * Gráfico Interactivo del Perfil Térmico Atmosférico (T vs Altitud)
 * Desarrollado por JOHJNA
 */

class TemperatureGraph {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.activeLayerId = 'troposfera';
  }

  setLayer(layerId) {
    this.activeLayerId = layerId;
    this.render();
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);

    // Márgenes
    const mLeft = 38;
    const mRight = 14;
    const mTop = 18;
    const mBottom = 26;

    const plotW = w - mLeft - mRight;
    const plotH = h - mTop - mBottom;

    // Rango de temperatura: -100 °C a +60 °C (y extensión esquemática)
    const tMin = -100;
    const tMax = 60;
    // Rango de altitud visible: 0 a 110 km
    const zMin = 0;
    const zMax = 110;

    const mapX = (t) => mLeft + ((t - tMin) / (tMax - tMin)) * plotW;
    const mapY = (z) => mTop + plotH - ((z - zMin) / (zMax - zMin)) * plotH;

    // 1. Fondos degradados suaves por capa
    const layerBands = [
      { id: 'troposfera', z0: 0, z1: 12, color: 'rgba(56, 189, 248, 0.15)' },
      { id: 'estratosfera', z0: 12, z1: 50, color: 'rgba(99, 102, 241, 0.15)' },
      { id: 'mesosfera', z0: 50, z1: 85, color: 'rgba(139, 92, 246, 0.15)' },
      { id: 'termosfera', z0: 85, z1: 110, color: 'rgba(217, 70, 239, 0.15)' }
    ];

    layerBands.forEach(b => {
      const y0 = mapY(b.z1);
      const y1 = mapY(b.z0);
      ctx.fillStyle = b.color;
      ctx.fillRect(mLeft, y0, plotW, y1 - y0);

      if (b.id === this.activeLayerId) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        ctx.fillRect(mLeft, y0, plotW, y1 - y0);
      }
    });

    // 2. Ejes coordenados y cuadrícula
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;

    // Línea 0 °C vertical
    const xZero = mapX(0);
    ctx.beginPath();
    ctx.setLineDash([3, 3]);
    ctx.moveTo(xZero, mTop);
    ctx.lineTo(xZero, mTop + plotH);
    ctx.stroke();
    ctx.setLineDash([]);

    // Etiquetas de temperatura eje X
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'center';
    [-80, -40, 0, 40].forEach(t => {
      const x = mapX(t);
      ctx.fillText(`${t}°C`, x, h - 8);
    });

    // Etiquetas de altitud eje Y
    ctx.textAlign = 'right';
    [0, 25, 50, 75, 100].forEach(z => {
      const y = mapY(z);
      ctx.fillText(`${z} km`, mLeft - 6, y + 3);
    });

    // 3. Trazo del perfil térmico estándar (US Standard Atmosphere)
    const points = [
      { z: 0, t: 15 },
      { z: 12, t: -56.5 },   // Tropopausa
      { z: 20, t: -56.5 },
      { z: 32, t: -44.5 },
      { z: 47, t: -2.5 },
      { z: 50, t: 0.0 },     // Estratopausa
      { z: 71, t: -58.5 },
      { z: 85, t: -90.0 },   // Mesopausa (Mínimo térmico)
      { z: 95, t: -75.0 },
      { z: 105, t: 0.0 },
      { z: 110, t: 60.0 }    // Ascenso en termosfera
    ];

    ctx.beginPath();
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.5;

    points.forEach((p, idx) => {
      const x = mapX(p.t);
      const y = mapY(p.z);
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Puntos nodales del perfil térmico
    points.forEach(p => {
      const x = mapX(p.t);
      const y = mapY(p.z);
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Título del gráfico
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Perfil Térmico T(z)', mLeft + 4, mTop - 4);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TemperatureGraph;
}
