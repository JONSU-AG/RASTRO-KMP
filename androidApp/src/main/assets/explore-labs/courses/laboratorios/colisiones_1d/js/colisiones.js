/* Choques en una dimensión paso a paso: cantidad de movimiento y coeficiente de restitución. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Choques en una dimensión', lead: 'En todo choque se conserva la cantidad de movimiento p = m·v. La energía cinética solo se conserva si el choque es elástico.', aspect: .62 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const after = (m1, v1, m2, v2, e) => { const p = m1 * v1 + m2 * v2, M = m1 + m2; return [(p - m2 * e * (v1 - v2)) / M, (p + m1 * e * (v1 - v2)) / M]; };
  const ek = (m, v) => m * v * v / 2;
  const width = m => .9 + Math.sqrt(m) * .45;
  // Pista con dos carritos; tamaño según la masa
  function track(m1, m2, x1, x2, u1, u2, k = 1) {
    P.view(-10, 10, -3.4, 3.4, { equal: false });
    P.line([[-10, -.9], [10, -.9]], C('--fg'), { width: 3 });
    const cart = (x, m, color, name, v) => { const w = width(m), h = .6 + Math.sqrt(m) * .3; P.rect([x, -.9 + h / 2 + .18], w, h, color, { stroke: C('--fg') }); P.dot([x - w / 3, -.72], 5, C('--fg'), false); P.dot([x + w / 3, -.72], 5, C('--fg'), false); P.tag(`${name}: ${fmt(m)} kg`, [x, -.9 + h + .6], color); if (Math.abs(v) > .05) P.arrow([x, -.9 + h + 1.3], [x + v * .35 * k, -.9 + h + 1.3], color, { label: fmt(v) + ' m/s', width: 3.5 }); return w; };
    cart(x1, m1, C('--a'), 'A', u1); cart(x2, m2, C('--b'), 'B', u2);
  }
  const st = { m1: 2, v1: 6, m2: 1, v2: 0, e: 0, t: 0, phase: 0 };
  function sim() {
    K.lead = 'Elige masas, velocidades y el tipo de choque. e = 1 elástico, e = 0 plástico (quedan juntos).';
    const sync = () => { st.t = 0; info(); K.redraw(); };
    K.slider('Masa de A', { min: .5, max: 10, step: .5, value: st.m1, unit: 'kg', d: 1 }, v => { st.m1 = v; sync(); });
    K.slider('Velocidad de A', { min: -10, max: 10, step: 1, value: st.v1, unit: 'm/s', d: 0 }, v => { st.v1 = v; sync(); });
    K.slider('Masa de B', { min: .5, max: 10, step: .5, value: st.m2, unit: 'kg', d: 1 }, v => { st.m2 = v; sync(); });
    K.slider('Velocidad de B', { min: -10, max: 10, step: 1, value: st.v2, unit: 'm/s', d: 0 }, v => { st.v2 = v; sync(); });
    K.slider('Coeficiente de restitución e', { min: 0, max: 1, step: .1, value: st.e, d: 1 }, v => { st.e = v; sync(); });
    K.buttons([['Chocar', () => { st.t = 0; K.loop(dt => { st.t += dt; return st.t < 4.5; }); }, true]]);
    K.draw = () => {
      const rel = st.v1 - st.v2, gap = 6 - (width(st.m1) + width(st.m2)) / 2, tc = rel > 0 ? gap / (rel * .5) : Infinity, [a1, a2] = after(st.m1, st.v1, st.m2, st.v2, st.e), t = st.t * 1.4;
      let x1, x2, u1, u2;
      if (t < tc) { x1 = -4 + st.v1 * t * .5; x2 = 2 + st.v2 * t * .5; u1 = st.v1; u2 = st.v2; }
      else { const xc1 = -4 + st.v1 * tc * .5, xc2 = 2 + st.v2 * tc * .5, d = t - tc; x1 = xc1 + a1 * d * .5; x2 = xc2 + a2 * d * .5; u1 = a1; u2 = a2; if (st.e === 0) x2 = x1 + (xc2 - xc1); }
      if (!isFinite(tc) && st.t > 0) P.tagPx('No se alcanzan: B va igual o más rápido que A', P.W / 2, 44, C('--accent'), 13);
      track(st.m1, st.m2, Math.max(-9, Math.min(9, x1)), Math.max(-9, Math.min(9, x2)), u1, u2);
      if (t >= tc) P.tagPx('Después del choque', P.W / 2, 20, C('--r')); else P.tagPx('Antes del choque', P.W / 2, 20, C('--muted'));
    };
    info();
  }
  function info() {
    const [a1, a2] = after(st.m1, st.v1, st.m2, st.v2, st.e), p0 = st.m1 * st.v1 + st.m2 * st.v2, E0 = ek(st.m1, st.v1) + ek(st.m2, st.v2), E1 = ek(st.m1, a1) + ek(st.m2, a2);
    const kind = st.e === 1 ? 'elástico' : st.e === 0 ? 'plástico (inelástico)' : 'inelástico';
    K.setExplain(`<h2>Choque ${kind}</h2>
      <div class="row eq">p antes = ${fmt(st.m1)}·${fmt(st.v1)} + ${fmt(st.m2)}·${fmt(st.v2)} = ${fmt(p0)} kg·m/s</div>
      <div class="row eq">Después: vA = <b>${fmt(a1)}</b> m/s, vB = <b>${fmt(a2)}</b> m/s</div>
      <div class="row eq">p después = ${fmt(st.m1 * a1 + st.m2 * a2)} kg·m/s (se conserva)</div>
      <div class="row eq">Ek antes = ${fmt(E0)} J → después = ${fmt(E1)} J ${E0 - E1 > .01 ? `(se pierden ${fmt(E0 - E1)} J en calor y deformación)` : '(se conserva)'}</div>
      <div class="tip">e = (velocidad de alejamiento) / (velocidad de acercamiento) = (vB′ − vA′) / (vA − vB).</div>`);
    K.setStats([['p total', fmt(p0) + ' kg·m/s'], ['Ek antes', fmt(E0) + ' J'], ['Ek después', fmt(E1) + ' J']]);
  }
  const EX = [
    { title: 'Choque plástico', sub: 'A (2 kg, 6 m/s) choca con B (1 kg, en reposo) y quedan unidos. Halla la velocidad final y la energía perdida.', d: [2, 6, 1, 0, 0],
      steps: [{ t: 'p antes = 2·6 + 1·0 = <b>12 kg·m/s</b>.', ph: 0 }, { t: 'Quedan juntos (3 kg): 12 = 3·v → <b>v = 4 m/s</b>.', ph: 1 }, { t: 'Ek antes = ½·2·6² = 36 J; después = ½·3·4² = 24 J → se pierden <b>12 J</b>.', ph: 1 }], answer: 'v = 4 m/s; se pierden 12 J.' },
    { title: 'Choque elástico de masas iguales', sub: 'Dos bolas de 1 kg: A a 3 m/s choca elásticamente con B en reposo.', d: [1, 3, 1, 0, 1],
      steps: [{ t: 'Se conserva p: 1·3 = 1·vA′ + 1·vB′.', ph: 0 }, { t: 'Elástico (e = 1): vB′ − vA′ = 3.', ph: 0 }, { t: 'Resolviendo: <b>vA′ = 0</b> y <b>vB′ = 3 m/s</b>: intercambian velocidades (como en el billar).', ph: 1 }], answer: 'A se detiene y B sale a 3 m/s.' },
    { title: 'Retroceso de un cañón', sub: 'Un cañón de 100 kg en reposo dispara una bala de 1 kg a 200 m/s. ¿Con qué velocidad retrocede?', d: [100, 0, 1, 0, 0], recoil: true,
      steps: [{ t: 'Antes del disparo todo está en reposo: p = <b>0</b>.', ph: 0 }, { t: 'Después: 100·V + 1·200 = 0.', ph: 1 }, { t: 'V = −200/100 = <b>−2 m/s</b>: retrocede (signo negativo) a 2 m/s.', ph: 1 }], answer: 'Retrocede a 2 m/s.' }
  ];
  function drawEx(Pl, ex, step, k) {
    const [m1, v1, m2, v2, e] = ex.d, ph = ex.steps[step].ph;
    if (ex.recoil) { track(m1, m2, ph ? -2 - 1 * k : -2, ph ? 1 + 6 * k : 0.6, ph ? -2 : 0, ph ? 200 / 40 : 0, k); if (ph) P.tagPx('bala: 200 m/s · cañón: −2 m/s (flecha a escala menor)', P.W / 2, 20, C('--muted'), 12); return; }
    const [a1, a2] = after(m1, v1, m2, v2, e);
    if (!ph) { const touch = 1.5 - (width(m1) + width(m2)) / 2; track(m1, m2, -5 + (touch + 5) * k, 1.5, v1, v2); } // A avanza hasta tocar a B else { const gapW = (width(m1) + width(m2)) / 2, x0 = 1.5 - gapW, x = x0 + a1 * .6 * k; track(m1, m2, x, e === 0 ? x + gapW : 1.5 + a2 * .9 * k, a1, a2); }
    P.tagPx(ph ? 'Después del choque' : 'Antes del choque', P.W / 2, 20, ph ? C('--r') : C('--muted'));
  }
  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') sim(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
