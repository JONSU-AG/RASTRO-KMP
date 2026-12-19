/* Estática paso a paso: palanca, momentos y barra con dos apoyos. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Estática y equilibrio', lead: 'Un cuerpo está en equilibrio si no se traslada (ΣF = 0) ni gira (ΣM = 0).', aspect: .75 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  // Dibuja una barra (rotada) y devuelve una función para ubicar puntos sobre ella
  function bar(x0, x1, y, ang = 0, pivot = 0) {
    const pt = x => [pivot + (x - pivot) * Math.cos(ang), y + (x - pivot) * Math.sin(ang)];
    P.line([pt(x0), pt(x1)], '#8d6e63', { width: 14 }); P.line([pt(x0), pt(x1)], '#bcaaa4', { width: 6 });
    return pt;
  }
  const fulcrum = (x, y) => P.line([[x, y], [x - .45, y - .8], [x + .45, y - .8]], C('--fg'), { width: 2.5, close: true, fill: '#d7ccc8' });
  const support = (x, y) => { P.line([[x, y], [x - .35, y - .6], [x + .35, y - .6]], C('--fg'), { width: 2.5, close: true, fill: '#d7ccc8' }); };
  const weight = (p, N, color, scale = .022, label = fmt(N, 0) + ' N') => P.arrow(p, [p[0], p[1] - N * scale - .4], color, { label, width: 4 });
  const up = (p, N, color, scale = .022, label) => P.arrow([p[0], p[1] - N * scale - .4], p, color, { label: label ?? fmt(N, 0) + ' N', width: 4 });
  const brace = (a, b, y, text, color) => { P.line([[a, y], [b, y]], color, { width: 2 }); P.line([[a, y - .15], [a, y + .15]], color, { width: 2 }); P.line([[b, y - .15], [b, y + .15]], color, { width: 2 }); P.tag(text, [(a + b) / 2, y], color, 0, 14); };

  // ---------- palanca ----------
  const st = { f: 0, w1: 300, x1: -2, w2: 200, x2: 3, ang: 0 };
  function lever() {
    K.lead = 'Mueve las cargas y el punto de apoyo. La barra se equilibra cuando los momentos a cada lado son iguales.';
    K.slider('Peso izquierdo W₁', { min: 50, max: 500, step: 10, value: st.w1, unit: 'N', d: 0 }, v => { st.w1 = v; go(); });
    K.slider('Distancia de W₁ al apoyo', { min: .5, max: 5, step: .5, value: -st.x1 + st.f, unit: 'm', d: 1 }, v => { st.x1 = st.f - v; go(); });
    K.slider('Peso derecho W₂', { min: 50, max: 500, step: 10, value: st.w2, unit: 'N', d: 0 }, v => { st.w2 = v; go(); });
    K.slider('Distancia de W₂ al apoyo', { min: .5, max: 5, step: .5, value: st.x2 - st.f, unit: 'm', d: 1 }, v => { st.x2 = st.f + v; go(); });
    K.draw = () => {
      P.view(-6.2, 6.2, -4.2, 4.2); const M = st.w2 * (st.x2 - st.f) - st.w1 * (st.f - st.x1);
      fulcrum(st.f, 0); const pt = bar(st.f - 5.5, st.f + 5.5, 0, st.ang, st.f);
      weight(pt(st.x1), st.w1, C('--a'), .006); weight(pt(st.x2), st.w2, C('--b'), .006);
      up([st.f, 0], st.w1 + st.w2, C('--r'), .004, 'N = ' + fmt(st.w1 + st.w2, 0) + ' N');
      brace(st.x1, st.f, 1.1, 'd₁ = ' + fmt(st.f - st.x1, 1) + ' m', C('--a')); brace(st.f, st.x2, 1.1, 'd₂ = ' + fmt(st.x2 - st.f, 1) + ' m', C('--b'));
      if (Math.abs(M) < 1e-6) P.tag('EQUILIBRIO', [st.f, 2.4], C('--r'));
      else P.tag(M > 0 ? 'Gira en sentido horario' : 'Gira en sentido antihorario', [st.f, 2.4], C('--accent'));
    };
    go();
  }
  function go() {
    const M1 = st.w1 * (st.f - st.x1), M2 = st.w2 * (st.x2 - st.f), target = Math.max(-.22, Math.min(.22, -(M2 - M1) / 1500));
    K.setExplain(`<h2>Segunda condición: ΣM = 0</h2>
      <div class="row">Momento = fuerza × distancia al apoyo.</div>
      <div class="row eq"><span class="a">M₁</span> = ${fmt(st.w1, 0)} · ${fmt(st.f - st.x1, 1)} = ${fmt(M1, 0)} N·m (antihorario)</div>
      <div class="row eq"><span class="b">M₂</span> = ${fmt(st.w2, 0)} · ${fmt(st.x2 - st.f, 1)} = ${fmt(M2, 0)} N·m (horario)</div>
      <div class="row">${Math.abs(M1 - M2) < 1e-6 ? '<b class="r">M₁ = M₂: la barra queda en equilibrio.</b>' : `Diferencia: ${fmt(Math.abs(M1 - M2), 0)} N·m. Para equilibrar, W₂ debería estar a <b>${fmt(M1 / st.w2, 2)} m</b> del apoyo.`}</div>
      <div class="tip">Primera condición: el apoyo empuja hacia arriba con N = W₁ + W₂ = ${fmt(st.w1 + st.w2, 0)} N (barra de peso despreciable).</div>`);
    K.loop(dt => { st.ang += (target - st.ang) * Math.min(1, dt * 5); return Math.abs(target - st.ang) > .001; });
  }

  // ---------- ejercicios ----------
  const EX = [
    { title: 'El balancín', sub: 'Un niño de 300 N se sienta a 2 m del apoyo. ¿A qué distancia debe sentarse otro de 200 N para equilibrar?',
      steps: [
        { t: 'Dibuja las fuerzas: 300 N a 2 m a la izquierda del apoyo.', d: 1 },
        { t: 'El segundo niño (200 N) va al otro lado, a una distancia x desconocida.', d: 2 },
        { t: 'ΣM = 0 respecto del apoyo: 300 · 2 = 200 · x.', d: 3 },
        { t: 'x = 600 / 200 = <b>3 m</b>.', d: 4 }
      ], answer: 'A 3 m del apoyo.', draw: (s, k) => {
        P.view(-5.5, 5.5, -3.5, 3.5); fulcrum(0, 0); const pt = bar(-5, 5, 0);
        if (s >= 0) { weight(pt(-2), 300 * k, C('--a'), .006); brace(-2, 0, 1, '2 m', C('--a')); }
        if (s >= 1) weight(pt(3), 200 * (s === 1 ? k : 1), C('--b'), .006, s >= 3 ? '200 N' : '200 N (x = ?)');
        if (s >= 3) brace(0, 3, 1, 'x = 3 m', C('--b'));
        if (s >= 2) P.tag('300 · 2 = 200 · x', [0, 2.4], C('--fg'));
      } },
    { title: 'Barra con dos apoyos', sub: 'Barra homogénea de 6 m y 60 N, apoyada en sus extremos A y B. Una carga de 120 N está a 2 m de A. Halla las reacciones.',
      steps: [
        { t: 'El peso de la barra (60 N) actúa en su centro, a 3 m de A.', d: 1 },
        { t: 'La carga de 120 N está a 2 m de A. Los apoyos empujan hacia arriba con R_A y R_B.', d: 2 },
        { t: 'Momentos respecto de A: R_B · 6 = 60 · 3 + 120 · 2 = 420 → R_B = <b>70 N</b>.', d: 3 },
        { t: 'Fuerzas verticales: R_A + R_B = 60 + 120 = 180 → R_A = <b>110 N</b>.', d: 4 }
      ], answer: 'R_A = 110 N y R_B = 70 N.', draw: (s, k) => {
        P.view(-4.2, 4.2, -3.2, 3.2); support(-3, -.12); support(3, -.12); const pt = bar(-3, 3, 0);
        P.tag('A', [-3, -1.05], C('--fg')); P.tag('B', [3, -1.05], C('--fg'));
        weight(pt(0), 60 * (s === 0 ? k : 1), C('--muted'), .012, '60 N'); brace(-3, 0, .8, '3 m', C('--muted'));
        if (s >= 1) { weight(pt(-1), 120 * (s === 1 ? k : 1), C('--b'), .012, '120 N'); brace(-3, -1, 1.5, '2 m', C('--b')); }
        if (s >= 1) { up([-3, 0], s >= 3 ? 110 : 80, C('--r'), .012, s >= 3 ? 'R_A = 110 N' : 'R_A'); up([3, 0], s >= 2 ? 70 : 80, C('--a'), .012, s >= 2 ? 'R_B = 70 N' : 'R_B'); }
      } },
    { title: 'Levantar una piedra', sub: 'Con una palanca se levanta una piedra de 600 N. El brazo de resistencia mide 0,5 m y el de potencia 1,5 m. ¿Qué fuerza se necesita?',
      steps: [
        { t: 'La piedra (resistencia) está a 0,5 m del apoyo.', d: 1 },
        { t: 'La persona empuja hacia abajo en el otro extremo, a 1,5 m.', d: 2 },
        { t: 'F · 1,5 = 600 · 0,5 = 300 → F = <b>200 N</b>.', d: 3 },
        { t: 'Ventaja mecánica: 600 / 200 = 3. Un brazo de potencia más largo ahorra fuerza.', d: 4 }
      ], answer: 'F = 200 N.', draw: (s, k) => {
        P.view(-2.6, 2.6, -1.8, 1.8); fulcrum(-.5, 0); const pt = bar(-1.4, 1.5, 0, s >= 2 ? -.05 * k : 0, -.5);
        P.rect([-1.15, .38], .5, .45, '#95a5a6', { stroke: '#636e72' }); weight([-1.0, 0], 600 * (s === 0 ? k : 1), C('--a'), .0012, '600 N');
        brace(-1.0, -.5, .9, '0,5 m', C('--a'));
        if (s >= 1) { P.arrow([1.0, .9], pt(1.0), C('--b'), { label: s >= 2 ? 'F = 200 N' : 'F = ?', width: 4 }); brace(-.5, 1.0, -1.0, '1,5 m', C('--b')); }
      } }
  ];
  K.modes([['palanca', 'Palanca'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'palanca') lever();
    else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => ex.draw(step, k)); }
  });
})();
