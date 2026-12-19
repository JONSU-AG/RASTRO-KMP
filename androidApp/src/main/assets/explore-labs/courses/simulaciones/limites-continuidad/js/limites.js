/* Límites y continuidad paso a paso: acercarse por la izquierda y por la derecha. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Límites y continuidad', lead: 'El límite es el valor al que se acerca f(x) cuando x se acerca a a, aunque f(a) no exista.', aspect: .9 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const CASES = {
    hueco: { name: 'Hueco (discontinuidad evitable)', eq: 'f(x) = (x² − 4)/(x − 2)', a: 2, f: x => Math.abs(x - 2) < 1e-9 ? NaN : (x * x - 4) / (x - 2), L: 4, R: 4, fa: null,
      text: 'Por ambos lados f(x) se acerca a 4, pero f(2) no existe (0/0). Se factoriza: (x − 2)(x + 2)/(x − 2) = x + 2 → límite 4.', view: [-2, 6, -1, 8] },
    salto: { name: 'Salto (límites laterales distintos)', eq: 'f(x) = x + 1 si x < 1; f(x) = x + 3 si x ≥ 1', a: 1, f: x => x < 1 ? x + 1 : x + 3, L: 2, R: 4, fa: 4,
      text: 'Por la izquierda se acerca a 2 y por la derecha a 4: como son distintos, el límite no existe.', view: [-3, 5, -2, 8] },
    asintota: { name: 'Asíntota vertical', eq: 'f(x) = 1/(x − 1)', a: 1, f: x => 1 / (x - 1), L: -Infinity, R: Infinity, fa: null,
      text: 'Cerca de 1 los valores crecen sin límite: por la derecha → +∞ y por la izquierda → −∞. x = 1 es asíntota vertical.', view: [-3, 5, -6, 6] },
    continua: { name: 'Función continua', eq: 'f(x) = x²/2', a: 2, f: x => x * x / 2, L: 2, R: 2, fa: 2,
      text: 'Límite izquierdo = límite derecho = f(2) = 2: la función es continua en x = 2 (se dibuja sin levantar el lápiz).', view: [-2, 5, -1, 7] }
  };
  let cur = 'hueco', h = 1;
  function setup(id) {
    cur = id; const c = CASES[id]; h = 1;
    K.lead = 'Acerca x al punto a con el deslizador: los puntos azul (izquierda) y naranja (derecha) muestran a qué valor se aproxima f(x).';
    K.slider('Distancia a a (h)', { min: .02, max: 1.5, step: .02, value: h, d: 2 }, v => { h = v; info(); K.redraw(); });
    K.buttons([['Acercar solo', () => { h = 1.5; K.loop(dt => { h = Math.max(.02, h - dt * .6); info(); return h > .02; }); }, true]]);
    K.draw = () => {
      const [x0, x1, y0, y1] = c.view; P.view(x0, x1, y0, y1); P.grid({ step: 1 });
      if (id === 'salto') { P.plot(c.f, C('--fg'), { from: x0, to: c.a - 1e-6, width: 3.5 }); P.plot(c.f, C('--fg'), { from: c.a, to: x1, width: 3.5 }); P.hole([c.a, c.L], C('--fg')); P.dot([c.a, c.R], 6, C('--fg'), false); }
      else P.plot(c.f, C('--fg'), { width: 3.5 });
      if (id === 'hueco') P.hole([2, 4], C('--fg'));
      if (id === 'asintota') { P.line([[1, y0], [1, y1]], C('--p'), { dashed: true, width: 2 }); P.line([[x0, 0], [x1, 0]], C('--p'), { dashed: true, width: 1.5, alpha: .4 }); }
      P.line([[c.a, y0], [c.a, y1]], C('--muted'), { dashed: true, width: 1.5, alpha: .6 }); P.tag('a = ' + fmt(c.a), [c.a, y0], C('--muted'), 0, -14);
      for (const [s, col] of [[-1, C('--a')], [1, C('--b')]]) { const x = c.a + s * h, y = c.f(x); if (isFinite(y) && y > y0 - 5 && y < y1 + 5) { P.line([[x, 0], [x, y]], col, { dashed: true, width: 2 }); P.dot([x, y], 8, col); } }
      P.tagPx(c.eq, P.W / 2, 18, C('--fg'));
    };
    info();
  }
  function info() {
    const c = CASES[cur], vals = [-1, 1].map(s => c.f(c.a + s * h)), L = v => v === Infinity ? '+∞' : v === -Infinity ? '−∞' : fmt(v);
    const ok = c.L === c.R && isFinite(c.L);
    K.setExplain(`<h2>${c.name}</h2>
      <div class="row eq">${c.eq}</div>
      <div class="row eq"><span class="a">x = ${fmt(c.a - h, 3)}</span> → f(x) = ${fmt(vals[0], 3)} &nbsp; <span class="b">x = ${fmt(c.a + h, 3)}</span> → f(x) = ${fmt(vals[1], 3)}</div>
      <div class="row eq">lím x→${fmt(c.a)}⁻ = ${L(c.L)} &nbsp; lím x→${fmt(c.a)}⁺ = ${L(c.R)}</div>
      <div class="row">${ok ? `<b class="r">El límite existe y vale ${fmt(c.L)}.</b>` : '<b class="p">El límite no existe.</b>'} ${c.fa === null ? `f(${fmt(c.a)}) no está definida.` : `f(${fmt(c.a)}) = ${fmt(c.fa)}.`}</div>
      <div class="tip">${c.text}</div>`);
    K.setStats([['h', fmt(h, 2)], ['f(a − h)', fmt(vals[0], 3)], ['f(a + h)', fmt(vals[1], 3)]]);
  }
  const EX = [
    { title: 'Indeterminación 0/0', sub: 'Calcula lím x→3 de (x² − 9)/(x − 3).',
      steps: [{ t: 'Reemplazar x = 3 da 0/0: es una <b>indeterminación</b>, hay que simplificar.' }, { t: 'Factoriza: x² − 9 = (x − 3)(x + 3).' }, { t: 'Simplifica (x − 3): queda x + 3, válido para x ≠ 3.' }, { t: 'Reemplaza: 3 + 3 = <b>6</b>. La gráfica es una recta con un hueco en (3; 6).' }],
      answer: 'El límite es 6.', draw: (s, k) => { P.view(-1, 6, -1, 10); P.grid({ step: 1 }); P.plot(x => Math.abs(x - 3) < 1e-9 ? NaN : (x * x - 9) / (x - 3), C('--fg'), { from: -1, to: -1 + 7 * (s >= 3 ? k : 1), width: 3.5 }); if (s >= 3) { P.hole([3, 6], C('--r')); P.tag('(3; 6)', [3, 6], C('--r'), 38, 0); } } },
    { title: 'Límite al infinito', sub: 'Calcula lím x→∞ de (3x² + 1)/(x² − 2).',
      steps: [{ t: 'Divide todo entre la mayor potencia, x²: (3 + 1/x²)/(1 − 2/x²).' }, { t: 'Cuando x → ∞, 1/x² → 0 y 2/x² → 0.' }, { t: 'Queda 3/1 = <b>3</b>: la gráfica se acerca a la asíntota horizontal y = 3.' }],
      answer: 'El límite es 3.', draw: (s, k) => { P.view(-1, 12, -2, 8); P.grid({ step: 1, every: 2 }); P.plot(x => (3 * x * x + 1) / (x * x - 2), C('--fg'), { from: 1.6, to: 12, width: 3.5 }); if (s >= 2) { P.line([[-1, 3], [-1 + 13 * k, 3]], C('--r'), { dashed: true, width: 2.5 }); P.tag('y = 3', [10, 3], C('--r'), 0, -16); } } },
    { title: '¿Es continua?', sub: 'f(x) = 2x − 1 si x < 2 y f(x) = x + 1 si x ≥ 2. ¿Es continua en x = 2?',
      steps: [{ t: 'Límite por la izquierda: 2·2 − 1 = <b>3</b>.' }, { t: 'Límite por la derecha: 2 + 1 = <b>3</b>.' }, { t: 'f(2) = 2 + 1 = 3. Los tres coinciden: <b>sí es continua</b> en x = 2.' }],
      answer: 'Sí: los límites laterales y f(2) valen 3.', draw: (s, k) => { P.view(-1, 5, -2, 6); P.grid({ step: 1 }); P.plot(x => 2 * x - 1, C('--a'), { from: -1, to: 2, width: 4 }); if (s >= 1) P.plot(x => x + 1, C('--b'), { from: 2, to: 2 + 3 * (s === 1 ? k : 1), width: 4 }); if (s >= 2) { P.dot([2, 3], 8, C('--r')); P.tag('(2; 3)', [2, 3], C('--r'), -38, 0); } } }
  ];
  K.modes([['hueco', 'Hueco'], ['salto', 'Salto'], ['asintota', 'Asíntota'], ['continua', 'Continua'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => ex.draw(step, k)); } else setup(m);
  });
})();
