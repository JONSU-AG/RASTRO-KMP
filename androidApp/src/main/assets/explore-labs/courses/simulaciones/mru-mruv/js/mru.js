/* MRU y MRUV paso a paso: autos en una pista y su gráfica posición-tiempo. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'MRU y MRUV', lead: 'MRU: la velocidad no cambia. MRUV: la velocidad cambia lo mismo cada segundo (aceleración constante).', aspect: .9 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const pos = (c, t) => c.x0 + c.v0 * t + c.a * t * t / 2, vel = (c, t) => c.v0 + c.a * t;
  const nice = m => { const p = 10 ** Math.floor(Math.log10(m || 1)), f = m / p; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * p; };
  // Pista arriba (en píxeles) y gráfica x–t abajo
  function scene(cars, t, T, graph = 'x', marks = []) {
    let lo = 0, hi = 10;
    for (const c of cars) for (let i = 0; i <= 40; i++) { const v = graph === 'x' ? pos(c, T * i / 40) : vel(c, T * i / 40); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const span = hi - lo, top = hi + span * .08;
    P.view(-T * .08, T * 1.06, lo - span * .1, top + span * (graph === 'x' ? .34 : .04), { equal: false, pad: 22 });
    P.grid({ step: nice(T / 6), stepY: nice(span / 5), xLabel: 't (s)', yLabel: graph === 'x' ? 'x (m)' : 'v (m/s)', top });
    cars.forEach(c => { const pts = []; for (let i = 0; i <= 80; i++) { const u = T * i / 80; pts.push([u, graph === 'x' ? pos(c, u) : vel(c, u)]); } P.line(pts, c.color, { width: 2, alpha: .35 }); P.line(pts.filter(p => p[0] <= t + 1e-9), c.color, { width: 4 }); P.dot([t, graph === 'x' ? pos(c, t) : vel(c, t)], 6, c.color); });
    P.line([[t, lo - span * .1], [t, top]], C('--muted'), { width: 1.5, dashed: true });
    for (const m of marks) m();
    if (graph !== 'x') return;
    // Pista
    const g = P.g, W = P.W, y = 34, x0 = 30, x1 = W - 30, map = x => x0 + (x - lo) / (span || 1) * (x1 - x0);
    g.fillStyle = '#5d6d7e'; g.fillRect(x0 - 10, y - 16, x1 - x0 + 20, 32); g.strokeStyle = '#fff'; g.setLineDash([12, 10]); g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke(); g.setLineDash([]);
    if (graph === 'x') cars.forEach((c, i) => { const px = map(pos(c, t)), py = y + (i ? 7 : -7); g.fillStyle = c.color; g.beginPath(); g.roundRect ? g.roundRect(px - 15, py - 7, 30, 14, 5) : g.rect(px - 15, py - 7, 30, 14); g.fill(); const v = vel(c, t); g.fillStyle = '#fff'; g.font = '700 11px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c.name, px, py); });
    g.fillStyle = C('--muted'); g.font = '12px system-ui'; g.textAlign = 'left'; g.fillText(fmt(lo, 0) + ' m', x0 - 8, y + 30); g.textAlign = 'right'; g.fillText(fmt(hi, 0) + ' m', x1 + 8, y + 30);
  }

  // ---------- simular ----------
  const st = { A: { name: 'A', x0: 0, v0: 10, a: 0 }, B: { name: 'B', x0: 150, v0: -5, a: 0 }, useB: true, t: 0, T: 12, graph: 'x' };
  function simulate() {
    K.lead = 'Ajusta la velocidad y la aceleración. Mira cómo la gráfica x–t es una recta (MRU) o una parábola (MRUV).';
    const sync = () => { info(); K.redraw(); };
    K.slider('Velocidad inicial de A', { min: -20, max: 30, step: 1, value: st.A.v0, unit: 'm/s', d: 0 }, v => { st.A.v0 = v; sync(); });
    K.slider('Aceleración de A', { min: -5, max: 5, step: .5, value: st.A.a, unit: 'm/s²', d: 1 }, v => { st.A.a = v; sync(); });
    K.slider('Posición inicial de B', { min: 0, max: 300, step: 10, value: st.B.x0, unit: 'm', d: 0 }, v => { st.B.x0 = v; sync(); });
    K.slider('Velocidad de B (MRU)', { min: -20, max: 20, step: 1, value: st.B.v0, unit: 'm/s', d: 0 }, v => { st.B.v0 = v; sync(); });
    const time = K.slider('Tiempo', { min: 0, max: st.T, step: .1, value: 0, unit: 's', d: 1 }, v => { st.t = v; sync(); });
    K.buttons([['Reproducir', () => { st.t = 0; K.loop(dt => { st.t = Math.min(st.T, st.t + dt * 2); time.set(st.t); info(); return st.t < st.T; }); }, true], ['Gráfica x–t', () => { st.graph = 'x'; K.redraw(); }], ['Gráfica v–t', () => { st.graph = 'v'; K.redraw(); }], ['Con / sin auto B', () => { st.useB = !st.useB; sync(); }]]);
    K.draw = () => { const cars = [{ ...st.A, color: C('--a') }]; if (st.useB) cars.push({ ...st.B, color: C('--b') }); scene(cars, st.t, st.T, st.graph, encounterMark()); };
    info();
  }
  function encounter() {
    const A = st.A, B = st.B, a = A.a / 2, b = A.v0 - B.v0, c = A.x0 - B.x0;
    let ts = []; if (Math.abs(a) < 1e-9) { if (Math.abs(b) > 1e-9) ts = [-c / b]; } else { const D = b * b - 4 * a * c; if (D >= 0) ts = [(-b - Math.sqrt(D)) / (2 * a), (-b + Math.sqrt(D)) / (2 * a)]; }
    return ts.filter(t => t > 0).sort((x, y) => x - y)[0];
  }
  const encounterMark = () => { const te = st.useB ? encounter() : undefined; return te !== undefined && te <= st.T && st.graph === 'x' ? [() => { P.dot([te, pos(st.A, te)], 8, C('--r')); P.tag('encuentro', [te, pos(st.A, te)], C('--r'), 0, -20); }] : []; };
  function info() {
    const A = st.A, t = st.t, te = st.useB ? encounter() : undefined;
    K.setExplain(`<h2>${A.a === 0 ? 'Auto A: MRU' : 'Auto A: MRUV'}</h2>
      <div class="row eq">x = x₀ + v₀·t ${A.a ? '+ a·t²/2' : ''} = ${fmt(A.x0)} + ${fmt(A.v0)}·${fmt(t, 1)}${A.a ? ` + ${fmt(A.a)}·${fmt(t, 1)}²/2` : ''} = <b>${fmt(pos(A, t), 1)} m</b></div>
      <div class="row eq">v = v₀ ${A.a ? '+ a·t' : ''} = <b>${fmt(vel(A, t), 1)} m/s</b></div>
      ${st.useB ? `<div class="row">Auto B (MRU): x = ${fmt(st.B.x0)} ${st.B.v0 < 0 ? '−' : '+'} ${fmt(Math.abs(st.B.v0))}·t. ${te !== undefined ? `Se encuentran en <b>t = ${fmt(te)} s</b>, en x = ${fmt(pos(A, te), 1)} m.` : 'No se encuentran.'}</div>` : ''}
      <div class="tip">En la gráfica x–t la pendiente es la velocidad. En la gráfica v–t la pendiente es la aceleración y el área bajo la recta es el desplazamiento.</div>`);
    K.setStats([['t', fmt(t, 1) + ' s'], ['x de A', fmt(pos(A, t), 1) + ' m'], ['v de A', fmt(vel(A, t), 1) + ' m/s']]);
  }

  // ---------- ejercicios ----------
  const car = (name, x0, v0, a, color) => ({ name, x0, v0, a, color });
  const EX = [
    { title: 'MRU con km/h', sub: 'Un auto va a 72 km/h constantes. ¿Qué distancia recorre en 5 s?', T: 6,
      steps: [
        { t: 'Convierte: 72 km/h × 5/18 = <b>20 m/s</b>.', tt: 0 },
        { t: 'En MRU: d = v·t = 20 · 5.', tt: 5 },
        { t: 'd = <b>100 m</b>. En la gráfica x–t es una recta de pendiente 20.', tt: 5, mark: 1 }
      ], answer: 'd = 100 m.', cars: () => [car('A', 0, 20, 0, C('--a'))], marks: [() => { P.dot([5, 100], 8, C('--r')); P.tag('(5 s; 100 m)', [5, 100], C('--r'), 0, -20); }] },
    { title: 'Tiempo de encuentro', sub: 'A sale de x = 0 a 10 m/s y B de x = 150 m a 5 m/s hacia A. ¿Cuándo y dónde se encuentran?', T: 12,
      steps: [
        { t: 'Van en sentidos opuestos: se acercan a 10 + 5 = <b>15 m/s</b>.', tt: 0 },
        { t: 't encuentro = distancia / suma de rapideces = 150 / 15 = <b>10 s</b>.', tt: 10 },
        { t: 'Posición: x = 10 · 10 = <b>100 m</b> (B recorrió 50 m). Es el cruce de las rectas.', tt: 10, mark: 1 }
      ], answer: 'A los 10 s, en x = 100 m.', cars: () => [car('A', 0, 10, 0, C('--a')), car('B', 150, -5, 0, C('--b'))], marks: [() => { P.dot([10, 100], 8, C('--r')); P.tag('encuentro', [10, 100], C('--r'), 0, -20); }] },
    { title: 'Frenado', sub: 'Un auto a 20 m/s frena y se detiene en 4 s. Halla la aceleración y la distancia de frenado.', T: 4, graph: 'v',
      steps: [
        { t: 'a = (v − v₀) / t = (0 − 20) / 4 = <b>−5 m/s²</b> (desacelera).', tt: 0 },
        { t: 'En la gráfica v–t la recta baja de 20 a 0 en 4 s.', tt: 4 },
        { t: 'd = área del triángulo = 20 · 4 / 2 = <b>40 m</b>. También: d = (v₀ + v)/2 · t.', tt: 4, mark: 1 }
      ], answer: 'a = −5 m/s² y d = 40 m.', cars: () => [car('A', 0, 20, -5, C('--a'))], marks: [() => P.line([[0, 0], [0, 20], [4, 0]], C('--r'), { close: true, fill: 'rgba(29,154,91,.25)', width: 2 })] },
    { title: 'Números de Galileo', sub: 'Parte del reposo con a = 2 m/s². ¿Cuánto recorre en 5 s y en cada segundo?', T: 5,
      steps: [
        { t: 'd = a·t²/2 = 2 · 25 / 2 = <b>25 m</b>.', tt: 5 },
        { t: 'Cada segundo recorre: 1, 3, 5, 7, 9 m (números impares × a/2).', tt: 5, mark: 1 },
        { t: 'Comprueba: 1 + 3 + 5 + 7 + 9 = 25 m.', tt: 5, mark: 1 }
      ], answer: 'd = 25 m; por segundo 1, 3, 5, 7 y 9 m.', cars: () => [car('A', 0, 0, 2, C('--a'))], marks: [() => { for (let s = 1; s <= 5; s++) { P.dot([s, s * s], 5, C('--r')); P.tag(String(2 * s - 1) + ' m', [s - .5, (s * s + (s - 1) ** 2) / 2], C('--r'), -16, 0); } }] }
  ];
  function drawEx(Pl, ex, step, k) {
    const s = ex.steps[step], prev = step ? ex.steps[step - 1].tt : 0, t = prev + (s.tt - prev) * k;
    scene(ex.cars(), t, ex.T, ex.graph || 'x', s.mark ? ex.marks : []);
  }
  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') simulate();
    else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
