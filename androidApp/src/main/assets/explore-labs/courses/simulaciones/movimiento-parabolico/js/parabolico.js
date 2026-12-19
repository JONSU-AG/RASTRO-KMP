/* Movimiento parabólico (MPCL) paso a paso. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Movimiento parabólico', lead: 'En horizontal la velocidad no cambia (MRU); en vertical la gravedad la frena y luego la acelera (MRUV).', aspect: .72 });
  const { P, fmt } = K;
  const rad = d => d * Math.PI / 180;
  const nice = m => { const p = 10 ** Math.floor(Math.log10(m)), f = m / p; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; };
  // Datos de un tiro
  function shot(v0, th, h0, g) {
    const vx = v0 * Math.cos(rad(th)), vy = v0 * Math.sin(rad(th)), ts = vy / g, H = h0 + vy * vy / (2 * g);
    const T = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g, R = vx * T;
    return { v0, th, h0, g, vx, vy, ts, H, T, R, at: t => [vx * t, h0 + vy * t - g * t * t / 2], vel: t => [vx, vy - g * t] };
  }
  function frame(shots, extraX = 0) {
    let X = 10, Y = 5; for (const s of shots) { X = Math.max(X, s.R, extraX); Y = Math.max(Y, s.H); }
    Y = Math.max(Y, X * .5); X = Math.max(X, Y * .9); // misma escala en x e y, sin franjas vacías
    P.view(-X * .06, X * 1.08, -Y * .08, Y * 1.18, { equal: true });
    const sx = nice(X / 6), sy = nice(Y / 5); P.grid({ step: sx, stepY: sy, xLabel: 'x (m)', yLabel: 'y (m)' });
  }
  function path(s, color, upto = s.T, opt = {}) { const pts = []; for (let i = 0; i <= 80; i++) pts.push(s.at(upto * i / 80)); P.line(pts, color, { width: 3, ...opt }); }
  // Vectores de velocidad en píxeles (escala fija)
  function velVec(s, t, k = 2.2) {
    const [x, y] = s.at(t), [vx, vy] = s.vel(t), a = P.color('--a'), b = P.color('--b'), r = P.color('--r');
    P.arrow([x, y], [x + vx * k, y + vy * k], a, { px: true, label: 'vx', width: 3.5 });
    P.arrow([x, y], [x, y + vy * k], b, { px: true, label: Math.abs(vy) < .5 ? '' : 'vy', width: 3.5 });
    P.arrow([x, y], [x + vx * k, y + vy * k], r, { px: true, width: 2, alpha: 0 });
  }

  // ---------- modo simular ----------
  const st = { v0: 30, th: 45, h0: 0, g: 10, t: 0, running: false, trail: true };
  function simulate() {
    K.lead = 'Elige rapidez, ángulo y altura. Toca «Lanzar» y mira cómo cambian las componentes de la velocidad.';
    const sync = () => { if (!st.running) st.t = 0; K.redraw(); info(); };
    K.slider('Rapidez inicial v₀', { min: 5, max: 60, step: 1, value: st.v0, unit: 'm/s', d: 0 }, v => { st.v0 = v; sync(); });
    K.slider('Ángulo θ', { min: 0, max: 90, step: 1, value: st.th, unit: '°', d: 0 }, v => { st.th = v; sync(); });
    K.slider('Altura inicial h₀', { min: 0, max: 80, step: 5, value: st.h0, unit: 'm', d: 0 }, v => { st.h0 = v; sync(); });
    K.buttons([['Lanzar', launch, true], ['g = 10 m/s²', () => { st.g = 10; sync(); }], ['g = 9,8 m/s²', () => { st.g = 9.8; sync(); }], ['Luna: 1,6 m/s²', () => { st.g = 1.6; sync(); }]]);
    K.draw = () => {
      const s = shot(st.v0, st.th, st.h0, st.g); frame([s]);
      path(s, P.color('--muted'), s.T, { dashed: true, width: 2, alpha: .6 });
      if (st.t > 0) path(s, P.color('--r'), st.t, { width: 4 });
      const [hx] = s.at(s.ts);
      if (st.th > 0) { P.line([[hx, 0], [hx, s.H]], P.color('--p'), { dashed: true, width: 2 }); P.tag('Hmáx = ' + fmt(s.H, 1) + ' m', [hx, s.H], P.color('--p'), 0, -18); }
      P.tag('R = ' + fmt(s.R, 1) + ' m', [s.R, 0], P.color('--a'), 0, -16);
      if (st.h0 > 0) P.rect([-.0, st.h0 / 2], s.R * .025 + .5, st.h0, '#a98467', { alpha: .7 });
      velVec(s, st.t); P.dot(s.at(st.t), 9, P.color('--accent'));
    };
    info();
  }
  function launch() { st.running = true; st.t = 0; const s = shot(st.v0, st.th, st.h0, st.g); K.loop(dt => { st.t = Math.min(s.T, st.t + dt * Math.max(.6, s.T / 5)); info(); if (st.t >= s.T) { st.running = false; return false; } return true; }); }
  function info() {
    const s = shot(st.v0, st.th, st.h0, st.g), [x, y] = s.at(st.t), [vx, vy] = s.vel(st.t);
    K.setExplain(`<h2>Así se calcula</h2>
      <div class="row eq"><span class="a">vx</span> = v₀·cos θ = ${fmt(st.v0)}·cos ${fmt(st.th)}° = ${fmt(s.vx)} m/s</div>
      <div class="row eq"><span class="b">vy₀</span> = v₀·sen θ = ${fmt(st.v0)}·sen ${fmt(st.th)}° = ${fmt(s.vy)} m/s</div>
      <div class="row eq">t subida = vy₀ / g = ${fmt(s.vy)} / ${fmt(st.g)} = ${fmt(s.ts)} s</div>
      <div class="row eq">Hmáx = h₀ + vy₀² / (2g) = ${fmt(s.H)} m</div>
      <div class="row eq">R = vx · t vuelo = ${fmt(s.vx)} · ${fmt(s.T)} = ${fmt(s.R)} m</div>
      <div class="tip">En la altura máxima vy = 0, pero vx sigue igual: la velocidad no es cero.</div>`);
    K.setStats([['Tiempo t', fmt(st.t) + ' s'], ['x', fmt(x, 1) + ' m'], ['y', fmt(y, 1) + ' m'], ['vy', fmt(vy, 1) + ' m/s'], ['Tiempo de vuelo', fmt(s.T) + ' s']]);
  }

  // ---------- ejercicios resueltos ----------
  const EX = [
    { title: 'Tiro con 37°', sub: 'v₀ = 50 m/s, θ = 37°, g = 10 m/s². Halla Hmáx, tiempo de vuelo y alcance.', shots: [[50, 37, 0, 10]],
      steps: [
        { t: 'Descompón: vx = 50·cos 37° = 50·(4/5) = <b>40 m/s</b>; vy = 50·sen 37° = 50·(3/5) = <b>30 m/s</b>.', show: { vec: 0 } },
        { t: 'Sube hasta que vy = 0: t subida = 30/10 = <b>3 s</b>.', show: { vec: 0, upto: 'top' } },
        { t: 'Altura máxima: H = vy² / (2g) = 900/20 = <b>45 m</b>.', show: { upto: 'top', H: true } },
        { t: 'Bajar tarda lo mismo que subir: t vuelo = 2·3 = <b>6 s</b>.', show: { upto: 'full', H: true } },
        { t: 'Alcance: R = vx·t = 40·6 = <b>240 m</b>.', show: { upto: 'full', H: true, R: true } }
      ], answer: 'Hmáx = 45 m, t vuelo = 6 s y R = 240 m.' },
    { title: 'Ángulos complementarios', sub: 'Con la misma v₀ = 50 m/s, compara 37° y 53°.', shots: [[50, 37, 0, 10], [50, 53, 0, 10]],
      steps: [
        { t: 'Con 37°: R = 240 m y H = 45 m (ejercicio anterior).', show: { upto: 'full', only: 0, R: true } },
        { t: 'Con 53°: vx = 30 m/s, vy = 40 m/s, t vuelo = 8 s.', show: { upto: 'full', H: true } },
        { t: 'R = 30·8 = <b>240 m</b>: el mismo alcance. Pero H = 40²/20 = <b>80 m</b>, más alto.', show: { upto: 'full', H: true, R: true } }
      ], answer: 'Ángulos que suman 90° dan el mismo alcance; el mayor ángulo sube más.' },
    { title: 'Lanzamiento horizontal', sub: 'Desde 80 m de altura se lanza a 20 m/s en horizontal. ¿Cuánto tarda y a qué distancia cae?', shots: [[20, 0, 80, 10]],
      steps: [
        { t: 'vy₀ = 0: en vertical es una caída libre desde 80 m.', show: { vec: 0 } },
        { t: 'h = g·t²/2 → 80 = 5·t² → t = <b>4 s</b>.', show: { upto: 'full' } },
        { t: 'En horizontal: x = vx·t = 20·4 = <b>80 m</b>.', show: { upto: 'full', R: true } },
        { t: 'Al llegar: vy = g·t = 40 m/s, así que v = √(20² + 40²) ≈ 44,7 m/s.', show: { upto: 'full', R: true, vecEnd: 0 } }
      ], answer: 't = 4 s y cae a 80 m del pie.' },
    { title: 'Alcance máximo', sub: 'v₀ = 20 m/s y g = 10 m/s². ¿Con qué ángulo llega más lejos y cuánto?', shots: [[20, 30, 0, 10], [20, 45, 0, 10], [20, 60, 0, 10]],
      steps: [
        { t: 'R = v₀²·sen 2θ / g. Es máximo cuando sen 2θ = 1, es decir θ = <b>45°</b>.', show: { upto: 'full' } },
        { t: 'Rmáx = v₀² / g = 400/10 = <b>40 m</b>. Con 30° y 60° el alcance es menor (≈ 34,6 m).', show: { upto: 'full', R: true } }
      ], answer: 'θ = 45° y Rmáx = 40 m.' }
  ];
  function drawExample(Pl, ex, step, k) {
    const shots = ex.shots.map(a => shot(...a)), sh = ex.steps[step].show, cols = [P.color('--r'), P.color('--accent'), P.color('--p')];
    frame(shots);
    shots.forEach((s, i) => {
      if (sh.only !== undefined && sh.only !== i) return;
      const upto = sh.upto === 'top' ? s.ts : sh.upto === 'full' ? s.T : 0;
      path(s, P.color('--muted'), s.T, { dashed: true, width: 1.5, alpha: .4 });
      if (upto) { path(s, cols[i], upto * k, { width: 4 }); P.dot(s.at(upto * k), 7, cols[i]); }
      if (sh.H && s.th > 0) { const [hx] = s.at(s.ts); P.line([[hx, 0], [hx, s.H]], P.color('--p'), { dashed: true, width: 2 }); P.tag('H = ' + fmt(s.H) + ' m', [hx, s.H], cols[i], 0, -18); }
      if (sh.R) P.tag((s.h0 ? 'x = ' : 'R = ') + fmt(s.R) + ' m', [s.R, 0], cols[i], 0, -16 - i * 22);
      if (shots.length > 1 && upto) P.tag(fmt(s.th) + '°', s.at(s.ts * .5), cols[i], -24, 0);
      if (s.h0) P.rect([0, s.h0 / 2], s.R * .03 + .6, s.h0, '#a98467', { alpha: .7 });
    });
    if (sh.vec !== undefined) velVec(shots[sh.vec], 0, 2.4);
    if (sh.vecEnd !== undefined) velVec(shots[sh.vecEnd], shots[sh.vecEnd].T - .001, 2.4);
  }

  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') simulate();
    else { K.lead = 'Problemas tipo examen resueltos paso a paso. Toca «Siguiente paso».'; K.worked(EX, drawExample); }
  });
})();
