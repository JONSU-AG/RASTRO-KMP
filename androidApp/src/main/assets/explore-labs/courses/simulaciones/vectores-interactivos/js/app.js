/*
 * Interfaz y dibujo Canvas del simulador de vectores.
 * Depende de data.js y physics.js.
 */
(function () {
  'use strict';let lastCalcSignature='';
 let lastExplainSignature = '', lastStatusText = '', lastStatusTone = '', lastUiTime = 0;

  const DATA = window.VECTOR_DATA;
  const PHYS = window.VectorPhysics;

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
    btnReset: $('btnReset'),
    btnClear: $('btnClear'),
    btnDefaults: $('btnDefaults'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    v1x: $('v1x'), v1y: $('v1y'), v2x: $('v2x'), v2y: $('v2y'), scale: $('scale'),
    v1xOut: $('v1xOut'), v1yOut: $('v1yOut'), v2xOut: $('v2xOut'), v2yOut: $('v2yOut'), scaleOut: $('scaleOut'),
    magValue: $('magValue'), angValue: $('angValue'), dotValue: $('dotValue'), crossValue: $('crossValue'),
    mV1mag: $('mV1mag'), mV1ang: $('mV1ang'), mV2mag: $('mV2mag'), mV2ang: $('mV2ang'),
    mAngle: $('mAngle'), mDot: $('mDot'),
    explainText: $('explainText'), equationMain: $('equationMain'), equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    v1x: LIMITS.v1x.default,
    v1y: LIMITS.v1y.default,
    v2x: LIMITS.v2x.default,
    v2y: LIMITS.v2y.default,
    scale: LIMITS.scale.default
  };

  let mode = 'components';
  let dragLayout = null;
  const sim = {
    dragging: null,
    draggingOffset: { x: 0, y: 0 }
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
    resetToDefaults();
  }

  let frameHandle = null;
  function scheduleFrame() { if (frameHandle == null && !document.hidden) frameHandle = requestAnimationFrame(frame); }
  function markDirty() {
    scheduleFrame();
    sceneDirty = true;
    uiDirty = true;
  }

  function currentAnalysis() {
    return PHYS.analyze(params.v1x, params.v1y, params.v2x, params.v2y);
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    { key: 'v1x', input: dom.v1x, output: dom.v1xOut, limit: LIMITS.v1x, valueText: () => f1(params.v1x) },
    { key: 'v1y', input: dom.v1y, output: dom.v1yOut, limit: LIMITS.v1y, valueText: () => f1(params.v1y) },
    { key: 'v2x', input: dom.v2x, output: dom.v2xOut, limit: LIMITS.v2x, valueText: () => f1(params.v2x) },
    { key: 'v2y', input: dom.v2y, output: dom.v2yOut, limit: LIMITS.v2y, valueText: () => f1(params.v2y) },
    { key: 'scale', input: dom.scale, output: dom.scaleOut, limit: LIMITS.scale, valueText: () => f1(params.scale) }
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
      params.v1x = p.v1x; params.v1y = p.v1y; params.v2x = p.v2x; params.v2y = p.v2y; params.scale = p.scale;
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
    params.v1x = LIMITS.v1x.default; params.v1y = LIMITS.v1y.default;
    params.v2x = LIMITS.v2x.default; params.v2y = LIMITS.v2y.default;
    params.scale = LIMITS.scale.default;
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Dibujo Canvas
     --------------------------------------------------------- */

  const ctx = dom.scene.getContext('2d');

  function getLayout() {
    if (dragLayout) return dragLayout;
    const w = Math.max(280, dom.stage.clientWidth), h = w < 620 ? 320 : 440;
    const xs=[0,params.v1x], ys=[0,params.v1y];
    if(mode!=='components'){xs.push(params.v2x);ys.push(params.v2y);}
    if(mode==='sum'){xs.push(params.v1x+params.v2x);ys.push(params.v1y+params.v2y);}
    const extent=Math.max(5,...xs.map(Math.abs),...ys.map(Math.abs));
    return {w,h,cx:w/2,cy:h/2,scale:Math.min(30*params.scale,(Math.min(w,h)/2-42)/extent),fs:13};
  }

  function clearCanvas() {
    ctx.save();ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0, 0, dom.scene.width, dom.scene.height);ctx.restore();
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

    ctx.fillStyle = '#5f7a8c';
    ctx.font = `${layout.fs || 14}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('x', layout.w - 14, layout.cy + 20);
    ctx.fillText('y', layout.cx - 18, 18);

    for (let x = -10; x <= 10; x++) {
      if (x === 0) continue;
      const px = layout.cx + x * layout.scale;
      ctx.fillText(f0(x), px, layout.cy + 12);
    }
    for (let y = -10; y <= 10; y++) {
      if (y === 0) continue;
      const py = layout.cy - y * layout.scale;
      ctx.fillText(f0(y), layout.cx - 14, py + 4);
    }
    ctx.restore();
  }

  function drawVector(layout, vx, vy, color, label) {
    const startX = layout.cx;
    const startY = layout.cy;
    const endX = layout.cx + vx * layout.scale;
    const endY = layout.cy - vy * layout.scale;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    const angle = Math.atan2(-vy, vx);
    const arrowSize = 12;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - arrowSize * Math.cos(angle - 0.5), endY - arrowSize * Math.sin(angle - 0.5));
    ctx.lineTo(endX - arrowSize * Math.cos(angle + 0.5), endY - arrowSize * Math.sin(angle + 0.5));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    ctx.fillStyle = '#1e3a5a';
    ctx.font = `bold ${layout.fs || 13}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText(label, endX + 13, endY - 13);
    ctx.beginPath();ctx.arc(endX,endY,7,0,Math.PI*2);ctx.fill();

    ctx.restore();
  }

  function renderScene() {
    if (!dom.scene) return;

    const layout = getLayout();
    const dpr = Math.min(2,window.devicePixelRatio || 1);
    dom.scene.style.height=layout.h+'px';
    const pw=Math.round(layout.w*dpr),ph=Math.round(layout.h*dpr);
    if(dom.scene.width!==pw||dom.scene.height!==ph){dom.scene.width=pw;dom.scene.height=ph;}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    clearCanvas();drawAxes(layout);
    const info=currentAnalysis();
    if(mode==='components'){
      ctx.save();ctx.strokeStyle='#087b5b';ctx.setLineDash([5,5]);ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(layout.cx,layout.cy);ctx.lineTo(layout.cx+params.v1x*layout.scale,layout.cy);ctx.lineTo(layout.cx+params.v1x*layout.scale,layout.cy-params.v1y*layout.scale);ctx.stroke();ctx.restore();
    }
    drawVector(layout,params.v1x,params.v1y,'#087b5b','A');
    if(mode!=='components')drawVector(layout,params.v2x,params.v2y,'#c33c65','B');
    if(mode==='sum'){
      ctx.save();ctx.setLineDash([5,5]);ctx.strokeStyle='#c33c65';ctx.lineWidth=2;
      ctx.beginPath();ctx.moveTo(layout.cx+params.v1x*layout.scale,layout.cy-params.v1y*layout.scale);ctx.lineTo(layout.cx+info.sum.x*layout.scale,layout.cy-info.sum.y*layout.scale);ctx.stroke();ctx.restore();
      drawVector(layout,info.sum.x,info.sum.y,'#6750ad','A+B');
    }
  }

  function setupDragging() {
    function point(e){const r=dom.scene.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
    dom.scene.addEventListener('pointerdown',e=>{
      const p=point(e),l=getLayout();
      const candidates=mode==='components'?[1]:[1,2];
      const nearest=candidates.map(i=>({i,d:Math.hypot(p.x-l.cx-params['v'+i+'x']*l.scale,p.y-l.cy+params['v'+i+'y']*l.scale)})).sort((a,b)=>a.d-b.d)[0];
      if(nearest.d>30)return;
      sim.dragging=nearest.i;dragLayout=l;dom.scene.setPointerCapture(e.pointerId);
    });
    dom.scene.addEventListener('pointermove',e=>{
      if(!sim.dragging)return;const p=point(e),l=dragLayout,i=sim.dragging;
      params['v'+i+'x']=clamp(Math.round((p.x-l.cx)/l.scale*10)/10,-10,10);
      params['v'+i+'y']=clamp(Math.round((l.cy-p.y)/l.scale*10)/10,-10,10);
      syncSliders();markDirty();
    });
    function finish(){sim.dragging=null;dragLayout=null;markDirty();}
    for(const name of ['pointerup','pointercancel','lostpointercapture'])dom.scene.addEventListener(name,finish);
  }

  /* ---------------------------------------------------------
     Animación
     --------------------------------------------------------- */

  function frame(now) {
    frameHandle=null;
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

    if (uiDirty || sceneDirty) scheduleFrame();
  }

  function setupResizeHandling() {
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => {
        markDirty();
      });
      observer.observe(dom.stage);
    } else {
      window.addEventListener('resize', () => {
        markDirty();
      });
    }
  }

  /* ---------------------------------------------------------
     Acciones
     --------------------------------------------------------- */

  function handleReset() {
    resetSim();
  }

  function bindActions() {
    dom.btnReset.addEventListener('click', handleReset);
    dom.btnDefaults.addEventListener('click', resetToDefaults);
    dom.btnClear.addEventListener('click', () => {
      params.v1x = 0; params.v1y = 0; params.v2x = 0; params.v2y = 0;
      syncSliders();
      markDirty();
    });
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
    updateTeaching(info);

    const explainSignature = [
      key, params.v1x, params.v1y, params.v2x, params.v2y, params.scale
    ].join('|');

    if (force || explainSignature !== lastExplainSignature) {
      dom.explainText.innerHTML = buildExplanation(key, info);
      const equation = buildEquation(key, info);
      dom.equationMain.innerHTML = equation.equation;
      setText(dom.equationNote, equation.note);
      lastExplainSignature = explainSignature;
    }

    const calcSignature = [
      key, params.v1x, params.v1y, params.v2x, params.v2y, params.scale,
      info.v1Mag, info.v2Mag, info.dot, info.cross, info.angleBetween
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(info);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  function viewKey() {
    return mode;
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
    ready: { text: 'Listo · arrastra los vectores', tone: 'ready' }
  };

  function hintFor(key, info) {
    return mode==='components'?'Arrastra la punta verde de A. La línea punteada separa el recorrido horizontal del vertical.':'Arrastra las puntas de A y B; la flecha violeta representa la suma cuando eliges Sumar.';
  }

  function buildExplanation(key, info) {
    const v1x = f1(params.v1x), v1y = f1(params.v1y);
    const v2x = f1(params.v2x), v2y = f1(params.v2y);
    const v1m = f1(info.v1Mag), v2m = f1(info.v2Mag);
    const dot = f1(info.dot);
    const cross = f1(info.cross);
    const angle = info.v1Mag<1e-9||info.v2Mag<1e-9 ? 'no definido' : f1(info.angleBetween)+'°';

    if(mode==='components')return `<p>Las componentes indican el recorrido horizontal y vertical, pero la magnitud mide la línea recta entre el origen y la punta. Aquí |A| = ${v1m}.</p>`;
    if(mode==='sum')return `<p>El desplazamiento final es (${f1(info.sum.x)}; ${f1(info.sum.y)}), de magnitud ${f2(info.sumMag)}. Si ambos vectores son opuestos, se compensan y el resultado es nulo.</p>`;
    return `<p>El producto escalar vale ${dot}. La magnitud del producto vectorial es ${cross}: corresponde al área del paralelogramo formado por A y B.</p><p>Ángulo entre vectores: ${angle}.</p>`;
  }

  function updateTeaching(info){
    const x=f1(params.v1x),y=f1(params.v1y),bx=f1(params.v2x),by=f1(params.v2y);
    const heading=mode==='components'?'Lee una flecha':mode==='sum'?'Combina dos desplazamientos':'Compara dos direcciones';
    const steps=mode==='components'?[
      `A = (${x}; ${y}): desde el origen avanza ${f1(Math.abs(params.v1x))} hacia ${params.v1x<0?'la izquierda':'la derecha'} y ${f1(Math.abs(params.v1y))} hacia ${params.v1y<0?'abajo':'arriba'}.`,
      `La longitud es √((${x})² + (${y})²) = ${f2(info.v1Mag)}. No se suman las longitudes de los dos tramos.`]:mode==='sum'?[
      `Suma por separado: horizontal ${x} + (${bx}) = ${f1(info.sum.x)}; vertical ${y} + (${by}) = ${f1(info.sum.y)}.`,
      `El resultado es A + B = (${f1(info.sum.x)}; ${f1(info.sum.y)}). La línea rosada punteada coloca B a continuación de A.`]:[
      `El producto escalar es (${x})·(${bx}) + (${y})·(${by}) = ${f2(info.dot)}.`,
      info.v1Mag<1e-9||info.v2Mag<1e-9?'Un vector es nulo: el ángulo entre ambos no está definido.':`El ángulo es ${f1(info.angleBetween)}°. El producto escalar ${Math.abs(info.dot)<1e-9?'nulo indica que son perpendiculares':info.dot>0?'positivo corresponde a un ángulo menor que 90°':'negativo corresponde a un ángulo mayor que 90°'}.`];
    const html=`<p><strong>${heading}</strong></p><ol>${steps.map(t=>`<li>${t}</li>`).join('')}</ol><p class="study-try">${mode==='components'?'Prueba: coloca A en (3; 4). Su longitud debe ser 5.':mode==='sum'?'Prueba el ejemplo Opuestos: ¿por qué desaparece la suma?':'Prueba el ejemplo Ortogonales y observa el producto escalar.'}</p>`;
    const box=$('studyExplanation');if(box.innerHTML!==html)box.innerHTML=html;
    $('keyB').hidden=mode==='components';$('keyR').hidden=mode!=='sum';
    for(const key of ['v2x','v2y'])$(key).closest('.control').hidden=mode==='components';
    document.querySelector('.metrics-card').hidden=mode==='components';
  }

  function buildEquation(key, info) {
    return {
      equation: mode==='sum'?'A + B = (Aₓ + Bₓ; Aᵧ + Bᵧ)':mode==='products'?'A · B = AₓBₓ + AᵧBᵧ':'|A| = √(Aₓ² + Aᵧ²)',
      note: 'Magnitud de un vector en el plano'
    };
  }

  function updateMetrics(info) {
    setText(dom.mV1mag, f1(info.v1Mag));
    setText(dom.mV1ang, info.v1Mag<1e-9?'No definida':f1(info.v1Angle));
    setText(dom.mV2mag, f1(info.v2Mag));
    setText(dom.mV2ang, info.v2Mag<1e-9?'No definida':f1(info.v2Angle));
    setText(dom.mAngle, info.v1Mag<1e-9||info.v2Mag<1e-9 ? 'No definido' : f1(info.angleBetween));
    setText(dom.mDot, f1(info.dot));
  }

  function updateReadouts() {
    const info = currentAnalysis();
    setText(dom.magValue, f1(info.v1Mag));
    setText(dom.angValue, f1(info.v1Angle));
    setText(dom.dotValue, f1(info.dot));
    setText(dom.crossValue, f1(info.cross));
  }

  function updateButtons() {
    dom.btnReset.textContent = 'Reiniciar';
    dom.btnClear.textContent = 'Limpiar todo';
  }

  function buildCalcRows(info) {
    const v1x = f1(params.v1x), v1y = f1(params.v1y);
    const v2x = f1(params.v2x), v2y = f1(params.v2y);
    const v1m = f1(info.v1Mag), v2m = f1(info.v2Mag);
    const dot = f1(info.dot);
    const cross = f1(info.cross);
    const angle = info.v1Mag<1e-9||info.v2Mag<1e-9 ? 'no definido' : f1(info.angleBetween)+'°';

    const rows = [
      { name: 'Aₓ', formula: 'Dado', result: `${v1x}`, className: 'is-neutral' },
      { name: 'Aᵧ', formula: 'Dado', result: `${v1y}`, className: 'is-neutral' },
      { name: 'Bₓ', formula: 'Dado', result: `${v2x}`, className: 'is-neutral' },
      { name: 'Bᵧ', formula: 'Dado', result: `${v2y}`, className: 'is-neutral' },
      { name: '|A|', formula: '√(Aₓ² + Aᵧ²)', result: `${v1m}`, className: 'is-neutral' },
      { name: '|B|', formula: '√(Bₓ² + Bᵧ²)', result: `${v2m}`, className: 'is-neutral' },
      { name: 'A · B', formula: 'Aₓ·Bₓ + Aᵧ·Bᵧ', result: `${dot}`, className: 'is-neutral' },
      { name: '|A × B|', formula: '|Aₓ·Bᵧ - Aᵧ·Bₓ|', result: `${cross}`, className: 'is-neutral' },
      { name: 'Ángulo', formula: 'arccos(A·B/(|A||B|))', result: `${angle}`, className: 'is-neutral' }
    ];

    const visibleRows=mode==='components'?rows.filter((_,i)=>[0,1,4].includes(i)):mode==='sum'?[{name:'A + B',formula:'(Aₓ + Bₓ; Aᵧ + Bᵧ)',result:'('+f1(info.sum.x)+'; '+f1(info.sum.y)+')'}]:rows;
    return visibleRows.map((row, i) => (
      `<li class="calc-item ${row.className || ''}">` +
        `<span class="calc-index">${i + 1}</span>` +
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
    document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{
      mode=button.dataset.mode;document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));markDirty();
    }));
    setupDragging();
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)markDirty();});
    renderPresets();
    renderTheory();
    setupSliders();
    bindActions();
    setupResizeHandling();
    updateUI(true);
    renderScene();
    scheduleFrame();
  }

  init();
})();
