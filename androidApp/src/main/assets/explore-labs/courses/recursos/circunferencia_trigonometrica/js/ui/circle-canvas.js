/**
 * Canvas Interactivo de la Circunferencia Trigonométrica Unitaria
 * Desarrollado por JOHJNA para RASTRO
 */

class CircleCanvas {
  constructor(canvasId, onAngleChange) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.onAngleChange = onAngleChange;

    this.angleRad = Math.PI / 4; // 45° inicial
    this.isDragging = false;

    this.radiusPix = 160; // Radio visual en píxeles
    this._bindInteractions();
  }

  _bindInteractions() {
    const getAngleFromEvent = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const mx = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
      const my = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

      const dx = mx - cx;
      const dy = cy - my; // Eje Y hacia arriba

      let rad = Math.atan2(dy, dx);
      if (rad < 0) rad += 2 * Math.PI;
      return rad;
    };

    const handleStart = (e) => {
      this.isDragging = true;
      const rad = getAngleFromEvent(e);
      if (this.onAngleChange) this.onAngleChange(rad);
    };

    const handleMove = (e) => {
      if (!this.isDragging) return;
      const rad = getAngleFromEvent(e);
      if (this.onAngleChange) this.onAngleChange(rad);
    };

    const handleEnd = () => {
      this.isDragging = false;
    };

    this.canvas.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);

    this.canvas.addEventListener('touchstart', (e) => { handleStart(e); e.preventDefault(); }, { passive: false });
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);
  }

  setAngle(rad) {
    this.angleRad = rad;
    this.render();
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const R = this.radiusPix;
    const theta = this.angleRad;

    ctx.clearRect(0, 0, w, h);

    // Fondo
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, w, h);

    // Marcas de cuadrantes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('I', cx + R * 0.55, cy - R * 0.55);
    ctx.fillText('II', cx - R * 0.55, cy - R * 0.55);
    ctx.fillText('III', cx - R * 0.55, cy + R * 0.55);
    ctx.fillText('IV', cx + R * 0.55, cy + R * 0.55);

    // Ejes cartesianos
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(30, cy);
    ctx.lineTo(w - 30, cy);
    ctx.moveTo(cx, 30);
    ctx.lineTo(cx, h - 30);
    ctx.stroke();

    // Flechas de ejes
    ctx.fillStyle = '#64748b';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('+X (cos)', w - 10, cy - 8);
    ctx.textAlign = 'center';
    ctx.fillText('+Y (sen)', cx + 32, 22);

    // Circunferencia Unitaria
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    // Marcas 1, -1 en ejes
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px monospace';
    ctx.fillText('1', cx + R + 10, cy + 14);
    ctx.fillText('-1', cx - R - 12, cy + 14);
    ctx.fillText('1', cx - 12, cy - R - 6);
    ctx.fillText('-1', cx - 14, cy + R + 14);

    // Coordenadas trigonométricas
    const cosVal = Math.cos(theta);
    const sinVal = Math.sin(theta);
    const tanVal = Math.tan(theta);

    const px = cx + cosVal * R;
    const py = cy - sinVal * R;

    // Arco angular de theta
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.6)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 32, 0, -theta, true);
    ctx.stroke();

    // Relleno suave del sector angular
    ctx.fillStyle = 'rgba(251, 191, 36, 0.1)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 32, 0, -theta, true);
    ctx.closePath();
    ctx.fill();

    // 1. Segmento Coseno (Horizontal sobre eje X)
    ctx.strokeStyle = '#38bdf8'; // Cian
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, cy);
    ctx.stroke();

    // 2. Segmento Seno (Vertical)
    ctx.strokeStyle = '#ef4444'; // Rojo coral
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Recta tangente vertical x = 1
    const tanX = cx + R;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(tanX, 20);
    ctx.lineTo(tanX, h - 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. Segmento Tangente (sobre x = 1)
    if (Math.abs(cosVal) > 0.05) {
      const tanY = cy - tanVal * R;
      // Prolongación radial
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      // Dirección del rayo
      const rayFactor = (cosVal > 0) ? 1 : -1;
      ctx.lineTo(tanX, tanY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Línea de la tangente
      if (tanY >= 20 && tanY <= h - 20) {
        ctx.strokeStyle = '#f59e0b'; // Ámbar
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(tanX, cy);
        ctx.lineTo(tanX, tanY);
        ctx.stroke();

        // Punto tangente T(1, tanθ)
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(tanX, tanY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText(`tan θ = ${tanVal.toFixed(2)}`, tanX + 8, tanY + 4);
      }
    }

    // Radio Vector Hipotenusa (de origen a P)
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();

    // Punto P(cosθ, senθ) sobre la circunferencia
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Rótulos de valores numéricos en el gráfico
    ctx.font = 'bold 11px monospace';
    // Rótulo coseno
    ctx.fillStyle = '#38bdf8';
    ctx.textAlign = 'center';
    ctx.fillText(`cos = ${cosVal.toFixed(3)}`, (cx + px) / 2, cy + (sinVal >= 0 ? 18 : -10));

    // Rótulo seno
    ctx.fillStyle = '#ef4444';
    ctx.textAlign = cosVal >= 0 ? 'right' : 'left';
    ctx.fillText(`sen = ${sinVal.toFixed(3)}`, px + (cosVal >= 0 ? -8 : 8), (cy + py) / 2);

    // Rótulo P(x, y)
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = cosVal >= 0 ? 'left' : 'right';
    ctx.fillText(`P(${cosVal.toFixed(2)}, ${sinVal.toFixed(2)})`, px + (cosVal >= 0 ? 10 : -10), py + (sinVal >= 0 ? -10 : 16));
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CircleCanvas;
}
