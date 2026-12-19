/**
 * Visualizador 2D de Desarrollos Planos de Cuerpos Geométricos
 * Desarrollado por JOHJNA para RASTRO
 */

class NetCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
  }

  renderNet(shapeId, params) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Fondo
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Rejilla sutil
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 20) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(w / 2, h / 2);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;

    switch (shapeId) {
      case 'cube':
        this._drawCubeNet(ctx, params);
        break;
      case 'prism':
        this._drawPrismNet(ctx, params);
        break;
      case 'pyramid':
        this._drawPyramidNet(ctx, params);
        break;
      case 'cylinder':
        this._drawCylinderNet(ctx, params);
        break;
      case 'cone':
        this._drawConeNet(ctx, params);
        break;
      case 'sphere':
        this._drawSphereNet(ctx, params);
        break;
      case 'frustum_cone':
        this._drawFrustumConeNet(ctx, params);
        break;
      case 'frustum_pyramid':
        this._drawFrustumPyramidNet(ctx, params);
        break;
    }

    ctx.restore();
  }

  _drawSquare(ctx, x, y, size) {
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
    ctx.strokeRect(x - size / 2, y - size / 2, size, size);
  }

  _drawCubeNet(ctx, params) {
    const s = 34; // Tamaño de celda en píxeles
    // Cruz Latina: Columna central (4 cuadrados) + 2 brazos laterales
    this._drawSquare(ctx, 0, -s * 1.5, s);
    this._drawSquare(ctx, 0, -s * 0.5, s);
    this._drawSquare(ctx, 0, s * 0.5, s);
    this._drawSquare(ctx, 0, s * 1.5, s);
    this._drawSquare(ctx, -s, -s * 0.5, s);
    this._drawSquare(ctx, s, -s * 0.5, s);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('Desarrollo en Cruz (6 caras cuadradas congruentes)', -110, s * 2.3);
  }

  _drawPrismNet(ctx, params) {
    const w = 22;
    const h = 60;
    // Banda de 6 rectángulos
    const startX = -w * 3;
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(startX + i * w, -h / 2, w, h);
      ctx.strokeRect(startX + i * w, -h / 2, w, h);
    }
    // Bases hexagonales
    this._drawPolygon(ctx, startX + w * 2.5, -h / 2 - 16, 16, 6);
    this._drawPolygon(ctx, startX + w * 2.5, h / 2 + 16, 16, 6);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('6 rectángulos laterales + 2 bases hexagonales', -105, 58);
  }

  _drawPyramidNet(ctx, params) {
    const s = 45;
    const hTri = 40;
    // Cuadrado central
    this._drawSquare(ctx, 0, 0, s);

    // 4 triángulos isósceles en forma de estrella
    // Norte
    this._drawTriangle(ctx, -s / 2, -s / 2, s / 2, -s / 2, 0, -s / 2 - hTri);
    // Sur
    this._drawTriangle(ctx, -s / 2, s / 2, s / 2, s / 2, 0, s / 2 + hTri);
    // Oeste
    this._drawTriangle(ctx, -s / 2, -s / 2, -s / 2, s / 2, -s / 2 - hTri, 0);
    // Este
    this._drawTriangle(ctx, s / 2, -s / 2, s / 2, s / 2, s / 2 + hTri, 0);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('Base cuadrada central + 4 caras triangulares', -105, 58);
  }

  _drawCylinderNet(ctx, params) {
    const rw = 130;
    const rh = 55;
    const rCircle = 18;
    // Rectángulo lateral
    ctx.fillRect(-rw / 2, -rh / 2, rw, rh);
    ctx.strokeRect(-rw / 2, -rh / 2, rw, rh);

    // 2 círculos basales
    ctx.beginPath();
    ctx.arc(0, -rh / 2 - rCircle, rCircle, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, rh / 2 + rCircle, rCircle, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('Rectángulo lateral (2πr × h) + 2 círculos basales', -115, 58);
  }

  _drawConeNet(ctx, params) {
    const g = 65;
    const theta = 1.3 * Math.PI; // Sector angular
    // Sector circular
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.arc(0, -10, g, -theta / 2 - Math.PI / 2, theta / 2 - Math.PI / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Círculo basal
    const rBase = 18;
    ctx.beginPath();
    ctx.arc(0, 40, rBase, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('Sector circular lateral (radio g) + círculo basal', -115, 62);
  }

  _drawSphereNet(ctx, params) {
    // Esfera: no desarrollable
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Superficie no desarrollable', 0, -15);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('Teorema Egregium de Gauss:', 0, 5);
    ctx.fillText('Curvatura de Gauss K = 1/R² ≠ 0', 0, 20);
    ctx.fillText('Requiere proyecciones cartográficas o gajos', 0, 35);
    ctx.textAlign = 'left';
  }

  _drawFrustumConeNet(ctx, params) {
    // Corona circular recortada + 2 círculos
    ctx.beginPath();
    ctx.arc(0, -35, 65, Math.PI * 0.25, Math.PI * 0.75);
    ctx.arc(0, -35, 30, Math.PI * 0.75, Math.PI * 0.25, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Base mayor abajo
    ctx.beginPath();
    ctx.arc(0, 42, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Base menor arriba
    ctx.beginPath();
    ctx.arc(0, -42, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('Trapecio circular lateral + 2 bases circulares (R, r)', -125, 65);
  }

  _drawFrustumPyramidNet(ctx, params) {
    const s1 = 40;
    const s2 = 20;
    const hTrap = 24;

    // Base mayor central
    this._drawSquare(ctx, 0, 0, s1);

    // 4 trapecios
    this._drawTrapezoid(ctx, 0, -s1 / 2 - hTrap / 2, s1, s2, hTrap, 'top');
    this._drawTrapezoid(ctx, 0, s1 / 2 + hTrap / 2, s1, s2, hTrap, 'bottom');
    this._drawTrapezoid(ctx, -s1 / 2 - hTrap / 2, 0, s1, s2, hTrap, 'left');
    this._drawTrapezoid(ctx, s1 / 2 + hTrap / 2, 0, s1, s2, hTrap, 'right');

    // Base menor anexa
    this._drawSquare(ctx, 0, -s1 / 2 - hTrap - s2 / 2, s2);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '10px sans-serif';
    ctx.fillText('Base cuadrada mayor + 4 trapecios + base menor', -125, 62);
  }

  _drawTriangle(ctx, x1, y1, x2, y2, x3, y3) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  _drawPolygon(ctx, x, y, radius, sides) {
    ctx.beginPath();
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * Math.PI) / sides;
      const px = x + radius * Math.cos(angle);
      const py = y + radius * Math.sin(angle);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  _drawTrapezoid(ctx, cx, cy, base1, base2, h, orientation) {
    ctx.beginPath();
    if (orientation === 'top') {
      ctx.moveTo(cx - base1 / 2, cy + h / 2);
      ctx.lineTo(cx + base1 / 2, cy + h / 2);
      ctx.lineTo(cx + base2 / 2, cy - h / 2);
      ctx.lineTo(cx - base2 / 2, cy - h / 2);
    } else if (orientation === 'bottom') {
      ctx.moveTo(cx - base1 / 2, cy - h / 2);
      ctx.lineTo(cx + base1 / 2, cy - h / 2);
      ctx.lineTo(cx + base2 / 2, cy + h / 2);
      ctx.lineTo(cx - base2 / 2, cy + h / 2);
    } else if (orientation === 'left') {
      ctx.moveTo(cx + h / 2, cy - base1 / 2);
      ctx.lineTo(cx + h / 2, cy + base1 / 2);
      ctx.lineTo(cx - h / 2, cy + base2 / 2);
      ctx.lineTo(cx - h / 2, cy - base2 / 2);
    } else if (orientation === 'right') {
      ctx.moveTo(cx - h / 2, cy - base1 / 2);
      ctx.lineTo(cx - h / 2, cy + base1 / 2);
      ctx.lineTo(cx + h / 2, cy + base2 / 2);
      ctx.lineTo(cx + h / 2, cy - base2 / 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = NetCanvas;
}
