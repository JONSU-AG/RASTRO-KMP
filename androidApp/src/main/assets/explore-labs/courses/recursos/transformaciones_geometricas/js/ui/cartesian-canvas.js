/**
 * Canvas Interactivo del Plano Cartesiano y Transformaciones Geométricas
 * Desarrollado por JOHJNA para RASTRO
 */

class CartesianCanvas {
  constructor(canvasId, onVertexChange) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.onVertexChange = onVertexChange;

    this.scale = 26; // Píxeles por unidad cartesiana
    this.originalVertices = [
      { label: 'A', x: 1, y: 1 },
      { label: 'B', x: 4, y: 1 },
      { label: 'C', x: 2, y: 4 }
    ];
    this.transformedVertices = [];
    this.activeTransform = { type: 'translation', params: { tx: 3, ty: 2 } };

    this.draggedVertexIndex = -1;
    this._bindInteractions();
  }

  _bindInteractions() {
    const getCartesianCoord = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const cx = this.canvas.width / 2;
      const cy = this.canvas.height / 2;
      const mx = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
      const my = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;

      const x = (mx - cx) / this.scale;
      const y = (cy - my) / this.scale;
      return { x: Math.round(x * 2) / 2, y: Math.round(y * 2) / 2 };
    };

    const handleStart = (e) => {
      const coord = getCartesianCoord(e);
      // Buscar si se hizo clic cerca de un vértice original
      for (let i = 0; i < this.originalVertices.length; i++) {
        const v = this.originalVertices[i];
        const dist = Math.hypot(v.x - coord.x, v.y - coord.y);
        if (dist < 0.8) {
          this.draggedVertexIndex = i;
          break;
        }
      }
    };

    const handleMove = (e) => {
      if (this.draggedVertexIndex !== -1) {
        const coord = getCartesianCoord(e);
        this.originalVertices[this.draggedVertexIndex].x = coord.x;
        this.originalVertices[this.draggedVertexIndex].y = coord.y;
        if (this.onVertexChange) this.onVertexChange();
      }
    };

    const handleEnd = () => {
      this.draggedVertexIndex = -1;
    };

    this.canvas.addEventListener('mousedown', handleStart);
    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleEnd);

    this.canvas.addEventListener('touchstart', (e) => { handleStart(e); e.preventDefault(); }, { passive: false });
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleEnd);
  }

  setVertices(vertices) {
    this.originalVertices = vertices.map(v => ({ ...v }));
  }

  setTransformation(transformObj) {
    this.activeTransform = transformObj;
    this.applyTransform();
  }

  applyTransform() {
    const orig = this.originalVertices;
    const t = this.activeTransform;
    const transformed = [];

    orig.forEach(v => {
      let xPrime = v.x;
      let yPrime = v.y;

      if (t.type === 'translation') {
        xPrime = v.x + (t.params.tx || 0);
        yPrime = v.y + (t.params.ty || 0);
      } else if (t.type === 'rotation') {
        const thetaRad = ((t.params.angle || 0) * Math.PI) / 180;
        const cx = t.params.cx || 0;
        const cy = t.params.cy || 0;
        const dx = v.x - cx;
        const dy = v.y - cy;
        xPrime = cx + dx * Math.cos(thetaRad) - dy * Math.sin(thetaRad);
        yPrime = cy + dx * Math.sin(thetaRad) + dy * Math.cos(thetaRad);
      } else if (t.type === 'reflection') {
        const axis = t.params.axis || 'y_axis';
        if (axis === 'x_axis') {
          xPrime = v.x;
          yPrime = -v.y;
        } else if (axis === 'y_axis') {
          xPrime = -v.x;
          yPrime = v.y;
        } else if (axis === 'diag_pos') { // y = x
          xPrime = v.y;
          yPrime = v.x;
        } else if (axis === 'diag_neg') { // y = -x
          xPrime = -v.y;
          yPrime = -v.x;
        } else if (axis === 'origin') {
          xPrime = -v.x;
          yPrime = -v.y;
        }
      } else if (t.type === 'homothety') {
        const k = t.params.k !== undefined ? t.params.k : 1.5;
        const cx = t.params.cx || 0;
        const cy = t.params.cy || 0;
        xPrime = cx + k * (v.x - cx);
        yPrime = cy + k * (v.y - cy);
      } else if (t.type === 'composition') {
        // T1: Traslación y luego T2: Rotación
        const tx = t.params.tx || 2;
        const ty = t.params.ty || 1;
        const angle = ((t.params.angle || 45) * Math.PI) / 180;
        const step1X = v.x + tx;
        const step1Y = v.y + ty;
        xPrime = step1X * Math.cos(angle) - step1Y * Math.sin(angle);
        yPrime = step1X * Math.sin(angle) + step1Y * Math.cos(angle);
      }

      transformed.push({
        label: `${v.label}'`,
        x: xPrime,
        y: yPrime
      });
    });

    this.transformedVertices = transformed;
    this.render();
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const s = this.scale;

    ctx.clearRect(0, 0, w, h);

    // Fondo
    ctx.fillStyle = '#0a0f1d';
    ctx.fillRect(0, 0, w, h);

    // Cuadrícula secundaria y primaria
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;

    for (let x = cx % s; x < w; x += s) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = cy % s; y < h; y += s) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Ejes cartesianos principales
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, cy);
    ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, h);
    ctx.stroke();

    // Ticks numéricos en ejes
    ctx.fillStyle = '#64748b';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';

    const maxUnitsX = Math.floor(w / (2 * s));
    const maxUnitsY = Math.floor(h / (2 * s));

    for (let i = -maxUnitsX; i <= maxUnitsX; i++) {
      if (i === 0) continue;
      const px = cx + i * s;
      ctx.fillText(i.toString(), px, cy + 14);
    }
    ctx.textAlign = 'right';
    for (let j = -maxUnitsY; j <= maxUnitsY; j++) {
      if (j === 0) continue;
      const py = cy - j * s;
      ctx.fillText(j.toString(), cx - 6, py + 4);
    }

    // Dibujar elementos de guía según la transformación activa
    this._drawTransformationGuides(ctx, cx, cy, s);

    // 1. Dibujar Figura Original (Azul cian)
    this._drawPolygon(ctx, cx, cy, s, this.originalVertices, 'rgba(56, 189, 248, 0.25)', '#38bdf8', false);

    // 2. Dibujar Figura Transformada (Ámbar / Dorado)
    this._drawPolygon(ctx, cx, cy, s, this.transformedVertices, 'rgba(251, 191, 36, 0.3)', '#fbbf24', true);
  }

  _drawTransformationGuides(ctx, cx, cy, s) {
    const t = this.activeTransform;
    const orig = this.originalVertices;
    const trans = this.transformedVertices;

    ctx.save();

    if (t.type === 'translation') {
      // Flechas conectoras de desplazamiento A -> A'
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.5;

      for (let i = 0; i < orig.length; i++) {
        const x1 = cx + orig[i].x * s;
        const y1 = cy - orig[i].y * s;
        const x2 = cx + trans[i].x * s;
        const y2 = cy - trans[i].y * s;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    } else if (t.type === 'rotation') {
      const rotCx = cx + (t.params.cx || 0) * s;
      const rotCy = cy - (t.params.cy || 0) * s;

      // Centro de giro
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(rotCx, rotCy, 5, 0, Math.PI * 2);
      ctx.fill();

      // Arcos concéntricos de rotación
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.setLineDash([2, 3]);
      for (let i = 0; i < orig.length; i++) {
        const rPix = Math.hypot((orig[i].x - (t.params.cx || 0)) * s, (orig[i].y - (t.params.cy || 0)) * s);
        ctx.beginPath();
        ctx.arc(rotCx, rotCy, rPix, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (t.type === 'reflection') {
      const axis = t.params.axis || 'y_axis';
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();

      if (axis === 'x_axis') {
        ctx.moveTo(0, cy);
        ctx.lineTo(this.canvas.width, cy);
      } else if (axis === 'y_axis') {
        ctx.moveTo(cx, 0);
        ctx.lineTo(cx, this.canvas.height);
      } else if (axis === 'diag_pos') { // y = x
        ctx.moveTo(cx - 300, cy + 300);
        ctx.lineTo(cx + 300, cy - 300);
      } else if (axis === 'diag_neg') { // y = -x
        ctx.moveTo(cx - 300, cy - 300);
        ctx.lineTo(cx + 300, cy + 300);
      } else if (axis === 'origin') {
        ctx.fillStyle = '#a855f7';
        ctx.arc(cx, cy, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.stroke();
    } else if (t.type === 'homothety') {
      const homCx = cx + (t.params.cx || 0) * s;
      const homCy = cy - (t.params.cy || 0) * s;

      // Centro de homotecia O
      ctx.fillStyle = '#10b981';
      ctx.beginPath();
      ctx.arc(homCx, homCy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText('Centro O', homCx + 8, homCy - 4);

      // Rayos de proyección que parten de O y pasan por los vértices
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
      ctx.setLineDash([3, 3]);
      for (let i = 0; i < orig.length; i++) {
        const x2 = cx + trans[i].x * s;
        const y2 = cy - trans[i].y * s;
        ctx.beginPath();
        ctx.moveTo(homCx, homCy);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  _drawPolygon(ctx, cx, cy, s, vertices, fillColor, strokeColor, isTransformed) {
    if (vertices.length < 3) return;

    ctx.beginPath();
    vertices.forEach((v, idx) => {
      const px = cx + v.x * s;
      const py = cy - v.y * s;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();

    ctx.fillStyle = fillColor;
    ctx.fill();

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = isTransformed ? 2.5 : 2;
    ctx.stroke();

    // Dibujar vértices individuales con sus etiquetas
    vertices.forEach(v => {
      const px = cx + v.x * s;
      const py = cy - v.y * s;

      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px sans-serif';
      ctx.fillText(`${v.label} (${v.x.toFixed(1)}, ${v.y.toFixed(1)})`, px + 8, py - 6);
    });
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = CartesianCanvas;
}
