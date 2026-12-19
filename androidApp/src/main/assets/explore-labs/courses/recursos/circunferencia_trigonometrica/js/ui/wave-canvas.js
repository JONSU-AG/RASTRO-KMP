/**
 * Gráficas Dinámicas de Ondas Trigonométricas (Seno y Coseno)
 * Desarrollado por JOHJNA para RASTRO
 */

class WaveCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
  }

  render(currentAngleRad) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Fondo
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    const padLeft = 35;
    const padRight = 20;
    const padTop = 15;
    const padBottom = 25;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;
    const midY = padTop + plotH / 2;

    // Cuadrícula suave
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;

    // Líneas horizontales (-1, 0, 1)
    const yTop = padTop + 5;
    const yBottom = h - padBottom - 5;
    const ampPix = (yBottom - yTop) / 2;

    ctx.beginPath();
    ctx.moveTo(padLeft, yTop);
    ctx.lineTo(w - padRight, yTop);
    ctx.moveTo(padLeft, midY);
    ctx.lineTo(w - padRight, midY);
    ctx.moveTo(padLeft, yBottom);
    ctx.lineTo(w - padRight, yBottom);
    ctx.stroke();

    // Ejes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, h - padBottom);
    ctx.lineTo(w - padRight, h - padBottom);
    ctx.stroke();

    // Ticks X (0, π/2, π, 3π/2, 2π)
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px system-ui, sans-serif';
    ctx.textAlign = 'center';

    const xTicks = [
      { rad: 0, label: '0' },
      { rad: Math.PI / 2, label: 'π/2' },
      { rad: Math.PI, label: 'π' },
      { rad: (3 * Math.PI) / 2, label: '3π/2' },
      { rad: 2 * Math.PI, label: '2π' }
    ];

    xTicks.forEach(t => {
      const px = padLeft + (t.rad / (2 * Math.PI)) * plotW;
      ctx.beginPath();
      ctx.moveTo(px, midY - 3);
      ctx.lineTo(px, midY + 3);
      ctx.stroke();
      ctx.fillText(t.label, px, h - 8);
    });

    // Ticks Y
    ctx.textAlign = 'right';
    ctx.fillText('1', padLeft - 6, yTop + 4);
    ctx.fillText('0', padLeft - 6, midY + 4);
    ctx.fillText('-1', padLeft - 6, yBottom + 4);

    // 1. Curva Coseno y = cos(x)
    ctx.strokeStyle = '#38bdf8'; // Azul cian
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= plotW; i++) {
      const xRad = (i / plotW) * 2 * Math.PI;
      const yVal = Math.cos(xRad);
      const px = padLeft + i;
      const py = midY - yVal * ampPix;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 2. Curva Seno y = sen(x)
    ctx.strokeStyle = '#ef4444'; // Rojo coral
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= plotW; i++) {
      const xRad = (i / plotW) * 2 * Math.PI;
      const yVal = Math.sin(xRad);
      const px = padLeft + i;
      const py = midY - yVal * ampPix;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Marcador actual en x = currentAngleRad
    const curX = padLeft + (currentAngleRad / (2 * Math.PI)) * plotW;

    // Línea guía vertical
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(curX, padTop);
    ctx.lineTo(curX, h - padBottom);
    ctx.stroke();
    ctx.setLineDash([]);

    // Punto en Coseno
    const curCosY = midY - Math.cos(currentAngleRad) * ampPix;
    this._drawMarker(ctx, curX, curCosY, '#38bdf8');

    // Punto en Seno
    const curSinY = midY - Math.sin(currentAngleRad) * ampPix;
    this._drawMarker(ctx, curX, curSinY, '#ef4444');

    // Leyenda
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ef4444';
    ctx.fillText('— y = sen(x)', padLeft + 10, padTop + 14);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('— y = cos(x)', padLeft + 85, padTop + 14);
  }

  _drawMarker(ctx, x, y, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = WaveCanvas;
}
