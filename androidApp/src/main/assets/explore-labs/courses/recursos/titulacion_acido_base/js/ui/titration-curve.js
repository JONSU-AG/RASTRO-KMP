/**
 * Componente Gráfico 2D de la Curva de Titulación (pH vs Volumen de Valorante Vb)
 * Dibuja la curva teórica, la banda de viraje del indicador y el punto actual en tiempo real
 * Desarrollado por JOHJNA para RASTRO
 */

class TitrationCurve {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.currentSystem = 'strong_strong';
    this.Ca = 0.100;
    this.Va = 25.0;
    this.Cb = 0.100;
    this.currentVb = 0.0;
    this.currentPh = 1.0;
    this.currentIndicator = 'phenolphthalein';

    this.margin = { top: 30, right: 30, bottom: 45, left: 50 };
    this.maxVb = 50.0;
    this.maxPh = 14.0;

    this.setupResize();
    this.recalculateCurve();
    this.draw();
  }

  setupResize() {
    const resize = () => {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.width = rect.width;
      this.height = Math.min(260, rect.width * 0.55);
      this.canvas.width = this.width * window.devicePixelRatio;
      this.canvas.height = this.height * window.devicePixelRatio;
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
      this.draw();
    };

    window.addEventListener('resize', resize);
    setTimeout(resize, 50);
  }

  recalculateCurve() {
    this.curvePoints = TITRATION_DATA.generateTheoreticalCurve(
      this.currentSystem,
      this.Ca,
      this.Va,
      this.Cb,
      this.maxVb
    );
    this.Ve = (this.Ca * this.Va) / this.Cb;
    this.eqState = TITRATION_DATA.calculateState(this.currentSystem, this.Ca, this.Va, this.Cb, this.Ve);
  }

  setSystem(systemId, Ca, Va, Cb) {
    this.currentSystem = systemId;
    this.Ca = Ca;
    this.Va = Va;
    this.Cb = Cb;
    this.recalculateCurve();
    this.draw();
  }

  updatePoint(Vb, ph, indicatorId) {
    this.currentVb = Vb;
    this.currentPh = ph;
    if (indicatorId) this.currentIndicator = indicatorId;
    this.draw();
  }

  getPlotX(vb) {
    const plotWidth = this.width - this.margin.left - this.margin.right;
    return this.margin.left + (vb / this.maxVb) * plotWidth;
  }

  getPlotY(ph) {
    const plotHeight = this.height - this.margin.top - this.margin.bottom;
    return this.margin.top + (1 - ph / this.maxPh) * plotHeight;
  }

  draw() {
    if (!this.ctx || !this.width) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    // Fondo oscuro elegante
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    const plotX0 = this.margin.left;
    const plotY0 = this.margin.top;
    const plotW = w - this.margin.left - this.margin.right;
    const plotH = h - this.margin.top - this.margin.bottom;

    // Franja de viraje del indicador activo
    this.drawIndicatorBand(ctx, plotX0, plotW);

    // Cuadrícula y ejes
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.font = '10px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillStyle = '#94a3b8';

    // Líneas horizontales de pH (0, 2, 4, 6, 7, 8, 10, 12, 14)
    [0, 2, 4, 6, 7, 8, 10, 12, 14].forEach(phVal => {
      const y = this.getPlotY(phVal);
      ctx.beginPath();
      ctx.moveTo(plotX0, y);
      ctx.lineTo(plotX0 + plotW, y);
      ctx.stroke();

      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(phVal.toString(), plotX0 - 8, y);
    });

    // Líneas verticales de volumen (0, 10, 20, 25, 30, 40, 50 mL)
    [0, 10, 20, 25, 30, 40, 50].forEach(vVal => {
      const x = this.getPlotX(vVal);
      ctx.beginPath();
      ctx.moveTo(x, plotY0);
      ctx.lineTo(x, plotY0 + plotH);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(`${vVal}`, x, plotY0 + plotH + 6);
    });

    // Etiquetas de ejes
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Volumen NaOH añadido (mL)', plotX0 + plotW / 2, h - 8);

    ctx.save();
    ctx.translate(14, plotY0 + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('pH', 0, 0);
    ctx.restore();

    // Líneas de referencia del punto de equivalencia (Ve, pHeq)
    const eqX = this.getPlotX(this.Ve);
    const eqY = this.getPlotY(this.eqState.ph);

    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.moveTo(eqX, plotY0 + plotH);
    ctx.lineTo(eqX, eqY);
    ctx.lineTo(plotX0, eqY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dibujar Curva Teórica Sigmoide
    if (this.curvePoints && this.curvePoints.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;

      this.curvePoints.forEach((pt, i) => {
        const x = this.getPlotX(pt.vb);
        const y = this.getPlotY(pt.ph);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Marcador del Punto de Equivalencia
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(eqX, eqY, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '10px sans-serif';
    ctx.fillStyle = '#f59e0b';
    ctx.textAlign = 'left';
    ctx.fillText(` Eq: (${this.Ve.toFixed(1)} mL, pH ${this.eqState.ph.toFixed(2)})`, eqX + 6, eqY - 6);

    // Marcador del Punto Actual de la Titulación
    const curX = this.getPlotX(this.currentVb);
    const curY = this.getPlotY(this.currentPh);

    // Resplandor del punto actual
    ctx.beginPath();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
    ctx.arc(curX, curY, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.fillStyle = '#ef4444';
    ctx.arc(curX, curY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  drawIndicatorBand(ctx, plotX0, plotW) {
    let yLow, yHigh, fillStyle;

    if (this.currentIndicator === 'phenolphthalein') {
      yHigh = this.getPlotY(10.0);
      yLow = this.getPlotY(8.2);
      fillStyle = 'rgba(244, 63, 94, 0.18)';
    } else if (this.currentIndicator === 'bromothymol_blue') {
      yHigh = this.getPlotY(7.6);
      yLow = this.getPlotY(6.0);
      fillStyle = 'rgba(34, 197, 94, 0.18)';
    } else if (this.currentIndicator === 'methyl_orange') {
      yHigh = this.getPlotY(4.4);
      yLow = this.getPlotY(3.1);
      fillStyle = 'rgba(249, 115, 22, 0.18)';
    }

    if (yLow !== undefined && yHigh !== undefined) {
      ctx.fillStyle = fillStyle;
      ctx.fillRect(plotX0, yHigh, plotW, yLow - yHigh);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '9px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Rango de viraje indicador', plotX0 + plotW - 6, yHigh + 12);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = TitrationCurve;
}
