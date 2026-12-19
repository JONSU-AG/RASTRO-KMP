/*
 * Interfaz, animación y dibujo SVG del simulador de circuitos eléctricos.
 * Depende de data.js y physics.js (scripts clásicos, sin módulos).
 */
(function () {
  'use strict';

  const DATA = window.CIRCUIT_DATA;
  const PHYS = window.CircuitPhysics;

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
    btnSwitch: $('btnSwitch'),
    btnReset: $('btnReset'),
    btnDefaults: $('btnDefaults'),
    switchLabel: $('switchLabel'),
    voltValue: $('voltValue'),
    currValue: $('currValue'),
    powValue: $('powValue'),
    voltage: $('voltage'),
    res1: $('res1'),
    res2: $('res2'),
    voltageOut: $('voltageOut'),
    res1Out: $('res1Out'),
    res2Out: $('res2Out'),
    circuitTypeOut: $('circuitTypeOut'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    mVoltage: $('mVoltage'),
    mCurrent: $('mCurrent'),
    mRequiv: $('mRequiv'),
    mPower: $('mPower'),
    mI1: $('mI1'),
    mI2: $('mI2'),
    explainText: $('explainText'),
    equationMain: $('equationMain'),
    equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    voltage: LIMITS.voltage.default,
    res1: LIMITS.res1.default,
    res2: LIMITS.res2.default,
    type: 'series'
  };

  const sim = {
    switchClosed: false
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
    sim.switchClosed = false;
    markDirty();
  }

  function markDirty() {
    sceneDirty = true; scheduleFrame();
    uiDirty = true;
  }

  function currentAnalysis() {
    const info=PHYS.analyze({voltage:params.voltage,res1:params.res1,res2:params.res2,type:params.type});
    return sim.switchClosed?info:{...info,I:0,I1:0,I2:0,P:0,P1:0,P2:0,V1:0,V2:0};
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    {
      key: 'voltage',
      input: dom.voltage,
      output: dom.voltageOut,
      limit: LIMITS.voltage,
      valueText: () => `${f1(params.voltage)} V`,
      ariaText: () => `voltaje ${f1(params.voltage)} voltios`
    },
    {
      key: 'res1',
      input: dom.res1,
      output: dom.res1Out,
      limit: LIMITS.res1,
      valueText: () => `${f1(params.res1)} Ω`,
      ariaText: () => `resistencia R1 ${f1(params.res1)} ohmios`
    },
    {
      key: 'res2',
      input: dom.res2,
      output: dom.res2Out,
      limit: LIMITS.res2,
      valueText: () => `${f1(params.res2)} Ω`,
      ariaText: () => `resistencia R2 ${f1(params.res2)} ohmios`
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
    if (key === 'voltage') {
      params.voltage = clamp(value, LIMITS.voltage.min, LIMITS.voltage.max);
    } else if (key === 'res1') {
      params.res1 = clamp(value, LIMITS.res1.min, LIMITS.res1.max);
    } else if (key === 'res2') {
      params.res2 = clamp(value, LIMITS.res2.min, LIMITS.res2.max);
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

  function bindCircuitTypeButtons() {
    const buttons = document.querySelectorAll('.circuit-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        btn.setAttribute('aria-pressed', 'true');
        params.type = btn.dataset.type;
        dom.circuitTypeOut.textContent = btn.dataset.type === 'series' ? 'Serie' : 'Paralelo';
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

      params.voltage = preset.voltage;
      params.res1 = preset.res1;
      params.res2 = preset.res2;
      params.type = preset.type;

      const typeBtn = document.querySelector(`.circuit-btn[data-type="${preset.type}"]`);
      if (typeBtn) {
        document.querySelectorAll('.circuit-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        typeBtn.setAttribute('aria-pressed', 'true');
        dom.circuitTypeOut.textContent = preset.type === 'series' ? 'Serie' : 'Paralelo';
      }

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
    params.voltage = LIMITS.voltage.default;
    params.res1 = LIMITS.res1.default;
    params.res2 = LIMITS.res2.default;
    params.type = 'series';
    document.querySelectorAll('.circuit-btn').forEach((b) => b.setAttribute('aria-pressed', b.dataset.type === 'series' ? 'true' : 'false'));
    dom.circuitTypeOut.textContent = 'Serie';
    sim.switchClosed = false;
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Estado y textos
     --------------------------------------------------------- */

  const STATUS = {
    open: { text: 'Circuito abierto', tone: 'ready' },
    closed: { text: 'Circuito cerrado · activo', tone: 'moving' }
  };

  function viewKey() {
    return sim.switchClosed ? 'closed' : 'open';
  }

  function updateStatus(key) {
    const status = STATUS[key] || STATUS.open;
    if (status.text === lastStatusText && status.tone === lastStatusTone) return;
    dom.statusPill.dataset.tone = status.tone;
    dom.statusText.textContent = status.text;
    lastStatusText = status.text;
    lastStatusTone = status.tone;
  }

  function hintFor(key, info) {
    const V = `${f1(params.voltage)} V`;
    const I = `${f1(info.I)} A`;
    const Req = `${f2(info.Req)} Ω`;
    const P = `${f2(info.P)} W`;

    switch (key) {
      case 'open':
        return `Interruptor abierto: no circula corriente. Cierra el interruptor para completar el circuito.`;
      case 'closed': {
        const tipo = params.type === 'series' ? 'serie' : 'paralelo';
        return `Circuito ${tipo} cerrado: V = ${V}, I = ${I}, R_eq = ${Req}, P = ${P}.`;
      }
      default:
        return 'Configura el circuito y cierra el interruptor.';
    }
  }

  function buildExplanation(key, info) {
    const V = `${f1(params.voltage)} V`;
    const R1 = `${f1(params.res1)} Ω`;
    const R2 = `${f1(params.res2)} Ω`;
    const I = `${f1(info.I)} A`;
    const Req = `${f2(info.Req)} Ω`;
    const P = `${f2(info.P)} W`;
    const tipo = params.type === 'series' ? 'serie' : 'paralelo';

    switch (key) {
      case 'open':
        return `<p>El interruptor está abierto: no hay circuito cerrado y la corriente es cero.</p>`;
      case 'closed': {
        if (params.type === 'series') {
          return `<p>Circuito en serie: la corriente es la misma en ambas resistencias (${I}). El voltaje se divide: V₁ + V₂ = ${V}.</p>`;
        } else {
          return `<p>Circuito en paralelo: el voltaje es el mismo en ambas resistencias (${V}). La corriente se divide: I₁ + I₂ = ${I}.</p>`;
        }
      }
      default:
        return '<p>Configura el circuito y cierra el interruptor para observar las magnitudes.</p>';
    }
  }

  function buildEquation(key, info) {
    if (params.type === 'series') {
      switch (key) {
        case 'open':
          return { equation: 'I = 0 A', note: 'Interruptor abierto: circuito incompleto.' };
        case 'closed':
          return {
            equation: `R_eq = R₁ + R₂ = ${f1(params.res1)} + ${f1(params.res2)} = ${f2(info.Req)} Ω`,
            note: `I = V / R_eq = ${f1(params.voltage)} / ${f2(info.Req)} = ${f1(info.I)} A`
          };
        default:
          return { equation: 'V = I · R', note: '' };
      }
    } else {
      switch (key) {
        case 'open':
          return { equation: 'I = 0 A', note: 'Interruptor abierto: circuito incompleto.' };
        case 'closed':
          return {
            equation: `1/R_eq = 1/R₁ + 1/R₂ → R_eq = ${f2(info.Req)} Ω`,
            note: `I = V / R_eq = ${f1(params.voltage)} / ${f2(info.Req)} = ${f1(info.I)} A`
          };
        default:
          return { equation: 'V = I · R', note: '' };
      }
    }
  }

  /* ---------------------------------------------------------
     Panel de resultados
     --------------------------------------------------------- */

  function updateMetrics(info) {
    setText(dom.mVoltage, f1(params.voltage));
    setText(dom.mCurrent, f1(info.I));
    setText(dom.mRequiv, f2(info.Req));
    setText(dom.mPower, f2(info.P));
    setText(dom.mI1, f1(info.I1));
    setText(dom.mI2, f1(info.I2));
  }

  function updateReadouts() {
    setText(dom.voltValue, f1(params.voltage));
    setText(dom.currValue, f1(sim.switchClosed ? infoCurrent() : 0));
    setText(dom.powValue, f2(sim.switchClosed ? infoPower() : 0));
  }

  function infoCurrent() {
    return currentAnalysis().I;
  }

  function infoPower() {
    return currentAnalysis().P;
  }

  function updateButtons() {
    const label = sim.switchClosed ? 'Abrir circuito' : 'Conectar circuito';
    setText(dom.switchLabel, label);
    dom.btnSwitch.setAttribute('aria-pressed', sim.switchClosed ? 'true' : 'false');
    dom.btnSwitch.setAttribute('aria-label', sim.switchClosed ? 'Abrir el circuito y detener la corriente' : 'Cerrar el circuito y hacer circular la corriente');
  }

  /* ---------------------------------------------------------
     Dibujo SVG del circuito
     --------------------------------------------------------- */

  const svgNS = 'http://www.w3.org/2000/svg';
  const scene = dom.scene;

  function svgNode(tag, attrs) {
    const node = document.createElementNS(svgNS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((name) => {
        if (attrs[name] != null) node.setAttribute(name, String(attrs[name]));
      });
    }
    return node;
  }

  function clearLayer() {
    while (scene.firstChild) scene.removeChild(scene.firstChild);
  }

  function drawWire(x1, y1, x2, y2, color = '#1e3a5a', width = 3, dashed = false) {
    const wire = svgNode('line', {
      x1, y1, x2, y2,
      stroke: color,
      'stroke-width': width,
      'stroke-linecap': 'round'
    });
    if (dashed) wire.setAttribute('stroke-dasharray', '6 6');
    scene.appendChild(wire);
    return wire;
  }

  function append(tag,attrs,parent=scene,text) {
    const node=svgNode(tag,attrs);if(text!=null)node.textContent=text;parent.appendChild(node);return node;
  }
  function drawBattery(x,y,size=40) {
    const group=append('g',{transform:`translate(${x},${y})`,'data-part':'battery'});
    append('line',{x1:-size/2,y1:-6,x2:size/2,y2:-6,stroke:'#0f766e','stroke-width':4},group);
    append('line',{x1:-size/4,y1:6,x2:size/4,y2:6,stroke:'#b91c1c','stroke-width':4},group);
    append('text',{x:-size/2-14,y:-3,fill:'#0f766e'},group,'+');
    append('text',{x:-size/2-14,y:14,fill:'#b91c1c'},group,'−');
    drawWire(x,y-20,x,y-6);drawWire(x,y+6,x,y+20);return group;
  }
  function drawSwitch(x,y,closed) {
    const g=append('g',{transform:`translate(${x},${y})`,'data-part':'switch'});
    [-15,15].forEach(cx=>append('circle',{cx,cy:0,r:4,fill:'#1e3a5a'},g));
    append('line',{x1:-15,y1:0,x2:15,y2:closed?0:-18,stroke:closed?'#0f766e':'#b91c1c','stroke-width':3},g);
  }
  function drawResistor(x,y,label,value) {
    const g=append('g',{transform:`translate(${x},${y})`,'data-part':label});
    append('path',{d:'M-35,0 L-24,0 L-18,9 L-9,-9 L0,9 L9,-9 L18,9 L24,0 L35,0',stroke:'#1e3a5a','stroke-width':3,fill:'none'},g);
    append('text',{x:0,y:-22,'text-anchor':'middle',fill:'#334155'},g,label);
    append('text',{x:0,y:30,'text-anchor':'middle',fill:'#334155'},g,value+' Ω');
  }
  function drawDot(x,y){append('circle',{cx:x,cy:y,r:4,fill:'#fbbf24',stroke:'#a95500'});}
  function renderScene() {
    if(!scene)return;clearLayer();
    const analysis=currentAnalysis(),color=sim.switchClosed?'#0f766e':'#b91c1c';
    const labelSize=Math.max(14,Math.min(42,14*900/Math.max(1,scene.clientWidth)));
    scene.setAttribute('font-size',labelSize);
    const wire=(x1,y1,x2,y2)=>drawWire(x1,y1,x2,y2,color);
    const text=(x,y,value)=>append('text',{x,y,'font-size':labelSize,'text-anchor':'middle',fill:'#1e3a5a'},scene,value);
    drawBattery(100,250,44);wire(100,230,100,130);wire(100,130,195,130);drawSwitch(210,130,sim.switchClosed);
    if(params.type==='series') {
      wire(225,130,335,130);drawResistor(370,130,'R₁',params.res1);
      wire(405,130,535,130);drawResistor(570,130,'R₂',params.res2);wire(605,130,750,130);
      text(450,85,`I = ${f2(analysis.I)} A`);
    } else {
      wire(225,130,300,130);wire(300,100,300,250);wire(700,100,700,250);
      wire(300,100,465,100);drawResistor(500,100,'R₁',params.res1);wire(535,100,700,100);
      wire(300,250,465,250);drawResistor(500,250,'R₂',params.res2);wire(535,250,700,250);
      wire(700,130,750,130);drawDot(300,130);drawDot(700,130);
      text(500,55,`I₁ = ${f2(analysis.I1)} A`);text(500,305,`I₂ = ${f2(analysis.I2)} A`);
    }
    wire(750,130,750,370);wire(750,370,100,370);wire(100,370,100,270);
    text(100,325,`V = ${f1(params.voltage)} V`);
    text(450,435,`R equivalente = ${f2(analysis.Req)} Ω`);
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

  function handleSwitch() {
    sim.switchClosed = !sim.switchClosed;
    markDirty();
  }

  function handleReset() {
    resetSim();
  }

  function bindActions() {
    dom.btnSwitch.addEventListener('click', handleSwitch);
    dom.btnReset.addEventListener('click', handleReset);
    dom.btnDefaults.addEventListener('click', resetToDefaults);
  }

  /* ---------------------------------------------------------
     UI
     --------------------------------------------------------- */

  function updateUI(force) {
    const analysis = currentAnalysis();
    const key = viewKey();

    updateStatus(key);
    setText(dom.stageHint, hintFor(key, analysis));
    updateMetrics(analysis);
    updateReadouts();
    updateButtons();

    const explainSignature = [
      key,
      params.voltage,
      params.res1,
      params.res2,
      params.type,
      sim.switchClosed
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
      params.voltage,
      params.res1,
      params.res2,
      params.type,
      analysis.I,
      analysis.Req,
      analysis.P
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(analysis);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  function buildCalcRows(info) {
    const V = f1(params.voltage);
    const R1 = f1(params.res1);
    const R2 = f1(params.res2);
    const I = f1(info.I);
    const Req = f2(info.Req);
    const P = f2(info.P);
    const tipo = params.type === 'series' ? 'serie' : 'paralelo';

    const rows = [
      {
        name: 'Voltaje fuente',
        formula: 'V (dado)',
        result: `${V} V`,
        className: 'is-neutral'
      },
      {
        name: 'Resistencia equivalente',
        formula: params.type === 'series' ? `R_eq = R₁ + R₂ = ${R1} + ${R2}` : `1/R_eq = 1/R₁ + 1/R₂`,
        result: `${Req} Ω`,
        className: 'is-positive'
      },
      {
        name: 'Corriente total',
        formula: `I = V / R_eq = ${V} / ${Req}`,
        result: `${I} A`,
        className: 'is-positive'
      },
      {
        name: 'Potencia total',
        formula: `P = V · I = ${V} · ${I}`,
        result: `${P} W`,
        className: 'is-positive'
      }
    ];

    if (params.type === 'series') {
      rows.push({
        name: 'Caída R₁',
        formula: `V₁ = I · R₁ = ${I} · ${R1}`,
        result: `${f1(info.V1)} V`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Caída R₂',
        formula: `V₂ = I · R₂ = ${I} · ${R2}`,
        result: `${f1(info.V2)} V`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Verificación Kirchhoff',
        formula: sim.switchClosed?`V₁ + V₂ = ${f1(info.V1)} + ${f1(info.V2)}`:'La tensión de la fuente cae en el interruptor abierto',
        result:sim.switchClosed?`${f1(info.V1+info.V2)} V ≈ ${V} V`:`${V} V en el interruptor abierto`,
        className: 'is-neutral'
      });
    } else {
      rows.push({
        name: 'Corriente R₁',
        formula: `I₁ = V / R₁ = ${V} / ${R1}`,
        result: `${f1(info.I1)} A`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Corriente R₂',
        formula: `I₂ = V / R₂ = ${V} / ${R2}`,
        result: `${f1(info.I2)} A`,
        className: 'is-neutral'
      });
      rows.push({
        name: 'Verificación Kirchhoff',
        formula: `I₁ + I₂ = ${f1(info.I1)} + ${f1(info.I2)}`,
        result: `${f1(info.I1 + info.I2)} A ≈ ${I} A`,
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
    bindCircuitTypeButtons();
    bindActions();
    setupResizeHandling();
    updateUI(true);
    renderScene();
    if(sceneDirty || uiDirty || (sim.started && !sim.paused && !sim.finished))scheduleFrame();
  }

  init();
})();
