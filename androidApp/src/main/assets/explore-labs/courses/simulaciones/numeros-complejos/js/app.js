/*
 * Interfaz del simulador de números complejos.
 */
(function () {
  'use strict';

  const DATA = window.COMPLEX_DATA;
  const PHYS = window.ComplexMath;

  if (!DATA || !PHYS) {
    console.error('No se pudieron cargar los datos o el motor.');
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
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    z1r: $('z1r'), z1i: $('z1i'), z2r: $('z2r'), z2i: $('z2i'),
    z1rOut: $('z1rOut'), z1iOut: $('z1iOut'), z2rOut: $('z2rOut'), z2iOut: $('z2iOut'),
    z1Value: $('z1Value'), z2Value: $('z2Value'),
    mZ1mod: $('mZ1mod'), mZ1arg: $('mZ1arg'), mZ2mod: $('mZ2mod'), mZ2arg: $('mZ2arg'),
    mZsum: $('mZsum'), mZprod: $('mZprod'),
    explainText: $('explainText'), equationMain: $('equationMain'), equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    z1r: LIMITS.z1r.default,
    z1i: LIMITS.z1i.default,
    z2r: LIMITS.z2r.default,
    z2i: LIMITS.z2i.default
  };

  const sim = {};

  let sceneDirty = true;
  let uiDirty = true;
  let lastFrameTime = null;
  let lastUiTime = 0;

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
    return PHYS.analyze(params.z1r, params.z1i, params.z2r, params.z2i);
  }

  const sliderSpecs = [
    { key: 'z1r', input: dom.z1r, output: dom.z1rOut, limit: LIMITS.z1r, valueText: () => f1(params.z1r) },
    { key: 'z1i', input: dom.z1i, output: dom.z1iOut, limit: LIMITS.z1i, valueText: () => f1(params.z1i) },
    { key: 'z2r', input: dom.z2r, output: dom.z2rOut, limit: LIMITS.z2r, valueText: () => f1(params.z2r) },
    { key: 'z2i', input: dom.z2i, output: dom.z2iOut, limit: LIMITS.z2i, valueText: () => f1(params.z2i) }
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
      params.z1r = p.z1r; params.z1i = p.z1i; params.z2r = p.z2r; params.z2i = p.z2i;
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
    params.z1r = LIMITS.z1r.default; params.z1i = LIMITS.z1i.default;
    params.z2r = LIMITS.z2r.default; params.z2i = LIMITS.z2i.default;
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
    for (let x = -10; x <= 10; x++) {
      const px = layout.cx + x * layout.scale;
      ctx.moveTo(px, layout.cy - layout.scale * 10);
      ctx.lineTo(px, layout.cy + layout.scale * 10);
    }
    for (let y = -10; y <= 10; y++) {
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
    ctx.fillText('Re', layout.cx + layout.scale * 9, layout.cy + 14);
    ctx.fillText('Im', layout.cx - 16, layout.cy - layout.scale * 10 - 8);

    for (let x = -10; x <= 10; x++) {
      if (x === 0) continue;
      const px = layout.cx + x * layout.scale;
      ctx.fillText(f0(x), px, layout.cy + 14);
    }
    for (let y = -10; y <= 10; y++) {
      if (y === 0) continue;
      const py = layout.cy - y * layout.scale;
      ctx.fillText(f0(y), layout.cx - 16, py + 4);
    }
    ctx.restore();
  }

  function drawPoint(layout, x, y, color, label) {
    const px = layout.cx + x * layout.scale;
    const py = layout.cy - y * layout.scale;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#1e3a5a';
    ctx.font = `${layout.fs || 12}px var(--font-sans)`;
    ctx.textAlign = 'start';
    ctx.fillText(label, px + 8, py - 8);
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
    const info = currentAnalysis();
    drawAxes(layout);
    drawPoint(layout, params.z1r, params.z1i, '#0f766e', 'z₁');
    drawPoint(layout, params.v2x, params.v2y, '#e11d48', 'z₂');
  }

  function frame(now) {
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
    setText(dom.z1Value, `${f1(params.z1r)}+${f1(params.z1i)}i`);
    setText(dom.z2Value, `${f1(params.z2r)}+${f1(params.z2i)}i`);
    setText(dom.mZ1mod, f1(info.m1));
    setText(dom.mZ1arg, f1(info.arg1));
    setText(dom.mZ2mod, f1(info.m2));
    setText(dom.mZ2arg, f1(info.arg2));
    setText(dom.mZsum, `${f1(info.sum.re)}+${f1(info.sum.im)}i`);
    setText(dom.mZprod, `${f1(info.prod.re)}+${f1(info.prod.im)}i`);
  }

  function buildExplanation(key, info) {
    const a1 = f1(params.z1r), b1 = f1(params.z1i);
    const a2 = f1(params.z2r), b2 = f1(params.z2i);
    const m1 = f1(info.m1), m2 = f1(info.m2);
    const arg1 = f1(info.arg1), arg2 = f1(info.arg2);
    return `<p>z₁ = ${a1}+${b1}i, |z₁| = ${m1}, arg(z₁) = ${arg1}°</p>
    <p>z₂ = ${a2}+${b2}i, |z₂| = ${m2}, arg(z₂) = ${arg2}°</p>
    <p>z₁ + z₂ = ${f1(info.sum.re)}+${f1(info.sum.im)}i</p>
    <p>z₁ · z₂ = ${f1(info.prod.re)}+${f1(info.prod.im)}i</p>`;
  }

  function buildEquation(key, info) {
    return {
      equation: 'z = a + bi',
      note: 'Forma binómica'
    };
  }

  function updateMetrics(info) {
    setText(dom.mZ1mod, f1(info.m1));
    setText(dom.mZ1arg, f1(info.arg1));
    setText(dom.mZ2mod, f1(info.m2));
    setText(dom.mZ2arg, f1(info.arg2));
    setText(dom.mZsum, `${f1(info.sum.re)}+${f1(info.sum.im)}i`);
    setText(dom.mZprod, `${f1(info.prod.re)}+${f1(info.prod.im)}i`);
  }

  function buildCalcRows(info) {
    const a1 = f1(params.z1r), b1 = f1(params.z1i);
    const a2 = f1(params.z2r), b2 = f1(params.z2i);
    const m1 = f1(info.m1), m2 = f1(info.m2);
    const arg1 = f1(info.arg1), arg2 = f1(info.arg2);
    return [
      { name: 'z₁', formula: `z₁ = ${a1}+${b1}i`, result: `${f1(params.z1r)}+${f1(params.z1i)}i` },
      { name: 'z₂', formula: `z₂ = ${a2}+${b2}i`, result: `${f1(params.z2r)}+${f1(params.z2i)}i` },
      { name: '|z₁|', formula: '√(a₁²+b₁²)', result: `${f1(info.m1)}` },
      { name: '|z₂|', formula: '√(a₂²+b₂²)', result: `${f1(info.m2)}` },
      { name: 'arg(z₁)', formula: 'arctan(b₁/a₁)', result: `${f1(info.arg1)}°` },
      { name: 'arg(z₂)', formula: 'arctan(b₂/a₂)', result: `${f1(info.arg2)}°` },
      { name: 'z₁ + z₂', formula: '(a₁+a₂)+(b₁+b₂)i', result: `${f1(info.sum.re)}+${f1(info.sum.im)}i` },
      { name: 'z₁·z₂', formula: '(a₁a₂-b₁b₂)+(a₁b₂+a₂b₁)i', result: `${f1(info.prod.re)}+${f1(info.prod.im)}i` }
    ].map((row, i) => (
      `<li class="calc-item"><span class="calc-index">${i + 1}</span><div class="calc-body">` +
        `<div class="calc-top"><span class="calc-name">${row.name}</span><span class="calc-result">${row.result}</span></div>` +
        `<p class="calc-formula">${row.formula}</p></div></li>`
    )).join('');
  }

  function init() {
    renderPresets();
    renderTheory();
    setupSliders();
    bindActions();
    setupResizeHandling();
    updateUI(true);
    renderScene();
    window.requestAnimationFrame(frame);
  }

  init();
})();
