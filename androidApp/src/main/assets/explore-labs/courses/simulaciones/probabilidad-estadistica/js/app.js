/*
 * Interfaz del simulador de probabilidad.
 */
(function () {
  'use strict';
 let lastExplainSignature = '', lastUiTime = 0;

  const DATA = window.PROB_DATA;
  const PHYS = window.ProbMath;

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
    btnRun: $('btnRun'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    expType: $('expType'),
    nTrials: $('nTrials'),
    expTypeOut: $('expTypeOut'),
    nTrialsOut: $('nTrialsOut'),
    totalValue: $('totalValue'),
    expValue: $('expValue'),
    mTrials: $('mTrials'),
    mP1: $('mP1'), mP2: $('mP2'), mP3: $('mP3'), mP4: $('mP4'), mP5: $('mP5'), mP6: $('mP6'),
    explainText: $('explainText'), equationMain: $('equationMain'), equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    expType: 'coin',
    nTrials: LIMITS.nTrials.default
  };

  const sim = {
    running: false
  };

  let sceneDirty = true;
  let uiDirty = true;
  let lastFrameTime = null;

  const numberFormatters = {
    0: new Intl.NumberFormat('es-CO', { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    1: new Intl.NumberFormat('es-CO', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    2: new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    3: new Intl.NumberFormat('es-CO', { minimumFractionDigits: 3, maximumFractionDigits: 3 })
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
  const f3 = (value) => fmt(value, 3);

  function setText(element, text) {
    if (element && element.textContent !== text) element.textContent = text;
  }

  function resetSim() {
    sim.results = {};
    sim.n = 0;
    markDirty();
  }

  function markDirty() {
    sceneDirty = true;
    uiDirty = true;
  }

  function currentAnalysis() {
    return PHYS.analyze(params.type, params.nTrials);
  }

  const sliderSpecs = [
    { key: 'nTrials', input: dom.nTrials, output: dom.nTrialsOut, limit: LIMITS.nTrials, valueText: () => f0(params.nTrials) }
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
      params.nTrials = p.nTrials;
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
    params.expType = 'coin';
    params.nTrials = LIMITS.nTrials.default;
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
    for (let x = 0; x <= 6; x++) {
      const px = layout.cx + (x - 3) * layout.scale;
      ctx.moveTo(px, layout.cy - layout.scale * 8);
      ctx.lineTo(px, layout.cy + layout.scale * 8);
    }
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = '#8ab9b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(layout.cx, layout.cy - layout.scale * 8);
    ctx.lineTo(layout.cx, layout.cy + layout.scale * 8);
    ctx.moveTo(layout.cx - layout.scale * 3, layout.cy);
    ctx.lineTo(layout.cx + layout.scale * 3, layout.cy);
    ctx.stroke();
    ctx.restore();
  }

  function drawBars(layout, info) {
    const maxCount = Math.max(...info.results.map(r => r.observed), 1);
    const maxBarHeight = layout.scale * 6;

    ctx.save();
    ctx.fillStyle = '#0f766e';

    info.results.forEach((item) => {
      const px = layout.cx + (item.value - (info.type === 'coin' ? 0.5 : 3.5)) * layout.scale;
      const barHeight = (item.observed / info.nTrials) * layout.scale * 6;
      const py = layout.cy - barHeight;

      ctx.fillRect(px - layout.scale * 0.3, py, layout.scale * 0.6, barHeight);
    });
    ctx.restore();

    ctx.save();
    ctx.fillStyle = '#e11d48';
    ctx.font = `${layout.fs || 12}px var(--font-sans)`;
    ctx.textAlign = 'center';
    info.results.forEach((item) => {
      const px = layout.cx + (item.value - (info.type === 'coin' ? 0.5 : 3.5)) * layout.scale;
      ctx.fillText(item.value, px, layout.cy + layout.scale * 8 + 15);
    });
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
    drawBars(layout, info);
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
    dom.btnRun.addEventListener('click', () => {
      sim.running = !sim.running;
      dom.btnRun.textContent = sim.running ? 'Detener' : 'Ejecutar';
      dom.btnRun.setAttribute('aria-pressed', sim.running ? 'true' : 'false');
    });
  }

  function updateUI(force) {
    const info = currentAnalysis();
    setText(dom.expTypeOut, params.type === 'coin' ? 'Moneda' : 'Dado');
    setText(dom.mTrials, f0(params.nTrials));
    setText(dom.totalValue, f0(params.nTrials));
    setText(dom.expValue, params.type === 'coin' ? 'Moneda' : 'Dado');

    // Simulate running if active
    if (sim.running) {
      params.nTrials = Math.min(params.nTrials + 10, LIMITS.nTrials.max);
      syncSliders();
      markDirty();
    }

    const info2 = currentAnalysis();
    setText(dom.mP1, f3(info.results[0] ? info.results[0].observed / info.nTrials : 0));
    setText(dom.mP2, f1(info.results[1] ? info.results[1].observed / info.nTrials : 0));
    setText(dom.mP3, f1(info.results[2] ? info.results[2].observed / info.nTrials : 0));
    setText(dom.mP4, f1(info.results[3] ? info.results[3].observed / info.nTrials : 0));
    setText(dom.mP5, f1(info.results[4] ? info.results[4].observed / info.nTrials : 0));
    setText(dom.mP6, f1(info.results[5] ? info.results[5].observed / info.nTrials : 0));

    const explainSignature = [
      params.type, params.nTrials,
      info.results.map(r => r.observed).join(',')
    ].join('|');

    if (force || explainSignature !== lastExplainSignature) {
      dom.explainText.innerHTML = buildExplanation(info);
      dom.calcList.innerHTML = buildCalcRows(info);
      lastExplainSignature = explainSignature;
    }
    uiDirty = false;
  }

  function buildExplanation(info) {
    const tipo = params.type === 'coin' ? 'moneda' : 'dado';
    const n = f0(params.nTrials);
    return `<p>Se han realizado ${n} lanzamientos de ${tipo}.</p>
    <p>Frecuencias observadas: ${info.results.map(r => `${r.value}: ${f1(r.observed / info.nTrials)}`).join(', ')}.</p>`;
  }

  function buildCalcRows(info) {
    const rows = info.results.map((item, i) => {
      const obsFreq = f3(info.nTrials > 0 ? item.observed / info.nTrials : 0);
      const expFreq = info.type === 'coin' ? '0.500' : '0.167';
      return {
        name: `P(${item.value})`,
        formula: info.type === 'coin' ? `n(${item.value})/${info.nTrials}` : `n(${item.value})/${info.nTrials}`,
        result: `${f1(item.observed / info.nTrials)}`,
        className: 'is-neutral'
      };
    });
    return rows.map((row, i) => (
      `<li class="calc-item ${row.className || ''}">` +
        `<span class="calc-index">${i + 1}</span>` +
        '<div class="calc-body">' +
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
    renderScene();
    window.requestAnimationFrame(frame);
  }

  init();
})();
