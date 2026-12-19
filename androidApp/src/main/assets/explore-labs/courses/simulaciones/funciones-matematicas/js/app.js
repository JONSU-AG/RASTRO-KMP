/*
 * Interfaz, animación y dibujo Canvas del simulador de funciones matemáticas.
 * Depende de data.js y physics.js (scripts clásicos, sin módulos).
 */
(function () {
  'use strict';

  const DATA = window.FUNC_DATA;
  const MATH = window.MathFunctions;

  if (!DATA || !MATH) {
    console.error('No se pudieron cargar los datos o el motor de funciones.');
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
    funcTypeOut: $('funcTypeOut'),
    typeValue: $('typeValue'),
    rootsValue: $('rootsValue'),
    coefA: $('coefA'),
    coefB: $('coefB'),
    coefC: $('coefC'),
    coefD: $('coefD'),
    coefAOut: $('coefAOut'),
    coefBOut: $('coefBOut'),
    coefCOut: $('coefCOut'),
    coefDOut: $('coefDOut'),
    presetList: $('presetList'),
    theoryList: $('theoryList'),
    mDomain: $('mDomain'),
    mRange: $('mRange'),
    mRoots: $('mRoots'),
    mVertex: $('mVertex'),
    mAsymptote: $('mAsymptote'),
    mPeriod: $('mPeriod'),
    explainText: $('explainText'),
    equationMain: $('equationMain'),
    equationNote: $('equationNote'),
    calcList: $('calcList')
  };

  const params = {
    type: 'linear',
    a: 1,
    b: 0,
    c: 0,
    d: 0
  };

  const sim = {};
  let probeX = 1;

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
    resetToDefaults();
  }

  function markDirty() {
    sceneDirty = true; scheduleFrame();
    uiDirty = true;
  }

  function currentAnalysis() {
    return {
      type: params.type,
      a: params.a,
      b: params.b,
      c: params.c,
      d: params.d,
      roots: MATH.findRoots(params.type, params),
      rootStatus:MATH.rootStatus(params.type,params),
      vertex: MATH.findVertex(params.type, params),
      domain: MATH.getDomain(params.type, params),
      range: MATH.getRange(params.type, params),
      asymptote: MATH.getAsymptote(params.type, params),
      period: MATH.getPeriod(params.type, params)
    };
  }

  /* ---------------------------------------------------------
     Controles
     --------------------------------------------------------- */

  const sliderSpecs = [
    {
      key: 'a',
      input: dom.coefA,
      output: dom.coefAOut,
      limit: LIMITS.coefA,
      valueText: () => f1(params.a),
      ariaText: () => `coeficiente a ${f1(params.a)}`
    },
    {
      key: 'b',
      input: dom.coefB,
      output: dom.coefBOut,
      limit: LIMITS.coefB,
      valueText: () => f1(params.b),
      ariaText: () => `coeficiente b ${f1(params.b)}`
    },
    {
      key: 'c',
      input: dom.coefC,
      output: dom.coefCOut,
      limit: LIMITS.coefC,
      valueText: () => f1(params.c),
      ariaText: () => `coeficiente c ${f1(params.c)}`
    },
    {
      key: 'd',
      input: dom.coefD,
      output: dom.coefDOut,
      limit: LIMITS.coefD,
      valueText: () => f1(params.d),
      ariaText: () => `coeficiente d ${f1(params.d)}`
    }
  ];

  function syncSliders() {
    sliderSpecs.forEach((spec) => {
      const value = params[spec.key];
      spec.input.value = String(value);
      spec.input.min=String(spec.key==='b'&&params.type==='exponential'?.1:spec.limit.min);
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
    const spec=sliderSpecs.find(item=>item.key===key);
    const min=key==='b'&&params.type==='exponential'?.1:spec.limit.min;
    params[key]=clamp(value,min,spec.limit.max);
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
        dom.coefB.min=params.type==='exponential'?'0.1':'-10';
        if(params.type==='exponential'&&params.b<=0){params.b=2;}
        syncSliders();
        const ft = DATA.functionTypes.find((f) => f.id === params.type);
        dom.funcTypeOut.textContent = ft ? ft.label : params.type;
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

      params.type = preset.type;
      params.a = preset.a;
      params.b = preset.b;
      params.c = preset.c;
      params.d = preset.d;

      const typeBtn = document.querySelector(`.func-btn[data-type="${preset.type}"]`);
      if (typeBtn) {
        document.querySelectorAll('.func-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
        typeBtn.setAttribute('aria-pressed', 'true');
        dom.funcTypeOut.textContent = preset.label;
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
    probeX=1;$('probeX').value='1';
    params.type = 'linear';
    params.a = 1;
    params.b = 0;
    params.c = 0;
    params.d = 0;
    const typeBtn = document.querySelector('.func-btn[data-type="linear"]');
    if (typeBtn) {
      document.querySelectorAll('.func-btn').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      typeBtn.setAttribute('aria-pressed', 'true');
      dom.funcTypeOut.textContent = 'Lineal';
    }
    syncSliders();
    markDirty();
  }

  /* ---------------------------------------------------------
     Estado y textos
     --------------------------------------------------------- */

  const STATUS = {
    ready: { text: 'Listo · graficar', tone: 'ready' }
  };

  function viewKey() {
    return 'ready';
  }

  function updateStatus(key) {
    const status = STATUS[key] || STATUS.ready;
    if (status.text === lastStatusText && status.tone === lastStatusTone) return;
    dom.statusPill.dataset.tone = status.tone;
    dom.statusText.textContent = status.text;
    lastStatusText = status.text;
    lastStatusTone = status.tone;
  }

  function hintFor(key, analysis) {
    const tipo = DATA.functionTypes.find(f=>f.id===analysis.type).label;
    const eq = getEquationString();
    return `Función ${tipo}: ${eq}. Ajusta los coeficientes para modificar la gráfica.`;
  }

  function getEquationString() {
    const a = f1(params.a);
    const b = f1(params.b);
    const c = f1(params.c);
    const d = f1(params.d);

    switch (params.type) {
      case 'linear':
        return `f(x) = ${a}·x ${params.b >= 0 ? '+' : ''}${b}`;
      case 'quadratic':
        return `f(x) = ${a}·x² ${params.b >= 0 ? '+' : ''}${b}·x ${params.c >= 0 ? '+' : ''}${c}`;
      case 'exponential':
        return `f(x) = ${a}·${b}^x ${params.c >= 0 ? '+' : ''}${c}`;
      case 'logarithmic':
        return `f(x) = ${a}·log(x ${params.d >= 0 ? '−' : '+'}${f1(Math.abs(params.d))}) ${params.c >= 0 ? '+' : ''}${c}`;
      case 'sine':
        return `f(x) = ${a}·sin(${b}·(x ${params.d >= 0 ? '−' : '+'}${f1(Math.abs(params.d))})) ${params.c >= 0 ? '+' : ''}${c}`;
      case 'cosine':
        return `f(x) = ${a}·cos(${b}·(x ${params.d >= 0 ? '−' : '+'}${f1(Math.abs(params.d))})) ${params.c >= 0 ? '+' : ''}${c}`;
      default:
        return 'f(x)';
    }
  }

  function buildExplanation(key, analysis) {
    const tipo = analysis.type.charAt(0).toUpperCase() + analysis.type.slice(1);
    const eq = getEquationString();
    const {a,b,c,d}=params;

    const fixed=MATH.getRange(params.type,params);
    if(fixed.startsWith('[')&&MATH.getPeriod(params.type,params)==='—'&&analysis.vertex.label==='Constante')
      return `<p>Esta configuración es constante: ${eq}. Su valor es ${f2(analysis.vertex.y)} en todo su dominio.</p>`;
    switch (params.type) {
      case 'linear':
        return `<p>Función lineal: <strong>${eq}</strong>. La pendiente es ${a} y la ordenada al origen es ${b}. La gráfica es una línea recta que crece si a > 0 y decrece si a < 0.</p>`;
      case 'quadratic':
        return `<p>Función cuadrática: <strong>${eq}</strong>. La gráfica es una parábola con vértice en (${f2(analysis.vertex.x)}, ${f2(analysis.vertex.y)}). Abre ${a > 0 ? 'hacia arriba' : 'hacia abajo'}.</p>`;
      case 'exponential':
        return `<p>Función exponencial: <strong>${eq}</strong>. Tiene una asíntota horizontal en y = ${c}. ${a*Math.log(b)>0?'Es creciente.':'Es decreciente.'}</p>`;
      case 'logarithmic':
        return `<p>Función logarítmica: <strong>${eq}</strong>. Tiene una asíntota vertical en x = ${d}. Su dominio es x > ${d}.</p>`;
      case 'sine':
        return `<p>Función seno: <strong>${eq}</strong>. Amplitud ${Math.abs(a)}, período ${f2(analysis.period)}, desplazamiento vertical ${c}, desplazamiento horizontal ${d}.</p>`;
      case 'cosine':
        return `<p>Función coseno: <strong>${eq}</strong>. Amplitud ${Math.abs(a)}, período ${f2(analysis.period)}, desplazamiento vertical ${c}, desplazamiento horizontal ${d}.</p>`;
      default:
        return '<p>Selecciona un tipo de función para ver su descripción.</p>';
    }
  }

  function updateTeaching(info){
    const type=params.type;
    const theoryIndex={linear:0,quadratic:1,exponential:2,logarithmic:3,sine:4,cosine:4}[type];
    dom.theoryList.querySelectorAll('.theory-item').forEach((item,i)=>{item.hidden=i!==theoryIndex&&i!==5;if(i===theoryIndex)item.open=true;});
    const meanings={linear:{a:'Pendiente: cambio en y por cada unidad de x',b:'Altura cuando x = 0'},quadratic:{a:'Apertura y orientación de la parábola',b:'Término lineal',c:'Altura cuando x = 0'},exponential:{a:'Factor de escala',b:'Base positiva',c:'Desplazamiento vertical'},logarithmic:{a:'Escala y orientación',c:'Desplazamiento vertical',d:'Límite del dominio: x debe ser mayor que d'},sine:{a:'Amplitud y orientación',b:'Rapidez de la oscilación',c:'Altura de la línea media',d:'Desplazamiento horizontal'},cosine:{a:'Amplitud y orientación',b:'Rapidez de la oscilación',c:'Altura de la línea media',d:'Desplazamiento horizontal'}}[type];
    for(const key of ['a','b','c','d']){
      const control=$('ctrl-'+key);control.hidden=!meanings[key];
      if(meanings[key]){control.querySelector('label').textContent=key+' · '+meanings[key];control.querySelector('.control__hint').textContent='Observa el cambio en la curva';}
    }
    const ideas={linear:'La pendiente indica cuánto sube o baja la recta cuando x aumenta una unidad.',quadratic:Math.abs(params.a)<1e-9?'Con a = 0 desaparece el término cuadrático: la gráfica deja de ser una parábola.':'El signo de a decide hacia dónde abre la parábola; su tamaño cambia la abertura.',exponential:'La base indica el factor de cambio por cada unidad de x. Debe ser positiva; con base 1 la función es constante.',logarithmic:'El logaritmo solo existe cuando x − d es positivo. Acércate a d desde la derecha.',sine:'La amplitud mide la separación máxima respecto de la línea media. El valor b controla el período.',cosine:'El coseno comienza en a + c cuando x = d. La amplitud es |a| y b controla el período.'};
    const tries={linear:'Prueba: cambia a de 1 a −1 y observa cómo se invierte la inclinación.',quadratic:'Prueba: cambia a de 1 a −1 y compara la abertura.',exponential:'Prueba: compara una base de 2 con una de 0,5.',logarithmic:'Prueba: cambia d y mira desde dónde puede empezar la curva.',sine:'Prueba: duplica b. ¿Caben más oscilaciones en el mismo espacio?',cosine:'Prueba: cambia c. La curva sube o baja sin cambiar su amplitud.'};
    const html=`<p><strong>${DATA.functionTypes.find(f=>f.id===type).label}</strong> · ${getEquationString()}</p><p>${ideas[type]}</p><p class="study-try">${tries[type]}</p>`;
    if($('studyExplanation').innerHTML!==html)$('studyExplanation').innerHTML=html;
    const y=MATH.evaluate(type,params,probeX);$('probeXOut').textContent=f1(probeX);
    let substitution;
    const x='('+f1(probeX)+')',a='('+f1(params.a)+')',b='('+f1(params.b)+')',c='('+f1(params.c)+')',d='('+f1(params.d)+')';
    switch(type){case 'linear':substitution=`${a} × ${x} + ${b}`;break;case 'quadratic':substitution=`${a} × ${x}² + ${b} × ${x} + ${c}`;break;case 'exponential':substitution=`${a} × ${b}^${x} + ${c}`;break;case 'logarithmic':substitution=`${a} × log₁₀(${x} − ${d}) + ${c}`;break;default:substitution=`${a} × ${type==='sine'?'sen':'cos'}(${b} × (${x} − ${d})) + ${c}`;}
    $('probeResult').textContent=Number.isFinite(y)?`Sustituye x: f(${f1(probeX)}) = ${substitution} = ${f2(y)}. ${Math.abs(y)>10?'El punto queda fuera de la vista; cambia x para acercarlo al gráfico.':'El punto P muestra esta entrada y su salida.'}`:'Esta entrada está fuera del dominio: para el logaritmo se necesita x > '+f1(params.d)+'.';
  }

  function buildEquation(key, analysis) {
    return {
      equation: getEquationString(),
      note: `Tipo: ${DATA.functionTypes.find(f=>f.id===params.type).label}`
    };
  }

  /* ---------------------------------------------------------
     Panel de resultados
     --------------------------------------------------------- */

  function updateMetrics(info) {
    setText(dom.mDomain, info.domain);
    setText(dom.mRange, info.range);
    setText(dom.mRoots, info.rootStatus || (info.roots.length ? info.roots.slice(0,8).map(r=>f2(r)).join(', ')+(info.roots.length>8?' …':'') : 'Sin raíces reales'));
    setText(dom.mVertex, `(${f2(info.vertex.x)}, ${f2(info.vertex.y)})`);
    setText(dom.mAsymptote, info.asymptote);
    setText(dom.mPeriod, info.period);
  }

  function updateReadouts() {
    setText(dom.typeValue, params.type.charAt(0).toUpperCase() + params.type.slice(1));
    const roots = currentAnalysis().roots;
    setText(dom.rootsValue, MATH.rootStatus(params.type,params) || (roots.length ? roots.slice(0,8).map(r=>f2(r)).join(', ')+(roots.length>8?' …':'') : 'Sin raíces reales'));
  }

  function updateButtons() {
    // No hay botón de switch en este simulador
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
        scale: 25,
        xMin: -10,
        xMax: 10,
        yMin: -10,
        yMax: 10,
        fs: 12
      };
    }

    return {
      compact: false,
      w: 740,
      h: 460,
      cx: 370,
      cy: 230,
      scale: 40,
      xMin: -10,
      xMax: 10,
      yMin: -10,
      yMax: 10,
      fs: 14
    };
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

    // Grid vertical
    for (let x = layout.xMin; x <= layout.xMax; x++) {
      const px = layout.cx + x * layout.scale;
      ctx.moveTo(px, layout.cy - layout.scale * 10);
      ctx.lineTo(px, layout.cy + layout.scale * 10);
    }

    // Grid horizontal
    for (let y = layout.yMin; y <= layout.yMax; y++) {
      const py = layout.cy - y * layout.scale;
      ctx.moveTo(layout.cx - layout.scale * 10, py);
      ctx.lineTo(layout.cx + layout.scale * 10, py);
    }

    ctx.stroke();
    ctx.restore();

    // Ejes principales
    ctx.save();
    ctx.strokeStyle = '#8ab9b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(layout.cx, layout.cy - layout.scale * 10);
    ctx.lineTo(layout.cx, layout.cy + layout.scale * 10);
    ctx.moveTo(layout.cx - layout.scale * 10, layout.cy);
    ctx.lineTo(layout.cx + layout.scale * 10, layout.cy);
    ctx.stroke();

    // Flechas
    ctx.beginPath();
    ctx.moveTo(layout.cx + layout.scale * 10 - 6, layout.cy - 4);
    ctx.lineTo(layout.cx + layout.scale * 10, layout.cy);
    ctx.lineTo(layout.cx + layout.scale * 10 - 6, layout.cy + 4);
    ctx.fillStyle = '#8ab9b4';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(layout.cx - 4, layout.cy - layout.scale * 10 + 6);
    ctx.lineTo(layout.cx, layout.cy - layout.scale * 10);
    ctx.lineTo(layout.cx + 4, layout.cy - layout.scale * 10 + 6);
    ctx.fill();

    ctx.fillStyle = '#5f7a8c';
    ctx.font = `${layout.fs * 0.9}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('x', layout.cx + layout.scale * 10 - 10, layout.cy + 18);
    ctx.fillText('y', layout.cx - 20, 20);

    // Números en ejes
    ctx.fillStyle = '#435a65';
    ctx.font = `${layout.fs * 0.75}px system-ui`;
    for (let x = layout.xMin; x <= layout.xMax; x++) {
      if (x === 0 || (layout.compact && x % 2 !== 0)) continue;
      const px = layout.cx + x * layout.scale;
      ctx.fillText(f0(x), px, layout.cy + 14);
    }
    for (let y = layout.yMin; y <= layout.yMax; y++) {
      if (y === 0 || (layout.compact && y % 2 !== 0)) continue;
      const py = layout.cy - y * layout.scale;
      ctx.fillText(f0(y), layout.cx - 16, py + 4);
    }
    ctx.restore();
  }

  function drawFunction(layout, info) {
    const a = params.a;
    const b = params.b;
    const c = params.c;
    const d = params.d;
    const type = params.type;

    const xMin = layout.xMin;
    const xMax = layout.xMax;
    const samples = 400;

    ctx.save();
    ctx.strokeStyle = '#087b5b';
    ctx.lineWidth = 4;
    ctx.beginPath();

    let first = true;
    for (let i = 0; i <= samples; i++) {
      const x = xMin + (xMax - xMin) * (i / samples);
      let y;

      try {
        y = MATH.evaluate(type, params, x);
      } catch (e) {
        first = true;
        continue;
      }

      if (!Number.isFinite(y) || Math.abs(y) > layout.yMax * 2) {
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

    // Dibujar raíces
    ctx.save();
    ctx.fillStyle = '#e11d48';
    info.roots.forEach((r) => {
      if (r < layout.xMin || r > layout.xMax) return;
      const px = layout.cx + r * layout.scale;
      const py = layout.cy;
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // Dibujar vértice
    ctx.save();
    ctx.fillStyle = '#a95500';
    ctx.strokeStyle = '#7c3aed';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(layout.cx + info.vertex.x * layout.scale, layout.cy - info.vertex.y * layout.scale, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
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
    drawAxes(layout);
    drawFunction(layout, info);
    const probeY=MATH.evaluate(params.type,params,probeX);
    if(Number.isFinite(probeY)&&Math.abs(probeY)<=10){
      const px=layout.cx+probeX*layout.scale,py=layout.cy-probeY*layout.scale;
      ctx.save();ctx.strokeStyle='#6750ad';ctx.lineWidth=1.5;ctx.setLineDash([5,5]);
      ctx.beginPath();ctx.moveTo(layout.cx,py);ctx.lineTo(px,py);ctx.lineTo(px,layout.cy);ctx.stroke();
      ctx.setLineDash([]);ctx.fillStyle='#6750ad';ctx.beginPath();ctx.arc(px,py,6,0,2*Math.PI);ctx.fill();
      ctx.font='bold '+layout.fs+'px system-ui';ctx.textAlign=px>layout.w*.65?'right':'left';
      ctx.fillText('P',px+(px>layout.w*.65?-10:10),py<30?py+20:py-10);ctx.restore();
    }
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

  function handleReset() {
    resetSim();
  }

  function bindActions() {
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
    updateTeaching(info);

    const explainSignature = [
      key,
      params.type,
      params.a,
      params.b,
      params.c,
      params.d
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
      params.type,
      params.a,
      params.b,
      params.c,
      params.d,
      info.roots.length,
      info.vertex.x,
      info.vertex.y
    ].join('|');

    if (force || calcSignature !== lastCalcSignature) {
      dom.calcList.innerHTML = buildCalcRows(info);
      lastCalcSignature = calcSignature;
    }

    uiDirty = false;
  }

  function buildCalcRows(info) {
    const a = f1(params.a);
    const b = f1(params.b);
    const c = f1(params.c);
    const d = f1(params.d);

    const rows = [
      {
        name: 'Tipo de función',
        formula: params.type,
        result: params.type.charAt(0).toUpperCase() + params.type.slice(1),
        className: 'is-neutral'
      },
      {
        name: 'Dominio',
        formula: 'Conjunto de x válidas',
        result: info.domain,
        className: 'is-neutral'
      },
      {
        name: 'Rango',
        formula: 'Conjunto de y posibles',
        result: info.range,
        className: 'is-neutral'
      },
      {
        name: 'Raíces',
        formula: 'f(x) = 0',
        result: info.rootStatus || (info.roots.length?info.roots.slice(0,8).map(r=>f2(r)).join(', ')+(info.roots.length>8?' …':''):'Sin raíces reales'),
        className: 'is-neutral'
      },
      {
        name: 'Vértice / punto clave',
        formula: '',
        result: `(${f2(info.vertex.x)}, ${f2(info.vertex.y)})`,
        className: 'is-neutral'
      },
      {
        name: 'Asíntota',
        formula: '',
        result: info.asymptote,
        className: 'is-neutral'
      },
      {
        name: 'Período',
        formula: '',
        result: info.period,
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
    $('probeX').addEventListener('input',()=>{probeX=Number($('probeX').value);markDirty();});
    renderPresets();
    renderTheory();
    setupSliders();
    bindFuncTypeButtons();
    bindActions();
    setupResizeHandling();
    updateUI(true);
    renderScene();
    if(sceneDirty || uiDirty || (sim.started && !sim.paused && !sim.finished))scheduleFrame();
  }

  init();
})();
