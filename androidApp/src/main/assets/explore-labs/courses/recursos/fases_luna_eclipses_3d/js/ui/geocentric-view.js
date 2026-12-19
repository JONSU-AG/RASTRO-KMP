/**
 * Visor Geocéntrico 2D - Vista de la Luna desde la Tierra
 * Desarrollado por JOHJNA
 */

class GeocentricView {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
    this.radius = (this.width / 2) - 10;
    this.cx = this.width / 2;
    this.cy = this.height / 2;
  }

  render(angleRad, isLunarEclipse = false) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const r = this.radius;
    const cx = this.cx;
    const cy = this.cy;

    ctx.clearRect(0, 0, this.width, this.height);

    // 1. Fondo oscuro espacial dentro del disco
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#1c1e24';
    ctx.fillRect(0, 0, this.width, this.height);

    // 2. Cálculo de iluminación
    // Normalizar ángulo entre 0 y 2*PI
    let normAngle = angleRad % (Math.PI * 2);
    if (normAngle < 0) normAngle += Math.PI * 2;

    // Fracción iluminada (0 a 1)
    const k = (1 - Math.cos(normAngle)) / 2;

    if (isLunarEclipse) {
      // Color cobrizo / rojizo característico del eclipse lunar
      ctx.fillStyle = '#b73225';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Penumbra periférica
      const grad = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r);
      grad.addColorStop(0, 'rgba(183, 50, 37, 0.9)');
      grad.addColorStop(1, 'rgba(60, 15, 10, 0.95)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, this.width, this.height);
    } else {
      // Dibujar parte iluminada
      ctx.fillStyle = '#e8e8ed';

      if (normAngle <= Math.PI) {
        // Fase creciente: La luz crece desde la derecha (hemisferio norte astronómico estándar)
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, false); // Semicírculo derecho
        // El terminador es una elipse con semieje horizontal r * cos(normAngle)
        const termX = r * Math.cos(normAngle);
        ctx.ellipse(cx, cy, Math.abs(termX), r, 0, Math.PI / 2, -Math.PI / 2, normAngle > Math.PI / 2);
        ctx.fill();
      } else {
        // Fase menguante: La luz mengua hacia la izquierda
        ctx.beginPath();
        ctx.arc(cx, cy, r, Math.PI / 2, -Math.PI / 2, false); // Semicírculo izquierdo
        const termX = r * Math.cos(normAngle);
        ctx.ellipse(cx, cy, Math.abs(termX), r, 0, -Math.PI / 2, Math.PI / 2, normAngle < Math.PI * 1.5);
        ctx.fill();
      }

      // Mares lunares sutiles
      ctx.fillStyle = 'rgba(70, 70, 75, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx + 8, cy - 8, 14, 10, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(cx - 10, cy + 5, 18, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Borde sutil del limbo lunar
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    return Math.round(k * 100);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GeocentricView;
}
