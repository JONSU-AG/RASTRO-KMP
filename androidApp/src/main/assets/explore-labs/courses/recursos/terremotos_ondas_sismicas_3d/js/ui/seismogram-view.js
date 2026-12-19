/**
 * seismogram-view.js
 * Sismograma educativo interactivo en tiempo real sobre Canvas:
 * registro de llegada cronológica de Ondas P, intervalo S-P,
 * Ondas S, Ondas Superficiales y atenuación de la coda.
 */

class SeismogramView {
  constructor(canvasElement) {
    this.canvas = canvasElement;
    this.ctx = this.canvas.getContext('2d');
    this.time = 0;
    this.isRunning = true;
    this.history = [];
    this.maxPoints = 300;

    this.initCanvas();
    this.animate();
  }

  initCanvas() {
    this.width = this.canvas.clientWidth || 400;
    this.height = this.canvas.clientHeight || 150;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  reset() {
    this.time = 0;
    this.history = [];
  }

  // Generador de señal sísmica realista por etapas
  getSignalAtTime(t) {
    const pArrival = 3.0;
    const sArrival = 7.5; // Δt = 4.5 segundos
    const surfArrival = 12.0;
    const endEvent = 26.0;

    // 1. Ruido de fondo basal
    let signal = (Math.random() - 0.5) * 1.5;

    // 2. Llegada de Ondas P (alta frecuencia, amplitud moderada)
    if (t >= pArrival && t < sArrival) {
      const dt = t - pArrival;
      signal += Math.sin(dt * 24) * 8.0 * Math.exp(-dt * 0.25);
      signal += (Math.random() - 0.5) * 3.0;
    }

    // 3. Llegada de Ondas S (frecuencia intermedia, mayor sacudida)
    if (t >= sArrival && t < surfArrival) {
      const dt = t - sArrival;
      signal += Math.sin(dt * 14) * 16.0 * Math.exp(-dt * 0.2);
      signal += Math.cos(dt * 8) * 6.0;
      signal += (Math.random() - 0.5) * 4.0;
    }

    // 4. Llegada de Ondas Superficiales (baja frecuencia, MÁXIMA AMPLITUD)
    if (t >= surfArrival && t < endEvent) {
      const dt = t - surfArrival;
      signal += Math.sin(dt * 5.0) * 32.0 * Math.exp(-dt * 0.12);
      signal += Math.cos(dt * 3.0) * 18.0 * Math.exp(-dt * 0.1);
    }

    // 5. Coda y atenuación final
    if (t >= endEvent) {
      const dt = t - endEvent;
      signal += Math.sin(dt * 3.0) * 5.0 * Math.exp(-dt * 0.3);
    }

    return signal;
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    if (!this.isRunning) return;

    this.time += 0.05;
    if (this.time > 32.0) {
      this.time = 0; // bucle continuo
      this.history = [];
    }

    const val = this.getSignalAtTime(this.time);
    this.history.push({ t: this.time, v: val });
    if (this.history.length > this.maxPoints) {
      this.history.shift();
    }

    this.draw();
  }

  draw() {
    const w = this.width;
    const h = this.height;
    const ctx = this.ctx;
    const midY = h / 2;

    // Fondo oscuro con rejilla sismológica milimétrica
    ctx.fillStyle = '#090e17';
    ctx.fillRect(0, 0, w, h);

    // Rejilla de tiempo y amplitud
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Línea base central
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();

    if (this.history.length < 2) return;

    // Trazado de la aguja sismográfica
    ctx.beginPath();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#00f5ff';

    for (let i = 0; i < this.history.length; i++) {
      const pt = this.history[i];
      const x = (i / this.maxPoints) * w;
      const y = midY - pt.v;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Marcadores pedagógicos de fases
    ctx.font = 'bold 10px sans-serif';

    // Marcador Onda P (~3s)
    const pIdx = this.history.findIndex(pt => pt.t >= 3.0 && pt.t < 3.2);
    if (pIdx > -1) {
      const px = (pIdx / this.maxPoints) * w;
      ctx.fillStyle = '#ffd54f';
      ctx.fillText('Llegada P', px - 15, midY - 45);
      ctx.fillRect(px, 10, 2, h - 20);
    }

    // Marcador Onda S (~7.5s)
    const sIdx = this.history.findIndex(pt => pt.t >= 7.5 && pt.t < 7.7);
    if (sIdx > -1) {
      const sx = (sIdx / this.maxPoints) * w;
      ctx.fillStyle = '#ff3d00';
      ctx.fillText('Llegada S', sx - 15, midY - 55);
      ctx.fillRect(sx, 10, 2, h - 20);
    }

    // Marcador Ondas Superficiales (~12s)
    const surfIdx = this.history.findIndex(pt => pt.t >= 12.0 && pt.t < 12.2);
    if (surfIdx > -1) {
      const surfx = (surfIdx / this.maxPoints) * w;
      ctx.fillStyle = '#00e5ff';
      ctx.fillText('Ondas Superficiales (Rayleigh/Love)', surfx - 30, 20);
      ctx.fillRect(surfx, 10, 2, h - 20);
    }
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SeismogramView };
}
