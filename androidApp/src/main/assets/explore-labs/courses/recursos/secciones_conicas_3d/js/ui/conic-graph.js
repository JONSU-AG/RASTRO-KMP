/**
 * Graficador 2D de la Sección Cónica en el Plano de Corte
 * Desarrollado por JOHJNA para RASTRO
 */

class ConicGraph {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
  }

  render(conicInfo, betaDeg, offsetY) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Fondo
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Ejes cartesianos
    const cx = w / 2;
    const cy = h / 2;
    const scale = 35; // píxeles por unidad geométrica

    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;

    // Cuadrícula
    for (let x = cx % scale; x < w; x += scale) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = cy % scale; y < h; y += scale) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Ejes principales
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Dibujar cónica según tipo
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.5;

    switch (conicInfo.type) {
      case 'circle': {
        const rPix = Math.max(10, (conicInfo.radius || 1.2) * scale);
        ctx.beginPath();
        ctx.arc(cx, cy, rPix, 0, Math.PI * 2);
        ctx.stroke();

        this._drawPoint(ctx, cx, cy, '#38bdf8', 'C(0,0)');
        break;
      }

      case 'ellipse': {
        const aPix = Math.max(25, 2.0 * scale);
        const e = conicInfo.eVal || 0.5;
        const bPix = aPix * Math.sqrt(Math.max(0.1, 1 - e * e));

        ctx.beginPath();
        ctx.ellipse(cx, cy, aPix, bPix, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Focos
        const cPix = aPix * e;
        this._drawPoint(ctx, cx - cPix, cy, '#ef4444', 'F1');
        this._drawPoint(ctx, cx + cPix, cy, '#ef4444', 'F2');
        this._drawPoint(ctx, cx, cy, '#38bdf8', 'C');
        break;
      }

      case 'parabola': {
        const pPix = 20;
        ctx.beginPath();
        for (let y = -cy; y <= cy; y += 2) {
          const x = (y * y) / (4 * pPix);
          const px = cx - 35 + x;
          const py = cy + y;
          if (y === -cy) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Vértice, foco y directriz
        const vx = cx - 35;
        this._drawPoint(ctx, vx, cy, '#38bdf8', 'V(0,0)');
        this._drawPoint(ctx, vx + pPix, cy, '#ef4444', 'F(p,0)');

        // Directriz
        ctx.strokeStyle = '#a855f7';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(vx - pPix, 0);
        ctx.lineTo(vx - pPix, h);
        ctx.stroke();
        ctx.setLineDash([]);
        break;
      }

      case 'hyperbola': {
        const aPix = 25;
        const e = Math.min(2.5, Math.max(1.1, conicInfo.eVal || 1.4));
        const bPix = aPix * Math.sqrt(e * e - 1);

        // Rama derecha
        ctx.beginPath();
        for (let y = -cy; y <= cy; y += 2) {
          const x = aPix * Math.sqrt(1 + (y * y) / (bPix * bPix));
          const px = cx + x;
          const py = cy + y;
          if (y === -cy) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Rama izquierda
        ctx.beginPath();
        for (let y = -cy; y <= cy; y += 2) {
          const x = -aPix * Math.sqrt(1 + (y * y) / (bPix * bPix));
          const px = cx + x;
          const py = cy + y;
          if (y === -cy) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Asíntotas y = ±(b/a)x
        ctx.strokeStyle = '#94a3b8';
        ctx.setLineDash([3, 3]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, cy - (cx * bPix) / aPix);
        ctx.lineTo(w, cy + ((w - cx) * bPix) / aPix);
        ctx.moveTo(0, cy + (cx * bPix) / aPix);
        ctx.lineTo(w, cy - ((w - cx) * bPix) / aPix);
        ctx.stroke();
        ctx.setLineDash([]);

        const cPix = aPix * e;
        this._drawPoint(ctx, cx - cPix, cy, '#ef4444', 'F1');
        this._drawPoint(ctx, cx + cPix, cy, '#ef4444', 'F2');
        break;
      }

      case 'degenerate': {
        if (betaDeg < 60) {
          // Punto
          this._drawPoint(ctx, cx, cy, '#ef4444', 'Punto Singular (Vértice)');
        } else {
          // Dos rectas secantes
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(w, h);
          ctx.moveTo(0, h);
          ctx.lineTo(w, 0);
          ctx.stroke();
          this._drawPoint(ctx, cx, cy, '#ef4444', 'Vértice (0,0)');
        }
        break;
      }
    }
  }

  _drawPoint(ctx, x, y, color, label) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '10px sans-serif';
    ctx.fillText(label, x + 6, y - 4);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ConicGraph;
}
