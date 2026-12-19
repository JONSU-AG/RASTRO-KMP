/*
 * Interfaz, animación y dibujo Canvas del simulador de movimiento parabólico.
 * Depende de data.js y physics.js (scripts clásicos, sin módulos).
 */
(function () {
  'use strict';

  const DATA = window.SIM_DATA;
  const PHYS = window.ParabolicPhysics;

  if (!DATA || !PHYS) {
    console.error('No se pudieron cargar los datos o el motor de física.');
    return;
  }

  const LIMITS = DATA.limits;
  const GRAVITY = DATA.gravity;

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
    speedLabel: $('speedLabel'),
    timeValue: $('timeValue'),
    speedValue: $('speedValue'),
    v0: $('v0'),
    angle: $('angle'),
    gravity: $('gravity'),
    y0: $('y0'),
    v0Out: $('v0Out'),
    angleOut: $('angleOut'),
    gravityOut: $('gravityOut'),
    y0Out: $('y0Out'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    mVx: $('mVx'),
    mVy0: $('mVy0'),
    mHmax: $('mHmax'),
    mTflight: $('mTflight'),
    mRange: $('mRange'),
    mVyf: $('mVyf'),
    explainText: $('explainText'),
    equationMain: $('equationMain'),
    equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    v0: LIMITS.v0.default,
    angleDeg: LIMITS.angle.default,
    g: LIMITS.g.default,
    y0: LIMITS.y0.default
  };

  const sim = {
    t: 0,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    speed: 0,
    started: false,
    paused: false,
    finished: false,
    impact: null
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
    sim.x = 0;
    sim.y = params.y0;
    sim.vx = 0;
    sim.vy = 0;
    sim.speed = 0;
    sim.started = false;
    sim.paused = false;
    sim.finished = false;
    sim.impact = null;
    markDirty();
  }

  function markDirty() {
    sceneDirty = true; scheduleFrame();
    uiDirty = true;
  }

  function currentAnalysis() {
    return PHYS.analyze({
      v0: params.v0,
      angle: params.angleDeg,
      g: params.g,
      y0: params.y0
    });
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    {
      key: 'v0',
      input: dom.v0,
      output: dom.v0Out,
      limit: LIMITS.v0,
      valueText: () => `${f1(params.v0)} m/s`,
      ariaText: () => `velocidad inicial ${f1(params.v0)} metros por segundo`
    },
    {
      key: 'angleDeg',
      input: dom.angle,
      output: dom.angleOut,
      limit: LIMITS.angle,
      valueText: () => `${f0(params.angleDeg)}°`,
      ariaText: () => `${f0(params.angleDeg)} grados`
    },
    {
      key: 'g',
      input: dom.gravity,
      output: dom.gravityOut,
      limit: LIMITS.g,
      valueText: () => `${f1(params.g)} m/s²`,
      ariaText: () => `gravedad ${f1(params.g)} metros por segundo cuadrado`
    },
    {
      key: 'y0',
      input: dom.y0,
      output: dom.y0Out,
      limit: LIMITS.y0,
      valueText: () => `${f1(params.y0)} m`,
      ariaText: () => `altura inicial ${f1(params.y0)} metros`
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
    if (key === 'v0') {
      params.v0 = clamp(value, LIMITS.v0.min, LIMITS.v0.max);
    } else if (key === 'angleDeg') {
      params.angleDeg = clamp(value, LIMITS.angle.min, LIMITS.angle.max);
    } else if (key === 'g') {
      params.g = clamp(value, LIMITS.g.min, LIMITS.g.max);
    } else if (key === 'y0') {
      params.y0 = clamp(value, LIMITS.y0.min, LIMITS.y0.max);
    }

    if (sim.finished) resetSim();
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
    dom.presetList.innerHTML = DATA.presets.map((preset) => (
      `<button type="button" class="preset" data-preset="${preset.id}" title="${preset.title}">${preset.label}</button>`
    )).join('');

    dom.presetList.addEventListener('click', (event) => {
      const button = event.target.closest('[data-preset]');
      if (!button) return;
      const preset = DATA.presets.find((item) => item.id === button.dataset.preset);
      if (!preset) return;

      params.v0 = preset.v0;
      params.angleDeg = preset.angle;
      params.g = preset.g;
      params.y0 = preset.y0;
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
    params.v0 = LIMITS.v0.default;
    params.angleDeg = LIMITS.angle.default;
    params.g = LIMITS.g.default;
    params.y0 = LIMITS.y0.default;
    resetSim();
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Estado y textos
     --------------------------------------------------------- */

  const STATUS = {
    ready: { text: 'Listo · disparar', tone: 'ready' },
    moving: { text: 'En vuelo ↖↘', tone: 'moving' },
    paused: { text: 'En pausa', tone: 'paused' },
    finished: { text: 'Impactó el suelo', tone: 'done' }
  };

  function viewKey(info) {
    if (sim.finished) return 'finished';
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
    const speed = `${f2(Math.abs(sim.speed))} m/s`;
    const height = `${f2(sim.y)} m`;
    const rangeSoFar = `${f2(sim.x)} m`;

    switch (key) {
      case 'ready':
        return `Ajusta velocidad, ángulo, gravedad y altura inicial. Pulsa «Lanzar proyectil» para disparar.`;
      case 'moving':
        return `El proyectil está en vuelo a ${speed}, a ${height} de altura y ${rangeSoFar} de distancia horizontal.`;
      case 'paused':
        return 'Simulación en pausa. Los valores corresponden a este instante del vuelo.';
      case 'finished':
        return `El proyectil impactó el suelo a ${speed} después de ${f2(info.tFlight)} s y un alcance de ${f2(info.range)} m. Reinicia para otro lanzamiento.`;
      default:
        return 'Ajusta los controles y pulsa «Lanzar proyectil».';
    }
  }

  function buildExplanation(key, info) {
    const v0 = `${f1(params.v0)} m/s`;
    const theta = `${f0(params.angleDeg)}°`;
    const g = `${f1(params.g)} m/s²`;
    const y0 = `${f1(params.y0)} m`;
    const vx = `${f1(info.vx0)} m/s`;
    const vy0 = `${f1(info.vy0)} m/s`;
    const hMax = `${f2(info.hMax)} m`;
    const tFlight = `${f2(info.tFlight)} s`;
    const range = `${f2(info.range)} m`;
    const vyf = `${f1(Math.abs(info.vyFinal))} m/s`;

    switch (key) {
      case 'ready':
        return `<p>Prepara el lanzamiento. Los valores se calculan al instante y se actualizan al mover cualquier control.</p>`;
      case 'moving': {
        const pos = info.positionAt(sim.t);
        const x = `${f2(pos.x)} m`;
        const y = `${f2(pos.y)} m`;
        const vxT = `${f1(pos.vx)} m/s`;
        const vyT = `${f1(pos.vy)} m/s`;
        return `<p>El proyectil se encuentra en <strong>(${x}, ${y})</strong> a los <strong>${f2(sim.t)} s</strong>. Su velocidad horizontal es constante (<strong>${vxT}</strong>) y su velocidad vertical es <strong>${vyT}</strong>.</p>`;
      }
      case 'paused':
        return `<p>Vuelo en pausa. En este instante el proyectil tiene velocidad horizontal <strong>${vx}</strong> y vertical <strong>${vy0}</strong>. Al reanudar, continuará desde este estado.</p>`;
      case 'finished':
        return `<p>El proyectil recorrió <strong>${range}</strong> en horizontal y estuvo en el aire <strong>${tFlight}</strong>. Alcanzó una altura máxima de <strong>${hMax}</strong> y llegó al suelo con velocidad vertical de <strong>${vyf}</strong> (hacia abajo).</p>`;
      default:
        return '<p>Analiza cómo la velocidad, el ángulo y la gravedad modifican la trayectoria.</p>';
    }
  }

  function buildEquation(key, info) {
    switch (key) {
      case 'ready':
        return {
          equation: 'x(t) = x₀ + v₀·cos θ · t',
          note: 'Posición horizontal: movimiento rectilíneo uniforme.'
        };
      case 'moving':
        return {
          equation: 'y(t) = y₀ + v₀·sen θ · t − ½·g·t²',
          note: 'Posición vertical: movimiento rectilíneo uniformemente acelerado.'
        };
      case 'paused':
        return {
          equation: 'vᵧ(t) = v₀·sen θ − g·t',
          note: 'Velocidad vertical en función del tiempo.'
        };
      case 'finished':
        return {
          equation: `R = v₀·cos θ · t_vuelo = ${f2(info.range)} m`,
          note: `t_vuelo = ${f2(info.tFlight)} s · h_máx = ${f2(info.hMax)} m`
        };
      default:
        return { equation: 'x(t) = x₀ + v₀·cos θ · t', note: '' };
    }
  }

  /* ---------------------------------------------------------
     Panel de resultados
     --------------------------------------------------------- */

  function updateMetrics(info) {
    setText(dom.mVx, f1(info.vx0));
    setText(dom.mVy0, f1(info.vy0));
    setText(dom.mHmax, f2(info.hMax));
    setText(dom.mTflight, f2(info.tFlight));
    setText(dom.mRange, f2(info.range));
    setText(dom.mVyf, f1(info.vyFinal));
  }

  function updateReadouts() {
    const speed = sim.finished ? (sim.impact ? sim.impact.speed : 0) : sim.speed;
    setText(dom.timeLabel, sim.finished ? 't total' : 't');
    setText(dom.speedLabel, sim.finished ? 'v final' : 'v');
    setText(dom.timeValue, f2(sim.t));
    setText(dom.speedValue, f2(speed));
  }

  function updateButtons() {
    let label = 'Lanzar proyectil';
    let icon = '▶';
    let aria = 'Lanzar el proyectil y comenzar la simulación';

    if (sim.finished) {
      label = 'Reiniciar';
      icon = '↺';
      aria = 'Reiniciar la simulación';
    } else if (sim.started && sim.paused) {
      label = 'Reanudar';
      aria = 'Reanudar la simulación';
    } else if (sim.started) {
      label = 'Pausar';
      icon = '';
      aria = 'Pausar la simulación';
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
    const compact=dom.stage.clientWidth<620,w=compact?520:900,h=compact?420:520;
    const info=currentAnalysis(),maxX=Math.max(info.range*1.15,10),maxY=Math.max(info.hMax*1.15,10);
    const scale=Math.min((w-110)/maxX,(h-120)/maxY);
    return {compact,w,h,originX:60,originY:h-50,scaleX:scale,scaleY:scale,radius:6,fs:14};
  }

  function clearCanvas() {
    ctx.clearRect(0, 0, dom.scene.width, dom.scene.height);
  }

  function drawGrid(layout, info) {
    ctx.save();
    ctx.strokeStyle = '#dbe7ee';
    ctx.lineWidth = 1;
    ctx.beginPath();

    // Líneas verticales cada 5 m (hasta el alcance + margen)
    const maxX = Math.max(info.range * 1.15, 10);
    for (let mx = 0; mx <= maxX; mx += Math.max(5,Math.ceil(maxX/20/5)*5)) {
      const px = layout.originX + mx * layout.scaleX;
      ctx.moveTo(px, layout.originY);
      ctx.lineTo(px, layout.originY - info.hMax * layout.scaleY - 60);
    }

    // Líneas horizontales cada 5 m
    const maxY = Math.max(info.hMax * 1.15, 10);
    for (let my = 0; my <= maxY; my += Math.max(5,Math.ceil(maxY/16/5)*5)) {
      const py = layout.originY - my * layout.scaleY;
      ctx.moveTo(layout.originX, py);
      ctx.lineTo(layout.originX + maxX * layout.scaleX, py);
    }

    ctx.stroke();
    ctx.restore();

    // Ejes
    ctx.save();
    ctx.strokeStyle = '#8ab9b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    // Eje X (suelo)
    ctx.moveTo(layout.originX, layout.originY);
    ctx.lineTo(layout.originX + maxX * layout.scaleX, layout.originY);
    // Eje Y
    ctx.moveTo(layout.originX, layout.originY);
    ctx.lineTo(layout.originX, layout.originY - maxY * layout.scaleY - 20);
    ctx.stroke();

    // Flecha eje X
    ctx.beginPath();
    ctx.moveTo(layout.originX + maxX * layout.scaleX - 10, layout.originY - 5);
    ctx.lineTo(layout.originX + maxX * layout.scaleX, layout.originY);
    ctx.lineTo(layout.originX + maxX * layout.scaleX - 10, layout.originY + 5);
    ctx.fillStyle = '#8ab9b4';
    ctx.fill();

    // Etiquetas de ejes
    ctx.fillStyle = '#5f7a8c';
    ctx.font = `${layout.fs * 0.85}px var(--font-sans)`;
    ctx.textAlign = 'center';
    ctx.fillText('x (m)', layout.originX + maxX * layout.scaleX / 2, layout.originY + 22);
    ctx.save();
    ctx.translate(layout.originX - 28, layout.originY - maxY * layout.scaleY / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillText('y (m)', 0, 0);
    ctx.restore();

    ctx.restore();
  }

  function drawTrajectory(layout, info) {
    const points = info.trajectoryPoints(180);
    if (points.length < 2) return;

    ctx.save();
    ctx.strokeStyle = '#0f766e';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();

    const first = points[0];
    ctx.moveTo(layout.originX + first.x * layout.scaleX, layout.originY - first.y * layout.scaleY);

    for (let i = 1; i < points.length; i += 1) {
      const p = points[i];
      ctx.lineTo(layout.originX + p.x * layout.scaleX, layout.originY - p.y * layout.scaleY);
    }

    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawProjectile(layout, simState) {
    const px = layout.originX + simState.x * layout.scaleX;
    const py = layout.originY - simState.y * layout.scaleY;

    // Sombra del proyectil en el suelo
    ctx.save();
    ctx.fillStyle = 'rgba(15, 118, 110, 0.18)';
    ctx.beginPath();
    ctx.ellipse(layout.originX + simState.x * layout.scaleX, layout.originY, layout.radius * 1.4, layout.radius * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Proyectil
    ctx.save();
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#a95500';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, layout.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brillo
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(px - layout.radius * 0.35, py - layout.radius * 0.35, layout.radius * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Vectores de velocidad
    const vxAbs=Math.abs(simState.vx),vyAbs=Math.abs(simState.vy);
    const vScale=Math.max(0,Math.min(14,(layout.w-px-25)/Math.max(vxAbs,1e-9),
        (simState.vy>=0?py-25:layout.h-py-25)/Math.max(vyAbs,1e-9))); // px por (m/s)
    const vxLen = simState.vx * vScale;
    const vyLen = simState.vy * vScale;

    // vₓ (horizontal, azul)
    if (Math.abs(vxLen) > 1) {
      ctx.save();
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py - layout.radius - 4);
      ctx.lineTo(px + vxLen, py - layout.radius - 4);
      // flecha
      if (vxLen > 0) {
        ctx.moveTo(px + vxLen, py - layout.radius - 4);
        ctx.lineTo(px + vxLen - 6, py - layout.radius - 4 + 3);
        ctx.lineTo(px + vxLen - 6, py - layout.radius - 4 - 3);
      } else {
        ctx.moveTo(px + vxLen, py - layout.radius - 4);
        ctx.lineTo(px + vxLen + 6, py - layout.radius - 4 + 3);
        ctx.lineTo(px + vxLen + 6, py - layout.radius - 4 - 3);
      }
      ctx.fillStyle = '#2563eb';
      ctx.stroke();ctx.fill();
      ctx.restore();
    }

    // vᵧ (vertical, verde)
    if (Math.abs(vyLen) > 1) {
      ctx.save();
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px + layout.radius + 4, py);
      ctx.lineTo(px + layout.radius + 4, py - vyLen);
      if (vyLen > 0) {
        ctx.moveTo(px + layout.radius + 4, py - vyLen);
        ctx.lineTo(px + layout.radius + 4 - 3, py - vyLen + 6);
        ctx.lineTo(px + layout.radius + 4 - 3, py - vyLen - 6);
      } else {
        ctx.moveTo(px + layout.radius + 4, py - vyLen);
        ctx.lineTo(px + layout.radius + 4 + 3, py - vyLen + 6);
        ctx.lineTo(px + layout.radius + 4 + 3, py - vyLen - 6);
      }
      ctx.fillStyle = '#059669';
      ctx.stroke();ctx.fill();
      ctx.restore();
    }

    // Etiquetas de vectores
    ctx.fillStyle = '#1e3a5a';
    ctx.font = `${layout.fs * 0.8}px var(--font-sans)`;
    ctx.textAlign = 'start';
    if (Math.abs(vxLen) > 1) {
      ctx.fillText('vₓ', px + Math.sign(vxLen) * (Math.abs(vxLen) > 20 ? Math.abs(vxLen) - 8 : 8), py - layout.radius - 8);
    }
    if (Math.abs(vyLen) > 1) {
      ctx.fillText('vᵧ', px + layout.radius + 8, py - vyLen > py ? py - vyLen - 8 : py - vyLen + 14);
    }
  }

  function drawImpactMarker(layout, info) {
    if (!info.range) return;
    const px = layout.originX + info.range * layout.scaleX;
    const py = layout.originY;

    ctx.save();
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(px - 10, py - 10);
    ctx.lineTo(px + 10, py + 10);
    ctx.moveTo(px + 10, py - 10);
    ctx.lineTo(px - 10, py + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#e11d48';
    ctx.font = `${layout.fs * 0.85}px var(--font-sans)`;
    ctx.textAlign = 'center';
    ctx.fillText('Impacto', px, py - 14);
    ctx.restore();
  }

  function drawAlturaMaxima(layout, info) {
    if (info.deltaH <= 0) return;
    const tPeak = info.tPeak;
    const pos = info.positionAt(tPeak);
    const px = layout.originX + pos.x * layout.scaleX;
    const py = layout.originY - pos.y * layout.scaleY;

    ctx.save();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(px, layout.originY);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#b45309';
    ctx.font = `${layout.fs * 0.8}px var(--font-sans)`;
    ctx.textAlign = 'center';
    ctx.fillText(`h_máx = ${f2(info.hMax)} m`, px, py - 10);
    ctx.restore();
  }

  function renderScene() {
    if (!dom.scene) return;

    const layout = getLayout();
    layout.fs=Math.max(layout.fs||12,16*layout.w/Math.max(1,dom.stage.clientWidth));
    layout.fontSize=13*layout.w/Math.max(1,dom.stage.clientWidth);
    const viewW = layout.w;
    const viewH = layout.h;

    // Ajustar tamaño del canvas al display (retina)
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

    drawGrid(layout, info);
    drawAlturaMaxima(layout, info);
    drawTrajectory(layout, info);
    drawImpactMarker(layout, info);
    drawProjectile(layout, sim);

    // Dibujar altura inicial si y0 > 0
    if (params.y0 > 0) {
      ctx.save();
      ctx.strokeStyle = '#9ca3af';
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(layout.originX, layout.originY);
      ctx.lineTo(layout.originX, layout.originY - params.y0 * layout.scaleY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#6b7280';
      ctx.font = `${layout.fs * 0.8}px var(--font-sans)`;
      ctx.textAlign = 'right';
      ctx.fillText(`y₀ = ${f1(params.y0)} m`, layout.originX - 8, layout.originY - params.y0 * layout.scaleY / 2);
      ctx.restore();
    }
  }

  /* ---------------------------------------------------------
     Animación
     --------------------------------------------------------- */

  function advanceSimulation(dt) {
    const next = PHYS.advance(sim, currentAnalysis(), dt);

    sim.t = next.t;
    sim.x = next.x;
    sim.y = next.y;
    sim.vx = next.vx;
    sim.vy = next.vy;
    sim.speed = next.speed;
    sim.finished = next.finished;
    sim.impact = next.impact;

    if (sim.finished) {
      sim.started = false;
      sim.paused = false;
    }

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

    if (sim.started && !sim.paused && !sim.finished) {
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
    if (sim.finished) {
      resetSim();
      return;
    }

    if (!sim.started) {
      sim.started = true;
      sim.paused = false;
      sim.t = 0;
      sim.x = 0;
      sim.y = params.y0;
      const info = currentAnalysis();
      sim.vx = info.vx0;
      sim.vy = info.vy0;
      sim.speed = Math.hypot(sim.vx, sim.vy);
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
    const key = viewKey(info);

    updateStatus(key);
    setText(dom.stageHint, hintFor(key, info));
    updateMetrics(info);
    updateReadouts();
    updateButtons();

    const explainSignature = [
      key,
      params.v0,
      params.angleDeg,
      params.g,
      params.y0,
      sim.finished ? sim.t.toFixed(3) : '',
      sim.finished ? sim.x.toFixed(3) : ''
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
      params.v0,
      params.angleDeg,
      params.g,
      params.y0,
      info.vx0.toFixed(3),
      info.vy0.toFixed(3),
      info.hMax.toFixed(3),
      info.tFlight.toFixed(3),
      info.range.toFixed(3)
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(info);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  function buildCalcRows(info) {
    const v0 = f1(info.v0);
    const theta = f0(info.angleDeg);
    const g = f1(info.g);
    const y0 = f1(info.y0);
    const vx = f1(info.vx0);
    const vy0 = f1(info.vy0);
    const hMax = f2(info.hMax);
    const deltaH = f2(info.deltaH);
    const tFlight = f2(info.tFlight);
    const range = f2(info.range);
    const vyf = f1(info.vyFinal);
    const tPeak = f2(info.tPeak);
    const massNote = 'modelo de punto material';

    const rows = [
      {
        name: 'Velocidad horizontal',
        formula: `vₓ = v₀·cos θ = ${v0} × cos ${theta}°`,
        result: `${vx} m/s`,
        className: 'is-neutral'
      },
      {
        name: 'Velocidad vertical inicial',
        formula: `vᵧ₀ = v₀·sen θ = ${v0} × sen ${theta}°`,
        result: `${vy0} m/s`,
        className: 'is-neutral'
      },
      {
        name: 'Altura ganada',
        formula: `Δh = (vᵧ₀)² / (2·g) = (${vy0})² / (2 × ${g})`,
        result: `${deltaH} m`,
        className: info.deltaH > 0 ? 'is-positive' : 'is-neutral'
      },
      {
        name: 'Altura máxima',
        formula: `h<sub>máx</sub> = y₀ + Δh = ${y0} + ${deltaH}`,
        result: `${hMax} m`,
        className: 'is-positive'
      },
      {
        name: 'Tiempo al pico',
        formula: `t<sub>pico</sub> = vᵧ₀ / g = ${vy0} / ${g}`,
        result: `${tPeak} s`,
        className: info.deltaH > 0 ? 'is-positive' : 'is-neutral'
      },
      {
        name: 'Tiempo de vuelo',
        formula: `y(t) = 0 → t_vuelo = (vᵧ₀ + √(vᵧ₀² + 2·g·y₀)) / g`,
        result: `${tFlight} s`,
        className: 'is-positive'
      },
      {
        name: 'Alcance horizontal',
        formula: `R = vₓ · t_vuelo = ${vx} × ${tFlight}`,
        result: `${range} m`,
        className: 'is-positive'
      },
      {
        name: 'Velocidad vertical final',
        formula: `vᵧf = vᵧ₀ − g·t_vuelo = ${vy0} − ${g} × ${tFlight}`,
        result: `${vyf} m/s`,
        className: 'is-neutral'
      },
      {
        name: 'Rapidez al impacto',
        formula: `v = √(vₓ² + vᵧf²)`,
        result: `${f1(info.speedFinal)} m/s`,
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
