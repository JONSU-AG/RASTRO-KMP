/*
 * Interfaz, animación y dibujo Canvas del simulador de ondas mecánicas.
 * Depende de data.js y physics.js (scripts clásicos, sin módulos).
 */
(function () {
  'use strict';

  const DATA = window.SIM_DATA;
  const PHYS = window.WavePhysics;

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
    frontLabel: $('frontLabel'),
    timeValue: $('timeValue'),
    frontValue: $('frontValue'),
    amplitude: $('amplitude'),
    frequency: $('frequency'),
    velocity: $('velocity'),
    amplitudeOut: $('amplitudeOut'),
    frequencyOut: $('frequencyOut'),
    velocityOut: $('velocityOut'),
    waveTypeOut: $('waveTypeOut'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    mWavelength: $('mWavelength'),
    mPeriod: $('mPeriod'),
    mK: $('mK'),
    mOmega: $('mOmega'),
    explainText: $('explainText'),
    equationMain: $('equationMain'),
    equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    amplitude: LIMITS.amplitude.default,
    frequency: LIMITS.frequency.default,
    velocity: LIMITS.velocity.default,
    waveType: 'transverse' // 'transverse' | 'longitudinal'
  };

  const sim = {
    t: 0,
    started: false,
    paused: false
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
      amplitude: params.amplitude,
      frequency: params.frequency,
      velocity: params.velocity
    });
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    {
      key: 'amplitude',
      input: dom.amplitude,
      output: dom.amplitudeOut,
      limit: LIMITS.amplitude,
      valueText: () => `${f1(params.amplitude)} m`,
      ariaText: () => `amplitud ${f1(params.amplitude)} metros`
    },
    {
      key: 'frequency',
      input: dom.frequency,
      output: dom.frequencyOut,
      limit: LIMITS.frequency,
      valueText: () => `${f1(params.frequency)} Hz`,
      ariaText: () => `frecuencia ${f1(params.frequency)} hercios`
    },
    {
      key: 'velocity',
      input: dom.velocity,
      output: dom.velocityOut,
      limit: LIMITS.velocity,
      valueText: () => `${f1(params.velocity)} m/s`,
      ariaText: () => `velocidad ${f1(params.velocity)} metros por segundo`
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
    if (key === 'amplitude') {
      params.amplitude = clamp(value, LIMITS.amplitude.min, LIMITS.amplitude.max);
    } else if (key === 'frequency') {
      params.frequency = clamp(value, LIMITS.frequency.min, LIMITS.frequency.max);
    } else if (key === 'velocity') {
      params.velocity = clamp(value, LIMITS.velocity.min, LIMITS.velocity.max);
    }

    if (!sim.started) {
      syncSliders();
      markDirty();
    } else {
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

  function bindWaveTypeButtons() {
    dom.waveTypeOut = dom.waveTypeOut;
    const buttons = document.querySelectorAll('.wave-type-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        params.waveType = btn.dataset.type;
        const label = btn.dataset.type === 'transverse' ? 'Transversal' : 'Longitudinal';
        dom.waveTypeOut.textContent = label;
        markDirty();
      });
    });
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

      params.amplitude = preset.amplitude;
      params.frequency = preset.frequency;
      params.velocity = preset.velocity;
      params.waveType = preset.type;

      // Actualizar botones de tipo
      const buttons = document.querySelectorAll('.wave-type-btn');
      buttons.forEach((b) => {
        b.setAttribute('aria-pressed', b.dataset.type === preset.type ? 'true' : 'false');
      });
      dom.waveTypeOut.textContent = preset.type === 'transverse' ? 'Transversal' : 'Longitudinal';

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
    params.amplitude = LIMITS.amplitude.default;
    params.frequency = LIMITS.frequency.default;
    params.velocity = LIMITS.velocity.default;
    params.waveType = 'transverse';
    const buttons = document.querySelectorAll('.wave-type-btn');
    buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.type === 'transverse' ? 'true' : 'false'));
    dom.waveTypeOut.textContent = 'Transversal';
    resetSim();
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Estado y textos
     --------------------------------------------------------- */

  const STATUS = {
    ready: { text: 'Listo · generar onda', tone: 'ready' },
    moving: { text: 'Onda propagándose →', tone: 'moving' },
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
    const lambda = `${f2(info.wavelength)} m`;
    const T = `${f2(info.period)} s`;
    const v = `${f1(params.velocity)} m/s`;

    switch (key) {
      case 'ready':
        return `Onda ${params.waveType === 'transverse' ? 'transversal' : 'longitudinal'}. A = ${f1(params.amplitude)} m, f = ${f1(params.frequency)} Hz, v = ${v}. Pulsa «Generar onda».`;
      case 'moving': {
        const front = `${f2(sim.t * params.velocity)} m`;
        return `La onda se propaga a ${v}. Referencia de fase en x = ${front}. Longitud de onda: ${lambda}, periodo: ${T}.`;
      }
      case 'paused':
        return `Onda en pausa. Referencia de fase en x = ${f2(sim.t * params.velocity)} m.`;
      default:
        return 'Selecciona tipo de onda y ajusta los parámetros.';
    }
  }

  function buildExplanation(key, info) {
    const A = `${f1(params.amplitude)} m`;
    const f = `${f1(params.frequency)} Hz`;
    const v = `${f1(params.velocity)} m/s`;
    const lambda = `${f2(info.wavelength)} m`;
    const T = `${f2(info.period)} s`;
    const tipo = params.waveType === 'transverse' ? 'transversal' : 'longitudinal';

    switch (key) {
      case 'ready':
        return `<p>Prepara la onda ${tipo}. Los valores se calculan al instante y se actualizan al mover cualquier control.</p>`;
      case 'moving': {
        const front = `${f2(sim.t * params.velocity)} m`;
        return `<p>La onda ${tipo} se propaga hacia la derecha a ${v}. En <strong>${f2(sim.t)} s</strong> la referencia de fase está en <strong>x = ${front}</strong>. Cada partícula oscila alrededor de su posición de equilibrio sin viajar con la onda.</p>`;
      }
      case 'paused':
        return `<p>Onda ${tipo} en pausa. Amplitud ${A}, longitud de onda ${lambda}, periodo ${T}. El medio oscila; la perturbación avanza.</p>`;
      default:
        return '<p>Analiza cómo la amplitud, frecuencia y velocidad afectan a la propagación de la onda.</p>';
    }
  }

  function buildEquation(key, info) {
    switch (key) {
      case 'ready':
        return {
          equation: 'λ = v / f',
          note: 'Longitud de onda.'
        };
      case 'moving':
        return {
          equation: 'y(x,t) = A·sen(kx − ωt)',
          note: 'Desplazamiento del medio en posición x e instante t.'
        };
      case 'paused':
        return {
          equation: 'v = λ·f = ω/k',
          note: 'Velocidad de propagación.'
        };
      default:
        return { equation: 'λ = v / f', note: '' };
    }
  }

  /* ---------------------------------------------------------
     Panel de resultados
     --------------------------------------------------------- */

  function updateMetrics(info) {
    setText(dom.mWavelength, f2(info.wavelength));
    setText(dom.mPeriod, f2(info.period));
    setText(dom.mK, f2(info.k));
    setText(dom.mOmega, f2(info.omega));
  }

  function updateReadouts() {
    const front = sim.t * params.velocity;
    setText(dom.timeValue, f2(sim.t));
    setText(dom.frontValue, f2(front));
  }

  function updateButtons() {
    let label = 'Generar onda';
    let icon = '▶';
    let aria = 'Generar la onda y comenzar la propagación';

    if (sim.started && sim.paused) {
      label = 'Reanudar';
      aria = 'Reanudar la propagación';
    } else if (sim.started) {
      label = 'Pausar';
      icon = '';
      aria = 'Pausar la propagación';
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
    const stageWidth = dom.stage ? dom.stage.clientWidth : 840;
    const compact = stageWidth > 0 && stageWidth < 620;

    if (compact) {
      return {
        compact: true,
        w: 520,
        h: 380,
        originX: 40,
        originY: 190,
        scaleX: 45,   // px por metro en x
        scaleY: Math.min(55,145/Math.max(params.amplitude,1e-9)),   // px por metro en y
        fs: 13
      };
    }

    return {
      compact: false,
      w: 840,
      h: 420,
      originX: 60,
      originY: 210,
      scaleX: 80,     // px por metro en x
      scaleY: Math.min(90,165/Math.max(params.amplitude,1e-9)),     // px por metro en y
      fs: 15
    };
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, dom.scene.width, dom.scene.height);
  }

  function drawGrid(layout, info) {
    ctx.save();
    ctx.strokeStyle = '#dbe7ee';
    ctx.lineWidth = 1;
    ctx.beginPath();

    // Líneas verticales cada 1 m
    const viewW = (layout.w - layout.originX - 40) / layout.scaleX;
    for (let mx = 0; mx <= viewW; mx += 1) {
      const px = layout.originX + mx * layout.scaleX;
      ctx.moveTo(px, layout.originY - info.amplitude * layout.scaleY - 40);
      ctx.lineTo(px, layout.originY + info.amplitude * layout.scaleY + 40);
    }

    // Líneas horizontales
    const maxY = Math.max(info.amplitude * 1.5, 1);
    for (let my = -maxY; my <= maxY; my += 0.5) {
      const py = layout.originY - my * layout.scaleY;
      ctx.moveTo(layout.originX, py);
      ctx.lineTo(layout.w - 40, py);
    }

    ctx.stroke();
    ctx.restore();

    // Ejes
    ctx.save();
    ctx.strokeStyle = '#8ab9b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(layout.originX, layout.originY);
    ctx.lineTo(layout.w - 40, layout.originY); // eje x
    ctx.moveTo(layout.originX, layout.originY - info.amplitude * layout.scaleY - 30);
    ctx.lineTo(layout.originX, layout.originY + info.amplitude * layout.scaleY + 30); // eje y
    ctx.stroke();

    // Flecha eje x (dirección de propagación)
    ctx.beginPath();
    ctx.moveTo(layout.w - 50, layout.originY - 5);
    ctx.lineTo(layout.w - 40, layout.originY);
    ctx.lineTo(layout.w - 50, layout.originY + 5);
    ctx.fillStyle = '#8ab9b4';
    ctx.fill();

    ctx.fillStyle = '#5f7a8c';
    ctx.font = `${layout.fs * 0.85}px var(--font-sans)`;
    ctx.textAlign = 'center';
    ctx.fillText('x (m)', layout.originX + (layout.w - layout.originX - 40) / 2, layout.originY + 24);
    ctx.restore();
  }

  function drawTransverseWave(layout, info, simState) {
    const lambda = info.wavelength;
    const k = info.k;
    const omega = info.omega;
    const A = info.amplitude;

    // Dibujar la onda como una línea continua
    const samples = Math.min(1600,Math.max(400,Math.ceil(((layout.w-layout.originX-60)/layout.scaleX)/info.wavelength*24)));
    const viewW = (layout.w - layout.originX - 60) / layout.scaleX; // metros visibles

    ctx.save();
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 3;
    ctx.beginPath();

    const xStart = 0;
    const xEnd = viewW;
    const step = xEnd / samples;

    let first = true;
    for (let i = 0; i <= samples; i += 1) {
      const x = (xEnd / samples) * i;
      const y = A * Math.sin(k * x - omega * simState.t);
      const px = layout.originX + x * layout.scaleX;
      const py = layout.originY - y * layout.scaleY;
      if (first) {
        ctx.moveTo(px, py);
        first = false;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();

    // Línea de equilibrio (y=0)
    ctx.save();
    ctx.strokeStyle = '#b9c6d0';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(layout.originX, layout.originY);
    ctx.lineTo(layout.originX + xEnd * layout.scaleX, layout.originY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Dibujar partículas (puntos) en posiciones discretas para mostrar el movimiento del medio
    const particleCount = Math.min(24, Math.floor(xEnd / 0.5));
    for (let i = 0; i <= particleCount; i += 1) {
      const x = (xEnd / particleCount) * i;
      const y = A * Math.sin(k * x - omega * simState.t);
      const px = layout.originX + x * layout.scaleX;
      const py = layout.originY - y * layout.scaleY;

      ctx.save();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  function drawLongitudinalWave(layout, info, simState) {
    const lambda = info.wavelength;
    const k = info.k;
    const omega = info.omega;
    const A = info.amplitude;

    const viewW = (layout.w - layout.originX - 60) / layout.scaleX;
    const xEnd = viewW;

    // Posiciones de equilibrio de las partículas
    const particleCount = 40;
    ctx.save();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;

    // Dibujar la "cuerda" de partículas conectadas (resorte)
    const samples = 200;
    ctx.beginPath();
    let first = true;
    for (let i = 0; i <= samples; i += 1) {
      const x = (xEnd / samples) * i;
      const s = Math.min(A,.8/Math.max(k,1e-9)) * Math.sin(k*x-omega*simState.t); // desplazamiento longitudinal
      const px = layout.originX + (x + s) * layout.scaleX;
      const py = layout.originY;
      if (first) {
        ctx.moveTo(px, py);
        first = false;
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();
    ctx.restore();

    // Dibujar partículas individuales
    for (let i = 0; i <= particleCount; i += 1) {
      const x = (xEnd / particleCount) * i;
      const s = Math.min(A,.8/Math.max(k,1e-9)) * Math.sin(k*x-omega*simState.t);
      const px = layout.originX + (x + s) * layout.scaleX;
      const py = layout.originY;

      // Color según compresión (cerca de otras) o rarefacción
      ctx.save();
      ctx.fillStyle = '#a95500';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Línea de referencia de equilibrio
    ctx.save();
    ctx.strokeStyle = '#b9c6d0';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(layout.originX, layout.originY);
    ctx.lineTo(layout.originX + xEnd * layout.scaleX, layout.originY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawFrontMarker(layout, info, simState) {
    const front = sim.t * info.velocity;
    const px = layout.originX + front * layout.scaleX;

    ctx.save();
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(px, layout.originY - info.amplitude * layout.scaleY - 20);
    ctx.lineTo(px, layout.originY + info.amplitude * layout.scaleY + 20);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#be123c';
    ctx.font = `${layout.fs * 0.85}px var(--font-sans)`;
    ctx.textAlign = 'center';
    ctx.fillText('fase', px, layout.originY - info.amplitude * layout.scaleY - 30);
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

    const info = currentAnalysis();
    sim.frontPosition = sim.t * info.velocity;

    drawGrid(layout, info);

    if (params.waveType === 'transverse') {
      drawTransverseWave(layout, info, sim);
    } else {
      drawLongitudinalWave(layout, info, sim);
    }

    if (sim.started && sim.t > 0) {
      drawFrontMarker(layout, info, sim);
    }
  }

  /* ---------------------------------------------------------
     Animación
     --------------------------------------------------------- */

  function advanceSimulation(dt) {
    if (!(dt > 0)) return;
    sim.t += dt;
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
      params.amplitude,
      params.frequency,
      params.velocity,
      params.waveType,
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
      params.amplitude,
      params.frequency,
      params.velocity,
      params.waveType,
      info.wavelength.toFixed(3),
      info.period.toFixed(3),
      info.k.toFixed(3),
      info.omega.toFixed(3)
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(info);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  function buildCalcRows(info) {
    const A = f1(info.amplitude);
    const f = f1(info.frequency);
    const v = f1(info.velocity);
    const lambda = f2(info.wavelength);
    const T = f2(info.period);
    const k = f2(info.k);
    const omega = f2(info.omega);

    const rows = [
      {
        name: 'Longitud de onda',
        formula: `λ = v / f = ${v} / ${f}`,
        result: `${lambda} m`,
        className: 'is-positive'
      },
      {
        name: 'Periodo',
        formula: `T = 1 / f = 1 / ${f}`,
        result: `${T} s`,
        className: 'is-positive'
      },
      {
        name: 'Número de onda',
        formula: `k = 2π / λ = 2π / ${lambda}`,
        result: `${k} rad/m`,
        className: 'is-neutral'
      },
      {
        name: 'Frecuencia angular',
        formula: `ω = 2π·f = 2π × ${f}`,
        result: `${omega} rad/s`,
        className: 'is-neutral'
      },
      {
        name: 'Verificación v = ω/k',
        formula: `v = ${omega} / ${k}`,
        result: `${f2(info.vCheck)} m/s`,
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
    bindWaveTypeButtons();
    bindActions();
    setupResizeHandling();
    updateUI(true);
    renderScene();
    if(sceneDirty || uiDirty || (sim.started && !sim.paused && !sim.finished))scheduleFrame();
  }

  init();
})();
