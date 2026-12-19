/* Gases ideales paso a paso: partículas en un cilindro con émbolo, PV = nRT y leyes de los gases. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Gases ideales', lead: 'La presión es el golpeteo de las partículas contra las paredes: más rápidas (más T) o más apretadas (menos V) significa más presión.', aspect: .85 });
  const { P, fmt } = K;
  const C = n => P.color(n), R = .082;
  const st = { n: 1, T: 300, V: 22.4, mode: 'libre', parts: [] };
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 60; i++) { const a = rnd() * Math.PI * 2; st.parts.push({ x: rnd(), y: rnd(), vx: Math.cos(a), vy: Math.sin(a) }); }
  const pres = () => st.n * R * st.T / st.V;
  function scene(V, T, n, dt = 0) {
    P.view(-1, 7, -.6, 6.2);
    const h = 5.4 * V / 50, W = 3.2;
    P.line([[0, 5.6], [0, 0], [W, 0], [W, 5.6]], C('--fg'), { width: 3 });
    P.rect([W / 2, h + .15], W - .08, .3, '#95a5a6', { stroke: C('--fg') }); P.line([[W / 2, h + .3], [W / 2, 6]], C('--fg'), { width: 4 });
    P.tag('V = ' + fmt(V, 1) + ' L', [W / 2, h + .7], C('--fg'));
    const speed = Math.sqrt(T / 300) * .9, count = Math.round(Math.min(60, 20 * n));
    st.parts.slice(0, count).forEach(p => { p.x += p.vx * speed * dt; p.y += p.vy * speed * dt * W / Math.max(h, .3);
      if (p.x < 0 || p.x > 1) { p.vx *= -1; p.x = Math.max(0, Math.min(1, p.x)); } if (p.y < 0 || p.y > 1) { p.vy *= -1; p.y = Math.max(0, Math.min(1, p.y)); }
      P.dot([.15 + p.x * (W - .3), .15 + p.y * Math.max(.1, h - .3)], 5, T > 450 ? '#e74c3c' : T < 200 ? '#3498db' : C('--accent'), false); });
    // manómetro y termómetro
    const p = n * R * T / V, g = P.g, cx = P.sx(5.2), cy = P.sy(4.5), r = 44;
    g.beginPath(); g.arc(cx, cy, r, Math.PI * .75, Math.PI * 2.25); g.lineWidth = 8; g.strokeStyle = C('--line'); g.stroke();
    const ang = Math.PI * .75 + Math.min(1, p / 5) * Math.PI * 1.5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(ang) * (r - 8), cy + Math.sin(ang) * (r - 8)); g.lineWidth = 3; g.strokeStyle = C('--r'); g.stroke();
    P.tagPx('P = ' + fmt(p) + ' atm', cx, cy + r + 4, C('--r'));
    P.rect([5.2, 1.6], .25, 2.4, C('--surface'), { stroke: C('--fg') }); const lvl = Math.min(2.3, T / 600 * 2.3); P.rect([5.2, .4 + lvl / 2], .14, lvl, '#e74c3c'); P.tag('T = ' + fmt(T, 0) + ' K', [5.2, 3.2], '#e74c3c');
  }
  function sim(mode) {
    st.mode = mode;
    const lead = { libre: 'Mueve cualquier variable: P se calcula con PV = nRT.', boyle: 'Ley de Boyle (T constante): si el volumen baja, la presión sube en la misma proporción.', charles: 'Ley de Charles (P constante): el volumen crece con la temperatura.', gay: 'Ley de Gay-Lussac (V constante): la presión crece con la temperatura.' }[mode];
    K.lead = lead;
    const p0 = pres(), sync = () => { info(); };
    if (mode !== 'charles' && mode !== 'gay') K.slider('Volumen V', { min: 5, max: 50, step: .5, value: st.V, unit: 'L', d: 1 }, v => { st.V = v; sync(); });
    if (mode !== 'boyle') K.slider('Temperatura T', { min: 100, max: 600, step: 10, value: st.T, unit: 'K', d: 0 }, v => { st.T = v; if (st.mode === 'charles') st.V = Math.min(50, st.n * R * st.T / p0); sync(); });
    if (mode === 'libre') K.slider('Moles n', { min: .5, max: 3, step: .5, value: st.n, unit: 'mol', d: 1 }, v => { st.n = v; sync(); });
    K.draw = () => scene(st.V, st.T, st.n);
    K.loop(dt => { P.clear(); scene(st.V, st.T, st.n, dt); return true; });
    info();
  }
  function info() {
    const p = pres();
    K.setExplain(`<h2>${{ libre: 'Ecuación de los gases ideales', boyle: 'Ley de Boyle-Mariotte', charles: 'Ley de Charles', gay: 'Ley de Gay-Lussac' }[st.mode]}</h2>
      <div class="row eq">P = nRT / V = ${fmt(st.n)}·0,082·${fmt(st.T, 0)} / ${fmt(st.V, 1)} = <b>${fmt(p)} atm</b></div>
      <div class="row eq">${{ libre: 'R = 0,082 atm·L/(mol·K)', boyle: `P·V = ${fmt(p * st.V, 2)} (constante)`, charles: `V/T = ${fmt(st.V / st.T, 4)} (constante)`, gay: `P/T = ${fmt(p / st.T, 4)} (constante)` }[st.mode]}</div>
      <div class="tip">Las temperaturas siempre en kelvin: K = °C + 273. En condiciones normales (1 atm y 273 K) 1 mol ocupa 22,4 L.</div>`);
    K.setStats([['P', fmt(p) + ' atm'], ['V', fmt(st.V, 1) + ' L'], ['T', fmt(st.T, 0) + ' K']]);
  }
  const EX = [
    { title: 'Ley de Boyle', sub: 'Un gas ocupa 2 L a 3 atm. Si a temperatura constante se expande a 6 L, ¿cuál es su presión?', d: [[2, 300, 3], [6, 300, 1]],
      steps: [{ t: 'T constante: P₁·V₁ = P₂·V₂.' }, { t: '3·2 = P₂·6 → P₂ = <b>1 atm</b>. Triple de volumen, un tercio de presión.' }], answer: 'P₂ = 1 atm.' },
    { title: 'Ley de Charles', sub: 'Un gas ocupa 4 L a 27 °C. A presión constante se calienta a 327 °C. ¿Qué volumen ocupa?', d: [[4, 300, 1], [8, 600, 1]],
      steps: [{ t: 'Pasa a kelvin: 27 °C = 300 K y 327 °C = 600 K.' }, { t: 'V₁/T₁ = V₂/T₂ → 4/300 = V₂/600 → V₂ = <b>8 L</b>.' }], answer: 'V₂ = 8 L (no se usan °C: con ellos daría un resultado falso).' },
    { title: 'Volumen molar', sub: '¿Qué volumen ocupan 2 mol de gas en condiciones normales (1 atm, 273 K)?', d: [[22.4, 273, 1], [44.8, 273, 2]],
      steps: [{ t: 'V = nRT/P = 2·0,082·273/1.' }, { t: 'V ≈ <b>44,8 L</b> (2 × 22,4 L).' }], answer: 'V = 44,8 L.' }
  ];
  // En los ejemplos n se calcula con P·V/(R·T): así el manómetro marca la presión del enunciado.
  let exT = 0;
  K.modes([['libre', 'PV = nRT'], ['boyle', 'Boyle'], ['charles', 'Charles'], ['gay', 'Gay-Lussac'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => { exT += .016; const a = ex.d[0], b = ex.d[1], f = step >= ex.steps.length - 1 ? k : 0, mix = i => a[i] + (b[i] - a[i]) * f; const V = mix(0), T = mix(1), Pg = mix(2), n = Pg * V / (R * T); scene(V, T, n, .016); }); }
    else sim(m);
  });
})();
