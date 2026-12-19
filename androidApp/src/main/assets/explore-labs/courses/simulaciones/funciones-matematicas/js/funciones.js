/* Funciones paso a paso: lineal, cuadrática, exponencial, logarítmica y seno. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Funciones', lead: 'Una función asigna a cada x un único valor f(x). Mueve los coeficientes y mira qué cambia en la gráfica.', aspect: .9 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const sub = v => fmt(v).replace(/[0-9,]/g, c => c === ',' ? '.' : '₀₁₂₃₄₅₆₇₈₉'[c]);
  const sg = v => (v < 0 ? '− ' : '+ ') + fmt(Math.abs(v));
  const FAM = {
    lineal: { name: 'Lineal', params: [['m', 'Pendiente m', -4, 4, .5, 2], ['b', 'Ordenada b', -6, 6, .5, 1]],
      f: (p, x) => p.m * x + p.b, eq: p => `f(x) = ${fmt(p.m)}x ${sg(p.b)}`,
      facts: p => [`Pendiente m = ${fmt(p.m)}: por cada 1 que avanza x, y ${p.m >= 0 ? 'sube' : 'baja'} ${fmt(Math.abs(p.m))}.`, `Corta al eje y en (0; ${fmt(p.b)}).`, p.m ? `Corta al eje x en x = −b/m = ${fmt(-p.b / p.m)}.` : 'Es una recta horizontal: no corta al eje x (salvo b = 0).', 'Dominio y rango: todos los reales' + (p.m ? '.' : ' (rango: solo b).')],
      marks: p => { P.dot([0, p.b], 7, C('--b')); if (p.m) P.dot([-p.b / p.m, 0], 7, C('--r')); P.line([[0, p.b], [1, p.b], [1, p.b + p.m]], C('--p'), { dashed: true, width: 2 }); P.tag('m', [1, p.b + p.m / 2], C('--p'), 14, 0); } },
    cuad: { name: 'Cuadrática', params: [['a', 'a', -3, 3, .5, 1], ['b', 'b', -6, 6, .5, -4], ['c', 'c', -6, 6, .5, 3]],
      f: (p, x) => p.a * x * x + p.b * x + p.c, eq: p => `f(x) = ${fmt(p.a)}x² ${sg(p.b)}x ${sg(p.c)}`,
      facts: p => { if (!p.a) return ['Con a = 0 deja de ser cuadrática: es una recta.']; const h = -p.b / (2 * p.a), k = p.c - p.b * p.b / (4 * p.a), D = p.b * p.b - 4 * p.a * p.c;
        return [`Se abre hacia ${p.a > 0 ? 'arriba (mínimo)' : 'abajo (máximo)'} porque a ${p.a > 0 ? '> 0' : '< 0'}.`, `Vértice: x = −b/(2a) = ${fmt(h)}, y = ${fmt(k)} → V(${fmt(h)}; ${fmt(k)}).`, `Discriminante Δ = b² − 4ac = ${fmt(D)}: ${D > 0 ? `dos raíces, x = ${fmt((-p.b - Math.sqrt(D)) / (2 * p.a))} y x = ${fmt((-p.b + Math.sqrt(D)) / (2 * p.a))}` : D === 0 ? 'una raíz doble' : 'no corta al eje x'}.`, `Rango: y ${p.a > 0 ? '≥' : '≤'} ${fmt(k)}.`]; },
      marks: p => { if (!p.a) return; const h = -p.b / (2 * p.a), k = p.c - p.b * p.b / (4 * p.a), D = p.b * p.b - 4 * p.a * p.c; P.line([[h, -50], [h, 50]], C('--p'), { dashed: true, width: 1.5 }); P.dot([h, k], 7, C('--p')); P.tag('V', [h, k], C('--p'), 0, p.a > 0 ? 18 : -18); if (D >= 0) for (const s of [-1, 1]) P.dot([(-p.b + s * Math.sqrt(D)) / (2 * p.a), 0], 7, C('--r')); P.dot([0, p.c], 6, C('--b')); } },
    expo: { name: 'Exponencial', params: [['a', 'Base a', .25, 4, .25, 2], ['k', 'Coeficiente k', -3, 3, .5, 1]],
      f: (p, x) => p.k * Math.pow(p.a, x), eq: p => `f(x) = ${fmt(p.k)}·${fmt(p.a)}ˣ`,
      facts: p => [p.a === 1 ? 'Con base 1 es constante.' : `Base ${p.a > 1 ? '> 1: crece' : 'entre 0 y 1: decrece'} cada vez más rápido.`, `Pasa por (0; ${fmt(p.k)}) porque a⁰ = 1.`, 'Asíntota horizontal: y = 0 (nunca la toca).', `Rango: y ${p.k > 0 ? '> 0' : '< 0'}.`],
      marks: p => { P.line([[-50, 0], [50, 0]], C('--p'), { dashed: true, width: 2 }); P.dot([0, p.k], 7, C('--b')); P.dot([1, p.k * p.a], 6, C('--r')); } },
    log: { name: 'Logarítmica', params: [['a', 'Base a', 1.5, 10, .5, 2]],
      f: (p, x) => x > 0 ? Math.log(x) / Math.log(p.a) : NaN, eq: p => `f(x) = log${sub(p.a)} x`,
      facts: p => ['Es la inversa de la exponencial de la misma base: reflejo respecto de y = x.', 'Pasa por (1; 0) y por (a; 1).', 'Dominio: x > 0. Asíntota vertical: x = 0.', `log${sub(p.a)} ${fmt(p.a ** 3)} = 3 porque ${fmt(p.a)}³ = ${fmt(p.a ** 3)}.`],
      marks: p => { P.plot(x => Math.pow(p.a, x), C('--muted'), { width: 2, dashed: true }); P.plot(x => x, C('--line'), { width: 1.5, dashed: true }); P.dot([1, 0], 7, C('--r')); P.dot([p.a, 1], 7, C('--b')); P.line([[0, -50], [0, 50]], C('--p'), { dashed: true, width: 2 }); } },
    seno: { name: 'Seno', params: [['A', 'Amplitud A', .5, 4, .5, 2], ['B', 'Frecuencia B', .5, 3, .5, 1]],
      f: (p, x) => p.A * Math.sin(p.B * x), eq: p => `f(x) = ${fmt(p.A)}·sen(${fmt(p.B)}x)`,
      facts: p => [`Amplitud ${fmt(p.A)}: oscila entre −${fmt(p.A)} y ${fmt(p.A)}.`, `Periodo T = 2π/B = ${fmt(2 * Math.PI / p.B)}.`, 'Corta al eje x en x = kπ/B.', `Rango: [−${fmt(p.A)}; ${fmt(p.A)}].`],
      marks: p => { const T = 2 * Math.PI / p.B; P.line([[0, p.A + .5], [T, p.A + .5]], C('--p'), { width: 2 }); P.tag('T = ' + fmt(T), [T / 2, p.A + .5], C('--p'), 0, -14); for (const s of [1, -1]) P.line([[-50, s * p.A], [50, s * p.A]], C('--line'), { dashed: true, width: 1.5 }); } }
  };
  let fam = 'lineal', par = {}, x0 = 1;
  function setup(id) {
    fam = id; const F = FAM[id]; par = {}; F.params.forEach(([k, , , , , v]) => par[k] = v);
    K.lead = 'Mueve los coeficientes. El punto naranja muestra f(x) para el valor de x que elijas.';
    F.params.forEach(([k, label, min, max, step, value]) => K.slider(label, { min, max, step, value, d: 2 }, v => { par[k] = v; info(); K.redraw(); }));
    K.slider('Valor de x', { min: -6, max: 6, step: .5, value: x0, d: 1 }, v => { x0 = v; info(); K.redraw(); });
    K.draw = () => {
      P.view(-7, 7, -7, 7); P.grid({ step: 1, every: 2 });
      F.marks(par); P.plot(x => F.f(par, x), C('--a'), { width: 4 });
      const y = F.f(par, x0); if (isFinite(y)) { P.line([[x0, 0], [x0, y], [0, y]], C('--accent'), { dashed: true, width: 2 }); P.dot([x0, y], 9, C('--accent')); }
      P.tagPx(F.eq(par), P.W / 2, 18, C('--a'));
    };
    info();
  }
  function info() {
    const F = FAM[fam], y = F.f(par, x0);
    K.setExplain(`<h2>${F.name}: ${F.eq(par)}</h2>${F.facts(par).map(t => `<div class="row">• ${t}</div>`).join('')}
      <div class="row eq">f(${fmt(x0)}) = ${isFinite(y) ? fmt(y) : 'no existe'}</div>`);
  }
  const EX = [
    { title: 'Recta por dos puntos', sub: 'Halla la función lineal que pasa por (1; 3) y (3; 7).',
      steps: [{ t: 'Ubica los puntos (1; 3) y (3; 7).', s: 0 }, { t: 'Pendiente: m = (7 − 3)/(3 − 1) = 4/2 = <b>2</b>.', s: 1 }, { t: 'Reemplaza (1; 3) en y = 2x + b: 3 = 2 + b → <b>b = 1</b>.', s: 2 }, { t: 'f(x) = <b>2x + 1</b>.', s: 3 }],
      answer: 'f(x) = 2x + 1.', draw: (s, k) => { P.view(-2, 6, -2, 9); P.grid({ step: 1 }); P.dot([1, 3], 8, C('--b')); P.dot([3, 7], 8, C('--b')); P.tag('(1; 3)', [1, 3], C('--b'), -34, 0); P.tag('(3; 7)', [3, 7], C('--b'), -34, 0);
        if (s >= 1) { P.line([[1, 3], [3, 3], [3, 7]], C('--p'), { dashed: true, width: 2 }); P.tag('Δx = 2', [2, 3], C('--p'), 0, 16); P.tag('Δy = 4', [3, 5], C('--p'), 34, 0); }
        if (s >= 2) { P.dot([0, 1], 7, C('--r')); P.tag('b = 1', [0, 1], C('--r'), 30, 0); }
        if (s >= 3) P.plot(x => 2 * x + 1, C('--a'), { from: -2, to: -2 + 8 * k, width: 4 }); } },
    { title: 'Vértice y raíces', sub: 'Para f(x) = x² − 4x + 3 halla el vértice y las raíces.',
      steps: [{ t: 'a = 1, b = −4, c = 3. Como a > 0, se abre hacia arriba.' }, { t: 'Vértice: x = −b/(2a) = 4/2 = 2; f(2) = 4 − 8 + 3 = −1 → <b>V(2; −1)</b>.' }, { t: 'Raíces: x² − 4x + 3 = (x − 1)(x − 3) = 0 → <b>x = 1 y x = 3</b>.' }, { t: 'Corta al eje y en f(0) = 3.' }],
      answer: 'V(2; −1); raíces 1 y 3.', draw: (s, k) => { P.view(-2, 6, -2, 6); P.grid({ step: 1 }); P.plot(x => x * x - 4 * x + 3, C('--a'), { from: -2, to: -2 + 8 * (s ? 1 : k), width: 4 });
        if (s >= 1) { P.line([[2, -2], [2, 6]], C('--p'), { dashed: true, width: 1.5 }); P.dot([2, -1], 8, C('--p')); P.tag('V(2; −1)', [2, -1], C('--p'), 0, 18); }
        if (s >= 2) { P.dot([1, 0], 8, C('--r')); P.dot([3, 0], 8, C('--r')); } if (s >= 3) P.dot([0, 3], 8, C('--b')); } },
    { title: 'Exponencial y logaritmo', sub: 'Si f(x) = 2ˣ, calcula f(3) y log₂ 8. ¿Qué relación hay?',
      steps: [{ t: 'f(3) = 2³ = <b>8</b>: el punto (3; 8).' }, { t: 'log₂ 8 pregunta: ¿a qué exponente elevo 2 para obtener 8? → <b>3</b>.' }, { t: 'Son inversas: el punto (3; 8) de 2ˣ se refleja en (8; 3) de log₂ x, respecto de y = x.' }],
      answer: 'f(3) = 8 y log₂ 8 = 3.', draw: (s, k) => { P.view(-2, 9, -2, 9); P.grid({ step: 1 }); P.plot(x => 2 ** x, C('--a'), { width: 4 }); P.dot([3, 8], 8, C('--a')); P.tag('(3; 8)', [3, 8], C('--a'), 34, 0);
        if (s >= 1) { P.plot(x => x > 0 ? Math.log2(x) : NaN, C('--b'), { from: .01, to: .01 + 9 * k, width: 4 }); }
        if (s >= 2) { P.plot(x => x, C('--muted'), { dashed: true, width: 2 }); P.dot([8, 3], 8, C('--b')); P.tag('(8; 3)', [8, 3], C('--b'), 0, -18); P.line([[3, 8], [8, 3]], C('--p'), { dashed: true, width: 2 }); } } }
  ];
  K.modes([['lineal', 'Lineal'], ['cuad', 'Cuadrática'], ['expo', 'Exponencial'], ['log', 'Logarítmica'], ['seno', 'Seno'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => ex.draw(step, k)); } else setup(m);
  });
})();
