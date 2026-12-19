/* Movimiento armónico simple paso a paso: masa y resorte con su gráfica x(t). RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Movimiento armónico simple', lead: 'El resorte siempre empuja hacia el centro (F = −k·x): la masa va y viene con el mismo periodo.', aspect: .95 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  // Resorte horizontal arriba y gráfica x–t abajo
  function scene(A, w, t, opt = {}) {
    const x = A * Math.cos(w * t), Tmax = opt.T || 2 * (2 * Math.PI / w);
    P.view(-1.2, 1.2, -1.9, 1.25, { equal: false, pad: 18 });
    // pared y resorte (parte superior: y entre .55 y 1.05)
    P.rect([-1.12, .8], .06, .6, '#8d6e63');
    const xb = x * .7, y0 = .8, pts = [[-1.09, y0]], n = 16, x1 = xb - .14;
    for (let i = 1; i < n; i++) pts.push([-1.09 + (x1 + 1.09) * i / n, y0 + (i % 2 ? .07 : -.07)]);
    pts.push([x1, y0]); P.line(pts, C('--muted'), { width: 2.5 });
    P.rect([xb, y0], .28, .28, C('--a'), { stroke: C('--fg') });
    P.line([[0, .55], [0, 1.08]], C('--line'), { dashed: true, width: 1.5 }); P.tag('equilibrio', [0, 1.12], C('--muted'));
    P.line([[-1.15, .6], [1.15, .6]], C('--fg'), { width: 2 });
    if (opt.vec !== false) { const v = -A * w * Math.sin(w * t), a = -w * w * x; if (Math.abs(v) > .01) P.arrow([xb, y0 + .25], [xb + v * .12, y0 + .25], C('--r'), { label: 'v', width: 3 }); if (Math.abs(a) > .01) P.arrow([xb, y0 - .22], [xb + a * .05, y0 - .22], C('--b'), { label: 'a', width: 3 }); }
    // gráfica: eje t de −1 a 1.1 en x; x(t) en y entre −1.8 y .2
    const gx = tt => -1 + 2.05 * tt / Tmax, gy = v => -.8 + v / Math.max(A, .01) * .65;
    P.line([[-1.05, -.8], [1.1, -.8]], C('--fg'), { width: 1.5 }); P.line([[-1, -1.6], [-1, 0]], C('--fg'), { width: 1.5 });
    P.tag('x(t)', [-1, .05], C('--fg'), 18, 0); P.tag('t', [1.1, -.8], C('--fg'), 0, 12);
    const pts2 = []; for (let i = 0; i <= 200; i++) { const tt = Tmax * i / 200; pts2.push([gx(tt), gy(A * Math.cos(w * tt))]); }
    P.line(pts2, C('--line'), { width: 2 }); P.line(pts2.filter(p => p[0] <= gx(t % Tmax)), C('--a'), { width: 3.5 });
    P.dot([gx(t % Tmax), gy(x)], 6, C('--accent'));
    const T = 2 * Math.PI / w; if (opt.showT !== false) { P.line([[gx(0), -1.7], [gx(T), -1.7]], C('--p'), { width: 2.5 }); P.tag('T', [gx(T / 2), -1.7], C('--p'), 0, 12); }
    P.line([[-1, gy(A)], [gx(Tmax), gy(A)]], C('--line'), { dashed: true, width: 1 }); P.tag('+A', [-1, gy(A)], C('--muted'), -16, 0); P.tag('−A', [-1, gy(-A)], C('--muted'), -16, 0);
  }
  const st = { m: 2, k: 50, A: .2, t: 0 };
  function sim() {
    K.lead = 'Cambia la masa, la constante del resorte y la amplitud. El periodo no depende de la amplitud.';
    const sync = () => { info(); K.redraw(); };
    K.slider('Masa m', { min: .5, max: 10, step: .5, value: st.m, unit: 'kg', d: 1 }, v => { st.m = v; st.t = 0; sync(); });
    K.slider('Constante del resorte k', { min: 10, max: 200, step: 10, value: st.k, unit: 'N/m', d: 0 }, v => { st.k = v; st.t = 0; sync(); });
    K.slider('Amplitud A', { min: .05, max: .5, step: .05, value: st.A, unit: 'm', d: 2 }, v => { st.A = v; sync(); });
    K.draw = () => scene(st.A, Math.sqrt(st.k / st.m), st.t);
    K.loop(dt => { st.t += dt * .6; return true; });
    info();
  }
  function info() {
    const w = Math.sqrt(st.k / st.m), T = 2 * Math.PI / w;
    K.setExplain(`<h2>Fórmulas del MAS</h2>
      <div class="row eq">ω = √(k/m) = √(${fmt(st.k)}/${fmt(st.m)}) = ${fmt(w)} rad/s</div>
      <div class="row eq">T = 2π√(m/k) = <b>${fmt(T)} s</b></div>
      <div class="row eq">v máx = A·ω = ${fmt(st.A * w)} m/s (en el centro)</div>
      <div class="row eq">a máx = A·ω² = ${fmt(st.A * w * w)} m/s² (en los extremos)</div>
      <div class="row eq">Energía E = ½·k·A² = ${fmt(.5 * st.k * st.A * st.A, 3)} J</div>
      <div class="tip">En el centro la velocidad es máxima y la aceleración es cero; en los extremos es al revés.</div>`);
    K.setStats([['ω', fmt(w) + ' rad/s'], ['Periodo', fmt(T) + ' s'], ['v máx', fmt(st.A * w) + ' m/s']]);
  }
  const EX = [
    { title: 'Periodo de un oscilador', sub: 'Una masa de 2 kg cuelga de un resorte de k = 50 N/m. Halla ω y el periodo.', d: [.2, 5],
      steps: [{ t: 'ω = √(k/m) = √(50/2) = √25 = <b>5 rad/s</b>.' }, { t: 'T = 2π/ω = 2π/5 ≈ <b>1,26 s</b>.' }], answer: 'ω = 5 rad/s y T ≈ 1,26 s.' },
    { title: 'Velocidad y aceleración máximas', sub: 'El oscilador anterior se suelta con A = 0,2 m. Halla v máx y a máx.', d: [.2, 5],
      steps: [{ t: 'v máx = A·ω = 0,2·5 = <b>1 m/s</b>, al pasar por el centro.' }, { t: 'a máx = A·ω² = 0,2·25 = <b>5 m/s²</b>, en los extremos.' }], answer: 'v máx = 1 m/s y a máx = 5 m/s².' },
    { title: 'Energía del oscilador', sub: 'Un resorte de k = 50 N/m oscila con A = 0,2 m. ¿Cuánta energía tiene?', d: [.2, 5],
      steps: [{ t: 'En el extremo toda la energía es potencial elástica: E = ½·k·A².' }, { t: 'E = ½·50·0,2² = ½·50·0,04 = <b>1 J</b>, constante durante todo el movimiento.' }], answer: 'E = 1 J.' }
  ];
  let tt = 0;
  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') sim(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => { tt += .02; scene(ex.d[0], ex.d[1], tt); }); }
  });
})();
