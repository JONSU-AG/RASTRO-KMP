/*
 * Interfaz del simulador de límites.
 */
(function () {
  'use strict';
 let lastUiTime = 0;

  const DATA = window.LIMITS_DATA;
  const PHYS = window.LimitMath;

  if (!DATA || !PHYS) {
    console.error('No se pudieron cargar los datos.');
    return;
  }

  const LIMITS = DATA.limits;
  const $ = (id) => document.getElementById(id);

  const dom = {
    stage: $('stage'),
    scene: $('scene'),
    statusPill: $('statusPill'),
    statusText: $('statusText'),
    stageHint: $('stageHint'),
    btnReset: $('btnReset'),
    btnDefaults: $('btnDefaults'),
    xVal: $('xVal'),
    xValOut: $('xValOut'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    mX: $('mX'), mY: $('mY'), mLimLeft: $('mLimLeft'), mLimRight: $('mLimRight'),
    mLimExists: $('mLimExists'), mCont: $('mCont'),
    explainText: $('explainText'), equationMain: $('equationMain'), equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    xVal: LIMITS.xVal.default,
    type: 'linear'
  };

  const sim = {};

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

  const f0 = (value)=>fmt(value,0);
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
    return PHYS.analyze(params.type, params.xVal);
  }

  const sliderSpecs = [
    { key: 'xVal', input: dom.xVal, output: dom.xValOut, limit: LIMITS.xVal, valueText: () => f1(params.xVal) }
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

  function bindFuncTypeButtons() {
    const buttons = document.querySelectorAll('.func-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        params.type = btn.dataset.type;
        markDirty();
      });
    });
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
      params.type = p.type;
      params.xVal = p.xVal;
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
    params.xVal = LIMITS.xVal.default;
    params.type = 'linear';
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
      h: compact ? 380 : 520,
      cx: compact ? 260 : 370,
      cy: compact ? 200 : 260,
      scale: compact ? 25 : 40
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
    ctx.restore();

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
    const info = PHYS.analyze(params.type, params.xVal);

    // Dibujar la función
    const samples = 200;
    const xMin = params.xVal - 2;
    const xMax = params.xVal + 2;

    ctx.save();
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let first = true;
    for (let i = 0; i <= samples; i++) {
      const x = xMin + (xMax - xMin) * (i / samples);
      try {
        const y = PHYS.evaluate(params.type, x);
        if (!Number.isFinite(y) || Math.abs(y) > 5) {
          first = true;
          continue;
        }
        const px = layout.cx + x * layout.scale;
        const py = layout.cy - y * layout.scale;
        if (first) {
          ctx.moveTo(px, py);
          first = false;
        } else {
          ctx.lineTo(px, py);
        }
      } catch (e) {
        first = true;
        continue;
      }
    }
    ctx.stroke();
    ctx.restore();

    // Dibujar punto actual
    const px = layout.cx + params.xVal * layout.scale;
    const py = layout.cy - info.y * layout.scale;

    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#a95500';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Dibujar límites laterales
    if (info.leftLimit !== undefined) {
      const pxL = layout.cx + (params.xVal - 0.01) * layout.scale;
      const pyL = layout.cy - info.leftLimit * layout.scale;
      ctx.save();
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.arc(pxL, pyL, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (info.rightLimit !== undefined) {
      const pxR = layout.cx + (params.xVal + 0.01) * layout.scale;
      const pyR = layout.cy - info.rightLimit * layout.scale;
      ctx.save();
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(pxR, pyR, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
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
    const info = currentAnalysis();
    drawAxes(layout);
    drawFunction(layout, info);
  }

  function drawFunction(layout, info) {
    const samples = 200;
    const xMin = params.xVal - 2;
    const xMax = params.xVal + 2;

    ctx.save();
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    let first = true;
    for (let i = 0; i <= samples; i++) {
      const x = xMin + (xMax - xMin) * (i / samples);
      let y;
      try {
        y = PHYS.evaluate(params.type, x);
      } catch (e) {
        first = true;
        continue;
      }
      if (!Number.isFinite(y) || Math.abs(y) > layout.scale * 8) {
        first = true;
        continue;
      }
      const px = layout.cx + x * layout.scale;
      const py = layout.cy - y * layout.scale;
      if (first) {
        ctx.moveTo(px, py);
        first = false;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
    ctx.restore();

    // Dibujar punto actual
    const px = layout.cx + params.xVal * layout.scale;
    const py = layout.cy - info.y * layout.scale;

    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#a95500';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Dibujar límites laterales
    if (info.leftLimit !== undefined && !isNaN(info.leftLimit) && Math.abs(info.leftLimit) < 100) {
      const pxL = layout.cx + (params.xVal - 0.05) * layout.scale;
      const pyL = layout.cy - info.leftLimit * layout.scale;
      ctx.save();
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.arc(pxL, pyL, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (info.rightLimit !== undefined && !isNaN(info.rightLimit) && Math.abs(info.rightLimit) < 100) {
      const pxR = layout.cx + (params.xVal + 0.05) * layout.scale;
      const pyR = layout.cy - info.rightLimit * layout.scale;
      ctx.save();
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(pxR, pyR, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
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

  function handleReset() {
    resetSim();
  }

  function bindActions() {
    dom.btnReset.addEventListener('click', handleReset);
    dom.btnDefaults.addEventListener('click', resetToDefaults);
  }

  function updateUI(force) {
    const info = currentAnalysis();
    setText(dom.xValOut, f1(params.xVal));
    setText(dom.xValue, f1(info.x));
    setText(dom.mX, f1(info.x));
    setText(dom.mY, isFinite(info.y) ? f1(info.y) : '—');
    setText(dom.mLimLeft, info.leftLimit !== undefined ? f1(info.leftLimit) : '—');
    setText(dom.mLimRight, info.rightLimit !== undefined ? f1(info.rightLimit) : '—');
    setText(dom.mLimExists, info.exists ? 'Sí' : 'No');
    setText(dom.mCont, info.continuous ? 'Sí' : 'No');

    setText(dom.equationMain, 'lim(x→c) f(x) = L');
    setText(dom.equationNote, `x → ${f1(params.xVal)}`);

    dom.explainText.innerHTML = buildExplanation(info);
    dom.calcList.innerHTML = buildCalcRows(info);
    uiDirty = false;
  }

  function buildExplanation(info) {
    const xVal = f1(params.xVal);
    const y = f1(info.y);
    const limLeft = info.leftLimit !== undefined ? f1(info.leftLimit) : '—';
    const limRight = info.rightLimit !== undefined ? f1(info.rightLimit) : '—';
    return `<p>En x = ${xVal}, f(x) = ${y}.</p>
    <p>Límite izquierdo: ${limLeft}. Límite derecho: ${limRight}.</p>
    <p>Límite existe: ${info.exists ? 'Sí' : 'No'}. Continuo: ${info.continuous ? 'Sí' : 'No'}.</p>`;
  }

  function buildCalcRows(info) {
    const rows = [
      { name: 'x', formula: 'Dado', result: `${f1(params.xVal)}` },
      { name: 'f(x)', formula: 'Evaluar f(x)', result: info.y !== undefined ? f1(info.y) : '—' },
      { name: 'Límite izquierdo', formula: 'lim(x→c⁻) f(x)', result: info.leftLimit !== undefined ? f1(info.leftLimit) : '—' },
      { name: 'Límite derecho', formula: 'lim(x→c⁺) f(x)', result: info.rightLimit !== undefined ? f1(info.rightLimit) : '—' },
      { name: 'Límite', formula: 'lim(x→c) f(x)', result: info.limit !== undefined ? f1(info.limit) : 'No existe' },
      { name: 'Continuidad', formula: 'f(c) = lim(x→c) f(x)', result: info.continuous ? 'Sí' : 'No' }
    ];

    return rows.map((row, i) => (
      `<li class="calc-item"><span class="calc-index">${i + 1}</span><div class="calc-body">` +
        `<div class="calc-top"><span class="calc-name">${row.name}</span><span class="calc-result">${row.result}</span></div>` +
        `<p class="calc-formula">${row.formula}</p></div></li>`
    )).join('');
  }

  function init() {
    renderPresets();
    renderTheory();
    setupSliders();
    bindFuncTypeButtons();
    bindActions();
    setupResizeHandling();
    updateUI(true);
    renderSceneWrap();
    window.requestAnimationFrame(frame);
  }

  init();
})();
