/* Herencia y cuadro de Punnett: los gametos se separan, se combinan y se cuentan. RASTRO (MIT).
 * Datos de las lecciones bio_t11_s01 a bio_t11_s03: Aa por Aa da 1 : 2 : 1 y 3 : 1; AaBb por AaBb da 9 : 3 : 3 : 1;
 * cruce de prueba 1 : 1; Mirabilis roja por blanca da rosa y F2 1 : 2 : 1; IAi por IBi da 25 % de cada grupo;
 * XDY por XDXd da 25 % hija sana, 25 % hija portadora, 25 % hijo sano y 25 % hijo daltónico. */
(() => {
  const K = RastroLab.init({ title: 'Herencia y cuadro de Punnett', lead: 'Elige los padres: sus alelos se separan en los gametos (primera ley de Mendel) y se combinan en el cuadro.', aspect: 1.12 });
  const { P, fmt } = K;
  const C = n => n.startsWith('#') ? n : P.color(n);
  const PAL = ['--a', '--b', '--r', '--p', '#c9a227'];
  // ---------- tipos de cruce ----------
  const split2 = g => g.match(/I[AB]|i|X[Dd]|Y|[A-Za-z]/g);           // alelos de un gen
  const TYPES = {
    mono: { name: 'Monohíbrido', mom: ['AA', 'Aa', 'aa'], dad: ['AA', 'Aa', 'aa'], def: ['Aa', 'Aa'],
      gam: g => split2(g), join: (a, b) => sortPair(a, b),
      phen: g => g.includes('A') ? 'Amarilla (A_)' : 'Verde (aa)', order: ['Amarilla (A_)', 'Verde (aa)'], colors: ['#d9a400', '#3a9d4f'],
      note: 'A (amarilla) domina sobre a (verde): basta un A para que la semilla sea amarilla.' },
    di: { name: 'Dihíbrido', mom: ['AABB', 'AaBb', 'aabb', 'AaBB'], dad: ['AABB', 'AaBb', 'aabb', 'AaBB'], def: ['AaBb', 'AaBb'],
      gam: g => { const [a1, a2, b1, b2] = g.split(''); return [a1 + b1, a1 + b2, a2 + b1, a2 + b2]; },
      join: (x, y) => sortPair(x[0], y[0]) + sortPair(x[1], y[1]),
      phen: g => (g.includes('A') ? 'Amarilla' : 'Verde') + ' y ' + (g.includes('B') ? 'lisa' : 'rugosa'),
      order: ['Amarilla y lisa', 'Amarilla y rugosa', 'Verde y lisa', 'Verde y rugosa'], colors: ['#d9a400', '#9a7a1c', '#3a9d4f', '#24603a'],
      note: 'Genes no ligados: cada par se separa con independencia del otro (segunda ley de Mendel).' },
    inc: { name: 'Dominancia incompleta', mom: ['RR', 'Rr', 'rr'], dad: ['RR', 'Rr', 'rr'], def: ['Rr', 'Rr'],
      gam: g => split2(g), join: (a, b) => sortPair(a, b),
      phen: g => g === 'RR' ? 'Roja (RR)' : g === 'rr' ? 'Blanca (rr)' : 'Rosa (Rr)', order: ['Roja (RR)', 'Rosa (Rr)', 'Blanca (rr)'], colors: ['#d64545', '#e98fb4', '#e9e6dc'],
      note: 'Mirabilis jalapa: el heterocigoto tiene un fenotipo intermedio nuevo (rosa), por eso la F2 es 1 : 2 : 1.' },
    abo: { name: 'Grupos ABO', mom: ['IAIA', 'IAi', 'IBIB', 'IBi', 'IAIB', 'ii'], dad: ['IAIA', 'IAi', 'IBIB', 'IBi', 'IAIB', 'ii'], def: ['IAi', 'IBi'],
      gam: g => split2(g), join: (a, b) => sortPair(a, b),
      phen: g => g.includes('IA') && g.includes('IB') ? 'Grupo AB' : g.includes('IA') ? 'Grupo A' : g.includes('IB') ? 'Grupo B' : 'Grupo O',
      order: ['Grupo A', 'Grupo B', 'Grupo AB', 'Grupo O'],
      note: 'IA e IB son codominantes (en el AB se ven los dos antígenos) y ambos dominan sobre i.' },
    x: { name: 'Ligada al X', mom: ['XDXD', 'XDXd', 'XdXd'], dad: ['XDY', 'XdY'], def: ['XDXd', 'XDY'],
      gam: g => split2(g), join: (a, b) => a === 'Y' || b === 'Y' ? (a === 'Y' ? b + a : a + b) : sortPair(a, b),
      phen: g => g.includes('Y') ? (g.includes('XD') ? 'Hijo sano' : 'Hijo daltónico') : g === 'XDXD' ? 'Hija sana' : g === 'XdXd' ? 'Hija daltónica' : 'Hija portadora',
      order: ['Hija sana', 'Hija portadora', 'Hija daltónica', 'Hijo sano', 'Hijo daltónico'], colors: ['#3a9d4f', '--p', '#d64545', '--a', '#e0651a'],
      note: 'El varón es hemicigoto: su único X viene de la madre, por eso expresa el alelo recesivo d.' }
  };
  const rank = a => ({ IA: 0, IB: 1, i: 2, XD: 0, Xd: 1, Y: 2 })[a] ?? (a === a.toUpperCase() ? 0 : 1) + (a.toLowerCase().charCodeAt(0) - 97) * 2;
  function sortPair(a, b) { return rank(a) <= rank(b) ? a + b : b + a; }
  const light = c => { const m = /^#([0-9a-f]{6})$/i.exec(c.trim()); if (!m) return false; const v = parseInt(m[1], 16); return ((v >> 16) * .299 + (v >> 8 & 255) * .587 + (v & 255) * .114) > 160; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a, frac = (n, d) => { const g = gcd(n, d); return d / g === 1 ? '1' : `${n / g}/${d / g}`; };

  function cross(type, mom, dad) {
    const T = TYPES[type], gm = T.gam(mom), gd = T.gam(dad), cells = [];
    gm.forEach((a, r) => gd.forEach((b, c) => { const g = T.join(a, b); cells.push({ r, c, g, ph: T.phen(g) }); }));
    const count = (key) => { const m = new Map(); for (const x of cells) m.set(x[key], (m.get(x[key]) || 0) + 1); return m; };
    const phen = count('ph'), geno = count('g');
    const ph = T.order.filter(p => phen.has(p)).map(p => ({ p, n: phen.get(p), color: (T.colors || PAL)[T.order.indexOf(p) % PAL.length] }));
    return { T, gm, gd, cells, ph, geno, total: cells.length };
  }

  // ---------- dibujo ----------
  function text(s, x, y, color, size, weight = 700, align = 'center') {
    const g = P.g; g.save(); g.font = `${weight} ${size}px system-ui, sans-serif`; g.fillStyle = C(color); g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore();
  }
  function draw(R, mom, dad, k) {
    P.view(0, 10, -2.6, 12.2);
    const g = P.g, u = P.unit(), n = R.gm.length, m = R.gd.length, gx0 = 2.4, gy1 = 8.9, size = 7.0, cw = size / m, chh = size / n;
    const kG = Math.min(1, k / .3), kC = Math.max(0, Math.min(1, (k - .3) / .55)), kR = Math.max(0, (k - .85) / .15);
    // padres
    const parent = (x, who, geno, color) => { text(who, P.sx(x), P.sy(11.75), '--muted', 13, 600); P.tagPx(geno, P.sx(x), P.sy(11.05), C(color), 18); };
    parent(2.6, 'Madre', mom, '--b'); parent(7.4, 'Padre', dad, '--a');
    text('×', P.sx(5), P.sy(11.05), '--muted', 20);
    // gametos: salen de cada padre y se colocan en el borde del cuadro
    const gamete = (s, from, to, color) => {
      const x = from[0] + (to[0] - from[0]) * kG, y = from[1] + (to[1] - from[1]) * kG, r = Math.min(cw, chh, 1.6) * .36 * u;
      g.save(); g.globalAlpha = Math.min(1, kG * 2); g.beginPath(); g.arc(P.sx(x), P.sy(y), r, 0, Math.PI * 2); g.fillStyle = C('--surface'); g.fill(); g.lineWidth = 2.5; g.strokeStyle = C(color); g.stroke(); g.restore();
      text(s, P.sx(x), P.sy(y), color, Math.max(11, Math.min(16, r * .7)));
    };
    R.gd.forEach((s, c) => gamete(s, [7.4, 10.6], [gx0 + cw * (c + .5), gy1 + .55], '--a'));
    R.gm.forEach((s, r) => gamete(s, [2.6, 10.6], [gx0 - .75, gy1 - chh * (r + .5)], '--b'));
    // cuadro
    g.save(); g.strokeStyle = C('--line'); g.lineWidth = 1.5;
    for (let i = 0; i <= m; i++) { g.beginPath(); g.moveTo(P.sx(gx0 + cw * i), P.sy(gy1)); g.lineTo(P.sx(gx0 + cw * i), P.sy(gy1 - size)); g.stroke(); }
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(P.sx(gx0), P.sy(gy1 - chh * i)); g.lineTo(P.sx(gx0 + size), P.sy(gy1 - chh * i)); g.stroke(); }
    g.restore();
    const shown = Math.floor(kC * R.cells.length + 1e-6);
    R.cells.forEach((cell, i) => {
      if (i >= shown) return;
      const ph = R.ph.find(p => p.p === cell.ph), x = P.sx(gx0 + cw * cell.c), y = P.sy(gy1 - chh * cell.r);
      g.save(); g.globalAlpha = .3; g.fillStyle = C(ph.color); g.fillRect(x + 2, y + 2, cw * u - 4, chh * u - 4); g.restore();
      text(cell.g, x + cw * u / 2, y + chh * u / 2, '--fg', Math.max(10, Math.min(18, cw * u * .22)));
    });
    // resultado: barra de fenotipos
    if (kR > 0) {
      const y = -.6, h = .8; let x = .3; const W = 9.4;
      for (const p of R.ph) {
        const w = W * p.n / R.total * kR;
        g.save(); g.fillStyle = C(p.color); g.globalAlpha = .85; g.fillRect(P.sx(x), P.sy(y + h / 2), w * u, h * u); g.restore();
        if (w > .5) text(frac(p.n, R.total), P.sx(x + w / 2), P.sy(y), light(C(p.color)) ? '#1a1a1a' : '#fff', 13);
        x += w;
      }
      text('Fenotipos de la descendencia', P.sx(5), P.sy(.55), '--muted', 12, 600);
      // leyenda
      let lx = .3; const ly = -1.75;
      for (const p of R.ph) { g.save(); g.fillStyle = C(p.color); g.fillRect(P.sx(lx), P.sy(ly) - 6, 12, 12); g.restore(); text(p.p, P.sx(lx) + 16, P.sy(ly), '--fg', 11, 600, 'left');
        g.save(); g.font = '600 11px system-ui'; lx += (g.measureText(p.p).width + 34) / u; g.restore(); if (lx > 8.6) lx = 8.6; }
    }
  }
  function explain(R, title) {
    const genos = [...R.geno.entries()].map(([gt, c]) => `${gt}: ${frac(c, R.total)}`).join(' · ');
    const phen = R.ph.map(p => `<span style="color:${C(p.color)};font-weight:700">${p.p}</span>: ${frac(p.n, R.total)} (${fmt(100 * p.n / R.total, 1)} %)`).join('<br>');
    K.setExplain(`<h2>${title}</h2><div class="row eq">${genos}</div><div class="row">${phen}</div><div class="tip">${R.T.note}</div>`);
  }

  // ---------- modo interactivo ----------
  const st = { type: 'mono', mom: 'Aa', dad: 'Aa', k: 0 };
  function sim() {
    K.lead = 'Elige el tipo de cruce y los genotipos de los padres. Mira cómo se forman los gametos y se llena el cuadro.';
    const build = () => {
      const old = document.getElementById('controls'); old.innerHTML = '';
      K.buttons(Object.entries(TYPES).map(([id, T]) => [T.name, () => { st.type = id; [st.mom, st.dad] = T.def; build(); play(); }, id === st.type]));
      const T = TYPES[st.type];
      const row = (label, list, key) => { const r = K.buttons(list.map(gt => [gt, () => { st[key] = gt; build(); play(); }, st[key] === gt])); const l = K.el('b', '', label); l.style.alignSelf = 'center'; l.style.minWidth = '56px'; r.prepend(l); };
      row('Madre', T.mom, 'mom'); row('Padre', T.dad, 'dad');
      K.buttons([['Repetir animación', play]]);
    };
    const play = () => { const R = cross(st.type, st.mom, st.dad); explain(R, `${TYPES[st.type].name}: ${st.mom} × ${st.dad}`); K.setStats([['Combinaciones', String(R.total)], ['Genotipos distintos', String(R.geno.size)], ['Fenotipos distintos', String(R.ph.length)]]);
      st.k = K.REDUCE ? 1 : 0; K.loop(dt => { st.k = Math.min(1, st.k + dt / 2.6); return st.k < 1; }); };
    K.draw = () => draw(cross(st.type, st.mom, st.dad), st.mom, st.dad, st.k);
    build(); play();
  }

  // ---------- ejercicios resueltos ----------
  const EX = [
    { title: 'F2 monohíbrida', sub: 'Se cruzan dos arvejas Aa. Si nacen 1600 plantas, ¿cuántas serán verdes (aa)?', type: 'mono', mom: 'Aa', dad: 'Aa',
      steps: [{ t: 'Cada padre forma dos gametos: A y a, en igual proporción.' }, { t: 'El cuadro da 1 AA : 2 Aa : 1 aa, es decir 3 amarillas : 1 verde.' }, { t: 'Verdes = un cuarto de 1600 = <b>400</b>.' }], answer: '400 plantas verdes.' },
    { title: 'Cruce de prueba', sub: 'Una planta amarilla se cruza con una verde (aa) y salen mitad amarillas y mitad verdes. ¿Cuál es su genotipo?', type: 'mono', mom: 'Aa', dad: 'aa',
      steps: [{ t: 'La verde (aa) solo aporta gametos a.' }, { t: 'Si la amarilla fuera AA, todos los hijos serían amarillos.' }, { t: 'La proporción 1 : 1 indica que es <b>Aa</b>.' }], answer: 'Aa (heterocigota).' },
    { title: 'Dihíbrido 9 : 3 : 3 : 1', sub: 'AaBb por AaBb, genes no ligados. ¿Qué fracción será doble recesiva (aabb)?', type: 'di', mom: 'AaBb', dad: 'AaBb',
      steps: [{ t: 'Cada padre forma cuatro gametos: AB, Ab, aB y ab.' }, { t: 'El cuadro tiene 16 casillas: 9 : 3 : 3 : 1.' }, { t: 'Regla del producto: un cuarto (aa) por un cuarto (bb) = <b>1/16</b>.' }], answer: '1/16 de la descendencia.' },
    { title: 'Grupos sanguíneos', sub: 'Padre IBi y madre IAi. ¿Qué grupos pueden tener sus hijos?', type: 'abo', mom: 'IAi', dad: 'IBi',
      steps: [{ t: 'La madre forma IA e i; el padre, IB e i.' }, { t: 'Se combinan en IAIB, IAi, IBi e ii.' }, { t: '<b>25 % de cada grupo</b>: AB, A, B y O.' }], answer: '25 % A, 25 % B, 25 % AB y 25 % O.' },
    { title: 'Daltonismo', sub: 'Padre de visión normal (XDY) y madre portadora (XDXd). ¿Qué esperan?', type: 'x', mom: 'XDXd', dad: 'XDY',
      steps: [{ t: 'La madre forma XD y Xd; el padre, XD e Y.' }, { t: 'Las hijas reciben el XD del padre: ninguna es daltónica.' }, { t: 'Hijos varones: <b>mitad sanos y mitad daltónicos</b>; hijas: mitad sanas y mitad portadoras.' }], answer: '25 % hija sana, 25 % hija portadora, 25 % hijo sano y 25 % hijo daltónico.' }
  ];
  function drawEx(Pl, ex, step, k) {
    const R = cross(ex.type, ex.mom, ex.dad), base = [0, .3, .85][step], span = [.3, .55, .15][step];
    draw(R, ex.mom, ex.dad, base + span * k);
    if (step === 2 && k > .99 && !ex.shown) { ex.shown = 1; }
  }
  K.modes([['sim', 'Hacer cruces'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') sim(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
