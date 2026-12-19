/* Kit común de laboratorios «paso a paso»: plano nítido, controles, explicación en vivo y ejercicios resueltos animados. RASTRO (MIT). */
(() => {
  'use strict';
  const q = new URLSearchParams(location.search), rs = document.documentElement.style;
  for (const k of ['bg', 'fg', 'surface', 'accent']) { const v = q.get(k); if (v && /^[0-9a-f]{6}$/i.test(v)) rs.setProperty('--' + k, '#' + v); }
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fmt = (v, d = 2) => { if (!isFinite(v)) return '—'; const r = Math.round(v * 10 ** d) / 10 ** d; return (Object.is(r, -0) ? 0 : r).toLocaleString('es-ES', { maximumFractionDigits: d }); };
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

  function init(def) {
    document.body.innerHTML = '';
    const header = el('header', '', `<h1>${def.title}</h1><p id="lead">${def.lead || ''}</p>`);
    const nav = el('nav'); nav.setAttribute('aria-label', 'Modo');
    const main = el('main'), stage = el('section'), panel = el('section');
    stage.id = 'stage'; panel.id = 'panel';
    const canvas = el('canvas'); canvas.id = 'plano'; stage.append(canvas);
    const explain = el('div', 'card'); explain.setAttribute('aria-live', 'polite');
    const stats = el('div', 'stats'), controls = el('div'), examples = el('div'); controls.id = 'controls'; examples.id = 'examples';
    panel.append(explain, stats, controls, examples); main.append(stage, panel); document.body.append(header, nav, main);
    const lead = header.querySelector('#lead');
    const g = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1, view = { x0: -5, x1: 5, y0: -5, y1: 5, equal: true }, ox = 0, oy = 0, kx = 30, ky = 30, raf = 0, visible = true, onDraw = () => {};

    // ---------- plano ----------
    const P = {
      get W() { return W; }, get H() { return H; }, g,
      view(x0, x1, y0, y1, opt = {}) { view = { x0, x1, y0, y1, equal: opt.equal !== false, pad: opt.pad ?? 26 }; layout(); },
      sx: x => ox + x * kx, sy: y => oy - y * ky, wx: px => (px - ox) / kx, wy: py => (oy - py) / ky, unit: () => Math.min(kx, ky),
      clear() { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); },
      grid({ step = 1, stepY, labels = true, axes = true, xLabel = 'x', yLabel = 'y', every, everyY, top } = {}) {
        const sy = stepY || step, { x0, x1, y0 } = view, y1 = top ?? view.y1;
        g.lineWidth = 1; g.strokeStyle = css('--line');
        for (let x = Math.ceil(x0 / step) * step; x <= x1 + 1e-9; x += step) { g.beginPath(); g.moveTo(P.sx(x), P.sy(y0)); g.lineTo(P.sx(x), P.sy(y1)); g.stroke(); }
        for (let y = Math.ceil(y0 / sy) * sy; y <= y1 + 1e-9; y += sy) { g.beginPath(); g.moveTo(P.sx(x0), P.sy(y)); g.lineTo(P.sx(x1), P.sy(y)); g.stroke(); }
        if (!axes) return;
        const ax = Math.min(Math.max(0, x0), x1), ay = Math.min(Math.max(0, y0), y1);
        g.strokeStyle = css('--fg'); g.lineWidth = 2;
        g.beginPath(); g.moveTo(P.sx(x0), P.sy(ay)); g.lineTo(P.sx(x1), P.sy(ay)); g.moveTo(P.sx(ax), P.sy(y0)); g.lineTo(P.sx(ax), P.sy(y1)); g.stroke();
        if (!labels) return;
        const fs = Math.max(11, Math.min(14, P.unit() * .4)), ex = every || step, ey = everyY || sy;
        g.fillStyle = css('--muted'); g.font = `${fs}px system-ui, sans-serif`;
        g.textAlign = 'center'; g.textBaseline = 'top';
        for (let x = Math.ceil(x0 / ex) * ex; x <= x1 + 1e-9; x += ex) if (Math.abs(x) > 1e-9) g.fillText(fmt(x), P.sx(x), P.sy(ay) + 4);
        g.textAlign = 'right'; g.textBaseline = 'middle';
        for (let y = Math.ceil(y0 / ey) * ey; y <= y1 + 1e-9; y += ey) if (Math.abs(y) > 1e-9) g.fillText(fmt(y), P.sx(ax) - 5, P.sy(y));
        g.fillStyle = css('--fg'); g.font = `600 ${fs + 2}px system-ui, sans-serif`;
        g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(xLabel, P.sx(x1) - 4, P.sy(ay) - 4);
        g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(yLabel, P.sx(ax) + 6, P.sy(y1) + 4);
      },
      line(pts, color, { width = 3, dashed = false, alpha = 1, close = false, fill = null } = {}) {
        if (pts.length < 2) return;
        g.save(); g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; if (dashed) g.setLineDash([7, 6]);
        g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(P.sx(x), P.sy(y)) : g.moveTo(P.sx(x), P.sy(y))); if (close) g.closePath();
        if (fill) { g.fillStyle = fill; g.fill(); } g.stroke(); g.restore();
      },
      /** Grafica y = f(x); corta la curva en huecos, saltos y asíntotas. */
      plot(f, color, { from = view.x0, to = view.x1, n = 400, width = 3.5, dashed = false, alpha = 1 } = {}) {
        const span = view.y1 - view.y0; let seg = [], prev = null;
        g.save(); g.beginPath(); g.rect(P.sx(view.x0), P.sy(view.y1), (view.x1 - view.x0) * kx, (view.y1 - view.y0) * ky); g.clip();
        const flush = () => { if (seg.length > 1) P.line(seg, color, { width, dashed, alpha }); seg = []; };
        for (let i = 0; i <= n; i++) {
          const x = from + (to - from) * i / n, y = f(x);
          if (!isFinite(y) || Math.abs(y) > span * 50 || (prev !== null && Math.abs(y - prev) > span * .8)) { flush(); prev = isFinite(y) ? y : null; if (isFinite(y) && Math.abs(y) < span * 50) seg.push([x, y]); continue; }
          seg.push([x, Math.max(view.y0 - span, Math.min(view.y1 + span, y))]); prev = y;
        }
        flush(); g.restore();
      },
      hole([x, y], color) { g.beginPath(); g.arc(P.sx(x), P.sy(y), 6, 0, Math.PI * 2); g.fillStyle = css('--surface'); g.fill(); g.lineWidth = 2.5; g.strokeStyle = color; g.stroke(); },
      arrow([x0, y0], [x1, y1], color, { label = '', width = 4.5, dashed = false, t = 1, alpha = 1, px = false } = {}) {
        const X1 = P.sx(x0), Y1 = P.sy(y0), X2 = px ? X1 + (x1 - x0) * t : P.sx(x0 + (x1 - x0) * t), Y2 = px ? Y1 - (y1 - y0) * t : P.sy(y0 + (y1 - y0) * t), L = Math.hypot(X2 - X1, Y2 - Y1);
        if (L < 2) return;
        const head = Math.min(16, L * .45), a = Math.atan2(Y2 - Y1, X2 - X1);
        g.save(); g.globalAlpha = alpha; g.strokeStyle = g.fillStyle = color; g.lineWidth = width; g.lineCap = 'round'; if (dashed) g.setLineDash([7, 6]);
        g.beginPath(); g.moveTo(X1, Y1); g.lineTo(X2 - Math.cos(a) * head * .8, Y2 - Math.sin(a) * head * .8); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.moveTo(X2, Y2); g.lineTo(X2 - head * Math.cos(a - .42), Y2 - head * Math.sin(a - .42)); g.lineTo(X2 - head * Math.cos(a + .42), Y2 - head * Math.sin(a + .42)); g.closePath(); g.fill();
        if (label && t > .95) P.tagPx(label, X2 + Math.cos(a) * 14 - Math.sin(a) * 12, Y2 + Math.sin(a) * 14 + Math.cos(a) * 12, color);
        g.restore();
      },
      dot([x, y], r, color, ring = true) { g.beginPath(); g.arc(P.sx(x), P.sy(y), r, 0, Math.PI * 2); g.fillStyle = color; g.fill(); if (ring) { g.lineWidth = 2.5; g.strokeStyle = css('--surface'); g.stroke(); } },
      tag(text, [x, y], color, dx = 0, dy = 0) { P.tagPx(text, P.sx(x) + dx, P.sy(y) + dy, color); },
      tagPx(text, x, y, color, size) {
        const fs = size || Math.max(13, Math.min(16, P.unit() * .5));
        g.save(); g.font = `700 ${fs}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
        const w = g.measureText(text).width + 10; g.globalAlpha = .92; g.fillStyle = css('--surface'); g.fillRect(x - w / 2, y - fs * .7, w, fs * 1.4); g.globalAlpha = 1;
        g.fillStyle = color; g.fillText(text, x, y); g.restore();
      },
      arc([x, y], rPx, a0, a1, color, label) {
        g.save(); g.strokeStyle = color; g.lineWidth = 2.5; g.beginPath(); g.arc(P.sx(x), P.sy(y), rPx, -a0 * Math.PI / 180, -a1 * Math.PI / 180, a1 > a0); g.stroke(); g.restore();
        if (label) { const m = (a0 + a1) / 2 * Math.PI / 180; P.tagPx(label, P.sx(x) + Math.cos(m) * (rPx + 20), P.sy(y) - Math.sin(m) * (rPx + 20), color); }
      },
      rect([x, y], w, h, color, { fill = color, alpha = 1, rot = 0, stroke = null } = {}) {
        g.save(); g.translate(P.sx(x), P.sy(y)); g.rotate(-rot); g.globalAlpha = alpha; g.fillStyle = fill; g.fillRect(-w * kx / 2, -h * ky / 2, w * kx, h * ky);
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.strokeRect(-w * kx / 2, -h * ky / 2, w * kx, h * ky); } g.restore();
      },
      color: css
    };
    function layout() {
      const pad = view.pad ?? 26, w = W - pad * 2, h = H - pad * 2;
      kx = w / (view.x1 - view.x0); ky = h / (view.y1 - view.y0);
      if (view.equal) { const k = Math.min(kx, ky); kx = ky = k; }
      ox = W / 2 - (view.x0 + view.x1) / 2 * kx; oy = H / 2 + (view.y0 + view.y1) / 2 * ky;
    }
    function sizeStage() {
      const vh = window.innerHeight || document.documentElement.clientHeight || 800, wide = innerWidth >= 820 && innerWidth > vh;
      // La disposición en dos columnas la decide esta medida (clase «wide»): en el WebView de Android
      // la media query de orientación puede responder «horizontal» con la tableta en vertical.
      document.documentElement.classList.toggle('wide', wide);
      const hgt = wide ? Math.max(300, vh - 130) : Math.max(280, Math.min(stage.clientWidth * (def.aspect || 1), vh * .58));
      if (Math.abs(stage.clientHeight - hgt) > 1) stage.style.height = hgt + 'px';
      panel.style.maxHeight = wide ? hgt + 'px' : '';
    }
    function resize() {
      sizeStage(); const r = canvas.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 3);
      W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); layout(); draw();
    }
    function draw() { if (!W) return; P.clear(); layout(); onDraw(P); }
    window.addEventListener('resize', resize);
    new ResizeObserver(resize).observe(canvas);

    // ---------- bucle de animación ----------
    let tickFn = null, last = 0;
    function loop(fn) { tickFn = fn; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
    function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; const more = tickFn && tickFn(dt); draw(); if (more && visible) raf = requestAnimationFrame(frame); }
    function stop() { tickFn = null; cancelAnimationFrame(raf); }

    // ---------- controles ----------
    function clearControls() { controls.innerHTML = ''; stats.innerHTML = ''; }
    function slider(label, { min, max, step = 1, value, unit = '', d = 2 }, onInput) {
      const box = el('div', 'slider'), lab = el('label', '', label), out = el('output'), inp = el('input');
      Object.assign(inp, { type: 'range', min, max, step, value }); inp.setAttribute('aria-label', label);
      const show = () => { out.textContent = fmt(+inp.value, d) + (unit ? ' ' + unit : ''); };
      inp.addEventListener('input', () => { show(); onInput(+inp.value); });
      show(); box.append(lab, out, inp); controls.append(box); return { set(v) { inp.value = v; show(); }, get value() { return +inp.value; } };
    }
    function buttons(list) { const row = el('div', 'buttons'); for (const [text, fn, primary] of list) { const b = el('button', 'btn' + (primary ? ' primary' : ''), text); b.onclick = fn; row.append(b); } controls.append(row); return row; }
    function setStats(list) { stats.innerHTML = list.map(([k, v]) => `<div class="stat"><small>${k}</small><b>${v}</b></div>`).join(''); }
    function setExplain(html) { explain.innerHTML = html; }
    function modes(list, onMode, initial) {
      nav.innerHTML = '';
      for (const [id, name] of list) { const b = el('button', '', name); b.dataset.mode = id; b.onclick = () => select(id); nav.append(b); }
      function select(id) { nav.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.mode === id)); examples.innerHTML = ''; stop(); clearControls(); onMode(id); draw(); }
      select(initial || list[0][0]); return select;
    }

    // ---------- ejercicios resueltos ----------
    function worked(list, drawStep) {
      const st = { ex: list[0], step: 0, grow: 1 };
      function play() { st.grow = REDUCE ? 1 : 0; loop(dt => { st.grow = Math.min(1, st.grow + dt / .7); return st.grow < 1; }); }
      function render() {
        const ex = st.ex;
        explain.innerHTML = `<h2>${ex.title}</h2><div class="row">${ex.sub}</div><ol class="steps">${ex.steps.map((s, i) => `<li class="${i < st.step ? '' : i === st.step ? 'now' : 'future'}">${s.t}</li>`).join('')}</ol>${st.step === ex.steps.length - 1 ? `<div class="answer">Respuesta: ${ex.answer}</div>` : ''}`;
        clearControls();
        const row = buttons([['Paso anterior', () => { st.step--; st.grow = 1; render(); draw(); }], [st.step < ex.steps.length - 1 ? 'Siguiente paso' : 'Repetir', () => { st.step = st.step < ex.steps.length - 1 ? st.step + 1 : 0; render(); play(); }, true]]);
        row.firstChild.disabled = st.step === 0;
        examples.innerHTML = '';
        list.forEach((e, i) => { const b = el('button', 'btn ex' + (e === ex ? ' on' : ''), `${i + 1}. ${e.title}<small>${e.sub}</small>`); b.onclick = () => { st.ex = e; st.step = 0; render(); play(); }; examples.append(b); });
      }
      onDraw = Pl => drawStep(Pl, st.ex, st.step, ease(st.grow));
      render(); play();
    }

    canvas.addEventListener('pointerdown', e => def.onPointer && def.onPointer('down', e, P));
    canvas.addEventListener('pointermove', e => def.onPointer && def.onPointer('move', e, P));
    canvas.addEventListener('pointerup', e => def.onPointer && def.onPointer('up', e, P));
    const api = {
      P, fmt, ease, css, el, REDUCE, slider, buttons, setStats, setExplain, modes, worked, loop, stop, redraw: draw, canvas,
      set lead(t) { lead.textContent = t; }, set draw(fn) { onDraw = fn; draw(); },
      local(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    };
    window.RastroExplore = { setMode() {}, reset() { def.reset && def.reset(); }, setVisible(v) { visible = !!v; if (v) draw(); }, destroy() { stop(); } };
    requestAnimationFrame(resize);
    return api;
  }
  window.RastroLab = { init, fmt };
})();
