/* Plano inclinado paso a paso: descomposición del peso, normal, rozamiento y aceleración. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Plano inclinado', lead: 'El peso se descompone en dos: una parte empuja el bloque hacia abajo del plano y otra lo aprieta contra él.', aspect: .8 });
  const { P, fmt } = K;
  const C = n => P.color(n), rad = d => d * Math.PI / 180;
  const L = 8;
  function solve(th, m, mu, g = 10) {
    const W = m * g, Wx = W * Math.sin(rad(th)), Wy = W * Math.cos(rad(th)), N = Wy, fmax = mu * N, slides = Wx > fmax + 1e-9;
    return { W, Wx, Wy, N, f: slides ? fmax : Wx, slides, a: slides ? (Wx - fmax) / m : 0 };
  }
  // Dibuja rampa y bloque a la distancia s (desde arriba) con sus fuerzas
  function scene(th, m, mu, s, show = { all: true }, k = 1) {
    const t = rad(th), H = L * Math.sin(t), B = L * Math.cos(t), r = solve(th, m, mu);
    P.view(-1.2, B + 1.2, -1.4, Math.max(H, 3) + 2.2);
    P.line([[0, 0], [B, 0], [0, H]], C('--fg'), { width: 2.5, close: true, fill: 'rgba(160,140,110,.25)' });
    if (th > 2) P.arc([B, 0], 46, 180 - th, 180, C('--fg'), fmt(th, 0) + '°');
    const u = [Math.cos(t), -Math.sin(t)], n = [Math.sin(t), Math.cos(t)], d = Math.min(L - 1, 1 + s);
    const c = [u[0] * d + n[0] * .45, H + u[1] * d + n[1] * .45];
    P.rect(c, 1.1, .9, '#e0a96d', { rot: -t, stroke: '#8d5b2d' });
    P.tag(fmt(m, 0) + ' kg', c, '#5d3a1a');
    const at = (vec, len) => [c[0] + vec[0] * len, c[1] + vec[1] * len], f = (v, len) => len * 2.4 / Math.max(1, r.W);
    if (show.all || show.W) P.arrow(c, [c[0], c[1] - f(0, r.W) * k], C('--fg'), { label: 'P = mg', width: 4 });
    if (show.all || show.comp) { P.arrow(c, at(u, f(0, r.Wx) * k), C('--b'), { label: 'mg·sen θ', width: 3.5, dashed: true }); P.arrow(c, at([-n[0], -n[1]], f(0, r.Wy) * k), C('--a'), { label: 'mg·cos θ', width: 3.5, dashed: true }); }
    if (show.all || show.N) P.arrow(c, at(n, f(0, r.N) * k), C('--r'), { label: 'N', width: 4 });
    if ((show.all || show.fr) && r.f > .01) P.arrow(c, at([-u[0], -u[1]], f(0, r.f) * k), C('--p'), { label: 'f', width: 4 });
    return r;
  }
  // ---------- simular ----------
  const st = { th: 30, m: 5, mu: .3, s: 0, v: 0 };
  function simulate() {
    K.lead = 'Cambia el ángulo, la masa y el rozamiento. Si mg·sen θ supera al rozamiento máximo, el bloque resbala.';
    const sync = () => { st.s = 0; st.v = 0; info(); K.redraw(); };
    K.slider('Ángulo θ', { min: 0, max: 60, step: 1, value: st.th, unit: '°', d: 0 }, v => { st.th = v; sync(); });
    K.slider('Masa m', { min: 1, max: 20, step: 1, value: st.m, unit: 'kg', d: 0 }, v => { st.m = v; sync(); });
    K.slider('Coeficiente de rozamiento μ', { min: 0, max: .9, step: .05, value: st.mu, d: 2 }, v => { st.mu = v; sync(); });
    K.buttons([['Soltar el bloque', () => { st.s = 0; st.v = 0; const r = solve(st.th, st.m, st.mu); if (!r.slides) { info(); return; } K.loop(dt => { st.v += r.a * dt; st.s += st.v * dt * .35; info(); return st.s < L - 2; }); }, true]]);
    K.draw = () => scene(st.th, st.m, st.mu, st.s);
    info();
  }
  function info() {
    const r = solve(st.th, st.m, st.mu);
    K.setExplain(`<h2>${r.slides ? 'El bloque resbala' : 'El bloque queda en reposo'}</h2>
      <div class="row eq">P = m·g = ${fmt(st.m)}·10 = ${fmt(r.W)} N</div>
      <div class="row eq"><span class="b">mg·sen θ</span> = ${fmt(r.W)}·sen ${fmt(st.th)}° = ${fmt(r.Wx)} N (hacia abajo del plano)</div>
      <div class="row eq"><span class="r">N</span> = mg·cos θ = ${fmt(r.N)} N</div>
      <div class="row eq"><span class="p">f máx</span> = μ·N = ${fmt(st.mu)}·${fmt(r.N)} = ${fmt(st.mu * r.N)} N</div>
      <div class="row eq">${r.slides ? `a = (mg·sen θ − μ·N) / m = <b>${fmt(r.a)} m/s²</b>` : `Rozamiento estático: f = mg·sen θ = ${fmt(r.f)} N, a = 0`}</div>
      <div class="tip">Sin rozamiento a = g·sen θ. Resbala justo cuando tan θ = μ (ángulo crítico: ${fmt(Math.atan(st.mu) * 180 / Math.PI, 1)}°).</div>`);
    K.setStats([['Aceleración', fmt(r.a) + ' m/s²'], ['Normal', fmt(r.N, 1) + ' N'], ['Velocidad', fmt(st.v * 1, 1) + ' m/s']]);
  }
  // ---------- ejercicios ----------
  const EX = [
    { title: 'Sin rozamiento', sub: 'Un bloque de 5 kg está en un plano liso inclinado 37°. Halla la normal y la aceleración (g = 10 m/s²).', th: 37, m: 5, mu: 0,
      steps: [{ t: 'Dibuja el peso: P = 5·10 = 50 N, vertical hacia abajo.', show: { W: 1 } },
        { t: 'Descompón: mg·sen 37° = 50·(3/5) = 30 N y mg·cos 37° = 50·(4/5) = 40 N.', show: { W: 1, comp: 1 } },
        { t: 'Perpendicular al plano no se mueve: N = mg·cos 37° = <b>40 N</b>.', show: { comp: 1, N: 1 } },
        { t: 'A lo largo del plano: m·a = 30 → a = 30/5 = <b>6 m/s²</b> (= g·sen 37°).', show: { comp: 1, N: 1 } }],
      answer: 'N = 40 N y a = 6 m/s².' },
    { title: 'Con rozamiento', sub: 'Mismo bloque y ángulo, ahora con μ = 0,5. ¿Cuál es la aceleración?', th: 37, m: 5, mu: .5,
      steps: [{ t: 'Como antes: mg·sen 37° = 30 N y N = 40 N.', show: { comp: 1, N: 1 } },
        { t: 'Rozamiento cinético: f = μ·N = 0,5·40 = <b>20 N</b>, opuesto al movimiento.', show: { comp: 1, N: 1, fr: 1 } },
        { t: 'Segunda ley: m·a = 30 − 20 = 10 → a = 10/5 = <b>2 m/s²</b>.', show: { all: 1 } }],
      answer: 'a = 2 m/s².' },
    { title: 'Ángulo crítico', sub: 'Si μ = 0,75, ¿a partir de qué ángulo el bloque empieza a resbalar?', th: 37, m: 5, mu: .75,
      steps: [{ t: 'Está a punto de resbalar cuando mg·sen θ = μ·mg·cos θ.', show: { comp: 1, fr: 1 } },
        { t: 'Se simplifica mg: tan θ = μ = 0,75 = 3/4.', show: { comp: 1, fr: 1 } },
        { t: 'θ = <b>37°</b>. No depende de la masa.', show: { all: 1 } }],
      answer: 'θ = 37°.' }
  ];
  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') simulate();
    else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => scene(ex.th, ex.m, ex.mu, 1.5, ex.steps[step].show, k)); }
  });
})();
