/*
 * Interfaz y animación del simulador de estática y equilibrio.
 * Depende de data.js y physics.js.
 */
(function () {
  'use strict';let lastExplainSig='',lastCalcSig='',lastStatusText='',lastStatusTone='',lastUiTime=0;

  const DATA = window.ESTADICA_DATA;
  const PHYS = window.EstaticaPhysics;

  if (!DATA || !PHYS) {
    console.error('No se pudieron cargar los datos o el motor de física.');
    return;
  }

  const LIMITS = DATA.limits;

  const $ = (id) => document.getElementById(id);

  const dom = {
 stage: $('stage'),
    container: document.getElementById('canvas-container'),
    scene: $('scene'),
    statusPill: $('statusPill'),
    statusText: $('statusText'),
    stageHint: $('stageHint'),
    btnReset: $('btnReset'),
    btnDefaults: $('btnDefaults'),
    btnLimpiar: $('btnEquilibrio'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    v1x: $('v1x'), v1y: $('v1y'), xPos: $('xPos'), yPos: $('yPos'),
    v1xOut: $('v1xOut'), v1yOut: $('v1yOut'), xPosOut: $('xPosOut'), yPosOut: $('yPosOut'),
    mVx: $('mVx'), mVy: $('mVy'), mTau: $('mTau'), mEstado: $('mEstado'),
    mCMx: $('mCMx'), mCMy: $('mCMy'),
    explainText: $('explainText'), equationMain: $('equationMain'), equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    v1x: LIMITS.v1x.default,
    v1y: LIMITS.v1y.default,
    xPos: LIMITS.xPos.default,
    yPos: LIMITS.yPos.default
  };

  const sim = {
    dragging: false,
    draggingObj: null
  };

  let sceneDirty = true;
  let uiDirty = true;
  let lastFrameTime = null;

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
    markDirty();
  }

  function markDirty() {
    sceneDirty = true;
    uiDirty = true;
  }

  function currentAnalysis() {
    return PHYS.analyze([
      { x: params.xPos, y: params.yPos, fx: params.v1x, fy: params.v1y }
    ]);
  }

  const sliderSpecs = [
    { key: 'v1x', input: dom.v1x, output: dom.v1xOut, limit: LIMITS.v1x, valueText: () => f1(params.v1x) },
    { key: 'v1y', input: dom.v1y, output: dom.v1yOut, limit: LIMITS.v1y, valueText: () => f1(params.v1y) },
    { key: 'xPos', input: dom.xPos, output: dom.xPosOut, limit: LIMITS.xPos, valueText: () => f1(params.xPos) },
    { key: 'yPos', input: dom.yPos, output: dom.yPosOut, limit: LIMITS.yPos, valueText: () => f1(params.yPos) }
  ];

  function syncSliders() {
    sliderSpecs.forEach((spec) => {
      const value = params[spec.key];
      spec.input.value = String(value);
      spec.input.min = String(spec.limit.min);
      spec.input.max = String(spec.limit.max);
      spec.input.step = String(spec.limit.step);
      spec.output.textContent = spec.valueText();
      const percent = ((value - spec.limit.min) / (spec.limit.max - spec.limit.min)) * 100;
      spec.input.style.setProperty('--pct', `${percent.toFixed(2)}%`);
    });
  }

  function applyParamChange(key, rawValue) {
    params[key] = clamp(Number(rawValue), LIMITS[key].min, LIMITS[key].max);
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

  function renderPresets() {
    dom.presetList.innerHTML = DATA.presets.map((p) => (
      `<button type="button" class="preset" data-preset="${p.id}" title="${p.title}">${p.label}</button>`
    )).join('');
    dom.presetList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const p = DATA.presets.find((p) => p.id === btn.dataset.preset);
      if (!p) return;
      params.v1x = p.v1x; params.v1y = p.v1y; params.xPos = p.xPos; params.yPos = p.yPos;
      syncSliders();
      markDirty();
    });
  }

  function renderTheory() {
    dom.theoryList.innerHTML = DATA.theory.map((item, i) => (
      `<details class="theory-item"${i === 0 ? ' open' : ''}>` +
      `<summary>${item.title}</summary><div class="theory-body">${item.body}</div></details>`
    )).join('');
  }

  function resetToDefaults() {
    params.v1x = LIMITS.v1x.default;
    params.v1y = LIMITS.v1y.default;
    params.xPos = LIMITS.xPos.default;
    params.yPos = LIMITS.yPos.default;
    syncSliders();
    markDirty();
  }

  const ctx = dom.scene.getContext('2d');

  function getLayout() {
    const stageWidth = dom.stage ? dom.stage.clientWidth : 740;
    const compact = stageWidth > 0 && stageWidth < 620;
    return {
      compact,
      w: compact ? 520 : 740,
      h: compact ? 380 : 420,
      cx: compact ? 260 : 370,
      cy: compact ? 200 : 260,
      scale: compact ? 40 : 50,
      fs: compact ? 13 : 15
    };
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, dom.scene.width, dom.scene.height);
  }

  function drawAxes(layout) {
    ctx.save();
    ctx.strokeStyle = '#dbe7ee';
    ctx.lineWidth = 1;
    ctx.beginPath();
    const maxX = 5;
    const maxY = 5;
    for (let x = -5; x <= 5; x++) {
      const px = layout.cx + x * layout.scale;
      ctx.moveTo(px, layout.cy - layout.scale * 10);
      ctx.lineTo(px, layout.cy + layout.scale * 10);
    }
    for (let y = -5; y <= 5; y++) {
      const py = layout.cy - y * layout.scale;
      ctx.moveTo(layout.cx - layout.scale * 10, py);
      ctx.lineTo(layout.cx + layout.scale * 10, py);
    }
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#8ab9b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(layout.cx, layout.cy - layout.scale * 10);
    ctx.lineTo(layout.cx, layout.cy + layout.scale * 10);
    ctx.moveTo(layout.cx - layout.scale * 10, layout.cy);
    ctx.lineTo(layout.cx + layout.scale * 10, layout.cy);
    ctx.stroke();

    ctx.fillStyle = '#5f7a8c';
    ctx.font = `${layout.fs || 14}px var(--font-sans)`;
    ctx.textAlign = 'center';
    ctx.fillText('x', layout.cx + layout.scale * 9, layout.cy + 14);
    ctx.fillText('y', layout.cx - 16, layout.cy - layout.scale * 10 - 8);

    for (let x = -5; x <= 5; x++) {
      if (x === 0) continue;
      const px = layout.cx + x * layout.scale;
      ctx.fillText(f0(x), px, layout.cy + 14);
    }
    for (let y = -5; y <= 5; y++) {
      if (y === 0) continue;
      const py = layout.cy - y * layout.scale;
      ctx.fillText(f0(y), layout.cx - 16, py + 4);
    }
    ctx.restore();
  }

  function drawVector(layout, x, y, vx, vy, color, label) {
    const px = layout.cx + x * layout.scale;
    const py = layout.cy - y * layout.scale;
    const scale = layout.scale * 0.4; // factor de escala para vectores

    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;

    const endX = px + vx * layout.scale * 0.8;
    const endY = py - vy * layout.scale * 0.8;

    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Flecha
    const angle = Math.atan2(-vy, vx);
    const arrowSize = layout.scale * 0.2;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - arrowSize * Math.cos(angle - 0.5), endY - arrowSize * Math.sin(angle - 0.5));
    ctx.lineTo(endX - arrowSize * Math.cos(angle + 0.5), endY - arrowSize * Math.sin(angle + 0.5));
    ctx.fill();

    // Etiqueta
    ctx.fillStyle = '#1e3a5a';
    ctx.font = `${layout.fs || 12}px var(--font-sans)`;
    ctx.textAlign = 'start';
    ctx.fillText(label, px + 5, py - 8);

    ctx.restore();
  }

  function renderScene() {
    if (!dom.scene) return;

    const layout = getLayout();
    const dpr = window.devicePixelRatio || 1;
    const cssW = dom.scene.clientWidth || layout.w;
    const cssH = dom.scene.clientHeight || layout.h;
    if (dom.scene.width !== cssW * dpr || dom.scene.height !== cssH * dpr) {
      dom.scene.width = cssW * dpr;
      dom.scene.height = cssH * dpr;
      ctx.scale(dpr, dpr);
    }

    clearCanvas();
    drawAxes(layout);

    // Dibujar vectores de fuerza
    drawVector(layout, params.xPos, params.yPos, params.v1x, params.v1y, '#0f766e', 'F₁');

    // Línea de acción para el vector
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    const lineLen = 3 * layout.scale;
    const angle = Math.atan2(-params.v1y, params.v1x);
    ctx.moveTo(layout.cx + params.xPos * layout.scale - Math.cos(angle) * layout.scale * 3,
               layout.cy - params.yPos * layout.scale + Math.sin(angle) * layout.scale * 3);
    ctx.lineTo(layout.cx + params.xPos * layout.scale + Math.cos(angle) * layout.scale * 3,
               layout.cy - params.yPos * layout.scale - Math.sin(angle) * layout.scale * 3);
    ctx.stroke();
    ctx.restore();

    // Dibujar información de fuerzas
    const info = PHYS.analyze([{ x: params.xPos, y: params.yPos, fx: params.v1x, fy: params.v1y }]);
  }

  function renderSceneWrap() {
    if (!dom.scene) return;
    const layout = getLayout();
    const dpr = window.devicePixelRatio || 1;
    const cssW = dom.scene.clientWidth || layout.w;
    const cssH = dom.scene.clientHeight || layout.h;
    if (dom.scene.width !== cssW * dpr || dom.scene.height !== cssH * dpr) {
      dom.scene.width = cssW * dpr;
      dom.scene.height = cssH * dpr;
      ctx.scale(dpr, dpr);
    }
    clearCanvas();
    const info = PHYS.analyze([{ x: params.xPos, y: params.yPos, fx: params.v1x, fy: params.v1y }]);
    drawAxes(layout);
    drawVector(layout, params.xPos, params.yPos, params.v1x, params.v1y, '#0f766e', 'F₁');

    // Dibujar línea de acción
    ctx.save();
    ctx.strokeStyle = 'rgba(15, 118, 110, 0.3)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const angle = Math.atan2(-params.v1y, params.v1x);
    ctx.beginPath();
    ctx.moveTo(layout.cx + params.xPos * layout.scale - Math.cos(angle) * layout.scale * 3,
               layout.cy - params.yPos * layout.scale + Math.sin(angle) * layout.scale * 3);
    ctx.lineTo(layout.cx + params.xPos * layout.scale + Math.cos(angle) * layout.scale * 3,
               layout.cy - params.yPos * layout.scale - Math.sin(angle) * layout.scale * 3);
    ctx.stroke();
    ctx.restore();

    // Punto de aplicación
    const px = layout.cx + params.xPos * layout.scale;
    const py = layout.cy - params.yPos * layout.scale;
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a95500';
    ctx.stroke();
    ctx.restore();

    // Etiqueta de posición
    ctx.fillStyle = '#1e3a5a';
    ctx.font = `${layout.fs || 12}px var(--font-sans)`;
    ctx.textAlign = 'start';
    ctx.fillText(`P(${f1(params.xPos)}, ${f1(params.yPos)})`, px + 8, py - 8);
    ctx.restore();

    // Texto de la fuerza
    ctx.save();
    ctx.fillStyle = '#0f766e';
    ctx.font = `${layout.fs || 12}px var(--font-sans)`;
    ctx.textAlign = 'end';
    ctx.fillText(`F₁(${f1(params.v1x)}, ${f1(params.v1y)})`, px - 8, py - 12);
    ctx.restore();
  }

  function frame(now) {
    if (lastFrameTime == null) lastFrameTime = now;
    let dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    dt = clamp(dt, 0, 0.05);

    if (sceneDirty) {
      renderSceneWrap();
      sceneDirty = false;
    }

    if (uiDirty && now - lastUiTime >= 50) {
      updateUI(false);
      lastUiTime = now;
    }

    window.requestAnimationFrame(frame);
  }

  function setupResizeHandling() {
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => {
        sceneDirty = true;
        uiDirty = true;
      });
      observer.observe(dom.stage);
    } else {
      window.addEventListener('resize', () => {
        sceneDirty = true;
        uiDirty = true;
      });
    }
  }

  function bindEvents() {
    dom.btnReset.addEventListener('click', resetSim);
    dom.btnDefaults.addEventListener('click', resetToDefaults);
    dom.btnLimpiar.addEventListener('click', () => {
      params.v1x = 0; params.v1y = 0; params.xPos = 0; params.yPos = 0;
      syncSliders();
      markDirty();
    });

    sliderSpecs.forEach((spec) => {
      spec.input.addEventListener('input', () => {
        applyParamChange(spec.key, spec.input.value);
      });
    });

    syncSliders();
  }

  function updateUI(force) {
    const info = PHYS.analyze([{ x: params.xPos, y: params.yPos, fx: params.v1x, fy: params.v1y }]);

    setText(dom.v1xOut, f1(params.v1x));
    setText(dom.v1yOut, f1(params.v1y));
    setText(dom.xPosOut, f1(params.xPos));
    setText(dom.yPosOut, f1(params.yPos));
    setText(dom.mVx, f1(params.v1x));
    setText(dom.mVy, f1(params.v1y));
    setText(dom.mTau, f2(info.sumTorque));
    setText(dom.mEstado, info.esEquilibrio ? 'Equilibrio' : 'No equilibrado');
    setText(dom.mCMx, f1(info.xPos));
    setText(dom.mCMy, f1(info.yPos));

    const explainSig = [params.v1x, params.v1y, params.xPos, params.yPos].join('|');
    if (force || explainSig !== lastExplainSig) {
      dom.explainText.innerHTML = buildExplanation(info);
      const eq = buildEquation(info);
      dom.equationMain.innerHTML = eq.equation;
      setText(dom.equationNote, eq.note);
      lastExplainSig = explainSig;
    }

    const calcSig = [params.v1x, params.v1y, params.xPos, params.yPos,
      info.sumFx, info.sumFy, info.sumTorque].join('|');

    if (force || calcSig !== lastCalcSig) {
      dom.calcList.innerHTML = buildCalcRows(info);
      lastCalcSig = calcSig;
    }
    uiDirty = false;
  }

  function viewKey() {
    return [params.v1x, params.v1y, params.xPos, params.yPos].join('|');
  }

  function updateStatus(key) {
    const status = STATUS[key] || STATUS.ready;
    if (status.text === lastStatusText && status.tone === lastStatusTone) return;
    dom.statusPill.dataset.tone = status.tone;
    dom.statusText.textContent = status.text;
    lastStatusText = status.text;
    lastStatusTone = status.tone;
  }

  const STATUS = {
    ready: { text: 'Listo · arrastra los vectores', tone: 'ready' },
    moving: { text: 'Ajustando fuerzas', tone: 'moving' }
  };

  function hintFor(key, info) {
    const v1x = f1(params.v1x);
    const v1y = f1(params.v1y);
    const x = f1(params.xPos);
    const y = f1(params.yPos);
    return `Vector en (${x}, ${y}) con fuerza (${v1x}, ${v1y}). Momento: ${f1(info.sumTorque)} N·m.`;
  }

  function buildExplanation(info) {
    const v1x = f1(params.v1x);
    const v1y = f1(params.v1y);
    const x = f1(params.xPos);
    const y = f1(params.yPos);
    const sumFx = f1(info.sumFx);
    const sumFy = f1(info.sumFy);
    const tau = f2(info.sumTorque);

    return `<p>Fuerza aplicada en (${x}, ${y}): F = (${v1x}, ${v1y}) N.</p>
    <p>Suma de fuerzas: ΣFx = ${sumFx} N, ΣFy = ${sumFy} N.</p>
    <p>Momento: τ = ${tau} N·m.</p>
    <p>${info.esEquilibrio ? 'El sistema está en equilibrio estático.' : 'El sistema NO está en equilibrio.'}</p>`;
  }

  function buildEquation(info) {
    return {
      equation: 'ΣF = 0 &nbsp;&nbsp;·&nbsp;&nbsp; Στ = 0',
      note: 'Condiciones de equilibrio estático'
    };
  }

  function updateMetrics(info) {
    setText(dom.mVx, f1(params.v1x));
    setText(dom.mVy, f1(params.v1y));
    setText(dom.mTau, f2(info.sumTorque));
    setText(dom.mEstado, info.esEquilibrio ? 'Equilibrio' : 'No equilibrado');
    setText(dom.mCMx, f1(info.xPos));
    setText(dom.mCMy, f1(info.yPos));
  }

  function buildCalcRows(info) {
    const v1x = f1(params.v1x);
    const v1y = f1(params.v1y);
    const xPos = f1(params.xPos);
    const yPos = f1(params.yPos);
    const sumFx = f1(info.sumFx);
    const sumFy = f1(info.sumFy);
    const sumTau = f2(info.sumTorque);

    const rows = [
      { name: 'Fuerza aplicada', formula: 'F = (v₁ₓ, v₁ᵧ)', result: `(${v1x}, ${v1y}) N` },
      { name: 'Posición', formula: 'P = (x, y)', result: `(${xPos}, ${yPos}) m` },
      { name: 'Suma de fuerzas X', formula: 'ΣFx', result: `${sumFx} N` },
      { name: 'Suma de fuerzas Y', formula: 'ΣFy', result: `${sumFy} N` },
      { name: 'Momento de fuerza', formula: 'τ = x·Fy - y·Fx', result: `${sumTau} N·m` },
      { name: 'Estado', formula: 'ΣF=0 y Στ=0', result: info.esEquilibrio ? 'Equilibrio' : 'No equilibrado' }
    ];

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

  function init() {
    renderPresets();
    renderTheory();
    setupSliders();
    bindEvents();
    setupResizeHandling();
    updateUI(true);
    renderSceneWrap();
    window.requestAnimationFrame(frame);
  }

  init();
})();
