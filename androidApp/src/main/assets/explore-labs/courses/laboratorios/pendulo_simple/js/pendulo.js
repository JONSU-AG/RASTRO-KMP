/* Péndulo simple paso a paso: periodo, longitud, gravedad y energía. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Péndulo simple', lead: 'Para ángulos pequeños el periodo solo depende de la longitud y de la gravedad: T = 2π√(L/g). La masa no influye.', aspect: .85 });
  const { P, fmt } = K;
  const C = n => P.color(n), rad = d => d * Math.PI / 180;
  function bob(L, th, m, show = {}) {
    const R = Math.max(1.1, L * 1.12); P.view(-R, R, -R * 1.06, R * .2); // el encuadre sigue a la longitud
    P.line([[-R * .4, 0], [R * .4, 0]], C('--fg'), { width: 6 });
    if (show.arc !== false) { const pts = []; const a0 = show.amp || th; for (let i = -40; i <= 40; i++) { const a = a0 * i / 40; pts.push([L * Math.sin(a), -L * Math.cos(a)]); } P.line(pts, C('--muted'), { width: 1.5, dashed: true }); }
    P.line([[0, 0], [0, -L - .25]], C('--line'), { width: 1.5, dashed: true });
    const p = [L * Math.sin(th), -L * Math.cos(th)];
    P.line([[0, 0], p], C('--fg'), { width: 2.5 }); P.dot(p, 10 + Math.sqrt(m) * 4, C('--a'));
    if (show.L) P.tag('L = ' + fmt(show.Lval ?? L) + ' m', [p[0] / 2, p[1] / 2], C('--p'), 30, 0);
    if (Math.abs(th) > .03 && show.angle !== false) P.arc([0, 0], 36, -90, -90 + th * 180 / Math.PI, C('--b'), fmt(Math.abs(th) * 180 / Math.PI, 0) + '°');
    return p;
  }
  const st = { L: 1, th0: 20, m: 1, g: 9.8, th: rad(20), w: 0, t: 0, lastCross: null, Tmeas: null, prevTh: rad(20) };
  function reset() { st.th = rad(st.th0); st.w = 0; st.t = 0; st.lastCross = null; st.Tmeas = null; st.prevTh = st.th; }
  function sim() {
    K.lead = 'Cambia la longitud, el ángulo, la masa o la gravedad. Mira el periodo medido y compáralo con la fórmula.';
    const sync = () => { reset(); info(true); K.redraw(); };
    K.slider('Longitud L', { min: .25, max: 3, step: .25, value: st.L, unit: 'm', d: 2 }, v => { st.L = v; sync(); });
    K.slider('Ángulo inicial', { min: 5, max: 70, step: 5, value: st.th0, unit: '°', d: 0 }, v => { st.th0 = v; sync(); });
    K.slider('Masa', { min: .5, max: 5, step: .5, value: st.m, unit: 'kg', d: 1 }, v => { st.m = v; sync(); });
    K.buttons([['Tierra 9,8', () => { st.g = 9.8; sync(); }], ['g = 10', () => { st.g = 10; sync(); }], ['Luna 1,6', () => { st.g = 1.6; sync(); }], ['Júpiter 24,8', () => { st.g = 24.8; sync(); }]]);
    K.draw = () => {
      bob(st.L, st.th, st.m, { amp: rad(st.th0), L: true });
      const E = 1 - Math.cos(rad(st.th0)), Ep = (1 - Math.cos(st.th)) / E, g = P.g, x = 20, y = P.H - 30, w = 150;
      g.fillStyle = C('--b'); g.fillRect(x, y, w * Ep, 10); g.fillStyle = C('--r'); g.fillRect(x + w * Ep, y, w * (1 - Ep), 10);
      P.tagPx('potencial', x + 40, y - 12, C('--b'), 11); P.tagPx('cinética', x + w - 30, y - 12, C('--r'), 11);
    };
    K.loop(dt => {
      const h = dt / 8; for (let i = 0; i < 8; i++) { st.w += -(st.g / st.L) * Math.sin(st.th) * h; st.th += st.w * h; st.t += h;
        if (st.prevTh < 0 && st.th >= 0 && st.w > 0) { if (st.lastCross !== null) st.Tmeas = st.t - st.lastCross; st.lastCross = st.t; } st.prevTh = st.th; }
      info(); return true;
    });
    reset(); info(true);
  }
  let infoTick = 0;
  function info(force) {
    if (!force && ++infoTick % 6) return;
    const T0 = 2 * Math.PI * Math.sqrt(st.L / st.g);
    K.setExplain(`<h2>Periodo del péndulo</h2>
      <div class="row eq">T = 2π√(L/g) = 2π√(${fmt(st.L)}/${fmt(st.g)}) = <b>${fmt(T0)} s</b></div>
      <div class="row eq">Periodo medido en la animación: ${st.Tmeas ? fmt(st.Tmeas) + ' s' : 'midiendo…'}</div>
      <div class="row">${st.th0 > 25 ? 'Con ángulos grandes el periodo real es un poco mayor que el de la fórmula.' : 'Con ángulos pequeños la fórmula y la medida coinciden.'}</div>
      <div class="tip">Cambia la masa: el periodo no cambia. Cuadruplica L: el periodo se duplica.</div>`);
    K.setStats([['T fórmula', fmt(T0) + ' s'], ['f', fmt(1 / T0, 3) + ' Hz'], ['g', fmt(st.g) + ' m/s²']]);
  }
  const EX = [
    { title: 'Péndulo que bate segundos', sub: 'Con g = π² m/s², ¿qué periodo tiene un péndulo de 1 m?', L: 1,
      steps: [{ t: 'T = 2π√(L/g) = 2π√(1/π²).' }, { t: '√(1/π²) = 1/π, así que T = 2π·(1/π) = <b>2 s</b>.' }, { t: 'Va y vuelve en 2 s: cada paso de un lado al otro dura 1 s.' }], answer: 'T = 2 s.' },
    { title: 'Cuadruplicar la longitud', sub: 'Un péndulo tiene T = 2 s. Si su longitud se hace 4 veces mayor, ¿cuál es el nuevo periodo?', L: 1, L2: 4,
      steps: [{ t: 'T es proporcional a √L.' }, { t: 'Si L se multiplica por 4, T se multiplica por √4 = 2.' }, { t: 'Nuevo periodo: 2 · 2 = <b>4 s</b>.' }], answer: 'T = 4 s.' },
    { title: 'Péndulo en la Luna', sub: 'En la Luna g es unas 6 veces menor. ¿Qué pasa con el periodo de un péndulo?', L: 1,
      steps: [{ t: 'T es proporcional a 1/√g.' }, { t: 'Si g se divide entre 6, T se multiplica por √6 ≈ <b>2,45</b>.' }, { t: 'El péndulo oscila más lento en la Luna.' }], answer: 'El periodo es unas 2,45 veces mayor.' }
  ];
  let tt = 0;
  function drawEx(Pl, ex, step, k) {
    tt += .03; const L = ex.L2 && step >= 1 ? 1 + (ex.L2 - 1) * k * .6 : ex.L;
    const shownL = Math.min(L, 3), th = rad(18) * Math.cos(tt * Math.sqrt(9.8 / Math.max(L, .3)) * .6);
    bob(shownL, th, 1, { amp: rad(18), L: true, Lval: ex.L2 && step >= 1 ? 1 + 3 * k : L });
  }
  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') sim(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
