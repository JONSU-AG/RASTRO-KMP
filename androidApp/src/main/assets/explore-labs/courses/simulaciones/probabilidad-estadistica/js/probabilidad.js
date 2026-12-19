/* Probabilidad paso a paso: experimentos con monedas y dados y ejercicios de espacio muestral. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Probabilidad', lead: 'P(A) = casos favorables / casos posibles. Al repetir muchas veces, la frecuencia se acerca a la probabilidad.', aspect: .8 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const EXP = {
    moneda: { name: 'Una moneda', outcomes: ['Cara', 'Sello'], p: [1 / 2, 1 / 2], roll: () => Math.random() < .5 ? 0 : 1 },
    dado: { name: 'Un dado', outcomes: ['1', '2', '3', '4', '5', '6'], p: Array(6).fill(1 / 6), roll: () => Math.floor(Math.random() * 6) },
    suma: { name: 'Suma de dos dados', outcomes: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], p: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map(v => v / 36), roll: () => Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) }
  };
  const st = { kind: 'moneda', counts: [], n: 0, last: null, lastDice: null, spin: 0 };
  const reset = () => { st.counts = EXP[st.kind].outcomes.map(() => 0); st.n = 0; st.last = null; };
  function throwN(n) {
    const e = EXP[st.kind];
    for (let i = 0; i < n; i++) { let r; if (st.kind === 'suma') { const a = Math.floor(Math.random() * 6), b = Math.floor(Math.random() * 6); r = a + b; st.lastDice = [a + 1, b + 1]; } else r = e.roll(); st.counts[r]++; st.n++; st.last = r; }
    st.spin = 1; K.loop(dt => { st.spin = Math.max(0, st.spin - dt * 3); return st.spin > 0; }); info();
  }
  function die(cx, cy, s, v, rot = 0) {
    const g = P.g; g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = '#fff'; g.strokeStyle = C('--fg'); g.lineWidth = 2.5;
    g.beginPath(); g.roundRect ? g.roundRect(-s / 2, -s / 2, s, s, s * .18) : g.rect(-s / 2, -s / 2, s, s); g.fill(); g.stroke();
    const pips = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[v];
    g.fillStyle = C('--fg'); for (const [x, y] of pips) { g.beginPath(); g.arc(x * s * .27, y * s * .27, s * .08, 0, Math.PI * 2); g.fill(); } g.restore();
  }
  function coin(cx, cy, r, face, squash = 1) {
    const g = P.g; g.save(); g.translate(cx, cy); g.scale(1, squash); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = '#f6c453'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#b7791f'; g.stroke();
    g.fillStyle = '#7a4f0e'; g.font = `700 ${r * .55}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(face === 0 ? 'C' : 'S', 0, 2); g.restore();
  }
  function drawExp() {
    const e = EXP[st.kind], m = e.outcomes.length, maxP = Math.max(...e.p);
    const top = Math.max(maxP * 1.6, ...st.counts.map(c => st.n ? c / st.n * 1.15 : 0));
    P.view(-.8, m + .2, -top * .12, top * 1.55, { equal: false, pad: 18 });
    const g = P.g, W = P.W;
    // barras de frecuencia relativa
    for (let i = 0; i < m; i++) {
      const f = st.n ? st.counts[i] / st.n : 0, x = i + .5;
      P.rect([x, f / 2], .7, f, C('--a'), { alpha: .85 });
      P.line([[x - .42, e.p[i]], [x + .42, e.p[i]]], C('--b'), { width: 3, dashed: true });
      P.tagPx(e.outcomes[i], P.sx(x), P.sy(0) + 14, C('--fg'));
      if (st.n) P.tagPx(fmt(f * 100, 0) + '%', P.sx(x), P.sy(f) - 12, C('--a'), 12);
    }
    P.line([[0, 0], [m, 0]], C('--fg'), { width: 2 });
    P.tagPx('Barra azul: frecuencia obtenida · Línea naranja: probabilidad teórica', W / 2, 16, C('--muted'), 12);
    // último resultado en grande
    const cy = P.sy(top * 1.3), wob = Math.sin(st.spin * 20) * st.spin;
    if (st.last !== null) {
      if (st.kind === 'moneda') coin(W / 2, cy, 34, st.last, Math.abs(Math.cos(st.spin * 12)) * .8 + .2);
      else if (st.kind === 'dado') die(W / 2, cy, 56, st.last + 1, wob);
      else { die(W / 2 - 36, cy, 50, st.lastDice[0], wob); die(W / 2 + 36, cy, 50, st.lastDice[1], -wob); }
    } else P.tagPx('Toca «Lanzar»', W / 2, cy, C('--muted'));
  }
  function info() {
    const e = EXP[st.kind], best = st.kind === 'suma' ? 5 : 0, f = st.n ? st.counts[best] / st.n : 0;
    const fav = st.kind === 'suma' ? '6 de 36 combinaciones (1+6, 2+5, 3+4, 4+3, 5+2, 6+1)' : st.kind === 'dado' ? '1 de 6 caras' : '1 de 2 caras';
    K.setExplain(`<h2>${e.name}</h2>
      <div class="row eq">P(${e.outcomes[best]}) = ${fav} = ${fmt(e.p[best], 3)}</div>
      <div class="row">Frecuencia relativa obtenida: <b>${st.n ? fmt(f, 3) : '—'}</b> en ${st.n} lanzamientos.</div>
      <div class="tip">Con pocos lanzamientos la barra salta mucho; con cientos se acerca a la línea teórica (ley de los grandes números).${st.kind === 'suma' ? ' El 7 es la suma más probable porque tiene más combinaciones.' : ''}</div>`);
    K.setStats([['Lanzamientos', String(st.n)], ['Último', st.last === null ? '—' : e.outcomes[st.last]]]);
  }
  function experiment() {
    K.lead = 'Elige el experimento y lanza varias veces. Compara lo que sale con lo que dice la teoría.';
    K.buttons([['Una moneda', () => { st.kind = 'moneda'; reset(); info(); K.redraw(); }], ['Un dado', () => { st.kind = 'dado'; reset(); info(); K.redraw(); }], ['Dos dados (suma)', () => { st.kind = 'suma'; reset(); info(); K.redraw(); }]]);
    K.buttons([['Lanzar 1', () => throwN(1), true], ['Lanzar 10', () => throwN(10)], ['Lanzar 100', () => throwN(100)], ['Reiniciar', () => { reset(); info(); K.redraw(); }]]);
    reset(); K.draw = drawExp; info();
  }

  // ---------- ejercicios: cuadrícula del espacio muestral ----------
  function cells(rows, cols, label, fav, k, header) {
    P.view(0, cols + 1, 0, rows + 1.6, { pad: 16 });
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const on = fav(r, c), x = c + 1.5, y = rows - r - .5 + .3;
      P.rect([x, y], .92, .92, on ? C('--r') : C('--surface'), { alpha: on ? .25 + .6 * k : 1, stroke: C('--line') });
      P.tagPx(label(r, c), P.sx(x), P.sy(y), on ? C('--r') : C('--fg'), Math.max(11, Math.min(16, P.unit() * .32)));
    }
    if (header) { header.cols.forEach((h, c) => P.tagPx(h, P.sx(c + 1.5), P.sy(rows + .9), C('--a'))); header.rows.forEach((h, r) => P.tagPx(h, P.sx(.5), P.sy(rows - r - .2), C('--b'))); }
  }
  const EX = [
    { title: 'Dos monedas', sub: 'Se lanzan dos monedas. ¿Cuál es la probabilidad de obtener al menos una cara?',
      steps: [
        { t: 'Espacio muestral: CC, CS, SC, SS → <b>4 casos posibles</b>.', fav: () => false },
        { t: '«Al menos una cara»: CC, CS, SC → <b>3 casos favorables</b>.', fav: (r, c) => !(r === 1 && c === 1) },
        { t: 'P = 3/4 = <b>0,75</b>. Atajo: 1 − P(ninguna cara) = 1 − 1/4.', fav: (r, c) => !(r === 1 && c === 1) }
      ], answer: 'P = 3/4.', grid: [2, 2, (r, c) => ['C', 'S'][r] + ['C', 'S'][c], { cols: ['C', 'S'], rows: ['C', 'S'] }] },
    { title: 'Suma 7 con dos dados', sub: 'Se lanzan dos dados. ¿Probabilidad de que la suma sea 7?',
      steps: [
        { t: 'Cada dado tiene 6 caras: 6 × 6 = <b>36 casos posibles</b>.', fav: () => false },
        { t: 'Suma 7: (1;6), (2;5), (3;4), (4;3), (5;2), (6;1) → <b>6 casos</b> (la diagonal).', fav: (r, c) => r + c === 5 },
        { t: 'P = 6/36 = <b>1/6</b>.', fav: (r, c) => r + c === 5 }
      ], answer: 'P = 1/6.', grid: [6, 6, (r, c) => String(r + c + 2), { cols: ['1', '2', '3', '4', '5', '6'], rows: ['1', '2', '3', '4', '5', '6'] }] },
    { title: 'Bolas de una urna', sub: 'Una urna tiene 3 bolas rojas y 2 azules. Se sacan 2 sin devolverlas. ¿Probabilidad de que ambas sean rojas?',
      steps: [
        { t: 'Primera extracción: P(roja) = 3/5.', urn: [3, 2], pick: 1 },
        { t: 'Sin reposición quedan 2 rojas y 2 azules: P(roja) = 2/4.', urn: [2, 2], pick: 1 },
        { t: 'Sucesos seguidos: se multiplican. P = 3/5 · 2/4 = 6/20 = <b>3/10</b>.', urn: [1, 2], pick: 0 }
      ], answer: 'P = 3/10 = 0,3.' }
  ];
  function drawEx(Pl, ex, step, k) {
    const s = ex.steps[step];
    if (ex.grid) return cells(ex.grid[0], ex.grid[1], ex.grid[2], s.fav, k, ex.grid[3]);
    P.view(-3.2, 3.2, -2.6, 2.6);
    P.line([[-2.2, 1.6], [-2.2, -1.8], [2.2, -1.8], [2.2, 1.6]], C('--fg'), { width: 4 });
    const [red, blue] = s.urn, all = [...Array(red).fill('r'), ...Array(blue).fill('b')];
    all.forEach((c, i) => P.dot([-1.4 + (i % 4) * .9, -1.25 + Math.floor(i / 4) * .9], P.unit() * .38, c === 'r' ? '#e74c3c' : '#3498db'));
    if (s.pick) P.dot([0, 1.2 + k * .8], P.unit() * .38, '#e74c3c');
    P.tag(`rojas: ${red} · azules: ${blue}`, [0, -2.25], C('--fg'));
  }
  K.modes([['exp', 'Experimento'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'exp') experiment();
    else { K.lead = 'Cuenta casos favorables y posibles paso a paso.'; K.worked(EX, drawEx); }
  });
})();
