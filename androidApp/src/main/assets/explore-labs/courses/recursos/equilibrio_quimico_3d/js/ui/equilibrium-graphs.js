/**
 * Gráficos en Tiempo Real de Cinética y Concentraciones del Equilibrio Químico
 * Muestra la evolución temporal de [N2O4], [NO2], y las velocidades vd y vi
 * Desarrollado por JOHJNA para RASTRO
 */

class EquilibriumGraphs {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.historyLength = 120;
    this.concHistory = []; // { n2o4, no2 }
    this.rateHistory = []; // { vd, vi }

    this.margin = { top: 20, right: 20, bottom: 25, left: 45 };
    this.setupResize();
  }

  setupResize() {
    const resize = () => {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.width = rect.width;
      this.height = Math.min(240, rect.width * 0.6);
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

  pushData(concN2O4, concNO2, vd, vi) {
    this.concHistory.push({ n2o4: concN2O4, no2: concNO2 });
    this.rateHistory.push({ vd: vd, vi: vi });

    if (this.concHistory.length > this.historyLength) {
      this.concHistory.shift();
      this.rateHistory.shift();
    }

    this.draw();
  }

  draw() {
    if (!this.ctx || !this.width) return;
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Dividir en 2 sub-gráficos: Superior (Concentraciones), Inferior (Velocidades)
    const gap = 12;
    const subH = (h - this.margin.top - this.margin.bottom - gap) / 2;
    const plotW = w - this.margin.left - this.margin.right;

    this.drawConcentrationPlot(ctx, this.margin.left, this.margin.top, plotW, subH);
    this.drawRatePlot(ctx, this.margin.left, this.margin.top + subH + gap, plotW, subH);
  }

  drawConcentrationPlot(ctx, x0, y0, plotW, plotH) {
    // Fondo de cuadrícula
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0, y0, plotW, plotH);

    // Eje Y: 0 a 1.2 M
    const maxConc = 1.2;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${maxConc.toFixed(1)} M`, x0 - 4, y0 + 8);
    ctx.fillText('0.0 M', x0 - 4, y0 + plotH);

    ctx.save();
    ctx.translate(12, y0 + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Conc. (M)', 0, 0);
    ctx.restore();

    // Título y leyenda
    ctx.textAlign = 'left';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('● [N₂O₄]', x0 + 6, y0 + 10);
    ctx.fillStyle = '#f97316';
    ctx.fillText('● [NO₂]', x0 + 55, y0 + 10);

    if (this.concHistory.length < 2) return;

    // Curva N2O4 (azul)
    ctx.beginPath();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    this.concHistory.forEach((pt, i) => {
      const x = x0 + (i / (this.historyLength - 1)) * plotW;
      const y = y0 + plotH - (Math.min(maxConc, pt.n2o4) / maxConc) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Curva NO2 (naranja rojizo)
    ctx.beginPath();
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 2;
    this.concHistory.forEach((pt, i) => {
      const x = x0 + (i / (this.historyLength - 1)) * plotW;
      const y = y0 + plotH - (Math.min(maxConc, pt.no2) / maxConc) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }

  drawRatePlot(ctx, x0, y0, plotW, plotH) {
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(x0, y0, plotW, plotH);

    const maxRate = 0.8;
    ctx.fillStyle = '#94a3b8';
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${maxRate.toFixed(1)}`, x0 - 4, y0 + 8);
    ctx.fillText('0.0', x0 - 4, y0 + plotH);

    ctx.save();
    ctx.translate(12, y0 + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('Vel. (M/s)', 0, 0);
    ctx.restore();

    // Leyenda de velocidades
    ctx.textAlign = 'left';
    ctx.fillStyle = '#22c55e';
    ctx.fillText('● v_directa', x0 + 6, y0 + 10);
    ctx.fillStyle = '#a855f7';
    ctx.fillText('● v_inversa', x0 + 70, y0 + 10);

    // Etiqueta destacada de equilibrio dinámico
    const lastRate = this.rateHistory[this.rateHistory.length - 1];
    if (lastRate && Math.abs(lastRate.vd - lastRate.vi) < 0.02) {
      ctx.fillStyle = '#22c55e';
      ctx.textAlign = 'right';
      ctx.fillText('vd = vi > 0 (Dinámico)', x0 + plotW - 6, y0 + 10);
    }

    if (this.rateHistory.length < 2) return;

    // Curva vd (verde)
    ctx.beginPath();
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    this.rateHistory.forEach((pt, i) => {
      const x = x0 + (i / (this.historyLength - 1)) * plotW;
      const y = y0 + plotH - (Math.min(maxRate, pt.vd) / maxRate) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Curva vi (violeta)
    ctx.beginPath();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    this.rateHistory.forEach((pt, i) => {
      const x = x0 + (i / (this.historyLength - 1)) * plotW;
      const y = y0 + plotH - (Math.min(maxRate, pt.vi) / maxRate) * plotH;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Eje X tiempo
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'center';
    ctx.fillText('Tiempo transcurrido →', x0 + plotW / 2, y0 + plotH + 16);
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = EquilibriumGraphs;
}
