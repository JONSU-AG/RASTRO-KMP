/**
 * Graficador 2D en tiempo real de Diagramas Termodinámicos para Gases Ideales
 * Desarrollado por JOHJNA para RASTRO
 */

class GasGraph {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.width = this.canvas.width;
    this.height = this.canvas.height;
  }

  render(state) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Fondo del gráfico
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Margen para ejes
    const padLeft = 45;
    const padBottom = 35;
    const padTop = 20;
    const padRight = 20;
    const plotW = w - padLeft - padRight;
    const plotH = h - padBottom - padTop;

    // Cuadrícula suave
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padTop + (plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padLeft, y);
      ctx.lineTo(w - padRight, y);
      ctx.stroke();

      const x = padLeft + (plotW / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x, padTop);
      ctx.lineTo(x, h - padBottom);
      ctx.stroke();
    }

    // Ejes
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, h - padBottom);
    ctx.lineTo(w - padRight, h - padBottom);
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px system-ui, sans-serif';

    const mode = state.mode;

    if (mode === 'charles') {
      // Gráfico V vs T (Ley de Charles, P constante)
      const minT = 0;
      const maxT = 900;
      const minV = 0;
      const maxV = 60;

      // Etiquetas ejes
      ctx.fillText('V (L)', padLeft - 35, padTop + 10);
      ctx.fillText('T (K)', w - padRight - 30, h - 10);

      // Ticks
      ctx.fillText('0', padLeft - 15, h - padBottom + 15);
      ctx.fillText('450', padLeft + plotW * 0.5 - 10, h - padBottom + 15);
      ctx.fillText('900', w - padRight - 15, h - padBottom + 15);
      ctx.fillText('30', padLeft - 25, padTop + plotH * 0.5 + 4);
      ctx.fillText('60', padLeft - 25, padTop + 8);

      // Línea teórica V = (nR/P) * T
      const slope = (state.n * 0.08206) / state.P;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let t = 0; t <= maxT; t += 10) {
        const v = slope * t;
        const px = padLeft + (t / maxT) * plotW;
        const py = h - padBottom - (v / maxV) * plotH;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, Math.max(padTop, py));
      }
      ctx.stroke();

      // Punto de operación actual
      const curX = padLeft + (state.T / maxT) * plotW;
      const curY = h - padBottom - (state.V / maxV) * plotH;
      this._drawPoint(curX, curY, '#f59e0b', `(${state.T.toFixed(0)} K, ${state.V.toFixed(1)} L)`);

    } else if (mode === 'gay_lussac') {
      // Gráfico P vs T (Ley de Gay-Lussac, V constante)
      const minT = 0;
      const maxT = 900;
      const maxP = 4.0;

      ctx.fillText('P (atm)', padLeft - 40, padTop + 10);
      ctx.fillText('T (K)', w - padRight - 30, h - 10);

      ctx.fillText('0', padLeft - 15, h - padBottom + 15);
      ctx.fillText('450', padLeft + plotW * 0.5 - 10, h - padBottom + 15);
      ctx.fillText('900', w - padRight - 15, h - padBottom + 15);
      ctx.fillText('2.0', padLeft - 28, padTop + plotH * 0.5 + 4);
      ctx.fillText('4.0', padLeft - 28, padTop + 8);

      const slope = (state.n * 0.08206) / state.V;
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let t = 0; t <= maxT; t += 10) {
        const p = slope * t;
        const px = padLeft + (t / maxT) * plotW;
        const py = h - padBottom - (p / maxP) * plotH;
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, Math.max(padTop, py));
      }
      ctx.stroke();

      const curX = padLeft + (state.T / maxT) * plotW;
      const curY = h - padBottom - (state.P / maxP) * plotH;
      this._drawPoint(curX, curY, '#f59e0b', `(${state.T.toFixed(0)} K, ${state.P.toFixed(2)} atm)`);

    } else {
      // Gráfico P vs V (Isoterma de Boyle y General)
      const minV = 5;
      const maxV = 55;
      const maxP = 4.0;

      ctx.fillText('P (atm)', padLeft - 40, padTop + 10);
      ctx.fillText('V (L)', w - padRight - 30, h - 10);

      ctx.fillText('10', padLeft + ((10 - minV) / (maxV - minV)) * plotW - 6, h - padBottom + 15);
      ctx.fillText('30', padLeft + ((30 - minV) / (maxV - minV)) * plotW - 6, h - padBottom + 15);
      ctx.fillText('50', padLeft + ((50 - minV) / (maxV - minV)) * plotW - 6, h - padBottom + 15);
      ctx.fillText('2.0', padLeft - 28, padTop + plotH * 0.5 + 4);
      ctx.fillText('4.0', padLeft - 28, padTop + 8);

      // Curva isoterma P = nRT / V
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.beginPath();
      let started = false;
      for (let v = minV; v <= maxV; v += 0.5) {
        const p = (state.n * 0.08206 * state.T) / v;
        const px = padLeft + ((v - minV) / (maxV - minV)) * plotW;
        const py = h - padBottom - (p / maxP) * plotH;

        if (py >= padTop && py <= h - padBottom) {
          if (!started) {
            ctx.moveTo(px, py);
            started = true;
          } else {
            ctx.lineTo(px, py);
          }
        }
      }
      ctx.stroke();

      const curX = padLeft + ((state.V - minV) / (maxV - minV)) * plotW;
      const curY = h - padBottom - (state.P / maxP) * plotH;
      this._drawPoint(curX, Math.max(padTop, Math.min(h - padBottom, curY)), '#f59e0b', `(${state.V.toFixed(1)} L, ${state.P.toFixed(2)} atm)`);
    }
  }

  _drawPoint(x, y, color, label) {
    const ctx = this.ctx;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillText(label, Math.min(this.canvas.width - 95, x + 8), Math.max(25, y - 6));
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GasGraph;
}
