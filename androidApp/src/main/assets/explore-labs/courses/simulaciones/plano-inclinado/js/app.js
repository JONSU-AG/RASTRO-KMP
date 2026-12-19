/*
 * Interfaz, animación y dibujo SVG del simulador de plano inclinado.
 * Depende de data.js y physics.js (scripts clásicos, sin módulos).
 */
(function () {
  'use strict';

  const DATA = window.SIM_DATA;
  const PHYS = window.PlanoInclinadoPhysics;

  if (!DATA || !PHYS) {
    console.error('No se pudieron cargar los datos o el motor de física.');
    return;
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const LIMITS = DATA.limits;
  const PLANE_LENGTH = DATA.planeLength;
  const GRAVITY = DATA.gravity;

  const $ = (id) => document.getElementById(id);

  const dom = {
    stage: $('stage'),
    scene: $('scene'),
    rampLayer: $('rampLayer'),
    blockLayer: $('blockLayer'),
    vectorLayer: $('vectorLayer'),
    sceneDesc: $('sceneDesc'),
    statusPill: $('statusPill'),
    statusText: $('statusText'),
    stageHint: $('stageHint'),
    btnPlay: $('btnPlay'),
    btnImpulse: $('btnImpulse'),
    btnReset: $('btnReset'),
    btnDefaults: $('btnDefaults'),
    playLabel: $('playLabel'),
    playIcon: $('playIcon'),
    timeLabel: $('timeLabel'),
    speedLabel: $('speedLabel'),
    timeValue: $('timeValue'),
    speedValue: $('speedValue'),
    angle: $('angle'),
    mass: $('mass'),
    muS: $('muS'),
    muK: $('muK'),
    angleOut: $('angleOut'),
    massOut: $('massOut'),
    muSOut: $('muSOut'),
    muKOut: $('muKOut'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    mWeight: $('mWeight'),
    mParallel: $('mParallel'),
    mPerp: $('mPerp'),
    mNormal: $('mNormal'),
    mFriction: $('mFriction'),
    mAccel: $('mAccel'),
    frictionTag: $('frictionTag'),
    accelNote: $('accelNote'),
    mFsMax: $('mFsMax'),
    mFk: $('mFk'),
    mCritical: $('mCritical'),
    explainText: $('explainText'),
    equationMain: $('equationMain'),
    equationNote: $('equationNote'),
    calcList: $('calcList'),
    vectorToggles: Array.from(document.querySelectorAll('.vector-toggle'))
  };

  const params = {
    angleDeg: LIMITS.angle.default,
    mass: LIMITS.mass.default,
    muS: LIMITS.muS.default,
    muK: LIMITS.muK.default
  };

  const sim = {
    x: DATA.startFraction * PLANE_LENGTH,
    v: 0,
    t: 0,
    started: false,
    paused: false,
    finished: false,
    end: null,
    impactVelocity: 0
  };

  const visible = {
    weight: true,
    components: true,
    normal: true,
    friction: true,
    velocity: true
  };

  let sceneDirty = true;
  let uiDirty = true;
  let lastFrameTime = null;
  let lastUiTime = 0;
  let lastRampKey = '';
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

  function initialX() {
    return DATA.startFraction * PLANE_LENGTH;
  }

  function resetSim() {
    sim.x = initialX();
    sim.v = 0;
    sim.t = 0;
    sim.started = false;
    sim.paused = false;
    sim.finished = false;
    sim.end = null;
    sim.impactVelocity = 0;
    markDirty();
  }

  function markDirty() {
    sceneDirty = true;
    uiDirty = true;
  }

  function currentInfo() {
    const velocity = sim.finished ? sim.impactVelocity : sim.v;
    return PHYS.analyze({
      angleDeg: params.angleDeg,
      mass: params.mass,
      muS: params.muS,
      muK: params.muK,
      gravity: GRAVITY,
      velocity
    });
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    {
      key: 'angleDeg',
      input: dom.angle,
      output: dom.angleOut,
      limit: LIMITS.angle,
      valueText: () => `${f0(params.angleDeg)}°`,
      ariaText: () => `${f0(params.angleDeg)} grados`
    },
    {
      key: 'mass',
      input: dom.mass,
      output: dom.massOut,
      limit: LIMITS.mass,
      valueText: () => `${f1(params.mass)} kg`,
      ariaText: () => `${f1(params.mass)} kilogramos`
    },
    {
      key: 'muS',
      input: dom.muS,
      output: dom.muSOut,
      limit: LIMITS.muS,
      valueText: () => f2(params.muS),
      ariaText: () => `coeficiente de rozamiento estático ${f2(params.muS)}`
    },
    {
      key: 'muK',
      input: dom.muK,
      output: dom.muKOut,
      limit: LIMITS.muK,
      valueText: () => f2(params.muK),
      ariaText: () => `coeficiente de rozamiento cinético ${f2(params.muK)}`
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

    if (key === 'angleDeg') {
      params.angleDeg = clamp(value, LIMITS.angle.min, LIMITS.angle.max);
    } else if (key === 'mass') {
      params.mass = clamp(value, LIMITS.mass.min, LIMITS.mass.max);
    } else if (key === 'muS') {
      params.muS = clamp(value, LIMITS.muS.min, LIMITS.muS.max);
      if (params.muK > params.muS) params.muK = params.muS;
    } else if (key === 'muK') {
      value = clamp(value, LIMITS.muK.min, LIMITS.muK.max);
      if (value > params.muS) value = params.muS;
      params.muK = value;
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

      params.angleDeg = preset.angle;
      params.mass = preset.mass;
      params.muS = preset.muS;
      params.muK = Math.min(preset.muK, preset.muS);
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

  function bindVectorToggles() {
    dom.vectorToggles.forEach((button) => {
      button.addEventListener('click', () => {
        const key = button.dataset.vector;
        if (!(key in visible)) return;
        visible[key] = !visible[key];
        button.setAttribute('aria-pressed', String(visible[key]));
        markDirty();
      });
    });
  }

  function resetToDefaults() {
    params.angleDeg = LIMITS.angle.default;
    params.mass = LIMITS.mass.default;
    params.muS = LIMITS.muS.default;
    params.muK = LIMITS.muK.default;
    resetSim();
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Estado y textos
     --------------------------------------------------------- */

  const STATUS = {
    'ready-slide': { text: 'Listo · deslizará', tone: 'ready' },
    'ready-rest': { text: 'Listo · en equilibrio', tone: 'ready' },
    down: { text: 'Deslizando ↓', tone: 'moving' },
    up: { text: 'Subiendo ↑', tone: 'moving' },
    static: { text: 'En reposo', tone: 'rest' },
    paused: { text: 'En pausa', tone: 'paused' },
    'finished-bottom': { text: 'Llegó a la base', tone: 'done' },
    'finished-top': { text: 'Llegó arriba', tone: 'done' }
  };

  function viewKey(info) {
    if (!sim.started) return info.willSlide ? 'ready-slide' : 'ready-rest';
    if (sim.finished) return sim.end === 'top' ? 'finished-top' : 'finished-bottom';
    if (sim.paused) return 'paused';
    if (sim.v > 0.03) return 'down';
    if (sim.v < -0.03) return 'up';
    return info.willSlide ? 'down' : 'static';
  }

  function updateStatus(key) {
    const status = STATUS[key] || STATUS['ready-rest'];
    if (status.text === lastStatusText && status.tone === lastStatusTone) return;
    dom.statusPill.dataset.tone = status.tone;
    dom.statusText.textContent = status.text;
    lastStatusText = status.text;
    lastStatusTone = status.tone;
  }

  function hintFor(key, info) {
    const pPar = `${f1(info.weightParallel)} N`;
    const fMax = `${f1(info.fsMax)} N`;
    const fReal = `${f1(info.frictionMagnitude)} N`;
    const accel = `${f2(Math.abs(info.acceleration))} m/s²`;
    const speed = `${f2(Math.abs(sim.impactVelocity))} m/s`;

    switch (key) {
      case 'ready-slide':
        return `Al soltar, P∥ (${pPar}) superará la fricción estática máxima (${fMax}): el bloque deslizará.`;
      case 'ready-rest':
        return `Al soltar, la fricción estática se ajustará a ${fReal} y el bloque permanecerá en reposo.`;
      case 'down':
        return `El rozamiento cinético (${fReal}) se opone al movimiento. Aceleración: ${accel} hacia abajo del plano.`;
      case 'up':
        return `El bloque sube: la gravedad y el rozamiento cinético lo frenan con ${accel} hacia abajo del plano.`;
      case 'static':
        return `La fricción estática (${fReal}) equilibra la componente del peso. Prueba a aumentar el ángulo.`;
      case 'paused':
        return 'Simulación en pausa. Los valores y los vectores corresponden a este instante.';
      case 'finished-bottom':
        return `El bloque llegó a la base a ${speed} en ${f2(sim.t)} s. Reinicia para probar otra configuración.`;
      case 'finished-top':
        return `El bloque alcanzó el extremo superior a ${speed}. Los valores muestran el último instante de movimiento.`;
      default:
        return 'Ajusta los controles y pulsa «Soltar bloque».';
    }
  }

  function buildExplanation(key, info) {
    const theta = `${f0(params.angleDeg)}°`;
    const pPar = `${f1(info.weightParallel)} N`;
    const pPerp = `${f1(info.weightPerpendicular)} N`;
    const normal = `${f1(info.normal)} N`;
    const fMax = `${f1(info.fsMax)} N`;
    const fK = `${f1(info.fkMax)} N`;
    const fReal = `${f1(info.frictionMagnitude)} N`;
    const aAbs = `${f2(Math.abs(info.acceleration))} m/s²`;
    const netAbs = `${f1(Math.abs(info.netForce))} N`;
    const direction = info.acceleration >= 0 ? 'hacia abajo del plano' : 'hacia arriba del plano';
    const finalSpeed = `${f2(Math.abs(sim.impactVelocity))} m/s`;

    switch (key) {
      case 'ready-slide':
        return `<p>Con θ = ${theta}, la componente del peso a lo largo del plano es <strong>${pPar}</strong>, pero la fricción estática máxima solo alcanza <strong>${fMax}</strong>. Al soltar, la fricción no podrá retenerlo: comenzará a deslizar hacia abajo. Una vez en movimiento actuará el rozamiento cinético, de <strong>${fK}</strong>, y la aceleración será <strong>${aAbs}</strong>.</p>`;

      case 'ready-rest':
        return `<p>La componente del peso es <strong>${pPar}</strong> y la fricción estática máxima es <strong>${fMax}</strong>. Como P∥ ≤ f<sub>s,máx</sub>, la fricción estática se ajusta a <strong>${fReal}</strong> para equilibrarlo. Al soltarlo, el bloque permanece en reposo y su aceleración es cero.</p>`;

      case 'down': {
        const netSentence = info.acceleration >= 0
          ? `La fuerza neta es <strong>${netAbs}</strong> hacia abajo del plano.`
          : `La fuerza neta es <strong>${netAbs}</strong> hacia arriba del plano: el bloque frena.`;
        return `<p>El bloque desliza hacia abajo. El rozamiento cinético (<strong>${fK}</strong>) apunta hacia arriba del plano y la componente del peso (<strong>${pPar}</strong>) hacia abajo. ${netSentence} Por eso la aceleración es <strong>${aAbs}</strong> ${direction}.</p>`;
      }

      case 'up':
        return `<p>El bloque se mueve hacia arriba por el plano. El rozamiento cinético (<strong>${fK}</strong>) apunta ahora hacia abajo, igual que la componente del peso (<strong>${pPar}</strong>): ambas fuerzas frenan el movimiento. La fuerza neta es <strong>${netAbs}</strong> y la aceleración, <strong>${aAbs}</strong> hacia abajo del plano.</p>`;

      case 'static':
        return `<p>El bloque está en reposo. La fricción estática toma el valor necesario para equilibrar la componente del peso: <strong>f<sub>s</sub> = ${fReal}</strong>. Podría crecer hasta <strong>${fMax}</strong> antes de que el bloque comience a moverse. La aceleración es cero.</p>`;

      case 'paused': {
        const motion = info.motion === 'up' ? 'subía' : info.motion === 'down' ? 'deslizaba' : 'estaba en reposo';
        return `<p>La simulación está en pausa. En ese instante el bloque ${motion}. Los valores y los vectores permanecen congelados; al reanudar, el movimiento continuará desde este mismo estado.</p>`;
      }

      case 'finished-bottom':
        return `<p>El bloque llegó a la base con una rapidez de <strong>${finalSpeed}</strong> después de <strong>${f2(sim.t)} s</strong>. Durante el descenso, la fuerza neta fue <strong>${netAbs}</strong> y la aceleración, <strong>${aAbs}</strong>. El plano termina en la base, por eso se detiene allí.</p>`;

      case 'finished-top':
        return `<p>El bloque alcanzó el extremo superior con una rapidez de <strong>${finalSpeed}</strong> después de <strong>${f2(sim.t)} s</strong>. Mientras subía, la componente del peso y el rozamiento cinético apuntaban hacia abajo del plano. Los valores mostrados corresponden al último instante de movimiento.</p>`;

      default:
        return `<p>Analiza cómo el ángulo, la masa y el rozamiento modifican las fuerzas sobre el bloque.</p>`;
    }
  }

  function buildEquation(key, info) {
    const aAbs = `${f2(Math.abs(info.acceleration))} m/s²`;
    const direction = info.acceleration >= 0 ? 'hacia abajo del plano' : 'hacia arriba del plano';
    const finalSpeed = `${f2(Math.abs(sim.impactVelocity))} m/s`;

    switch (key) {
      case 'ready-slide':
        return {
          equation: `a = (P∥ − f<sub>k</sub>) / m = ${aAbs}`,
          note: `Valor previsto al soltar · dirección: ${direction}.`
        };
      case 'ready-rest':
      case 'static':
        return {
          equation: 'a = 0 m/s²',
          note: `P∥ ≤ f<sub>s,máx</sub> · equilibrio estático.`
        };
      case 'down':
        return {
          equation: `a = (P∥ − f<sub>k</sub>) / m = ${aAbs}`,
          note: `Fuerza neta = ${f1(Math.abs(info.netForce))} N · ${direction}.`
        };
      case 'up':
        return {
          equation: `a = (P∥ + f<sub>k</sub>) / m = ${aAbs}`,
          note: `La aceleración apunta ${direction}: el bloque frena.`
        };
      case 'paused':
        if (Math.abs(info.acceleration) < 1e-6) {
          return { equation: 'a = 0 m/s²', note: 'Simulación en pausa · equilibrio estático.' };
        }
        return {
          equation: info.motion === 'up'
            ? `a = (P∥ + f<sub>k</sub>) / m = ${aAbs}`
            : `a = (P∥ − f<sub>k</sub>) / m = ${aAbs}`,
          note: `Simulación en pausa · dirección: ${direction}.`
        };
      case 'finished-bottom':
        return {
          equation: `v<sub>final</sub> = ${finalSpeed}`,
          note: `t total = ${f2(sim.t)} s · fuerzas del último instante de movimiento.`
        };
      case 'finished-top':
        return {
          equation: `v<sub>final</sub> = ${finalSpeed}`,
          note: `t total = ${f2(sim.t)} s · resumen del ascenso.`
        };
      default:
        return { equation: 'a = 0 m/s²', note: '' };
    }
  }

  /* ---------------------------------------------------------
     Panel de resultados
     --------------------------------------------------------- */

  function updateMetrics(info, key) {
    setText(dom.mWeight, f1(info.weight));
    setText(dom.mParallel, f1(info.weightParallel));
    setText(dom.mPerp, f1(info.weightPerpendicular));
    setText(dom.mNormal, f1(info.normal));
    setText(dom.mFriction, f1(info.frictionMagnitude));
    setText(dom.mAccel, f2(Math.abs(info.acceleration)));
    setText(dom.mFsMax, `${f1(info.fsMax)} N`);
    setText(dom.mFk, `${f1(info.fkMax)} N`);
    setText(dom.mCritical, `${f1(info.criticalAngle)}°`);

    let tag = 'cinético';
    let tagKind = 'kinetic';
    if (info.frictionType === 'static') {
      tag = 'estático';
      tagKind = 'static';
    }
    if (key === 'ready-slide') {
      tag = 'previsto';
      tagKind = 'predicted';
    }
    dom.frictionTag.dataset.kind = tagKind;
    setText(dom.frictionTag, tag);

    let note = 'sin movimiento';
    if (key === 'finished-bottom' || key === 'finished-top') {
      note = 'último instante';
    } else if (key === 'ready-slide') {
      note = 'al soltar';
    } else if (Math.abs(info.acceleration) > 0.005) {
      note = info.acceleration > 0 ? 'hacia abajo del plano' : 'hacia arriba del plano';
    }
    setText(dom.accelNote, note);
  }

  function updateReadouts() {
    const speed = sim.finished ? Math.abs(sim.impactVelocity) : Math.abs(sim.v);
    setText(dom.timeLabel, sim.finished ? 't total' : 't');
    setText(dom.speedLabel, sim.finished ? 'v final' : 'v');
    setText(dom.timeValue, f2(sim.t));
    setText(dom.speedValue, f2(speed));
  }

  function updateButtons() {
    let label = 'Soltar bloque';
    let icon = '▶';
    let aria = 'Soltar el bloque y comenzar la simulación';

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

    const canImpulse = !sim.paused && !sim.finished && Math.abs(sim.v) <= 0.05;
    dom.btnImpulse.disabled = !canImpulse;
    dom.btnImpulse.title = canImpulse
      ? 'Aplica una velocidad inicial de 3 m/s hacia arriba del plano'
      : 'El impulso solo se puede aplicar cuando el bloque está detenido';
  }

  function updateSceneDescription(key) {
    const state = (STATUS[key] || STATUS['ready-rest']).text;
    dom.sceneDesc.textContent =
      `Bloque de ${f1(params.mass)} kilogramos sobre un plano inclinado de ${f0(params.angleDeg)} grados. ` +
      `Estado: ${state}. Las flechas representan el peso, sus componentes paralela y perpendicular, ` +
      'la fuerza normal, el rozamiento y la velocidad.';
  }

  function buildCalcRows(info) {
    const isStatic = info.frictionType === 'static';
    const holds = info.canStayAtRest;
    const pPar = f1(info.weightParallel);
    const pPerp = f1(info.weightPerpendicular);
    const normal = f1(info.normal);
    const fMax = f1(info.fsMax);
    const fK = f1(info.fkMax);
    const fReal = f1(info.frictionMagnitude);
    const mass = f1(info.mass);
    const muS = f2(info.muS);
    const muK = f2(info.muK);
    const angle = f0(info.angleDeg);
    const rows = [];

    rows.push({
      name: 'Peso',
      formula: `P = m·g = ${mass} × ${f1(GRAVITY)}`,
      result: `${f1(info.weight)} N`
    });

    rows.push({
      name: 'Componente paralela',
      formula: `P∥ = P·sen θ = ${f1(info.weight)} × sen ${angle}°`,
      result: `${pPar} N`
    });

    rows.push({
      name: 'Componente perpendicular',
      formula: `P⊥ = P·cos θ = ${f1(info.weight)} × cos ${angle}°`,
      result: `${pPerp} N`
    });

    rows.push({
      name: 'Fuerza normal',
      formula: `N = P⊥ = ${pPerp}`,
      result: `${normal} N`
    });

    rows.push({
      name: 'Fricción estática máx.',
      formula: `f<sub>s,máx</sub> = μ<sub>s</sub>·N = ${muS} × ${normal}`,
      result: `${fMax} N`
    });

    rows.push({
      name: 'Fricción cinética',
      formula: `f<sub>k</sub> = μ<sub>k</sub>·N = ${muK} × ${normal}`,
      result: `${fK} N`
    });

    rows.push({
      name: isStatic ? 'Fricción estática real' : 'Fricción en movimiento',
      formula: isStatic
        ? `f<sub>s</sub> = P∥ = ${pPar}`
        : `f<sub>k</sub> = μ<sub>k</sub>·N = ${muK} × ${normal}`,
      result: `${fReal} N`,
      className: 'is-neutral'
    });

    rows.push({
      name: 'Umbral de deslizamiento',
      formula: `P∥ = ${pPar} N ${holds ? '≤' : '>'} f<sub>s,máx</sub> = ${fMax} N`,
      result: holds ? 'se sostiene' : 'desliza',
      className: holds ? 'is-positive' : 'is-warning'
    });

    if (isStatic) {
      rows.push({
        name: 'Aceleración',
        formula: 'a = 0 porque la fuerza neta es cero',
        result: '0,00 m/s²',
        className: 'is-neutral'
      });
    } else {
      const aAbs = f2(Math.abs(info.acceleration));
      const arrow = info.acceleration >= 0 ? '↓' : '↑';
      const isUp = info.motion === 'up';
      rows.push({
        name: 'Aceleración',
        formula: isUp
          ? `a = (P∥ + f<sub>k</sub>) / m = (${pPar} + ${fK}) / ${mass}`
          : `a = (P∥ − f<sub>k</sub>) / m = (${pPar} − ${fK}) / ${mass}`,
        result: `${aAbs} m/s² ${arrow}`,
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

  function updateUI(force) {
    const info = currentInfo();
    const key = viewKey(info);

    updateStatus(key);
    setText(dom.stageHint, hintFor(key, info));
    updateMetrics(info, key);
    updateReadouts();
    updateButtons();

    const explainSignature = [
      key,
      params.angleDeg,
      params.mass,
      params.muS,
      params.muK,
      info.frictionType,
      info.motion,
      sim.finished ? sim.impactVelocity.toFixed(3) : '',
      sim.finished ? sim.t.toFixed(2) : ''
    ].join('|');

    if (force || explainSignature !== lastExplainSignature) {
      dom.explainText.innerHTML = buildExplanation(key, info);
      const equation = buildEquation(key, info);
      dom.equationMain.innerHTML = equation.equation;
      setText(dom.equationNote, equation.note);
      updateSceneDescription(key);
      lastExplainSignature = explainSignature;
    }

    const calcSignature = [
      key,
      params.angleDeg,
      params.mass,
      params.muS,
      params.muK,
      info.frictionType,
      info.motion,
      info.willSlide,
      info.canStayAtRest
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(info);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  /* ---------------------------------------------------------
     Acciones de la simulación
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
    } else {
      sim.paused = !sim.paused;
    }

    markDirty();
  }

  function handleImpulse() {
    if (sim.finished || sim.paused || Math.abs(sim.v) > 0.05) return;

    if (!sim.started) {
      sim.started = true;
      sim.t = 0;
    }

    sim.paused = false;
    sim.finished = false;
    sim.end = null;
    sim.impactVelocity = 0;
    sim.v = -DATA.impulseSpeed;
    markDirty();
  }

  function handleReset() {
    resetSim();
  }

  function bindActions() {
    dom.btnPlay.addEventListener('click', handlePlay);
    dom.btnImpulse.addEventListener('click', handleImpulse);
    dom.btnReset.addEventListener('click', handleReset);
    dom.btnDefaults.addEventListener('click', resetToDefaults);
    bindVectorToggles();
  }

  /* ---------------------------------------------------------
     Dibujo SVG
     --------------------------------------------------------- */

  function svgNode(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((name) => {
        if (attrs[name] != null) node.setAttribute(name, String(attrs[name]));
      });
    }
    return node;
  }

  function addSvg(parent, tag, attrs) {
    const node = svgNode(tag, attrs);
    parent.appendChild(node);
    return node;
  }

  function clearLayer(layer) {
    while (layer.firstChild) layer.removeChild(layer.firstChild);
  }

  function getLayout() {
    const stageWidth = dom.stage ? dom.stage.clientWidth : 900;
    const compact = stageWidth > 0 && stageWidth < 620;

    if (compact) {
      return {
        mode: 'compact',
        compact: true,
        w: 540,
        h: 520,
        ax: 486,
        ay: 442,
        slopeMax: 390,
        maxHeight: 300,
        maxBase: 430,
        blockW: 66,
        blockH: 38,
        fs: 18,
        tickStep: 1
      };
    }

    return {
      mode: 'wide',
      compact: false,
      w: 960,
      h: 620,
      ax: 890,
      ay: 510,
      slopeMax: 700,
      maxHeight: 375,
      maxBase: 760,
      blockW: 92,
      blockH: 50,
      fs: 19,
      tickStep: 1
    };
  }

  function computeGeometry(layout) {
    const angleDeg = clamp(params.angleDeg, 0, 90);
    const theta = (angleDeg * Math.PI) / 180;
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);

    let slopePx = layout.slopeMax;
    if (sin > 0.001) slopePx = Math.min(slopePx, layout.maxHeight / sin);
    if (cos > 0.001) slopePx = Math.min(slopePx, layout.maxBase / cos);

    const bottom = { x: layout.ax, y: layout.ay };
    const top = { x: bottom.x - slopePx * cos, y: bottom.y - slopePx * sin };
    const bottomLeft = { x: top.x, y: bottom.y };

    return {
      angleDeg,
      theta,
      sin,
      cos,
      slopePx,
      bottom,
      top,
      bottomLeft,
      normal: { x: sin, y: -cos },
      intoPlane: { x: -sin, y: cos },
      downSlope: { x: cos, y: sin },
      upSlope: { x: -cos, y: -sin }
    };
  }

  function blockGeometry(geom, layout) {
    const progress = clamp(sim.x / PLANE_LENGTH, 0, 1);
    const distanceFromBottom = (1 - progress) * geom.slopePx;
    const contact = {
      x: geom.bottom.x + geom.upSlope.x * distanceFromBottom,
      y: geom.bottom.y + geom.upSlope.y * distanceFromBottom
    };
    const offset = layout.blockH / 2 + 3;
    const center = {
      x: contact.x + geom.normal.x * offset,
      y: contact.y + geom.normal.y * offset
    };
    return { contact, center, progress };
  }

  function addHaloText(parent, x, y, text, options) {
    const settings = options || {};
    const node = addSvg(parent, 'text', {
      x,
      y,
      'text-anchor': settings.anchor || 'middle',
      'font-size': settings.size || 16,
      'font-weight': settings.weight || 700,
      fill: settings.color || '#0b5557',
      stroke: settings.halo || '#f8fcfd',
      'stroke-width': settings.haloWidth || 4.5,
      'stroke-linejoin': 'round',
      'paint-order': 'stroke',
      'font-style': settings.italic ? 'italic' : 'normal'
    });
    node.textContent = text;
    return node;
  }

  function renderRamp(geom, layout) {
    const key = `${layout.mode}|${geom.angleDeg}`;
    if (key === lastRampKey) return;
    lastRampKey = key;
    clearLayer(dom.rampLayer);

    const { w, h, ay } = layout;
    const bottom = geom.bottom;
    const top = geom.top;
    const bottomLeft = geom.bottomLeft;

    // Línea de suelo
    addSvg(dom.rampLayer, 'line', {
      x1: 18,
      y1: ay + 3,
      x2: w - 18,
      y2: ay + 3,
      stroke: '#c4d5e0',
      'stroke-width': 2,
      'stroke-linecap': 'round'
    });
    addSvg(dom.rampLayer, 'line', {
      x1: 30,
      y1: ay + 6,
      x2: w - 30,
      y2: ay + 6,
      stroke: '#dbe7ee',
      'stroke-width': 1,
      'stroke-linecap': 'round'
    });

    // Cuerpo del plano
    addSvg(dom.rampLayer, 'polygon', {
      points: `${top.x},${top.y} ${bottom.x},${bottom.y} ${bottomLeft.x},${bottomLeft.y}`,
      fill: 'url(#rampFill)',
      stroke: '#a9d2cc',
      'stroke-width': 1.5,
      'stroke-linejoin': 'round'
    });

    // Altura vertical (referencia)
    addSvg(dom.rampLayer, 'line', {
      x1: top.x,
      y1: top.y,
      x2: bottomLeft.x,
      y2: bottomLeft.y,
      stroke: '#8ab9b4',
      'stroke-width': 1.1,
      'stroke-dasharray': '3 7',
      opacity: 0.65
    });

    // Base
    addSvg(dom.rampLayer, 'line', {
      x1: bottomLeft.x,
      y1: bottom.y,
      x2: bottom.x,
      y2: bottom.y,
      stroke: '#3b8786',
      'stroke-width': 2.5,
      opacity: 0.5,
      'stroke-linecap': 'round'
    });

    // Superficie del plano
    addSvg(dom.rampLayer, 'line', {
      x1: top.x,
      y1: top.y,
      x2: bottom.x,
      y2: bottom.y,
      stroke: '#0d5b63',
      'stroke-width': layout.compact ? 9 : 11,
      'stroke-linecap': 'round'
    });
    addSvg(dom.rampLayer, 'line', {
      x1: top.x + geom.intoPlane.x * 4,
      y1: top.y + geom.intoPlane.y * 4,
      x2: bottom.x + geom.intoPlane.x * 4,
      y2: bottom.y + geom.intoPlane.y * 4,
      stroke: '#74c1bb',
      'stroke-width': 2,
      opacity: 0.75,
      'stroke-linecap': 'round'
    });

    // Marcas de escala sobre la superficie
    const notchCount = Math.round(PLANE_LENGTH / layout.tickStep);
    for (let i = 0; i <= notchCount; i += 1) {
      const fraction = i / notchCount;
      const px = bottom.x + geom.upSlope.x * geom.slopePx * fraction;
      const py = bottom.y + geom.upSlope.y * geom.slopePx * fraction;
      const length = i % 2 === 0 ? 9 : 5.5;
      addSvg(dom.rampLayer, 'line', {
        x1: px,
        y1: py,
        x2: px + geom.normal.x * length,
        y2: py + geom.normal.y * length,
        stroke: '#5f9692',
        'stroke-width': 1.2,
        opacity: i % 2 === 0 ? 0.55 : 0.32,
        'stroke-linecap': 'round'
      });
    }

    // Arco del ángulo
    const radius = Math.min(layout.compact ? 52 : 82, geom.slopePx * 0.27);
    if (geom.angleDeg > 0.4) {
      const startX = bottom.x - radius;
      const startY = bottom.y;
      const endX = bottom.x - radius * geom.cos;
      const endY = bottom.y - radius * geom.sin;

      addSvg(dom.rampLayer, 'path', {
        d: `M ${bottom.x} ${bottom.y} L ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY} Z`,
        fill: 'rgba(15, 118, 110, 0.08)',
        stroke: 'none'
      });
      addSvg(dom.rampLayer, 'path', {
        d: `M ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY}`,
        fill: 'none',
        stroke: '#0f766e',
        'stroke-width': 2,
        opacity: 0.5,
        'stroke-linecap': 'round'
      });

      const midAngle = Math.PI + geom.theta / 2;
      const labelRadius = radius + (layout.compact ? 22 : 28);
      addHaloText(
        dom.rampLayer,
        bottom.x + Math.cos(midAngle) * labelRadius,
        bottom.y + Math.sin(midAngle) * labelRadius + 6,
        `θ = ${f0(geom.angleDeg)}°`,
        { size: layout.fs * 0.92, color: '#0b5b60' }
      );
    } else {
      addHaloText(
        dom.rampLayer,
        bottom.x - radius - 12,
        bottom.y - 16,
        'θ = 0°',
        { size: layout.fs * 0.92, color: '#0b5b60', anchor: 'end' }
      );
    }

    // Etiqueta discreta de la longitud del plano
    const planeHeight = bottom.y - top.y;
    const shallow = planeHeight < 90;
    const lengthDir = shallow ? geom.normal : geom.intoPlane;
    const lengthOffset = shallow
      ? (layout.compact ? 24 : 28)
      : Math.min(44, planeHeight * 0.18);
    addHaloText(
      dom.rampLayer,
      (bottom.x + top.x) / 2 + lengthDir.x * lengthOffset,
      (bottom.y + top.y) / 2 + lengthDir.y * lengthOffset,
      `${f1(PLANE_LENGTH)} m`,
      {
        size: layout.compact ? 10.5 : 12,
        color: '#6b8e90',
        weight: 600,
        haloWidth: 3.5
      }
    );
  }

  function renderBlock(geom, layout) {
    clearLayer(dom.blockLayer);
    const block = blockGeometry(geom, layout);

    const group = addSvg(dom.blockLayer, 'g', {
      transform: `translate(${block.center.x} ${block.center.y}) rotate(${geom.angleDeg})`
    });

    const width = layout.blockW;
    const height = layout.blockH;
    const radius = layout.compact ? 7 : 9;

    addSvg(group, 'rect', {
      x: -width / 2 + 2,
      y: -height / 2 + 5,
      width,
      height,
      rx: radius,
      fill: 'rgba(6, 42, 51, 0.16)'
    });

    addSvg(group, 'rect', {
      x: -width / 2,
      y: -height / 2,
      width,
      height,
      rx: radius,
      fill: 'url(#blockFill)',
      stroke: 'rgba(255, 255, 255, 0.18)',
      'stroke-width': 1
    });

    addSvg(group, 'rect', {
      x: -width / 2 + 5,
      y: -height / 2 + 4,
      width: width - 10,
      height: layout.compact ? 4 : 5,
      rx: 2.5,
      fill: 'rgba(255, 255, 255, 0.2)'
    });

    addSvg(group, 'circle', {
      cx: 0,
      cy: 0,
      r: 3.2,
      fill: '#f7fffd',
      stroke: 'rgba(7, 55, 60, 0.55)',
      'stroke-width': 1.1
    });

    // Etiqueta de masa fuera del bloque para no tapar los vectores
    addHaloText(
      dom.blockLayer,
      layout.compact ? 22 : 28,
      layout.compact ? 30 : 36,
      `m = ${f1(params.mass)} kg`,
      {
        anchor: 'start',
        size: layout.compact ? 12 : 14,
        color: '#4e7486',
        weight: 700,
        haloWidth: 4
      }
    );
  }

  function renderVectors(geom, layout) {
    clearLayer(dom.vectorLayer);
    const info = currentInfo();
    const block = blockGeometry(geom, layout);
    const origin = block.center;
    const scale = (layout.compact ? 84 : 112) / Math.max(info.weight, 0.001);
    const labels = [];

    const weightLength = info.weight * scale;
    const parallelLength = info.weightParallel * scale;
    const perpendicularLength = info.weightPerpendicular * scale;
    const normalLength = info.normal * scale;
    const frictionLength = info.frictionMagnitude * scale;

    const weightTip = { x: origin.x, y: origin.y + weightLength };
    const parallelTip = {
      x: origin.x + geom.downSlope.x * parallelLength,
      y: origin.y + geom.downSlope.y * parallelLength
    };
    const perpendicularTip = {
      x: origin.x + geom.intoPlane.x * perpendicularLength,
      y: origin.y + geom.intoPlane.y * perpendicularLength
    };

    // Guías punteadas de la descomposición del peso
    if (visible.weight && visible.components) {
      addSvg(dom.vectorLayer, 'line', {
        x1: parallelTip.x,
        y1: parallelTip.y,
        x2: weightTip.x,
        y2: weightTip.y,
        stroke: '#d97706',
        'stroke-width': 1.4,
        'stroke-dasharray': '3 5',
        opacity: 0.45
      });
      addSvg(dom.vectorLayer, 'line', {
        x1: perpendicularTip.x,
        y1: perpendicularTip.y,
        x2: weightTip.x,
        y2: weightTip.y,
        stroke: '#d97706',
        'stroke-width': 1.4,
        'stroke-dasharray': '3 5',
        opacity: 0.45
      });
    }

    function drawArrow(direction, length, color, marker, width, dash) {
      if (!(length >= 1)) return null;
      const tip = {
        x: origin.x + direction.x * length,
        y: origin.y + direction.y * length
      };
      const attrs = {
        x1: origin.x,
        y1: origin.y,
        x2: tip.x,
        y2: tip.y,
        stroke: color,
        'stroke-width': width,
        'stroke-linecap': 'round',
        'marker-end': `url(#${marker})`
      };
      if (dash) attrs['stroke-dasharray'] = dash;

      // Halo claro para que la flecha se lea sobre el bloque y la rampa
      addSvg(dom.vectorLayer, 'line', {
        x1: origin.x,
        y1: origin.y,
        x2: tip.x,
        y2: tip.y,
        stroke: '#f8fcfd',
        'stroke-width': width + 3.4,
        'stroke-linecap': 'round',
        opacity: 0.72
      });

      addSvg(dom.vectorLayer, 'line', attrs);
      return tip;
    }

    if (visible.components) {
      drawArrow(geom.downSlope, parallelLength, '#d97706', 'arrowComponent', 3.6);
      drawArrow(geom.intoPlane, perpendicularLength, '#e39a24', 'arrowComponent', 3.6);
    }

    if (visible.normal) {
      drawArrow(geom.normal, normalLength, '#2563eb', 'arrowNormal', 3.8);
    }

    if (visible.friction && frictionLength > 0.3) {
      const frictionDirection = info.frictionSigned <= 0 ? geom.upSlope : geom.downSlope;
      const staticFriction = info.frictionType === 'static';
      const tip = drawArrow(
        frictionDirection,
        frictionLength,
        '#7c3aed',
        'arrowFriction',
        3.8,
        staticFriction ? '6 5' : null
      );
      if (tip) {
        labels.push({
          x: tip.x + frictionDirection.x * 18 + geom.normal.x * 14,
          y: tip.y + frictionDirection.y * 18 + geom.normal.y * 14 + 5,
          text: staticFriction ? 'fₛ' : 'fₖ',
          color: '#6d28d9'
        });
      }
    }

    if (visible.weight) {
      const tip = drawArrow({ x: 0, y: 1 }, weightLength, '#e11d48', 'arrowWeight', 4.4);
      if (tip) {
        labels.push({
          x: Math.min(tip.x + 13, layout.w - 22),
          y: origin.y + weightLength * 0.64 + 5,
          text: 'P',
          color: '#be123c',
          anchor: 'start'
        });
      }
    }

    if (visible.velocity && !sim.finished && sim.started && Math.abs(sim.v) > 0.05) {
      const direction = sim.v > 0 ? geom.downSlope : geom.upSlope;
      const length = clamp(Math.abs(sim.v) * 24, 16, layout.compact ? 72 : 100);
      const tip = drawArrow(direction, length, '#059669', 'arrowVelocity', 3, '7 6');
      if (tip) {
        labels.push({
          x: tip.x + direction.x * 14,
          y: tip.y + direction.y * 14 + 5,
          text: 'v',
          color: '#047857'
        });
      }
    }

    // Etiquetas de los componentes y la normal (siempre encima de las flechas)
    if (visible.components) {
      if (parallelLength > 1) {
        labels.push({
          x: parallelTip.x + geom.downSlope.x * 16 + geom.normal.x * 13,
          y: parallelTip.y + geom.downSlope.y * 16 + geom.normal.y * 13 + 5,
          text: 'P∥',
          color: '#b45309'
        });
      }
      if (perpendicularLength > 1) {
        labels.push({
          x: perpendicularTip.x + geom.downSlope.x * 18 + geom.intoPlane.x * 8,
          y: perpendicularTip.y + geom.downSlope.y * 18 + geom.intoPlane.y * 8 + 5,
          text: 'P⊥',
          color: '#b45309'
        });
      }
    }

    if (visible.normal) {
      const tipX = origin.x + geom.normal.x * normalLength;
      const tipY = origin.y + geom.normal.y * normalLength;
      labels.push({
        x: tipX + geom.normal.x * 14,
        y: tipY + geom.normal.y * 14 + 5,
        text: 'N',
        color: '#1d4ed8',
        anchor: geom.normal.x < -0.1 ? 'end' : 'start'
      });
    }

    labels.forEach((label) => {
      addHaloText(dom.vectorLayer, label.x, label.y, label.text, {
        size: layout.fs,
        color: label.color,
        anchor: label.anchor || 'middle'
      });
    });

    addSvg(dom.vectorLayer, 'circle', {
      cx: origin.x,
      cy: origin.y,
      r: 3.2,
      fill: '#f7fffd',
      stroke: 'rgba(7, 55, 60, 0.6)',
      'stroke-width': 1.1
    });
  }

  function renderScene() {
    if (!dom.scene) return;
    const layout = getLayout();
    const viewBox = `0 0 ${layout.w} ${layout.h}`;
    if (dom.scene.getAttribute('viewBox') !== viewBox) {
      dom.scene.setAttribute('viewBox', viewBox);
    }
    const geom = computeGeometry(layout);
    renderRamp(geom, layout);
    renderBlock(geom, layout);
    renderVectors(geom, layout);
  }

  /* ---------------------------------------------------------
     Animación
     --------------------------------------------------------- */

  function advanceSimulation(dt) {
    const next = PHYS.advance(
      { x: sim.x, v: sim.v, t: sim.t },
      {
        angleDeg: params.angleDeg,
        mass: params.mass,
        muS: params.muS,
        muK: params.muK,
        gravity: GRAVITY,
        planeLength: PLANE_LENGTH
      },
      dt
    );

    sim.x = next.x;
    sim.v = next.v;
    sim.t = next.t;

    if (next.end) {
      sim.finished = true;
      sim.end = next.end;
      sim.impactVelocity = next.impactVelocity;
      sim.v = 0;
      sim.paused = false;
    }

    sceneDirty = true;
    uiDirty = true;
  }

  function frame(now) {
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
    window.requestAnimationFrame(frame);
  }

  init();
})();


