/* Movimiento circular uniforme (MCU) paso a paso: velocidad tangencial, aceleración centrípeta y transmisión. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Movimiento circular', lead: 'En el MCU la rapidez no cambia, pero la dirección de la velocidad sí: por eso hay aceleración hacia el centro.', aspect: .9 });
  const { P, fmt } = K;
  const C = n => P.color(n), TAU = Math.PI * 2;
  function wheel(cx, cy, r, ang, color, { vec = true, acc = true, sweep = 0, label = '' } = {}, k = 1, w = 1) {
    const pts = []; for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    P.line(pts, C('--muted'), { width: 2.5 });
    if (sweep > 0) { const sp = [[cx, cy]]; for (let i = 0; i <= 40; i++) { const a = sweep * i / 40; sp.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } P.line(sp, color, { width: 1.5, close: true, fill: 'rgba(224,122,16,.15)', alpha: .9 }); }
    const p = [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r];
    P.line([[cx, cy], p], C('--fg'), { width: 2, dashed: true }); P.dot([cx, cy], 4, C('--fg'), false);
    if (label) P.tag(label, [(cx + p[0]) / 2, (cy + p[1]) / 2], C('--fg'), 0, -14);
    const t = [-Math.sin(ang), Math.cos(ang)], s = r * .7 * w;
    if (vec) P.arrow(p, [p[0] + t[0] * s * k, p[1] + t[1] * s * k], C('--a'), { label: 'v', width: 4 });
    if (acc) P.arrow(p, [p[0] - Math.cos(ang) * r * .55 * k, p[1] - Math.sin(ang) * r * .55 * k], C('--r'), { label: 'ac', width: 4 });
    P.dot(p, 9, color);
  }
  // ---------- simular ----------
  const st = { r: 3, w: 1.5, ang: 0, t: 0, run: false };
  function simulate() {
    K.lead = 'Cambia el radio y la velocidad angular. La flecha azul (v) es tangente; la verde (ac) apunta al centro.';
    const sync = () => { info(); K.redraw(); };
    K.slider('Radio r', { min: 1, max: 5, step: .5, value: st.r, unit: 'm', d: 1 }, v => { st.r = v; sync(); });
    K.slider('Velocidad angular ω', { min: .5, max: 4, step: .5, value: st.w, unit: 'rad/s', d: 1 }, v => { st.w = v; sync(); });
    K.buttons([['Girar / pausar', () => { st.run = !st.run; if (st.run) K.loop(dt => { st.t += dt; st.ang = (st.ang + st.w * dt) % TAU; info(); return st.run; }); }, true], ['Reiniciar', () => { st.t = 0; st.ang = 0; sync(); }]]);
    K.draw = () => { P.view(-6, 6, -6, 6); P.grid({ step: 1, labels: false, axes: false }); wheel(0, 0, st.r, st.ang, C('--accent'), { sweep: st.ang, label: 'r' }, 1, Math.min(1.4, st.w / 1.5)); };
    info();
  }
  function info() {
    const v = st.w * st.r, ac = st.w * st.w * st.r, T = TAU / st.w;
    K.setExplain(`<h2>Fórmulas del MCU</h2>
      <div class="row eq"><span class="a">v</span> = ω·r = ${fmt(st.w)}·${fmt(st.r)} = ${fmt(v)} m/s</div>
      <div class="row eq"><span class="r">ac</span> = ω²·r = v²/r = ${fmt(ac)} m/s²</div>
      <div class="row eq">T = 2π/ω = ${fmt(T)} s &nbsp; f = 1/T = ${fmt(1 / T, 3)} Hz</div>
      <div class="row eq">Ángulo barrido θ = ω·t = ${fmt(st.w * st.t, 1)} rad</div>
      <div class="tip">Si duplicas el radio con el mismo ω, la velocidad tangencial también se duplica: los puntos de afuera recorren más arco en el mismo tiempo.</div>`);
    K.setStats([['v', fmt(v) + ' m/s'], ['ac', fmt(ac) + ' m/s²'], ['Periodo T', fmt(T) + ' s'], ['Vueltas', fmt(st.w * st.t / TAU, 1)]]);
  }
  // ---------- ejercicios ----------
  const EX = [
    { title: 'De RPM a rad/s', sub: 'Una rueda gira a 120 RPM. Halla ω y el periodo.',
      steps: [{ t: '120 RPM = 120 vueltas en 60 s = 2 vueltas por segundo: f = <b>2 Hz</b>.', a: TAU * .25 },
        { t: 'Cada vuelta es 2π rad: ω = 2π·f = <b>4π rad/s</b> ≈ 12,6 rad/s.', a: TAU * .75 },
        { t: 'T = 1/f = <b>0,5 s</b>.', a: TAU }], answer: 'ω = 4π rad/s y T = 0,5 s.', draw: (s, k, a) => { P.view(-5, 5, -5, 5); wheel(0, 0, 3, a * k, C('--accent'), { sweep: a * k, acc: false, label: 'r' }); } },
    { title: 'Aceleración centrípeta', sub: 'Un cuerpo gira en una circunferencia de 2 m de radio con v = 6 m/s. Halla ω y ac.',
      steps: [{ t: 'Velocidad angular: ω = v/r = 6/2 = <b>3 rad/s</b>.', a: 1, acc: false },
        { t: 'ac = v²/r = 36/2 = <b>18 m/s²</b>, siempre hacia el centro.', a: 1.6, acc: true }], answer: 'ω = 3 rad/s y ac = 18 m/s².', draw: (s, k, a, step) => { P.view(-4, 4, -4, 4); wheel(0, 0, 2, a, C('--accent'), { acc: EX[1].steps[step].acc, label: 'r = 2 m' }, k); } },
    { title: 'Poleas unidas por una faja', sub: 'Dos poleas de 10 cm y 30 cm están unidas por una faja. Si la pequeña gira a 6 rad/s, ¿cuánto gira la grande?',
      steps: [{ t: 'La faja no resbala: los bordes de ambas poleas tienen la <b>misma v tangencial</b>.', a: 0 },
        { t: 'v = ω₁·r₁ = 6 · 0,1 = 0,6 m/s.', a: 0 },
        { t: 'ω₂ = v / r₂ = 0,6 / 0,3 = <b>2 rad/s</b>. La polea grande gira más lento.', a: 0 }], answer: 'ω₂ = 2 rad/s.',
      draw: (s, k, a, step, t) => {
        const D = 6, sn = (3 - 1) / D, cs = Math.sqrt(1 - sn * sn);
        P.view(-1.6, D + 3.4, -3.6, 3.6);
        for (const sg of [1, -1]) P.line([[-sn * 1, sg * cs * 1], [D - sn * 3, sg * cs * 3]], C('--fg'), { width: 3 }); // tangentes exteriores = faja
        const ang = (t || 0);
        wheel(0, 0, 1, ang * 3, C('--a'), { acc: false, label: '10 cm' }, 1, 1.4); wheel(D, 0, 3, ang, C('--b'), { acc: false, label: '30 cm', vec: step >= 1 }, 1, .47);
        P.tag('ω₁ = 6 rad/s', [0, -1.6], C('--a')); if (step >= 2) P.tag('ω₂ = 2 rad/s', [D, -1.2], C('--b'));
      } }
  ];
  let spin = 0;
  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') simulate();
    else {
      K.lead = 'Problemas tipo examen resueltos paso a paso.';
      K.worked(EX, (Pl, ex, step, k) => { spin += .01; ex.draw(step, k, ex.steps[step].a, step, spin); });
    }
  });
})();
