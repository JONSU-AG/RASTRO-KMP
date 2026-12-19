/* Vectores paso a paso. Lienzo nítido (devicePixelRatio), puntas arrastrables y ejercicios resueltos animados. RASTRO (MIT). */
(() => {
  'use strict';
  const q = new URLSearchParams(location.search), root = document.documentElement.style;
  for (const k of ['bg', 'fg', 'surface', 'accent']) { const v = q.get(k); if (v && /^[0-9a-f]{6}$/i.test(v)) root.setProperty('--' + k, '#' + v); }
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const canvas = document.getElementById('plano'), g = canvas.getContext('2d');
  const explain = document.getElementById('explain'), controls = document.getElementById('controls'), examplesBox = document.getElementById('examples');
  const lead = document.getElementById('lead');
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- utilidades ----------
  const fmt = (v, d = 2) => { const r = Math.round(v * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toLocaleString('es-ES', { maximumFractionDigits: d }); };
  const len = v => Math.hypot(v.x, v.y);
  const ang = v => { let a = Math.atan2(v.y, v.x) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
  const sq = v => (v < 0 ? '(' + fmt(v) + ')' : fmt(v)) + '²';
  const P = (x, y) => ({ x, y });
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;

  // ---------- estado ----------
  const start = { A: P(3, 2), B: P(1, 4) };
  const st = { mode: 'comp', A: { ...start.A }, B: { ...start.B }, drag: null, method: 'poligono', anim: 1, animOn: false, ex: null, step: 0, grow: 1 };
  let W = 0, H = 0, dpr = 1, unit = 30, ox = 0, oy = 0, range = 6, raf = 0, visible = true;

  function fitRange() {
    let need = 5;
    const A = st.A, B = st.B, pts = st.mode === 'ejemplos' && st.ex ? st.ex.extent
      : st.mode === 'comp' ? [A] : st.mode === 'suma' ? [A, B, P(A.x + B.x, A.y + B.y)]
      : st.mode === 'resta' ? [A, B, P(A.x - B.x, A.y - B.y)] : [A, B];
    for (const p of pts) need = Math.max(need, Math.abs(p.x) + 1, Math.abs(p.y) + 1);
    range = Math.min(12, Math.ceil(need));
  }
  // El alto del plano se calcula aquí: algunos WebView no respetan aspect-ratio ni vh al cargar.
  const stage = document.getElementById('stage');
  function sizeStage() {
    const vh = window.innerHeight || document.documentElement.clientHeight || 800, wide = innerWidth >= 820 && innerWidth > vh;
    const h = wide ? Math.max(300, vh - 130) : Math.max(280, Math.min(stage.clientWidth, vh * .6));
    if (Math.abs(stage.clientHeight - h) > 1) stage.style.height = h + 'px';
    if (wide) document.getElementById('panel').style.maxHeight = h + 'px'; else document.getElementById('panel').style.maxHeight = '';
  }
  window.addEventListener('resize', () => { sizeStage(); resize(); });
  function resize() {
    sizeStage();
    const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 3);
    W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    draw();
  }
  function layout() {
    fitRange();
    unit = Math.min(W, H) / (2 * range + 1.2); ox = W / 2; oy = H / 2;
  }
  const sx = x => ox + x * unit, sy = y => oy - y * unit;
  const toWorld = (px, py) => P((px - ox) / unit, (oy - py) / unit);

  // ---------- dibujo ----------
  function grid() {
    const fg = css('--fg'), muted = css('--muted');
    g.lineWidth = 1;
    for (let i = -range; i <= range; i++) {
      g.strokeStyle = i === 0 ? fg : 'rgba(120,110,100,.18)'; g.lineWidth = i === 0 ? 2 : 1;
      g.beginPath(); g.moveTo(sx(i), sy(-range - .4)); g.lineTo(sx(i), sy(range + .4)); g.stroke();
      g.beginPath(); g.moveTo(sx(-range - .4), sy(i)); g.lineTo(sx(range + .4), sy(i)); g.stroke();
    }
    const every = unit < 22 ? 2 : 1;
    g.fillStyle = muted; g.font = `${Math.max(11, Math.min(15, unit * .42))}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'top';
    for (let i = -range; i <= range; i++) if (i && i % every === 0) g.fillText(i, sx(i), sy(0) + 4);
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let i = -range; i <= range; i++) if (i && i % every === 0) g.fillText(i, sx(0) - 5, sy(i));
    g.fillStyle = fg; g.font = `600 ${Math.max(13, unit * .5)}px system-ui, sans-serif`;
    g.textAlign = 'left'; g.fillText('x', sx(range + .15), sy(0) - 12); g.textAlign = 'right'; g.fillText('y', sx(0) - 10, sy(range + .55));
  }
  function arrow(from, to, color, { label = '', dashed = false, width = 4.5, t = 1, alpha = 1 } = {}) {
    const end = P(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t);
    const x1 = sx(from.x), y1 = sy(from.y), x2 = sx(end.x), y2 = sy(end.y), L = Math.hypot(x2 - x1, y2 - y1);
    if (L < 2) return;
    const head = Math.min(18, L * .45), a = Math.atan2(y2 - y1, x2 - x1);
    g.save(); g.globalAlpha = alpha; g.strokeStyle = g.fillStyle = color; g.lineWidth = width; g.lineCap = 'round';
    if (dashed) g.setLineDash([8, 7]);
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * head * .8, y2 - Math.sin(a) * head * .8); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - head * Math.cos(a - .42), y2 - head * Math.sin(a - .42)); g.lineTo(x2 - head * Math.cos(a + .42), y2 - head * Math.sin(a + .42)); g.closePath(); g.fill();
    if (label && t > .95) {
      const nx = -Math.sin(a), ny = Math.cos(a), mx = (x1 + x2) / 2 - nx * 16, my = (y1 + y2) / 2 - ny * 16;
      tag(label, mx, my, color);
    }
    g.restore();
  }
  function tag(text, x, y, color) {
    g.font = `700 ${Math.max(13, Math.min(17, unit * .55))}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(text).width + 10;
    g.fillStyle = css('--surface'); g.globalAlpha *= .92; g.fillRect(x - w / 2, y - 11, w, 22); g.globalAlpha /= .92;
    g.fillStyle = color; g.fillText(text, x, y);
  }
  function handle(p, color) {
    g.beginPath(); g.arc(sx(p.x), sy(p.y), 9, 0, Math.PI * 2); g.fillStyle = color; g.fill();
    g.lineWidth = 3; g.strokeStyle = css('--surface'); g.stroke();
  }
  function arc(at, r, a0, a1, color, label) {
    g.save(); g.strokeStyle = g.fillStyle = color; g.lineWidth = 2.5;
    g.beginPath(); g.arc(sx(at.x), sy(at.y), r * unit, -a0 * Math.PI / 180, -a1 * Math.PI / 180, a1 > a0); g.stroke();
    if (label) { const m = (a0 + a1) / 2 * Math.PI / 180; tag(label, sx(at.x) + Math.cos(m) * (r * unit + 22), sy(at.y) - Math.sin(m) * (r * unit + 22), color); }
    g.restore();
  }
  function comps(p, from, color) {
    g.save(); g.strokeStyle = color; g.globalAlpha = .75; g.lineWidth = 2; g.setLineDash([6, 6]);
    g.beginPath(); g.moveTo(sx(from.x), sy(from.y)); g.lineTo(sx(from.x + p.x), sy(from.y)); g.lineTo(sx(from.x + p.x), sy(from.y + p.y)); g.stroke(); g.restore();
    g.save(); g.globalAlpha = .9;
    if (Math.abs(p.x) > .2) tag((p.x >= 0 ? '' : '') + fmt(p.x), sx(from.x + p.x / 2), sy(from.y) + (p.y >= 0 ? 16 : -16), color);
    if (Math.abs(p.y) > .2) tag(fmt(p.y), sx(from.x + p.x) + (p.x >= 0 ? 22 : -22), sy(from.y + p.y / 2), color);
    g.restore();
  }

  function draw() {
    if (!W) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); layout(); grid();
    const cA = css('--a'), cB = css('--b'), cR = css('--r'), O = P(0, 0), A = st.A, B = st.B;
    if (st.mode === 'ejemplos') return drawExample();
    if (st.mode === 'comp') {
      comps(A, O, cA); arrow(O, A, cA, { label: 'A' });
      const a = ang(A); if (len(A) > .3) arc(O, Math.min(1.2, len(A) * .4), 0, a, css('--fg'), fmt(a, 1) + '°');
      handle(A, cA);
    } else if (st.mode === 'suma') {
      const R = P(A.x + B.x, A.y + B.y), k = ease(st.anim);
      if (st.method === 'paralelogramo') {
        arrow(O, A, cA, { label: 'A' }); arrow(O, B, cB, { label: 'B' });
        arrow(A, R, cB, { dashed: true, width: 2.5, alpha: .6 * k }); arrow(B, R, cA, { dashed: true, width: 2.5, alpha: .6 * k });
        arrow(O, R, cR, { label: 'R = A + B', t: Math.max(0, (st.anim - .5) * 2), width: 5 });
      } else {
        const t1 = Math.min(1, st.anim * 2), from = P(A.x * ease(t1), A.y * ease(t1));
        arrow(O, A, cA, { label: 'A' });
        arrow(from, P(from.x + B.x, from.y + B.y), cB, { label: 'B' });
        if (st.anim < 1) arrow(O, B, cB, { dashed: true, width: 2, alpha: .35 });
        arrow(O, R, cR, { label: 'R = A + B', t: Math.max(0, (st.anim - .5) * 2), width: 5 });
      }
      handle(A, cA); if (st.method === 'paralelogramo' || st.anim >= 1) handle(st.method === 'paralelogramo' ? B : R, cB);
    } else if (st.mode === 'resta') {
      const nB = P(-B.x, -B.y), R = P(A.x - B.x, A.y - B.y);
      arrow(O, A, cA, { label: 'A' }); arrow(O, B, cB, { label: 'B' });
      arrow(A, P(A.x + nB.x, A.y + nB.y), cB, { label: '−B', dashed: true, width: 3 });
      arrow(O, R, cR, { label: 'R = A − B', width: 5 });
      arrow(B, A, cR, { dashed: true, width: 2, alpha: .5 });
      handle(A, cA); handle(B, cB);
    } else if (st.mode === 'punto') {
      arrow(O, A, cA, { label: 'A' }); arrow(O, B, cB, { label: 'B' });
      const lb = len(B);
      if (lb > .2) {
        const k = (A.x * B.x + A.y * B.y) / (lb * lb), Pj = P(B.x * k, B.y * k);
        g.save(); g.strokeStyle = cA; g.globalAlpha = .55; g.setLineDash([5, 5]); g.lineWidth = 2;
        g.beginPath(); g.moveTo(sx(A.x), sy(A.y)); g.lineTo(sx(Pj.x), sy(Pj.y)); g.stroke(); g.restore();
        arrow(O, Pj, cR, { label: 'proy.', width: 4 });
        const a0 = ang(B), a1 = ang(A); let d = a1 - a0; if (d > 180) d -= 360; if (d < -180) d += 360;
        arc(O, Math.min(1.1, Math.min(len(A), lb) * .45), a0, a0 + d, css('--fg'), fmt(Math.abs(d), 1) + '°');
      }
      handle(A, cA); handle(B, cB);
    }
  }

  // ---------- explicación en vivo ----------
  const vec = (n, v, cls) => `<span class="${cls}">${n}</span> = (${fmt(v.x)}; ${fmt(v.y)})`;
  function explainLive() {
    const A = st.A, B = st.B;
    let h = '';
    if (st.mode === 'comp') {
      h = `<h2>Componentes y módulo</h2>
      <div class="row eq">${vec('A', A, 'a')}</div>
      <div class="row">1. Avanza <b>${fmt(A.x)}</b> en x y <b>${fmt(A.y)}</b> en y (líneas punteadas).</div>
      <div class="row">2. Módulo (largo): <span class="eq">|A| = √(${sq(A.x)} + ${sq(A.y)}) = ${fmt(len(A))}</span></div>
      <div class="row">3. Dirección: <span class="eq">θ = ${fmt(ang(A), 1)}°</span> medido desde el eje x positivo.</div>
      <div class="tip">Prueba: lleva A a (3; 4). El módulo debe dar 5 (triángulo 3-4-5).</div>`;
    } else if (st.mode === 'suma') {
      const R = P(A.x + B.x, A.y + B.y);
      h = `<h2>Suma: ${st.method === 'poligono' ? 'método del polígono' : 'método del paralelogramo'}</h2>
      <div class="row">${st.method === 'poligono' ? 'Coloca la cola de B en la punta de A. R va del inicio de A a la punta de B.' : 'Ambos salen del mismo punto. R es la diagonal del paralelogramo.'}</div>
      <div class="row eq">${vec('A', A, 'a')} &nbsp; ${vec('B', B, 'b')}</div>
      <div class="row eq"><span class="r">R</span> = (${fmt(A.x)} + ${fmt(B.x)}; ${fmt(A.y)} + ${fmt(B.y)}) = (${fmt(R.x)}; ${fmt(R.y)})</div>
      <div class="row eq">|R| = √(${sq(R.x)} + ${sq(R.y)}) = ${fmt(len(R))}</div>
      <div class="tip">Se suman componente con componente. Los módulos no se suman: |A| + |B| = ${fmt(len(A) + len(B))}, pero |R| = ${fmt(len(R))}.</div>`;
    } else if (st.mode === 'resta') {
      const R = P(A.x - B.x, A.y - B.y);
      h = `<h2>Resta: A − B = A + (−B)</h2>
      <div class="row">−B es B dado vuelta: mismo módulo, sentido contrario. Se suma a la punta de A.</div>
      <div class="row eq">${vec('A', A, 'a')} &nbsp; ${vec('B', B, 'b')}</div>
      <div class="row eq"><span class="r">R</span> = (${fmt(A.x)} − ${fmt(B.x)}; ${fmt(A.y)} − ${fmt(B.y)}) = (${fmt(R.x)}; ${fmt(R.y)})</div>
      <div class="row eq">|R| = √(${sq(R.x)} + ${sq(R.y)}) = ${fmt(len(R))}</div>
      <div class="tip">La línea verde punteada va de la punta de B a la punta de A: es el mismo vector A − B.</div>`;
    } else if (st.mode === 'punto') {
      const d = A.x * B.x + A.y * B.y, la = len(A), lb = len(B), c = la && lb ? d / (la * lb) : 0, th = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
      h = `<h2>Producto escalar A · B</h2>
      <div class="row eq">${vec('A', A, 'a')} &nbsp; ${vec('B', B, 'b')}</div>
      <div class="row">1. Multiplica componente por componente y suma:</div>
      <div class="row eq">A · B = ${fmt(A.x)}·${fmt(B.x)} + ${fmt(A.y)}·${fmt(B.y)} = <b>${fmt(d)}</b></div>
      <div class="row">2. Ángulo entre ellos: <span class="eq">cos θ = ${fmt(d)} / (${fmt(la)} · ${fmt(lb)}) → θ = ${fmt(th, 1)}°</span></div>
      <div class="row">3. El resultado es un número, no un vector. ${Math.abs(d) < .05 ? '<b>Es 0: los vectores son perpendiculares.</b>' : d > 0 ? 'Es positivo: el ángulo es agudo.' : 'Es negativo: el ángulo es obtuso.'}</div>
      <div class="tip">La flecha verde es la proyección de A sobre B: A · B = |B| × (largo de la proyección).</div>`;
    }
    explain.innerHTML = h;
  }

  // ---------- ejercicios resueltos ----------
  const c = () => ({ a: css('--a'), b: css('--b'), r: css('--r'), fg: css('--fg') });
  const EX = [
    { title: 'Desplazamiento de un auto', sub: '3 km al este y luego 4 km al norte. ¿Desplazamiento total?', extent: [P(5, 5)],
      steps: [
        { t: 'Dibuja el primer tramo: <span class="a">A</span> = 3 km al este = (3; 0).', d: k => [['v', P(0, 0), P(3, 0), k.a, 'A = 3']] },
        { t: 'Desde la punta de A dibuja <span class="b">B</span> = 4 km al norte (método del polígono).', d: k => [['v', P(3, 0), P(3, 4), k.b, 'B = 4']] },
        { t: 'La resultante <span class="r">R</span> une el inicio con el final: R = (3; 4).', d: k => [['v', P(0, 0), P(3, 4), k.r, 'R']] },
        { t: 'Es un triángulo rectángulo: |R| = √(3² + 4²) = √25 = <b>5 km</b>.', d: () => [] },
        { t: 'Dirección: tan θ = 4/3, entonces θ = 53° al norte del este (triángulo notable de 37° y 53°).', d: k => [['a', P(0, 0), 1.2, 0, 53.13, k.fg, '53°']] }
      ], answer: 'R = 5 km, a 53° al norte del este.' },
    { title: 'Dos fuerzas perpendiculares', sub: 'F₁ = 6 N y F₂ = 8 N forman 90°. Halla la resultante.', extent: [P(7, 9)],
      steps: [
        { t: 'Dibuja las dos fuerzas desde el mismo punto.', d: k => [['v', P(0, 0), P(6, 0), k.a, 'F₁ = 6 N'], ['v', P(0, 0), P(0, 8), k.b, 'F₂ = 8 N']] },
        { t: 'Completa el paralelogramo (aquí es un rectángulo) con líneas paralelas.', d: k => [['v', P(6, 0), P(6, 8), k.b, '', 1], ['v', P(0, 8), P(6, 8), k.a, '', 1]] },
        { t: 'La resultante es la diagonal: <span class="r">R</span> = (6; 8).', d: k => [['v', P(0, 0), P(6, 8), k.r, 'R']] },
        { t: 'Con 90° usa Pitágoras: R = √(6² + 8²) = √100 = <b>10 N</b>.', d: () => [] }
      ], answer: 'R = 10 N (forma 53° con F₁).' },
    { title: 'Dos vectores iguales a 60°', sub: 'A = B = 5 u y el ángulo entre ellos es 60°. Halla |A + B|.', extent: [P(8, 5)],
      steps: [
        { t: 'Dibuja A = 5 u sobre el eje x y B = 5 u a 60°: B = (5·cos 60°; 5·sen 60°) = (2,5; 4,33).', d: k => [['v', P(0, 0), P(5, 0), k.a, 'A = 5'], ['v', P(0, 0), P(2.5, 4.33), k.b, 'B = 5'], ['a', P(0, 0), 1.3, 0, 60, k.fg, '60°']] },
        { t: 'Ley del paralelogramo: R² = A² + B² + 2·A·B·cos θ.', d: k => [['v', P(5, 0), P(7.5, 4.33), k.b, '', 1], ['v', P(2.5, 4.33), P(7.5, 4.33), k.a, '', 1]] },
        { t: 'Reemplaza: R² = 25 + 25 + 2·5·5·(1/2) = 75.', d: k => [['v', P(0, 0), P(7.5, 4.33), k.r, 'R']] },
        { t: 'R = √75 = 5√3 ≈ <b>8,66 u</b>. Atajo: si son iguales y forman 60°, R = A√3.', d: () => [] }
      ], answer: 'R = 5√3 ≈ 8,66 u.' },
    { title: 'Descomponer una fuerza', sub: 'F = 10 N forma 37° con la horizontal. Halla Fx y Fy.', extent: [P(9, 7)],
      steps: [
        { t: 'Dibuja F = 10 N a 37° del eje x.', d: k => [['v', P(0, 0), P(8, 6), k.r, 'F = 10 N'], ['a', P(0, 0), 1.6, 0, 36.87, k.fg, '37°']] },
        { t: 'Componente horizontal: Fx = F·cos 37° = 10·(4/5) = <b>8 N</b>.', d: k => [['v', P(0, 0), P(8, 0), k.a, 'Fx = 8', 1]] },
        { t: 'Componente vertical: Fy = F·sen 37° = 10·(3/5) = <b>6 N</b>.', d: k => [['v', P(8, 0), P(8, 6), k.b, 'Fy = 6', 1]] },
        { t: 'Comprueba: √(8² + 6²) = √100 = 10 N. Coincide con F.', d: () => [] }
      ], answer: 'Fx = 8 N y Fy = 6 N.' },
    { title: 'Resta de vectores', sub: 'A = (2; 3) y B = (4; −1). Halla A − B y su módulo.', extent: [P(5, 5), P(-3, 5)],
      steps: [
        { t: 'Dibuja <span class="a">A</span> = (2; 3) y <span class="b">B</span> = (4; −1).', d: k => [['v', P(0, 0), P(2, 3), k.a, 'A'], ['v', P(0, 0), P(4, -1), k.b, 'B']] },
        { t: '−B es B invertido: −B = (−4; 1). Colócalo en la punta de A.', d: k => [['v', P(2, 3), P(-2, 4), k.b, '−B', 1]] },
        { t: 'A − B = (2 − 4; 3 − (−1)) = <b>(−2; 4)</b>.', d: k => [['v', P(0, 0), P(-2, 4), k.r, 'A − B']] },
        { t: '|A − B| = √((−2)² + 4²) = √20 = 2√5 ≈ <b>4,47</b>.', d: () => [] }
      ], answer: 'A − B = (−2; 4) y |A − B| = 2√5 ≈ 4,47.' },
    { title: 'Producto escalar y ángulo', sub: 'A = (3; 4) y B = (4; −3). ¿Qué ángulo forman?', extent: [P(5, 5)],
      steps: [
        { t: 'Dibuja <span class="a">A</span> = (3; 4) y <span class="b">B</span> = (4; −3).', d: k => [['v', P(0, 0), P(3, 4), k.a, 'A'], ['v', P(0, 0), P(4, -3), k.b, 'B']] },
        { t: 'A · B = 3·4 + 4·(−3) = 12 − 12 = <b>0</b>.', d: () => [] },
        { t: 'Si el producto escalar es 0, cos θ = 0, entonces θ = <b>90°</b>: son perpendiculares.', d: k => [['a', P(0, 0), 1.1, -36.87, 53.13, k.fg, '90°']] }
      ], answer: 'θ = 90°: A y B son perpendiculares.' }
  ];
  function drawExample() {
    const ex = st.ex; if (!ex) return;
    const k = c();
    ex.steps.forEach((s, i) => {
      if (i > st.step) return;
      const t = i === st.step ? ease(st.grow) : 1;
      for (const it of s.d(k)) {
        if (it[0] === 'v') arrow(it[1], it[2], it[3], { label: it[4], dashed: !!it[5], width: it[5] ? 3 : 5, t });
        else if (t > .5) arc(it[1], it[2], it[3], it[4], it[5], it[6]);
      }
    });
  }
  function renderExamples() {
    examplesBox.innerHTML = '';
    EX.forEach((ex, i) => {
      const b = document.createElement('button'); b.className = 'btn ex' + (st.ex === ex ? ' on' : '');
      b.innerHTML = `${i + 1}. ${ex.title}<small>${ex.sub}</small>`;
      b.onclick = () => { st.ex = ex; st.step = 0; play(); renderExamples(); explainExample(); draw(); };
      examplesBox.append(b);
    });
  }
  function explainExample() {
    const ex = st.ex;
    if (!ex) { explain.innerHTML = '<h2>Ejercicios resueltos</h2><div class="row">Elige un ejercicio. Se resuelve paso a paso en el plano: toca «Siguiente paso».</div>'; controls.innerHTML = ''; return; }
    explain.innerHTML = `<h2>${ex.title}</h2><div class="row">${ex.sub}</div><ol class="steps">${ex.steps.map((s, i) => `<li class="${i < st.step ? '' : i === st.step ? 'now' : 'future'}">${s.t}</li>`).join('')}</ol>${st.step === ex.steps.length - 1 ? `<div class="answer">Respuesta: ${ex.answer}</div>` : ''}`;
    controls.innerHTML = '';
    const prev = button('Paso anterior', () => { st.step--; st.grow = 1; explainExample(); draw(); }); prev.disabled = st.step === 0;
    const next = button(st.step < ex.steps.length - 1 ? 'Siguiente paso' : 'Repetir', () => { st.step = st.step < ex.steps.length - 1 ? st.step + 1 : 0; play(); explainExample(); }, true);
    controls.append(prev, next);
  }
  function button(text, fn, primary) { const b = document.createElement('button'); b.className = 'btn' + (primary ? ' primary' : ''); b.textContent = text; b.onclick = fn; return b; }

  // ---------- animación ----------
  function play() {
    st.grow = REDUCE ? 1 : 0; if (st.mode === 'suma') st.anim = REDUCE ? 1 : 0;
    cancelAnimationFrame(raf); let last = performance.now();
    const tick = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (st.mode === 'suma') st.anim = Math.min(1, st.anim + dt / 1.8);
      st.grow = Math.min(1, st.grow + dt / .7);
      draw();
      if ((st.mode === 'suma' && st.anim < 1) || st.grow < 1) raf = visible ? requestAnimationFrame(tick) : 0;
    };
    raf = requestAnimationFrame(tick);
  }

  // ---------- controles por modo ----------
  function setMode(m) {
    st.mode = m; st.anim = 1; st.grow = 1;
    document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
    examplesBox.hidden = m !== 'ejemplos';
    lead.textContent = m === 'ejemplos' ? 'Problemas tipo examen resueltos paso a paso sobre el plano.' : 'Un vector es una flecha: dice cuánto (módulo) y hacia dónde (dirección). Arrastra las puntas.';
    controls.innerHTML = '';
    if (m === 'ejemplos') { if (!st.ex) st.ex = EX[0], st.step = 0; renderExamples(); explainExample(); play(); return; }
    if (m === 'suma') {
      const meth = button(st.method === 'poligono' ? 'Cambiar a paralelogramo' : 'Cambiar a polígono', () => { st.method = st.method === 'poligono' ? 'paralelogramo' : 'poligono'; setMode('suma'); play(); });
      controls.append(button('Ver paso a paso', play, true), meth);
    }
    controls.append(button('Reiniciar', reset));
    explainLive(); draw();
  }
  function reset() { st.A = { ...start.A }; st.B = { ...start.B }; if (st.mode === 'ejemplos') { st.step = 0; play(); explainExample(); } else { explainLive(); draw(); } }
  document.querySelectorAll('#modes button').forEach(b => b.onclick = () => setMode(b.dataset.mode));

  // ---------- arrastre ----------
  function pick(px, py) {
    if (st.mode === 'ejemplos') return null;
    const cands = [['A', st.A]];
    if (st.mode !== 'comp') cands.push(['B', st.mode === 'suma' && st.method === 'poligono' ? P(st.A.x + st.B.x, st.A.y + st.B.y) : st.B]);
    let best = null, bd = 34;
    for (const [n, p] of cands) { const d = Math.hypot(sx(p.x) - px, sy(p.y) - py); if (d < bd) { bd = d; best = n; } }
    return best;
  }
  canvas.addEventListener('pointerdown', e => {
    const r = canvas.getBoundingClientRect(), n = pick(e.clientX - r.left, e.clientY - r.top);
    if (!n) return; st.drag = n; st.anim = 1; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!st.drag) return;
    const r = canvas.getBoundingClientRect(), w = toWorld(e.clientX - r.left, e.clientY - r.top), lim = 10;
    const snap = v => Math.max(-lim, Math.min(lim, Math.round(v * 2) / 2));
    let p = P(snap(w.x), snap(w.y));
    if (st.drag === 'B' && st.mode === 'suma' && st.method === 'poligono') p = P(snap(w.x - st.A.x), snap(w.y - st.A.y));
    st[st.drag] = p; explainLive(); draw();
  });
  const end = () => { st.drag = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);

  new ResizeObserver(resize).observe(canvas);
  window.RastroExplore = { setMode() {}, reset, setVisible(v) { visible = !!v; if (v) draw(); }, destroy() { cancelAnimationFrame(raf); } };
  setMode('comp');
})();
