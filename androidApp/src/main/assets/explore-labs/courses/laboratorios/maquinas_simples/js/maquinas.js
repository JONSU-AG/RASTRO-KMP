/* Máquinas simples paso a paso: palancas de 3 géneros y poleas. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Máquinas simples', lead: 'Una máquina simple no crea energía: cambia la fuerza que necesitas a cambio de recorrer más distancia.', aspect: .8 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const fulcrum = x => P.line([[x, 0], [x - .3, -.55], [x + .3, -.55]], C('--fg'), { width: 2.5, close: true, fill: '#d7ccc8' });
  const down = (x, N, color, label, s = .004) => P.arrow([x, .08 + N * s + .35], [x, .08], color, { label, width: 4 });
  const up = (x, N, color, label, s = .004) => P.arrow([x, -.6 - N * s - .3], [x, -.08], color, { label, width: 4 });
  const brace = (a, b, y, text, color) => { P.line([[a, y], [b, y]], color, { width: 2 }); P.line([[a, y - .1], [a, y + .1]], color, { width: 2 }); P.line([[b, y - .1], [b, y + .1]], color, { width: 2 }); P.tag(text, [(a + b) / 2, y], color, 0, 13); };
  // Posiciones de apoyo (A), resistencia (R) y potencia (F) según el género
  function layout(gen, bR, bP) {
    if (gen === 1) return { A: 0, R: -bR, F: bP };
    if (gen === 2) return { A: -2.5, R: -2.5 + bR, F: -2.5 + bP };
    return { A: -2.5, F: -2.5 + bP, R: -2.5 + bR };
  }
  function lever(gen, R, bR, bP, k = 1, showF = true, sc = 1) {
    P.view(-3.4, 3.4, -2.2, 2.6);
    const L = layout(gen, bR * sc, bP * sc), // sc solo agranda el dibujo; los rótulos muestran la medida real
      xs = [L.A, L.R, L.F], x0 = Math.min(...xs) - .3, x1 = Math.max(...xs) + .3;
    P.line([[x0, 0], [x1, 0]], '#8d6e63', { width: 12 }); fulcrum(L.A); P.tag('apoyo', [L.A, -.55], C('--fg'), 0, 14);
    P.rect([L.R, .35], .5, .55, '#95a5a6', { stroke: '#636e72' }); down(L.R, R * k, C('--a'), 'R = ' + fmt(R, 0) + ' N', .0016);
    const F = R * bR / bP; if (showF) (gen === 1 ? down : up)(L.F, F * k, C('--b'), 'F = ' + fmt(F, 0) + ' N', .0016); // 1.er género: se empuja hacia abajo
    brace(L.A, L.R, -1.55, 'brazo R = ' + fmt(bR, 1) + ' m', C('--a')); brace(L.A, L.F, -1.95, 'brazo F = ' + fmt(bP, 1) + ' m', C('--b'));
    return F;
  }
  function pulleys(n, W, k = 1, lift = 0) {
    P.view(-3, 3, -3.3, 2.4);
    P.line([[-2.4, 2.1], [2.4, 2.1]], C('--fg'), { width: 6 });
    const top = 1.4, bot = -.9 - lift, cols = Math.max(1, n), xs = Array.from({ length: cols }, (_, i) => -1.2 + i * 2.4 / Math.max(1, cols - 1 || 1));
    if (n === 1) { P.line([[0, 2.1], [0, top]], C('--fg'), { width: 2 }); P.dot([0, top], 22, C('--muted')); P.line([[-.35, top], [-.35, -1.4]], C('--accent'), { width: 3 }); P.line([[.35, top], [.35, -.6]], C('--accent'), { width: 3 }); P.rect([-.35, -1.75], .6, .6, '#95a5a6', { stroke: '#636e72' }); P.tag(fmt(W, 0) + ' N', [-.35, -1.75], C('--fg')); P.arrow([.35, -.6], [.35, -.6 - .9 * k], C('--b'), { label: 'F = ' + fmt(W, 0) + ' N', width: 4 }); return W; }
    xs.forEach((x, i) => P.line([[x, i % 2 ? bot : top], [x, i % 2 ? top : bot]], C('--accent'), { width: 3 }));
    P.line([[0, 2.1], [0, top + .2]], C('--fg'), { width: 3 });
    P.rect([0, top + .05], 2.8, .35, '#b2bec3', { stroke: '#636e72' }); P.rect([0, bot - .05], 2.8, .35, '#b2bec3', { stroke: '#636e72' });
    xs.forEach(x => { P.dot([x, top - .05], 9, C('--muted')); P.dot([x, bot + .05], 9, C('--muted')); }); // ruedas de las poleas
    P.line([[0, bot - .23], [0, bot - .55]], C('--fg'), { width: 2 }); P.rect([0, bot - .95], .8, .8, '#95a5a6', { stroke: '#636e72' }); P.tag(fmt(W, 0) + ' N', [0, bot - .95], C('--fg'));
    const xf = 1.9; P.line([[xs[cols - 1], top], [xf, top], [xf, -.4]], C('--accent'), { width: 3 });
    P.arrow([xf, -.4], [xf, -.4 - 1 * k], C('--b'), { label: 'F = ' + fmt(W / n, 0) + ' N', width: 4 });
    P.tag(n + ' cuerdas sostienen la carga', [0, (top + bot) / 2], C('--r'));
    return W / n;
  }
  const st = { gen: 1, R: 600, bR: 1, bP: 2, n: 2, W: 400 };
  function leverMode() {
    K.lead = 'Elige el género: depende de qué está en el medio (apoyo, resistencia o fuerza).';
    const sync = () => { info(); K.redraw(); };
    K.buttons([['1.er género (balancín)', () => { st.gen = 1; st.bR = 1; st.bP = 2; leverRefresh(); }], ['2.º género (carretilla)', () => { st.gen = 2; st.bR = 1; st.bP = 4; leverRefresh(); }], ['3.er género (pinza)', () => { st.gen = 3; st.bR = 4; st.bP = 1.5; leverRefresh(); }]]);
    K.slider('Resistencia R', { min: 100, max: 1000, step: 50, value: st.R, unit: 'N', d: 0 }, v => { st.R = v; sync(); });
    K.slider('Brazo de resistencia', { min: .5, max: st.gen === 2 ? st.bP - .5 : 4, step: .5, value: st.bR, unit: 'm', d: 1 }, v => { st.bR = st.gen === 2 ? Math.min(v, st.bP - .5) : st.gen === 3 ? Math.max(v, st.bP + .5) : v; sync(); });
    K.slider('Brazo de potencia', { min: .5, max: st.gen === 1 ? 2.8 : 5, step: .5, value: st.bP, unit: 'm', d: 1 }, v => { st.bP = st.gen === 2 ? Math.max(v, st.bR + .5) : st.gen === 3 ? Math.min(v, st.bR - .5) : v; sync(); });
    K.draw = () => lever(st.gen, st.R, st.bR, st.bP);
    info();
  }
  let reMode = null;
  function leverRefresh() { reMode && reMode('palanca'); }
  function pulleyMode() {
    K.lead = 'Con más cuerdas sosteniendo la carga necesitas menos fuerza, pero jalas más cuerda.';
    K.slider('Peso de la carga', { min: 100, max: 1200, step: 50, value: st.W, unit: 'N', d: 0 }, v => { st.W = v; info(); K.redraw(); });
    K.slider('Cuerdas que sostienen la carga', { min: 1, max: 6, step: 1, value: st.n, d: 0 }, v => { st.n = v; info(); K.redraw(); });
    K.draw = () => pulleys(st.n, st.W);
    info();
  }
  let mode = 'palanca';
  function info() {
    if (mode === 'palanca') {
      const F = st.R * st.bR / st.bP, VM = st.R / F;
      K.setExplain(`<h2>Palanca de ${['', '1.er', '2.º', '3.er'][st.gen]} género</h2>
        <div class="row">${['', 'El apoyo está entre la fuerza y la resistencia (balancín, tijera, alicate).', 'La resistencia está entre el apoyo y la fuerza (carretilla, cascanueces): siempre ahorra fuerza.', 'La fuerza está entre el apoyo y la resistencia (pinza, caña de pescar, el brazo): no ahorra fuerza pero da rapidez.'][st.gen]}</div>
        <div class="row eq">F · brazo F = R · brazo R → F = ${fmt(st.R, 0)} · ${fmt(st.bR, 1)} / ${fmt(st.bP, 1)} = <b>${fmt(F, 0)} N</b></div>
        <div class="row eq">Ventaja mecánica = R / F = ${fmt(VM)}</div>`);
      K.setStats([['Fuerza F', fmt(F, 0) + ' N'], ['Ventaja', fmt(VM)]]);
    } else {
      const F = st.W / st.n;
      K.setExplain(`<h2>${st.n === 1 ? 'Polea fija' : st.n === 2 ? 'Polea móvil' : 'Polipasto'}</h2>
        <div class="row eq">F = W / n = ${fmt(st.W, 0)} / ${st.n} = <b>${fmt(F, 0)} N</b></div>
        <div class="row">Para subir la carga 1 m hay que jalar <b>${st.n} m</b> de cuerda: el trabajo F·d = W·h no cambia.</div>
        <div class="tip">${st.n === 1 ? 'La polea fija no reduce la fuerza: solo cambia su dirección (jalas hacia abajo para subir algo).' : 'Cuenta solo las cuerdas que salen de la polea móvil y sostienen la carga.'}</div>`);
      K.setStats([['Fuerza F', fmt(F, 0) + ' N'], ['Cuerda por metro', st.n + ' m']]);
    }
  }
  const EX = [
    { title: 'La carretilla', sub: 'Una carretilla lleva 600 N a 0,4 m de la rueda. Las manos están a 1,2 m de la rueda. ¿Qué fuerza se hace?',
      steps: [{ t: 'Es una palanca de 2.º género: la rueda es el apoyo y la carga está en medio.' }, { t: 'F · 1,2 = 600 · 0,4 = 240.' }, { t: 'F = 240/1,2 = <b>200 N</b>: la tercera parte del peso.' }], answer: 'F = 200 N.', draw: (s, k) => lever(2, 600, .4, 1.2, k, s >= 1, 2.5) },
    { title: 'Polea móvil', sub: '¿Qué fuerza se necesita para subir 400 N con una polea móvil?',
      steps: [{ t: 'La polea móvil cuelga de 2 cuerdas que sostienen la carga.' }, { t: 'F = 400/2 = <b>200 N</b>.' }], answer: 'F = 200 N.', draw: (s, k) => pulleys(2, 400, s >= 1 ? k : .2) },
    { title: 'Polipasto', sub: 'Un polipasto con 4 cuerdas sostiene 800 N. ¿Qué fuerza se hace y cuánta cuerda se jala para subir 1 m?',
      steps: [{ t: 'n = 4 cuerdas sostienen la carga.' }, { t: 'F = 800/4 = <b>200 N</b>.' }, { t: 'Cuerda: 4 · 1 m = <b>4 m</b>. Se ahorra fuerza, no trabajo: 200·4 = 800·1.' }], answer: 'F = 200 N; se jalan 4 m de cuerda.', draw: (s, k) => pulleys(4, 800, 1, s >= 2 ? .5 * k : 0) }
  ];
  reMode = K.modes([['palanca', 'Palancas'], ['poleas', 'Poleas'], ['ej', 'Ejercicios resueltos']], m => {
    mode = m;
    if (m === 'palanca') leverMode(); else if (m === 'poleas') pulleyMode(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => ex.draw(step, k)); }
  });
})();
