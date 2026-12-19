/*
 * Interfaz, animación y dibujo Canvas del simulador de óptica geométrica.
 * Depende de data.js y physics.js (scripts clásicos, sin módulos).
 */
(function () {
  'use strict';

  const DATA = window.OPTICS_DATA;
  const PHYS = window.OpticsPhysics;

  if (!DATA || !PHYS) {
    console.error('No se pudieron cargar los datos o el motor de física.');
    return;
  }

  const LIMITS = DATA.limits;
  const ELEMENTS = DATA.elements;

  const $ = (id) => document.getElementById(id);

  const dom = {
    stage: $('stage'),
    scene: $('scene'),
    statusPill: $('statusPill'),
    statusText: $('statusText'),
    stageHint: $('stageHint'),
    btnRayType: $('btnRayType'),
    btnReset: $('btnReset'),
    btnDefaults: $('btnDefaults'),
    rayTypeLabel: $('rayTypeLabel'),
    incValue: $('incValue'),
    refrValue: $('refrValue'),
    elementOut: $('elementOut'),
    focal: $('focal'),
    object: $('object'),
    objH: $('objH'),
    n1: $('n1'),
    n2: $('n2'),
    incAngle: $('incAngle'),
    focalOut: $('focalOut'),
    objectOut: $('objectOut'),
    objHOut: $('objHOut'),
    n1Out: $('n1Out'),
    n2Out: $('n2Out'),
    incAngleOut: $('incAngleOut'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    ctrlFocal: $('ctrlFocal'),
    ctrlObject: $('ctrlObject'),
    ctrlObjectH: $('ctrlObjectH'),
    ctrlIndex1: $('ctrlIndex1'),
    ctrlIndex2: $('ctrlIndex2'),
    ctrlAngle: $('ctrlAngle'),
    mImageDist: $('mImageDist'),
    mImageSize: $('mImageSize'),
    mMagnif: $('mMagnif'),
    mImageType: $('mImageType'),
    mAngleR: $('mAngleR'),
    mCritical: $('mCritical'),
    explainText: $('explainText'),
    equationMain: $('equationMain'),
    equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    element: 'plane-mirror',
    focal: LIMITS.focal.default,
    object: LIMITS.object.default,
    objH: LIMITS.objH.default,
    n1: LIMITS.n1.default,
    n2: LIMITS.n2.default,
    angleDeg: LIMITS.angle.default
  };

  const sim = {
    t: 0,
    started: false,
    paused: false,
    rayMode: 'single' // 'single' | 'multiple'
  };

  let animationHandle=null;
  function scheduleFrame() {
    if(animationHandle==null && !document.hidden)animationHandle=window.requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {if(animationHandle!=null)cancelAnimationFrame(animationHandle);animationHandle=null;lastFrameTime=null;}
    else {lastFrameTime=null;sceneDirty=true;uiDirty=true;scheduleFrame();}
  });
  window.addEventListener('pagehide',()=>{if(animationHandle!=null)cancelAnimationFrame(animationHandle);animationHandle=null;lastFrameTime=null;});
  window.addEventListener('pageshow',()=>{sceneDirty=true;uiDirty=true;scheduleFrame();});
  let sceneDirty = true;
  let uiDirty = true;
  let lastFrameTime = null;
  let lastUiTime = 0;
  let lastStatusText = '';
  let lastStatusTone = '';
  let lastExplainSignature = '';
  let lastCalcSignature = '';

  const numberFormatters = {
    0: new Intl.NumberFormat('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    1: new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    2: new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  };

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function fmt(value, digits) {
    if (!Number.isFinite(Number(value))) return '—';
    return numberFormatters[digits == null ? 1 : digits].format(Number(value));
  }

  const f0 = (value) => fmt(value, 0);
  const f1 = (value) => fmt(value, 1);
  const f2 = (value) => fmt(value, 2);

  function setText(element, text) {
    if (element && element.textContent !== text) element.textContent = text;
  }

  function resetSim() {
    sim.t = 0;
    sim.started = false;
    sim.paused = false;
    markDirty();
  }

  function markDirty() {
    sceneDirty = true; scheduleFrame();
    uiDirty = true;
  }

  function currentAnalysis() {
    const el = ELEMENTS.find((e) => e.id === params.element) || ELEMENTS[0];
    const f=el.f==null?null:Math.sign(el.f)*Math.abs(params.focal);
    return {
      element: el,
      image: PHYS.analyzeImage({ f, u: params.object, h: params.objH }),
      refraction: PHYS.analyzeRefraction({
        n1: params.n1,
        n2: params.n2,
        theta1: params.angleDeg
      })
    };
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    {
      key: 'focal',
      input: dom.focal,
      output: dom.focalOut,
      limit: LIMITS.focal,
      valueText: () => `${f1(params.focal)} cm`,
      ariaText: () => `distancia focal ${f1(params.focal)} centímetros`
    },
    {
      key: 'object',
      input: dom.object,
      output: dom.objectOut,
      limit: LIMITS.object,
      valueText: () => `${f1(params.object)} cm`,
      ariaText: () => `posición del objeto ${f1(params.object)} centímetros`
    },
    {
      key: 'objH',
      input: dom.objH,
      output: dom.objHOut,
      limit: LIMITS.objH,
      valueText: () => `${f1(params.objH)} cm`,
      ariaText: () => `tamaño del objeto ${f1(params.objH)} centímetros`
    },
    {
      key: 'n1',
      input: dom.n1,
      output: dom.n1Out,
      limit: LIMITS.n1,
      valueText: () => f2(params.n1),
      ariaText: () => `índice refractivo ${f2(params.n1)}`
    },
    {
      key: 'n2',
      input: dom.n2,
      output: dom.n2Out,
      limit: LIMITS.n2,
      valueText: () => f2(params.n2),
      ariaText: () => `índice refractivo ${f2(params.n2)}`
    },
    {
      key: 'angleDeg',
      input: dom.incAngle,
      output: dom.incAngleOut,
      limit: LIMITS.angle,
      valueText: () => `${f0(params.angleDeg)}°`,
      ariaText: () => `ángulo de incidencia ${f0(params.angleDeg)} grados`
    }
  ];

  function syncSliders() {
    sliderSpecs.forEach((spec) => {
      const value = params[spec.key];
      spec.input.value = String(value);
      spec.input.min = String(spec.limit.min);
      spec.input.max = String(spec.limit.max);
      spec.input.step = String(spec.limit.step);
      spec.input.setAttribute('aria-valuetext', spec.ariaText());
      spec.output.textContent = spec.valueText();

      const percent = ((value - spec.limit.min) / (spec.limit.max - spec.limit.min)) * 100;
      spec.input.style.setProperty('--pct', `${percent.toFixed(2)}%`);
    });
  }

  function applyParamChange(key, rawValue) {
    let value = Number(rawValue);
    if (key === 'focal') {
      params.focal = clamp(value, LIMITS.focal.min, LIMITS.focal.max);
    } else if (key === 'object') {
      params.object = clamp(value, LIMITS.object.min, LIMITS.object.max);
    } else if (key === 'objH') {
      params.objH = clamp(value, LIMITS.objH.min, LIMITS.objH.max);
    } else if (key === 'n1') {
      params.n1 = clamp(value, LIMITS.n1.min, LIMITS.n1.max);
    } else if (key === 'n2') {
      params.n2 = clamp(value, LIMITS.n2.min, LIMITS.n2.max);
    } else if (key === 'angleDeg') {
      params.angleDeg = clamp(value, LIMITS.angle.min, LIMITS.angle.max);
    }
    syncSliders();
    markDirty();
  }

  function setupSliders() {
    sliderSpecs.forEach((spec) => {
      spec.input.addEventListener('input', () => {
        applyParamChange(spec.key, spec.input.value);
      });
    });
    syncSliders();
  }

  function setElementVisibility(element) {
    const isMirror = element.type === 'mirror';
    const isLens = element.type === 'lens';
    const isInterface = element.type === 'interface';

    dom.ctrlFocal.style.display = isMirror || isLens ? '' : 'none';
    dom.ctrlObject.style.display = isMirror || isLens ? '' : 'none';
    dom.ctrlObjectH.style.display = isMirror || isLens ? '' : 'none';
    dom.ctrlIndex1.style.display = isInterface ? '' : 'none';
    dom.ctrlIndex2.style.display = isInterface ? '' : 'none';
    dom.ctrlAngle.style.display = isInterface ? '' : 'none';
  }

  function renderPresets() {
    dom.presetList.innerHTML = DATA.presets.map((preset) => (
      `<button type="button" class="preset" data-preset="${preset.id}" title="${preset.title}">${preset.label}</button>`
    )).join('');

    dom.presetList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-preset]');
      if (!button) return;
      const preset = DATA.presets.find((item) => item.id === button.dataset.preset);
      if (!preset) return;

      params.element = preset.element;
      params.focal = preset.focal;
      params.object = preset.object;
      params.objH = preset.objH;
      params.n1 = preset.n1;
      params.n2 = preset.n2;
      params.angleDeg = preset.angle;

      const el = ELEMENTS.find((e) => e.id === params.element) || ELEMENTS[0];
      dom.elementOut.textContent = el.label;
      setElementVisibility(el);
      syncSliders();
      markDirty();
    });
  }

  function renderTheory() {
    dom.theoryList.innerHTML = DATA.theory.map((item, index) => (
      `<details class="theory-item"${index === 0 ? ' open' : ''}>` +
        `<summary>${item.title}</summary>` +
        `<div class="theory-body">${item.body}</div>` +
      '</details>'
    )).join('');
  }

  function bindElementButtons() {
    const buttons = document.querySelectorAll('.elem-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        const id = btn.dataset.type;
        const el = ELEMENTS.find((e) => e.id === id) || ELEMENTS[0];
        params.element = id;
        dom.elementOut.textContent = el.label;
        setElementVisibility(el);
        markDirty();
      });
    });
  }

  function resetToDefaults() {
    params.element = ELEMENTS[0].id;
    params.focal = LIMITS.focal.default;
    params.object = LIMITS.object.default;
    params.objH = LIMITS.objH.default;
    params.n1 = LIMITS.n1.default;
    params.n2 = LIMITS.n2.default;
    params.angleDeg = LIMITS.angle.default;

    const el = ELEMENTS[0];
    dom.elementOut.textContent = el.label;
    setElementVisibility(el);
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Estado y textos
     --------------------------------------------------------- */

  const STATUS = {
    ready: { text: 'Listo · trazar rayos', tone: 'ready' },
    moving: { text: 'Trazando rayos', tone: 'moving' },
    paused: { text: 'En pausa', tone: 'paused' }
  };

  function viewKey() {
    if (sim.paused) return 'paused';
    if (!sim.started) return 'ready';
    return 'moving';
  }

  function updateStatus(key) {
    const status = STATUS[key] || STATUS.ready;
    if (status.text === lastStatusText && status.tone === lastStatusTone) return;
    dom.statusPill.dataset.tone = status.tone;
    dom.statusText.textContent = status.text;
    lastStatusText = status.text;
    lastStatusTone = status.tone;
  }

  function hintFor(key, analysis) {
    const info = analysis.image;
    const ref = analysis.refraction;

    switch (key) {
      case 'ready':
        return `Seleccionado: ${analysis.element.label}. Ajusta parámetros y observa los rayos principales.`;
      case 'moving': {
        if (analysis.element.type === 'interface') {
          const thetaR = ref.theta2 == null ? 'reflexión total' : `${f1(ref.theta2)}°`;
          return `Ángulo de incidencia ${f1(params.angleDeg)}°, refractado ${thetaR}. ${ref.totalInternal ? 'Reflexión total interna.' : ''}`;
        }
        const v = info.type === 'real' ? `real, a ${f2(Math.abs(info.v))} cm` : `virtual, a ${f2(Math.abs(info.v))} cm`;
        return `Imagen ${v}, aumento ${f2(Math.abs(info.M))}×, ${info.erect ? 'erecta' : 'invertida'}.`;
      }
      case 'paused':
        return 'Simulación en pausa. Los rayos permanecen congelados.';
      default:
        return 'Selecciona un elemento óptico y ajusta sus parámetros.';
    }
  }

  function buildExplanation(key, analysis) {
    const info = analysis.image;
    const ref = analysis.refraction;
    const el = analysis.element;

    switch (key) {
      case 'ready':
        return `<p>Elige un elemento óptico (espejo, lente o interfaz) y ajusta sus parámetros. Los rayos principales y la imagen se calcularán automáticamente.</p>`;
      case 'moving': {
        if (el.type === 'interface') {
          const tr = ref.totalInternal ? 'reflexión total interna (no hay rayo refractado)' : `sen θ₂ = (n₁/n₂)·sen θ₁ = ${f2(ref.ratio)}·sen(${f1(params.angleDeg)}°)`;
          return `<p>Luz pasando de medio n₁=${f2(params.n1)} a n₂=${f2(params.n2)}. Ángulo de incidencia ${f1(params.angleDeg)}°. ${tr}.</p>`;
        }
        const fStr = info.f == null ? '∞ (plano)' : `${f1(info.f)} cm`;
        return `<p>${el.label} con f = ${fStr}. Objeto a u = ${f1(params.object)} cm, altura h = ${f1(params.objH)} cm.</p>` +
          `<p>Imagen: ${info.type === 'real' ? 'real' : 'virtual'}, ${f2(Math.abs(info.M))}×, ${info.erect ? 'erecta' : 'invertida'}.</p>`;
      }
      case 'paused':
        return '<p>Trazado en pausa. Los rayos principales y la imagen permanecen visibles.</p>';
      default:
        return '<p>Analiza cómo los elementos ópticos modifican la trayectoria de los rayos de luz.</p>';
    }
  }

  function buildEquation(key, analysis) {
    const info = analysis.image;
    const ref = analysis.refraction;

    switch (key) {
      case 'ready':
        return { equation: '1/f = 1/u + 1/v', note: 'Ecuación del espejo/lente delgado.' };
      case 'moving': {
        if (analysis.element.type === 'interface') {
          return { equation: 'n₁·sen θ₁ = n₂·sen θ₂', note: 'Ley de Snell.' };
        }
        const vStr = info.type === 'real' ? `${f2(Math.abs(info.v))}` : `${f2(Math.abs(info.v))}`;
        return {
          equation: `1/v = 1/f - 1/u = ${f2(1 / info.f)} - ${f2(1 / params.object)}`,
          note: `v = ${vStr} cm · M = ${f2(info.M)}`
        };
      }
      case 'paused':
        return { equation: 'M = -v/u', note: 'Aumento del espejo/lente.' };
      default:
        return { equation: '1/f = 1/u + 1/v', note: '' };
    }
  }

  /* ---------------------------------------------------------
     Panel de resultados
     --------------------------------------------------------- */

  function updateMetrics(analysis) {
    const info = analysis.image;
    const ref = analysis.refraction;

    if (analysis.element.type === 'interface') {
      setText(dom.mImageDist, '—');
      setText(dom.mImageSize, '—');
      setText(dom.mMagnif, '—');
      setText(dom.mImageType, '—');
      setText(dom.mAngleR, ref.theta2 == null ? 'TIR' : f1(ref.theta2));
      setText(dom.mCritical, ref.hasCritical ? f1(ref.criticalAngle) : '—');
    } else {
      setText(dom.mImageDist, info.type === 'at-infinity' ? '∞' : f2(Math.abs(info.v)));
      setText(dom.mImageSize, f2(info.hImage));
      setText(dom.mMagnif, f2(Math.abs(info.M)));
      setText(dom.mImageType, info.type.charAt(0).toUpperCase() + info.type.slice(1));
      setText(dom.mAngleR, '—');
      setText(dom.mCritical, '—');
    }
  }

  function updateReadouts() {
    setText(dom.incValue, f1(params.angleDeg));
    const ref = currentAnalysis().refraction;
    setText(dom.refrValue, ref.theta2 == null ? 'TIR' : f1(ref.theta2));
  }

  function updateButtons() {
    // No hay botón de play complejo en óptica, solo reinicio
  }

  /* ---------------------------------------------------------
     Dibujo Canvas
     --------------------------------------------------------- */

  const ctx = dom.scene.getContext('2d');

  function getLayout() {
    const compact=dom.stage.clientWidth<620,w=compact?520:840,h=compact?380:460;
    const analysis=currentAnalysis(),info=analysis.image;
    if(analysis.element.type==='interface')return {compact,w,h,cx:w/2,cy:h/2,scale:4};
    const imageX=analysis.element.type==='mirror'?-info.v:info.v;
    const focal=Math.abs(info.f||0);
    const left=Math.max(info.u,focal,Number.isFinite(imageX)?-imageX:0)+10;
    const right=Math.max(10,focal,Number.isFinite(imageX)?imageX:0)+10;
    const maxH=Math.max(info.h,Number.isFinite(info.hImage)?info.hImage:0,10);
    const scale=Math.min((w-80)/(left+right),(h-100)/(2*maxH));
    return {compact,w,h,cx:40+left*scale,cy:h/2,scale};
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, dom.scene.width, dom.scene.height);
  }

  function drawAxis(layout) {
    ctx.save();
    ctx.strokeStyle = '#dbe7ee';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, layout.cy);
    ctx.lineTo(layout.w - 40, layout.cy);
    ctx.stroke();

    // Flecha eje x
    ctx.beginPath();
    ctx.moveTo(layout.w - 50, layout.cy - 5);
    ctx.lineTo(layout.w - 40, layout.cy);
    ctx.lineTo(layout.w - 50, layout.cy + 5);
    ctx.fillStyle = '#8ab9b4';
    ctx.fill();

    ctx.fillStyle = '#5f7a8c';
    ctx.font = `${layout.fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Eje óptico', layout.w / 2, layout.cy + 20);
    ctx.restore();
  }

  function drawElement(layout, info) {
    const el = info.element;
    const cx = layout.cx;
    const cy = layout.cy;
    const scale = layout.scale;

    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#0f766e';
    ctx.fillStyle = 'rgba(15, 118, 110, 0.15)';

    if (el.type === 'mirror') {
      // Espejo: línea vertical con flechas en los extremos
      const h = layout.scale * 40;
      ctx.beginPath();
      if(info.image.f==null){ctx.moveTo(cx,cy-h);ctx.lineTo(cx,cy+h);}
      else {const bend=info.image.f>0?16:-16;ctx.moveTo(cx-bend,cy-h);ctx.quadraticCurveTo(cx+bend,cy,cx-bend,cy+h);}
      ctx.stroke();

      // Flechas indicando lado reflectante (izquierda)
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - h + 20);
      ctx.lineTo(cx, cy - h);
      ctx.lineTo(cx - 10, cy - h - 20);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + h - 20);
      ctx.lineTo(cx, cy + h);
      ctx.lineTo(cx - 10, cy + h + 20);
      ctx.stroke();

      // Etiqueta f
      if (info.image.f != null) {
        const fX = cx - info.image.f * scale;
        ctx.fillStyle = '#0f766e';
        ctx.font = `${layout.fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('F', fX, cy - 10);
      }
    } else if (el.type === 'lens') {
      // Lente: forma de lente (óvalo vertical)
      const h = layout.scale * 30;
      const w = layout.scale * 4;
      ctx.beginPath();
      if(info.image.f>0)ctx.ellipse(cx,cy,w,h,0,0,Math.PI*2);
      else {
        ctx.moveTo(cx-w,cy-h);ctx.quadraticCurveTo(cx+w*.3,cy,cx-w,cy+h);
        ctx.lineTo(cx+w,cy+h);ctx.quadraticCurveTo(cx-w*.3,cy,cx+w,cy-h);ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();

      // Etiquetas f
      if (info.image.f != null) {
        const fX1 = cx + info.image.f * scale;
        const fX2 = cx - info.image.f * scale;
        ctx.fillStyle = '#0f766e';
        ctx.font = `${layout.fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('F', fX1, cy - 10);
        ctx.fillText('F', fX2, cy - 10);
      }
    } else if (el.type === 'interface') {
      // Interfaz: línea vertical
      const h = layout.scale * 40;
      ctx.beginPath();
      ctx.moveTo(cx, cy - h);
      ctx.lineTo(cx, cy + h);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawObject(layout, info) {
    const objX = layout.cx - info.image.u * layout.scale;
    const objY = layout.cy - info.image.h * layout.scale;

    ctx.save();
    ctx.fillStyle = '#d97706';
    ctx.strokeStyle = '#a95500';
    ctx.lineWidth = 2;
    ctx.fillRect(objX - 4, objY, 8, info.image.h * layout.scale);
    ctx.strokeRect(objX - 4, objY, 8, info.image.h * layout.scale);

    // Etiqueta objeto
    ctx.fillStyle = '#a95500';
    ctx.font = `${layout.fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Objeto', objX, objY - 6);
    ctx.restore();

    return { x: objX, y: objY, h: info.image.h * layout.scale };
  }

  function drawImage(layout, info) {
    const imgInfo = info.image;
    const cx = layout.cx;
    const scale = layout.scale;

    if (imgInfo.type === 'at-infinity') return null;

    const vX = cx + imgInfo.v * layout.scale; // positivo a la derecha para lentes, espejo cóncavo real a la izquierda
    // Para espejos, v positivo significa delante del espejo (izquierda)
    const actualVX = info.element.type === 'mirror' ? cx - imgInfo.v * layout.scale : cx + imgInfo.v * layout.scale;
    const imgY = layout.cy - (imgInfo.erect ? imgInfo.hImage : -imgInfo.hImage) * layout.scale;

    ctx.save();
    ctx.fillStyle = imgInfo.type === 'real' ? '#e11d48' : '#7c3aed';
    ctx.strokeStyle = imgInfo.type === 'real' ? '#be123c' : '#6d28d9';
    ctx.lineWidth = 2;
    ctx.setLineDash(imgInfo.type === 'virtual' ? [5, 5] : []);
    ctx.fillRect(actualVX-4,Math.min(layout.cy,imgY),8,Math.abs(imgY-layout.cy));
    ctx.strokeRect(actualVX-4,Math.min(layout.cy,imgY),8,Math.abs(imgY-layout.cy));
    ctx.setLineDash([]);

    ctx.fillStyle = imgInfo.type === 'real' ? '#be123c' : '#6d28d9';
    ctx.font = `${layout.fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('Imagen', actualVX, imgY - 6);
    ctx.restore();

    return { x: actualVX, y: imgY, h: imgInfo.hImage * layout.scale, erect: imgInfo.erect };
  }

  function drawRays(layout, analysis, objPos, imgPos) {
    const info = analysis.image;
    const el = analysis.element;
    const scale = layout.scale;
    const cx = layout.cx;
    const cy = layout.cy;

    if (el.type === 'interface') {
      // Dibujar rayo de incidencia y refracción en interfaz
      const theta1 = analysis.refraction.theta1Rad;
      const theta2 = analysis.refraction.theta2Rad;

      const length=Math.min(layout.w,layout.h)*.38;
      ctx.save();ctx.lineWidth=2.5;ctx.strokeStyle='#e11d48';
      ctx.beginPath();ctx.moveTo(cx-length*Math.cos(theta1),cy-length*Math.sin(theta1));ctx.lineTo(cx,cy);ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx,cy);
      if(!analysis.refraction.totalInternal&&theta2!=null)ctx.lineTo(cx+length*Math.cos(theta2),cy+length*Math.sin(theta2));
      else ctx.lineTo(cx-length*Math.cos(theta1),cy+length*Math.sin(theta1));
      ctx.stroke();
      // Angles are measured from the normal to the vertical interface: a horizontal line.
      ctx.setLineDash([4,4]);ctx.strokeStyle='#64748b';ctx.beginPath();ctx.moveTo(cx-length,cy);ctx.lineTo(cx+length,cy);ctx.stroke();
      ctx.setLineDash([]);ctx.fillStyle='#334155';ctx.font=layout.fontSize+'px sans-serif';ctx.fillText('Normal',cx+20,cy-10);
      ctx.restore();
      return;
    }

    // Para espejos y lentes: dibujar rayos principales
    const rays = PHYS.principalRays(info, el.type, cx, scale);

    ctx.save();
    ctx.lineWidth = 2.5;
    let incidentCount=0;
    rays.forEach((ray) => {
      if(ray.type==='incident')incidentCount++;
      if(sim.rayMode==='single'&&incidentCount>1)return;
      if (ray.type === 'incident') {
        ctx.strokeStyle = '#e11d48';
      } else if (ray.type === 'refracted' || ray.type === 'reflected') {
        ctx.strokeStyle = '#0f766e';
      } else if (ray.type === 'virtual') {
        ctx.strokeStyle = '#7c3aed';
        ctx.setLineDash([5, 5]);
      } else {
        ctx.strokeStyle = '#6b7280';
      }
      ctx.beginPath();
      ctx.moveTo(ray.from.x,cy-ray.from.y);
      ctx.lineTo(ray.to.x,cy-ray.to.y);
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // Puntos de los extremos
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.arc(objPos.x, objPos.y, 3, 0, Math.PI * 2);
    ctx.fill();

    if (imgPos) {
      ctx.fillStyle = imgPos.erect ? '#d97706' : '#be123c';
      ctx.beginPath();
      ctx.arc(imgPos.x, imgPos.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderScene() {
    if (!dom.scene) return;

    const layout = getLayout();
    layout.fs=Math.max(layout.fs||12,16*layout.w/Math.max(1,dom.stage.clientWidth));
    layout.fontSize=13*layout.w/Math.max(1,dom.stage.clientWidth);
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    const cssW=dom.stage.clientWidth || layout.w;
    const cssH=cssW*layout.h/layout.w;
    // CSS height must not depend on the backing buffer: prevents DPR/ResizeObserver growth.
    dom.scene.style.height=cssH+'px';
    const pixelW=Math.max(1,Math.round(cssW*dpr)),pixelH=Math.max(1,Math.round(cssH*dpr));
    if(dom.scene.width!==pixelW || dom.scene.height!==pixelH) {
      dom.scene.width=pixelW;dom.scene.height=pixelH;
    }
    ctx.setTransform(pixelW/layout.w,0,0,pixelH/layout.h,0,0);

    clearCanvas();
    const analysis = currentAnalysis();
    dom.btnRayType.disabled=analysis.element.type==='interface';
    dom.btnRayType.title=analysis.element.type==='interface'?'La interfaz muestra el rayo incidente y el transmitido o reflejado':'Alternar uno o dos rayos principales';
    drawAxis(layout);
    drawElement(layout, analysis);
    const objPos=analysis.element.type==='interface'?null:drawObject(layout,analysis);
    const imgPos=analysis.element.type==='interface'?null:drawImage(layout,analysis);
    drawRays(layout,analysis,objPos,imgPos);
  }

  /* ---------------------------------------------------------
     Animación
     --------------------------------------------------------- */

  function frame(now) {
    animationHandle=null;
    if(document.hidden){lastFrameTime=null;return;}
    if (lastFrameTime == null) lastFrameTime = now;
    let dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    dt = clamp(dt, 0, 0.05);

    if (sceneDirty) {
      renderScene();
      sceneDirty = false;
    }

    if (uiDirty && now - lastUiTime >= 50) {
      updateUI(false);
      lastUiTime = now;
    }

    if(sceneDirty || uiDirty || (sim.started && !sim.paused && !sim.finished))scheduleFrame();
  }

  function setupResizeHandling() {
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => {
        sceneDirty = true; scheduleFrame();
        uiDirty = true;
      });
      observer.observe(dom.stage);
    } else {
      window.addEventListener('resize', () => {
        sceneDirty = true; scheduleFrame();
        uiDirty = true;
      });
    }
  }

  /* ---------------------------------------------------------
     Acciones
     --------------------------------------------------------- */

  function handlePlay() {
    // En óptica no hay animación continua, pero mantenemos el botón para consistencia
    sim.started = !sim.started;
    markDirty();
  }

  function handleReset() {
    resetSim();
  }

  function bindActions() {
    dom.btnRayType.addEventListener('click', () => {
      sim.rayMode = sim.rayMode === 'single' ? 'multiple' : 'single';
      dom.btnRayType.setAttribute('aria-pressed', sim.rayMode === 'multiple');
      dom.rayTypeLabel.textContent = sim.rayMode === 'single' ? 'Rayo único' : 'Múltiples rayos';
      markDirty();
    });
    dom.btnReset.addEventListener('click', handleReset);
    dom.btnDefaults.addEventListener('click', resetToDefaults);
  }

  /* ---------------------------------------------------------
     UI
     --------------------------------------------------------- */

  function updateUI(force) {
    const analysis = currentAnalysis();
    const info = analysis.image;
    const key = viewKey();

    updateStatus(key);
    setText(dom.stageHint, hintFor(key, analysis));
    updateMetrics(analysis);
    updateReadouts();
    updateButtons();

    const explainSignature = [
      key,
      params.element,
      params.focal,
      params.object,
      params.objH,
      params.n1,
      params.n2,
      params.angleDeg
    ].join('|');

    if (force || explainSignature !== lastExplainSignature) {
      dom.explainText.innerHTML = buildExplanation(key, analysis);
      const equation = buildEquation(key, analysis);
      dom.equationMain.innerHTML = equation.equation;
      setText(dom.equationNote, equation.note);
      lastExplainSignature = explainSignature;
    }

    const calcSignature = [
      key,
      params.element,
      params.focal,
      params.object,
      params.objH,
      params.n1,
      params.n2,
      params.angleDeg,
      info.v,
      info.M,
      info.hImage,
      info.type
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(analysis);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  function buildCalcRows(analysis) {
    const info = analysis.image;
    const ref = analysis.refraction;
    const el = analysis.element;

    const rows = [];

    if (el.type === 'interface') {
      rows.push({
        name: 'Índice n₁',
        formula: 'n₁ (dado)',
        result: `${f2(params.n1)}`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Índice n₂',
        formula: 'n₂ (dado)',
        result: `${f2(params.n2)}`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Ángulo de incidencia',
        formula: 'θ₁ (dado)',
        result: `${f1(params.angleDeg)}°`,
        className: 'is-neutral'
      });
      if (ref.totalInternal) {
        rows.push({
          name: 'Ángulo de refracción',
          formula: 'sen θ₂ > 1',
          result: 'Reflexión total',
          className: 'is-warning'
        });
      } else {
        rows.push({
          name: 'Ángulo de refracción',
          formula: 'sen θ₂ = (n₁/n₂)·sen θ₁',
          result: ref.theta2 == null ? '—' : `${f1(ref.theta2)}°`,
          className: 'is-positive'
        });
      }
      if (ref.hasCritical) {
        rows.push({
          name: 'Ángulo crítico',
          formula: 'sen θc = n₂/n₁',
          result: `${f1(ref.criticalAngle)}°`,
          className: 'is-neutral'
        });
      }
    } else {
      rows.push({
        name: 'Distancia focal',
        formula: 'f (dado)',
        result: info.f == null ? '∞ (plano)' : `${f1(info.f)} cm`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Distancia objeto',
        formula: 'u (dado)',
        result: `${f1(params.object)} cm`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Distancia imagen',
        formula: '1/v = 1/f - 1/u',
        result: info.type === 'at-infinity' ? '∞' : `${f2(Math.abs(info.v))} cm`,
        className: info.type === 'real' ? 'is-positive' : 'is-neutral'
      });
      rows.push({
        name: 'Aumento',
        formula: 'M = -v/u',
        result: `${f2(Math.abs(info.M))}×`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Tamaño imagen',
        formula: "h' = |M|·h",
        result: `${f2(info.hImage)} cm`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Tipo de imagen',
        formula: 'v > 0: real · v < 0: virtual',
        result: info.type.charAt(0).toUpperCase() + info.type.slice(1),
        className: info.type === 'real' ? 'is-positive' : 'is-neutral'
      });
      rows.push({
        name: 'Orientación',
        formula: 'M > 0: erecta · M < 0: invertida',
        result: info.erect ? 'Erecta' : 'Invertida',
        className: 'is-neutral'
      });
    }

    return rows.map((row, index) => (
      `<li class="calc-item ${row.className || ''}">` +
        `<span class="calc-index">${index + 1}</span>` +
        '<div class="calc-body">' +
          '<div class="calc-top">' +
            `<span class="calc-name">${row.name}</span>` +
            `<span class="calc-result">${row.result}</span>` +
          '</div>' +
          `<p class="calc-formula">${row.formula}</p>` +
        '</div>' +
      '</li>'
    )).join('');
  }

  /* ---------------------------------------------------------
     Inicio
     --------------------------------------------------------- */

  function init() {
    renderPresets();
    renderTheory();
    setupSliders();
    bindElementButtons();
    bindActions();
    setupResizeHandling();
    const el = ELEMENTS.find((e) => e.id === params.element) || ELEMENTS[0];
    setElementVisibility(el);
    updateUI(true);
    renderScene();
    if(sceneDirty || uiDirty || (sim.started && !sim.paused && !sim.finished))scheduleFrame();
  }

  init();
})();
