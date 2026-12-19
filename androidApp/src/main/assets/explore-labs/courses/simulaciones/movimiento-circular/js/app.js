/*
 * Interfaz, animación y dibujo Canvas del simulador de movimiento circular.
 * Depende de data.js y physics.js (scripts clásicos, sin módulos).
 */
(function () {
  'use strict';

  const DATA = window.SIM_DATA;
  const PHYS = window.CircularPhysics;

  if (!DATA || !PHYS) {
    console.error('No se pudieron cargar los datos o el motor de física.');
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
    btnPlay: $('btnPlay'),
    btnReset: $('btnReset'),
    btnDefaults: $('btnDefaults'),
    playLabel: $('playLabel'),
    playIcon: $('playIcon'),
    timeLabel: $('timeLabel'),
    revLabel: $('revLabel'),
    timeValue: $('timeValue'),
    revValue: $('revValue'),
    radius: $('radius'),
    omega: $('omega'),
    phase: $('phase'),
    radiusOut: $('radiusOut'),
    omegaOut: $('omegaOut'),
    phaseOut: $('phaseOut'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    mOmega: $('mOmega'),
    mPeriod: $('mPeriod'),
    mFreq: $('mFreq'),
    mVtan: $('mVtan'),
    mAcent: $('mAcent'),
    mVactual: $('mVactual'),
    explainText: $('explainText'),
    equationMain: $('equationMain'),
    equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    radius: LIMITS.radius.default,
    omega: LIMITS.omega.default,
    phase: LIMITS.phase.default
  };

  const sim = {
    t: 0,
    started: false,
    paused: false,
    revolutions: 0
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
  let lastDrawKey = '';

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
    sim.revolutions = 0;
    sim.started = false;
    sim.paused = false;
    markDirty();
  }

  function markDirty() {
    sceneDirty = true; scheduleFrame();
    uiDirty = true;
  }

  function currentAnalysis() {
    return PHYS.analyze({
      radius: params.radius,
      omega: params.omega,
      phase: params.phase
    });
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    {
      key: 'radius',
      input: dom.radius,
      output: dom.radiusOut,
      limit: LIMITS.radius,
      valueText: () => `${f1(params.radius)} m`,
      ariaText: () => `radio ${f1(params.radius)} metros`
    },
    {
      key: 'omega',
      input: dom.omega,
      output: dom.omegaOut,
      limit: LIMITS.omega,
      valueText: () => `${f1(params.omega)} rad/s`,
      ariaText: () => `velocidad angular ${f1(params.omega)} radianes por segundo`
    },
    {
      key: 'phase',
      input: dom.phase,
      output: dom.phaseOut,
      limit: LIMITS.phase,
      valueText: () => `${f0(params.phase)}°`,
      ariaText: () => `fase inicial ${f0(params.phase)} grados`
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
    if (key === 'radius') {
      params.radius = clamp(value, LIMITS.radius.min, LIMITS.radius.max);
    } else if (key === 'omega') {
      params.omega = clamp(value, LIMITS.omega.min, LIMITS.omega.max);
    } else if (key === 'phase') {
      params.phase = clamp(value, LIMITS.phase.min, LIMITS.phase.max);
    }

    if (!sim.started) {
      // Si no está en marcha, solo actualizar UI
      syncSliders();
      markDirty();
    } else {
      // Si está en marcha, reiniciar con nuevos parámetros
      resetSim();
      syncSliders();
      markDirty();
    }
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
    dom.presetList.innerHTML = DATA.presets.map((preset) => (
      `<button type="button" class="preset" data-preset="${preset.id}" title="${preset.title}">${preset.label}</button>`
    )).join('');

    dom.presetList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-preset]');
      if (!button) return;
      const preset = DATA.presets.find((item) => item.id === button.dataset.preset);
      if (!preset) return;

      params.radius = preset.radius;
      params.omega = preset.omega;
      params.phase = preset.phase;
      resetSim();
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

  function resetToDefaults() {
    params.radius = LIMITS.radius.default;
    params.omega = LIMITS.omega.default;
    params.phase = LIMITS.phase.default;
    resetSim();
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Estado y textos
     --------------------------------------------------------- */

  const STATUS = {
    ready: { text: 'Listo · iniciar giro', tone: 'ready' },
    moving: { text: 'Girando ↻', tone: 'moving' },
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

  function hintFor(key, info) {
    const v = `${f1(info.v)} m/s`;
    const ac = `${f2(info.ac)} m/s²`;
    const T = `${f2(info.period)} s`;
    const f = `${f2(info.frequency)} Hz`;

    switch (key) {
      case 'ready':
        return `Radio ${f1(params.radius)} m y ω = ${f1(params.omega)} rad/s. Pulsa «Iniciar giro» para comenzar.`;
      case 'moving': {
        const revs = `${f2(sim.revolutions)}`;
        return `La partícula gira a ${v} con aceleración centrípeta ${ac}. Periodo: ${T}, frecuencia: ${f}. Vueltas: ${revs}.`;
      }
      case 'paused':
        return `Giro en pausa. Velocidad tangencial ${v}, aceleración centrípeta ${ac}.`;
      default:
        return 'Ajusta radio y velocidad angular, luego pulsa «Iniciar giro».';
    }
  }

  function buildExplanation(key, info) {
    const r = `${f1(params.radius)} m`;
    const w = `${f1(params.omega)} rad/s`;
    const v = `${f1(info.v)} m/s`;
    const ac = `${f2(info.ac)} m/s²`;
    const T = `${f2(info.period)} s`;
    const f = `${f2(info.frequency)} Hz`;

    switch (key) {
      case 'ready':
        return `<p>Prepara el giro. Los valores se calculan al instante y se actualizan al mover cualquier control.</p>`;
      case 'moving': {
        const pos = info.positionAt(sim.t);
        const angleDeg = ((pos.theta * 180 / Math.PI) % 360 + 360) % 360;
        return `<p>En <strong>${f2(sim.t)} s</strong> la partícula ha dado <strong>${f2(sim.revolutions)}</strong> vuelta(s) y está en el ángulo <strong>${f0(angleDeg)}°</strong>. Su posición es <strong>(${f2(pos.x)} m, ${f2(pos.y)} m)</strong>.</p>`;
      }
      case 'paused':
        return `<p>El giro está en pausa. La partícula mantiene velocidad tangencial <strong>${v}</strong> y aceleración centrípeta <strong>${ac}</strong> apuntando al centro.</p>`;
      default:
        return '<p>Analiza cómo el radio y la velocidad angular modifican el movimiento circular.</p>';
    }
  }

  function buildEquation(key, info) {
    switch (key) {
      case 'ready':
        return {
          equation: 'v = ω · r',
          note: 'Velocidad tangencial constante.'
        };
      case 'moving':
        return {
          equation: 'a_c = v² / r = ω² · r',
          note: 'Aceleración centrípeta dirigida al centro.'
        };
      case 'paused':
        return {
          equation: 'T = 2π / ω   ·   f = 1 / T',
          note: 'Periodo y frecuencia del giro.'
        };
      default:
        return { equation: 'v = ω · r', note: '' };
    }
  }

  /* ---------------------------------------------------------
     Panel de resultados
     --------------------------------------------------------- */

  function updateMetrics(info) {
    setText(dom.mOmega, f1(info.omega));
    setText(dom.mPeriod, f2(info.period));
    setText(dom.mFreq, f2(info.frequency));
    setText(dom.mVtan, f1(info.v));
    setText(dom.mAcent, f2(info.ac));
    setText(dom.mVactual, f1(info.v));
  }

  function updateReadouts() {
    setText(dom.timeValue, f2(sim.t));
    setText(dom.revValue, f2(sim.revolutions));
  }

  function updateButtons() {
    let label = 'Iniciar giro';
    let icon = '▶';
    let aria = 'Iniciar el movimiento circular';

    if (sim.started && sim.paused) {
      label = 'Reanudar';
      aria = 'Reanudar el giro';
    } else if (sim.started) {
      label = 'Pausar';
      icon = '';
      aria = 'Pausar el giro';
    }

    setText(dom.playLabel, label);
    setText(dom.playIcon, icon);
    dom.btnPlay.setAttribute('aria-label', aria);
  }

  /* ---------------------------------------------------------
     Dibujo Canvas
     --------------------------------------------------------- */

  const ctx = dom.scene.getContext('2d');

  function getLayout() {
    const stageWidth = dom.stage ? dom.stage.clientWidth : 740;
    const compact = stageWidth > 0 && stageWidth < 620;

    if (compact) {
      return {
        compact: true,
        w: 520,
        h: 400,
        cx: 260,
        cy: 200,
        maxRadius: 144,
        fs: 14
      };
    }

    return {
      compact: false,
      w: 740,
      h: 480,
      cx: 370,
      cy: 240,
      maxRadius: 172,
      fs: 16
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
    ctx.moveTo(0, layout.cy);
    ctx.lineTo(layout.w, layout.cy);
    ctx.moveTo(layout.cx, 0);
    ctx.lineTo(layout.cx, layout.h);
    ctx.stroke();

    // Etiquetas de ejes
    ctx.fillStyle = '#8ab9b4';
    ctx.font = `${layout.fs * 0.8}px var(--font-sans)`;
    ctx.textAlign = 'end';
    ctx.fillText('x', layout.w - 10, layout.cy - 10);
    ctx.textAlign = 'start';
    ctx.fillText('y', layout.cx + 8, 20);
    ctx.restore();
  }

  function drawCircle(layout, info) {
    const scale = layout.maxRadius / 10; // 10 m máximo visual
    const radiusPx = info.radius * scale;

    ctx.save();
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(layout.cx, layout.cy, radiusPx, 0, Math.PI * 2);
    ctx.stroke();

    // Radio
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(layout.cx, layout.cy);
    ctx.lineTo(layout.cx + radiusPx, layout.cy);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#b45309';
    ctx.font = `${layout.fs * 0.8}px var(--font-sans)`;
    ctx.textAlign = 'center';
    ctx.fillText('r', layout.cx + radiusPx / 2, layout.cy - 8);
    ctx.restore();

    return radiusPx;
  }

  function drawParticle(layout, info, radiusPx, simState) {
    const pos = info.positionAt(simState.t);
    const px = layout.cx + pos.x * scale(layout, info);
    const py = layout.cy - pos.y * scale(layout, info); // y invertido en canvas

    // Partícula
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#a95500';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brillo
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(px - 2.5, py - 2.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Vectores
    const vScale = Math.min(28,layout.maxRadius*.6/Math.max(info.v,1e-9)); // px por (m/s)
    const acScale = Math.min(22,info.radius*scale(layout,info)*.85/Math.max(info.ac,1e-9)); // px por (m/s²)

    // v (tangente, verde)
    const vLen = pos.v * vScale;
    if (vLen > 2) {
      ctx.save();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + pos.vx * vScale, py - pos.vy * vScale);
      // flecha
      ctx.moveTo(px + pos.vx * vScale, py - pos.vy * vScale);
      ctx.lineTo(px + pos.vx * vScale - 5 * Math.sign(pos.vx) + 3 * Math.sign(pos.vy),
                 py - pos.vy * vScale - 3 * Math.sign(pos.vy) - 3 * Math.sign(pos.vx));
      ctx.lineTo(px + pos.vx * vScale - 5 * Math.sign(pos.vx) - 3 * Math.sign(pos.vy),
                 py - pos.vy * vScale + 3 * Math.sign(pos.vy) - 3 * Math.sign(pos.vx));
      ctx.fillStyle = '#059669';
      ctx.stroke();ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#047857';
      ctx.font = `${layout.fs * 0.8}px var(--font-sans)`;
      ctx.textAlign = 'start';
      ctx.fillText('v', px + pos.vx * vScale + 6, py - pos.vy * vScale - 6);
    }

    // a_c (centrípeta, rosa)
    const acLen = pos.ac * acScale;
    if (acLen > 2) {
      ctx.save();
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + pos.ax * acScale, py - pos.ay * acScale);
      ctx.moveTo(px + pos.ax * acScale, py - pos.ay * acScale);
      ctx.lineTo(px + pos.ax * acScale - 5 * Math.sign(pos.ax) + 3 * Math.sign(pos.ay),
                 py - pos.ay * acScale - 3 * Math.sign(pos.ay) - 3 * Math.sign(pos.ax));
      ctx.lineTo(px + pos.ax * acScale - 5 * Math.sign(pos.ax) - 3 * Math.sign(pos.ay),
                 py - pos.ay * acScale + 3 * Math.sign(pos.ay) - 3 * Math.sign(pos.ax));
      ctx.fillStyle = '#e11d48';
      ctx.stroke();ctx.fill();
      ctx.restore();

      ctx.fillStyle = '#be123c';
      ctx.font = `${layout.fs * 0.8}px var(--font-sans)`;
      ctx.textAlign = 'start';
      ctx.fillText('a_c', px + pos.ax * acScale + 6, py - pos.ay * acScale - 6);
    }

    return { px, py, pos };
  }

  function scale(layout, info) {
    return layout.maxRadius / 10;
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
    drawAxes(layout);

    const info = currentAnalysis();
    const radiusPx = drawCircle(layout, info);
    drawParticle(layout, info, radiusPx, sim);

    // Etiqueta de fase
    ctx.save();
    ctx.fillStyle = '#1e3a5a';
    ctx.font = `${layout.fs * 0.85}px var(--font-sans)`;
    ctx.textAlign = 'center';
    const thetaDeg = ((info.angleAt(sim.t) * 180 / Math.PI) % 360 + 360) % 360;
    ctx.fillText(`θ = ${f0(thetaDeg)}°`, layout.cx, layout.cy + layout.maxRadius * 0.9 + 18);
    ctx.restore();
  }

  /* ---------------------------------------------------------
     Animación
     --------------------------------------------------------- */

  function advanceSimulation(dt) {
    if (!(dt > 0)) return;
    sim.t += dt;
    sim.revolutions = sim.omega * sim.t / PHYS.TAU;
    sceneDirty = true; scheduleFrame();
    uiDirty = true;
  }

  function frame(now) {
    animationHandle=null;
    if(document.hidden){lastFrameTime=null;return;}
    if (lastFrameTime == null) lastFrameTime = now;
    let dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;
    dt = clamp(dt, 0, 0.05);

    if (sim.started && !sim.paused) {
      advanceSimulation(dt);
    }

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
    if (sim.started && sim.paused) {
      sim.paused = false;
    } else if (!sim.started) {
      sim.started = true;
      sim.paused = false;
      sim.t = 0;
      sim.revolutions = 0;
    } else {
      sim.paused = !sim.paused;
    }
    markDirty();
  }

  function handleReset() {
    resetSim();
  }

  function bindActions() {
    dom.btnPlay.addEventListener('click', handlePlay);
    dom.btnReset.addEventListener('click', handleReset);
    dom.btnDefaults.addEventListener('click', resetToDefaults);
  }

  /* ---------------------------------------------------------
     UI
     --------------------------------------------------------- */

  function updateUI(force) {
    const info = currentAnalysis();
    const key = viewKey();

    updateStatus(key);
    setText(dom.stageHint, hintFor(key, info));
    updateMetrics(info);
    updateReadouts();
    updateButtons();

    const explainSignature = [
      key,
      params.radius,
      params.omega,
      params.phase,
      sim.t.toFixed(3)
    ].join('|');

    if (force || explainSignature !== lastExplainSignature) {
      dom.explainText.innerHTML = buildExplanation(key, info);
      const equation = buildEquation(key, info);
      dom.equationMain.innerHTML = equation.equation;
      setText(dom.equationNote, equation.note);
      lastExplainSignature = explainSignature;
    }

    const calcSignature = [
      key,
      params.radius,
      params.omega,
      params.phase,
      info.v.toFixed(3),
      info.ac.toFixed(3),
      info.period.toFixed(3),
      info.frequency.toFixed(3)
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(info);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  function buildCalcRows(info) {
    const r = f1(info.radius);
    const w = f1(info.omega);
    const phi = f0(info.phase);
    const v = f1(info.v);
    const ac = f2(info.ac);
    const T = f2(info.period);
    const f = f2(info.frequency);

    const rows = [
      {
        name: 'Velocidad angular',
        formula: 'ω (dado)',
        result: `${w} rad/s`,
        className: 'is-neutral'
      },
      {
        name: 'Periodo',
        formula: `T = 2π / ω = 2π / ${w}`,
        result: `${T} s`,
        className: 'is-positive'
      },
      {
        name: 'Frecuencia',
        formula: `f = 1 / T = 1 / ${T}`,
        result: `${f} Hz`,
        className: 'is-positive'
      },
      {
        name: 'Velocidad tangencial',
        formula: `v = ω · r = ${w} × ${r}`,
        result: `${v} m/s`,
        className: 'is-positive'
      },
      {
        name: 'Aceleración centrípeta',
        formula: `a_c = v² / r = ${v}² / ${r}`,
        result: `${ac} m/s²`,
        className: 'is-positive'
      },
      {
        name: 'Aceleración centrípeta (ω)',
        formula: `a_c = ω² · r = ${w}² × ${r}`,
        result: `${ac} m/s²`,
        className: 'is-neutral'
      }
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

  /* ---------------------------------------------------------
     Inicio
     --------------------------------------------------------- */

  function init() {
    renderPresets();
    renderTheory();
    setupSliders();
    bindActions();
    setupResizeHandling();
    updateUI(true);
    renderScene();
    if(sceneDirty || uiDirty || (sim.started && !sim.paused && !sim.finished))scheduleFrame();
  }

  init();
})();
