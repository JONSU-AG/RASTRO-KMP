/* Meiosis paso a paso: una replicación y dos divisiones. RASTRO (MIT).
 * Datos de la lección bio_t10_s03: sinapsis y bivalentes en cigonema, crossing over en paquinema, meiosis I separa homólogos
 * (reductiva, 2n a n), meiosis II separa hermanas (ecuacional); contenido 2n 4c, dos n 2c, cuatro n c; 2 elevado a n combinaciones.
 * Modelo 2n = 4: un par largo y un par corto; materno en azul y paterno en naranja. */
(() => {
  const K = RastroLab.init({ title: 'Meiosis', lead: 'Una sola copia del ADN y dos divisiones: de una célula 2n salen cuatro células n distintas.', aspect: .72 });
  const { P } = K;
  const C = n => P.color(n), TAU = Math.PI * 2;
  // Cromosomas: 0 largo materno, 1 largo paterno, 2 corto materno, 3 corto paterno.
  const CH = [{ L: 1.6, c: '--a', o: '--b' }, { L: 1.6, c: '--b', o: '--a' }, { L: 1.0, c: '--a', o: '--b' }, { L: 1.0, c: '--b', o: '--a' }];
  const ST = [
    { name: 'Interfase · G1', txt: 'Cada cromosoma tiene una sola cromátida. Hay dos pares de homólogos: uno heredado de la madre (azul) y otro del padre (naranja).', s: [1, '2n = 4', 1, '2c'] },
    { name: 'Interfase · S', txt: 'El ADN se copia una sola vez: cada cromosoma queda con dos cromátidas hermanas.', s: [1, '2n = 4', 2, '4c'] },
    { name: 'Profase I · cigonema', txt: 'Los homólogos se aparean (sinapsis) con el complejo sinaptonémico y forman bivalentes o tétradas: cuatro cromátidas por par.', s: [1, '2n = 4', 2, '4c'] },
    { name: 'Profase I · paquinema', txt: 'Crossing over: cromátidas no hermanas intercambian segmentos. Es la principal fuente de variabilidad; en diplonema se ven los quiasmas.', s: [1, '2n = 4', 2, '4c'] },
    { name: 'Metafase I', txt: 'Los bivalentes se ordenan en doble fila. Cada par se orienta al azar: aquí el par corto quedó al revés que el largo.', s: [1, '2n = 4', 2, '4c'] },
    { name: 'Anafase I', txt: 'Se separan los homólogos, no las hermanas: cada polo recibe cromosomas dobles. Es la división reductiva.', s: [1, '2n = 4', 2, '4c'] },
    { name: 'Telofase I', txt: 'Dos células haploides (n = 2) con cromosomas todavía dobles (2c). Sigue una intercinesis breve, sin fase S.', s: [2, 'n = 2', 2, '2c'] },
    { name: 'Metafase II', txt: 'En cada célula los cromosomas se ordenan en una sola fila, como en la mitosis.', s: [2, 'n = 2', 2, '2c'] },
    { name: 'Anafase II', txt: 'Ahora sí se separan las cromátidas hermanas: es la división ecuacional.', s: [2, 'n = 2', 1, '2c'] },
    { name: 'Telofase II', txt: 'Cuatro células haploides (n) con c cada una, todas distintas por el crossing over y la segregación independiente.', s: [4, 'n = 2', 1, 'c'] }
  ];
  const ND_TXT = 'No disyunción en meiosis I: el par largo no se separa. Dos gametos quedan con un cromosoma de más (n + 1) y dos con uno de menos (n − 1). Así se explica, por ejemplo, un cigoto XXY con dos X maternos distintos.';
  const N = ST.length;
  // Posición [x, y, giro] del centrómero de cada cromosoma en cada etapa.
  const scatter = [[-1.0, .7, 20], [1.0, .8, -30], [-.8, -1.1, 70], [.95, -.95, 10]];
  const KEY = [
    scatter, scatter,
    [[-1.45, .1, 0], [-.95, .1, 0], [1.15, .1, 0], [1.65, .1, 0]],
    [[-1.45, .1, 0], [-.95, .1, 0], [1.15, .1, 0], [1.65, .1, 0]],
    [[-.32, 1.3, 0], [.32, 1.3, 0], [.32, -1.25, 0], [-.32, -1.25, 0]],
    [[-3.0, 1.3, 0], [3.0, 1.3, 0], [3.0, -1.25, 0], [-3.0, -1.25, 0]],
    [[-3.6, .8, 12], [2.8, .8, -12], [3.6, -1.0, 10], [-2.8, -1.0, -10]],
    [[-3.2, 1.05, 0], [3.2, 1.05, 0], [3.2, -1.15, 0], [-3.2, -1.15, 0]],
    [[-3.2, 1.05, 0], [3.2, 1.05, 0], [3.2, -1.15, 0], [-3.2, -1.15, 0]],
    [[-5.0, .2, 0], [1.6, .2, 0], [5.0, -.3, 0], [-1.6, -.3, 0]]
  ];
  // Variante con no disyunción del par largo en meiosis I: el cromosoma 1 viaja con el 0.
  const ND1 = { 5: [-3.0, .0, 0], 6: [-3.2, -.05, 0], 7: [-3.2, -.5, 0], 8: [-3.2, -.5, 0], 9: [-1.6, .2, 0] };
  const NDY = { 4: null, 7: { 0: [-3.2, 1.4, 0], 3: [-3.2, -1.95, 0] }, 8: { 0: [-3.2, 1.4, 0], 3: [-3.2, -1.95, 0] } };
  const CELLS = i => i <= 5 ? [[0, 0, 4.15], [0, 0, 4.15], [0, 0, 4.15], [0, 0, 4.15]]
    : i <= 8 ? [[-3.2, 0, 2.6], [-3.2, 0, 2.6], [3.2, 0, 2.6], [3.2, 0, 2.6]]
      : [[-5.0, 0, 1.55], [-1.6, 0, 1.55], [1.6, 0, 1.55], [5.0, 0, 1.55]];
  const st = { i: 0, k: 1, nd: false, auto: false };
  const lerp = (a, b, k) => a + (b - a) * k;

  function keyOf(i, c) {
    if (st.nd && c === 1 && ND1[i]) return ND1[i];
    if (st.nd && NDY[i] && NDY[i][c]) return NDY[i][c];
    return KEY[i][c];
  }
  /** Dónde está cada cromátida (0 o 1) del cromosoma c en la etapa i. */
  function chromatid(i, c, s) {
    const [x, y, r] = keyOf(i, c), dup = i >= 1 || (i === 0 && false);
    let gap = i <= 1 ? .22 : i <= 3 ? .2 : .26, dx = 0;
    if (i === 8) dx = (s ? 1 : -1) * 1.35;          // anafase II: las hermanas van a polos opuestos
    if (i === 9) {                                  // telofase II: cada hermana en una célula distinta
      const left = x < 0, base = c === 1 && st.nd ? -3.2 : keyOf(8, c)[0];
      const cellX = (left ? (s ? -1.6 : -5.0) : (s ? 5.0 : 1.6));
      const order = st.nd && left ? { 0: -.45, 1: 0, 3: .45 }[c] : (c < 2 ? -.33 : .33);
      return { x: cellX + order, y: c < 2 ? .25 : -.35, r: 0, alpha: 1, base };
    }
    const off = dup ? (s ? 1 : -1) * gap / 2 : 0, R = r * Math.PI / 180;
    return { x: x + Math.cos(R) * off + dx, y: y - Math.sin(R) * off, r, alpha: i === 0 && s ? 0 : 1 };
  }
  function rod(x, y, rot, ch, swapped, alpha, width) {
    const g = P.g, R = rot * Math.PI / 180, dx = Math.sin(R), dy = Math.cos(R), L = ch.L;
    const pt = f => [P.sx(x + dx * L * (f - .5)), P.sy(y + dy * L * (f - .5))];
    g.save(); g.globalAlpha = alpha; g.lineCap = 'round'; g.lineWidth = width;
    const cut = .62; // el segmento final (punta superior) es el que se intercambia en el crossing over
    g.strokeStyle = C(ch.c); g.beginPath(); g.moveTo(...pt(0)); g.lineTo(...pt(swapped ? cut : 1)); g.stroke();
    if (swapped) { g.globalAlpha = alpha * Math.min(1, swapped); g.strokeStyle = C(ch.o); g.beginPath(); g.moveTo(...pt(cut)); g.lineTo(...pt(1)); g.stroke(); }
    g.restore();
  }
  function frame(i, k) {
    const j = Math.max(0, i - 1), u = P.unit(), g = P.g;
    // células
    const A = CELLS(j), B = CELLS(i), seen = new Set();
    g.save(); g.lineWidth = 3; g.strokeStyle = C('--fg'); g.fillStyle = C('--surface');
    for (let q = 0; q < 4; q++) {
      const x = lerp(A[q][0], B[q][0], k), y = lerp(A[q][1], B[q][1], k), r = lerp(A[q][2], B[q][2], k), key = x.toFixed(2) + r.toFixed(2);
      if (seen.has(key)) continue; seen.add(key); g.beginPath(); g.arc(P.sx(x), P.sy(y), r * u, 0, TAU); g.fill(); g.stroke();
    }
    g.restore();
    // envoltura nuclear en interfase
    if (i <= 1 || (i === 2 && k < 1)) { g.save(); g.globalAlpha = i === 2 ? 1 - k : 1; g.setLineDash([6, 5]); g.lineWidth = 2; g.strokeStyle = C('--muted'); g.beginPath(); g.arc(P.sx(0), P.sy(0), 2.3 * u, 0, TAU); g.stroke(); g.restore(); }
    // huso
    const spindle = (poles, targets) => { g.save(); g.globalAlpha = .5; g.strokeStyle = C('--muted'); g.lineWidth = 1.4;
      for (const [px, tx] of poles) { P.dot([px, 0], 5, C('--p'), false); for (const t of targets) if ((t[0] < tx) === (px < tx)) { g.beginPath(); g.moveTo(P.sx(px), P.sy(0)); g.lineTo(P.sx(t[0]), P.sy(t[1])); g.stroke(); } }
      g.restore(); };
    const cen = q => { const a = keyOf(j, q), b = keyOf(i, q); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
    if (i === 4 || i === 5) spindle([[-3.9, 0], [3.9, 0]], [0, 1, 2, 3].map(cen).map(p => [p[0] + (p[0] < 0 ? -.13 : .13), p[1]]));
    if (i === 7 || i === 8) for (const cx of [-3.2, 3.2]) spindle([[cx - 2.0, cx], [cx + 2.0, cx]], [0, 1, 2, 3].map(cen).filter(p => Math.abs(p[0] - cx) < 2.4).flatMap(p => [[p[0] - .13, p[1]], [p[0] + .13, p[1]]]));
    // cromátidas
    const width = i <= 1 ? 6 : 10;
    const swap = (c, s) => (c === 0 && s === 1) || (c === 1 && s === 0) ? (i > 3 ? 1 : i === 3 ? k : 0) : 0;
    for (let c = 0; c < 4; c++) for (let s = 0; s < 2; s++) {
      const a = chromatid(j, c, s), b = chromatid(i, c, s);
      rod(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.r, b.r, k), CH[c], swap(c, s), lerp(a.alpha, b.alpha, k), width);
    }
    // centrómeros (unen a las hermanas mientras siguen juntas)
    if (i >= 1 && i <= 7) for (let c = 0; c < 4; c++) { const p = cen(c); P.dot(p, width * .55, C('--fg'), false); }
    // quiasma
    if (i === 3) { const p = [-1.2, .1 + .28 * 1.6 * .62 - .4]; P.tagPx('crossing over', P.sx(-1.2), P.sy(1.85), C('--p'), 13); }
    if (i === 4) { g.save(); g.setLineDash([5, 6]); g.strokeStyle = C('--muted'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(P.sx(0), P.sy(2.9)); g.lineTo(P.sx(0), P.sy(-2.9)); g.stroke(); g.restore(); P.tagPx('doble fila', P.sx(0), P.sy(3.25), C('--muted'), 12); }
    if (i === 9) [-5.0, -1.6, 1.6, 5.0].forEach((x, q) => P.tagPx(st.nd ? (q < 2 ? 'n + 1' : 'n − 1') : 'n', P.sx(x), P.sy(-2.05), st.nd ? '#e53935' : C('--r'), 13));
    P.tagPx(ST[i].name, P.sx(0), P.sy(4.55), C('--accent'), 15);
  }
  function info() {
    const s = ST[st.i].s, nd = st.nd && st.i >= 5;
    K.setExplain(`<h2>${st.i + 1}. ${ST[st.i].name}</h2><div class="row">${ST[st.i].txt}</div>${nd ? `<div class="row b">${ND_TXT}</div>` : ''}`);
    K.setStats([['Células', String(s[0])], ['Cromosomas por célula', nd && st.i >= 6 ? 'n + 1 y n − 1' : s[1]], ['Cromátidas por cromosoma', String(s[2])], ['ADN por célula', s[3]]]);
  }
  function go(i) { st.i = Math.max(0, Math.min(N - 1, i)); st.k = 0; info(); K.loop(dt => { st.k = Math.min(1, st.k + dt / .9); if (st.k >= 1 && st.auto && st.i < N - 1) { st.i++; st.k = 0; info(); } else if (st.k >= 1) st.auto = false; return st.k < 1 || st.auto; }); }
  function sim() {
    K.lead = 'Avanza etapa por etapa o reprodúcelo todo. Fíjate en qué se separa en cada anafase.';
    K.buttons([['Anterior', () => { st.auto = false; go(st.i - 1); }], ['Siguiente', () => { st.auto = false; go(st.i + 1); }, true], ['Reproducir todo', () => { st.auto = true; go(0); }]]);
    K.buttons([['Meiosis normal', () => { st.nd = false; go(st.i); }], ['No disyunción en meiosis I', () => { st.nd = true; go(Math.max(st.i, 4)); }]]);
    K.draw = () => { P.view(-7, 7, -4.4, 4.9); frame(st.i, K.ease(st.k)); };
    info(); go(st.i);
  }
  // ---------- ejercicios resueltos ----------
  const EX = [
    { title: 'Anafase I con 2n = 20', sub: 'Una célula 2n = 20 está en anafase I. ¿Qué recibe cada polo?', at: [4, 5, 5],
      steps: [{ t: 'En metafase I hay 10 bivalentes en doble fila.' }, { t: 'En anafase I se separan los <b>homólogos</b>; las hermanas siguen unidas.' }, { t: 'Cada polo recibe <b>10 cromosomas dobles</b> (no 20 simples).' }], answer: '10 cromosomas de dos cromátidas en cada polo.' },
    { title: 'Contenido de ADN', sub: 'Si una célula germinal tiene 2n y 4c tras la fase S, ¿cuánto ADN tienen las células al final de cada división?', at: [1, 6, 9],
      steps: [{ t: 'Tras la fase S: una célula 2n con <b>4c</b>.' }, { t: 'Tras la meiosis I: dos células n con <b>2c</b> (cromosomas aún dobles).' }, { t: 'Tras la meiosis II: cuatro células n con <b>c</b>.' }], answer: '2n 4c → dos n 2c → cuatro n c.' },
    { title: 'Combinaciones en el ser humano', sub: '¿Cuántos gametos distintos puede formar una persona solo por segregación independiente (n = 23)?', at: [4, 4, 5],
      steps: [{ t: 'Cada par de homólogos se orienta al azar en metafase I: 2 posibilidades por par.' }, { t: 'Con n pares independientes: 2 elevado a n combinaciones.' }, { t: '2 elevado a 23 = 8 388 608: <b>unos 8 millones</b>, sin contar el crossing over.' }], answer: 'Unos 8 millones (2 elevado a 23).' },
    { title: 'Feto XXY', sub: 'Un feto XXY tiene dos X maternos distintos. ¿En qué división de la madre falló la separación?', at: [4, 5, 9], nd: 1,
      steps: [{ t: 'Los dos X maternos distintos son <b>homólogos</b>, no hermanas.' }, { t: 'Los homólogos se separan en la meiosis I: allí no se separaron (no disyunción).' }, { t: 'El óvulo quedó con dos X (n + 1); al unirse a un espermatozoide con Y se forma un cigoto XXY.' }], answer: 'No disyunción de homólogos en la meiosis I materna.' }
  ];
  function drawEx(Pl, ex, step, k) { st.nd = !!ex.nd; st.i = ex.at[step]; const prev = step ? ex.at[step - 1] : ex.at[0];
    P.view(-7, 7, -4.4, 4.9); if (prev === st.i) frame(st.i, 1); else { st.i = ex.at[step]; frame(st.i, prev === st.i - 1 ? k : 1); } }
  K.modes([['sim', 'Recorrer la meiosis'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') { st.nd = false; st.i = 0; sim(); } else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
