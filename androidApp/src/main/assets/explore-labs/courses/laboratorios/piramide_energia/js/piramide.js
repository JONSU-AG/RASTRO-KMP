/* Pirámide de energía: la energía sube un nivel y en cada salto se pierde el 90 % como calor. RASTRO (MIT).
 * Datos de la lección bio_t13_s01: diezmo de 10 por ciento por nivel, 90 por ciento perdido en respiración y calor;
 * puna con ichu 50000, camélidos 5000 y puma 500; pasto 10000, conejo 1000, zorro 100 y cóndor 10; lago 80000 hasta 80;
 * límite de cuatro a cinco eslabones; la pirámide de energía nunca se invierte. */
(() => {
  const K = RastroLab.init({ title: 'Pirámide de energía', lead: 'La energía entra por los productores y sube por la cadena; en cada salto solo pasa el 10 %.', aspect: .95 });
  const { P, fmt } = K;
  const C = n => n.startsWith('#') ? n : P.color(n);
  const CHAINS = {
    puna: { name: 'Puna de Imata', E0: 50000, levels: ['Ichu', 'Camélidos', 'Puma'] },
    pradera: { name: 'Pradera', E0: 10000, levels: ['Pasto', 'Conejo', 'Zorro', 'Cóndor'] },
    lago: { name: 'Lago altoandino', E0: 80000, levels: ['Macrófitas', 'Zooplancton', 'Peces pequeños', 'Trucha'] }
  };
  const ROLE = ['Productor', 'Consumidor primario', 'Consumidor secundario', 'Consumidor terciario', 'Cuaternario'];
  const COL = ['#3a9d4f', '#d9a400', '#e0651a', '#c0392b', '#8e44ad'];
  const st = { chain: 'pradera', E0: 10000, extra: false, parts: [], acc: 0, sent: [], heat: [], t: 0 };
  const levelsOf = () => { const L = CHAINS[st.chain].levels.slice(); if (st.extra) L.push('Quinto eslabón'); return L; };
  const energy = i => st.E0 / 10 ** i;
  const num = v => v >= 1 && Number.isInteger(Math.round(v * 1e6) / 1e6) ? Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : fmt(v, 4);

  // ---------- geometría ----------
  const G = { x0: 2.0, x1: 7.6, y0: .6, h: 1.55 };
  const barW = (i, n) => (G.x1 - G.x0) * (1 - i / (n + .4)); // escalones visibles (el ancho no está a escala)
  const barY = i => G.y0 + i * G.h;
  function pyramid(n, k = 1, highlight = -1) {
    const g = P.g, u = P.unit(), cx = (G.x0 + G.x1) / 2, L = levelsOf();
    for (let i = 0; i < n; i++) {
      const w = barW(i, n), y = barY(i), shown = Math.min(1, Math.max(0, k * n - i));
      if (shown <= 0) continue;
      g.save(); g.globalAlpha = (highlight < 0 || highlight === i ? .9 : .35) * shown; g.fillStyle = COL[i];
      g.fillRect(P.sx(cx - w / 2), P.sy(y + G.h * .9), w * u, G.h * .9 * u); g.restore();
      P.tagPx(L[i], P.sx(cx), P.sy(y + G.h * .62), C('--fg'), 14);
      P.tagPx(ROLE[i], P.sx(cx), P.sy(y + G.h * .26), C('--muted'), 11);
      // energía del nivel, a la derecha
      P.tagPx(num(energy(i)), P.sx(G.x1 + 1.3), P.sy(y + G.h * .45), C(COL[i]), 15);
      // flecha de paso al nivel siguiente y de pérdida de calor
      if (i < n - 1 && shown >= 1) {
        P.arrow([G.x1 + .1, y + G.h * .62], [G.x1 + .1, y + G.h * 1.35], C('--fg'), { width: 2.5, label: '' });
        P.tagPx('10 %', P.sx(G.x1 + .1) + 24, P.sy(y + G.h * 1.05), C('--fg'), 11);
        P.arrow([cx - w / 2 + .2, y + G.h * .62], [cx - w / 2 - .9, y + G.h * .9], '#e53935', { width: 2, label: '' });
        P.tagPx('90 % calor', P.sx(cx - w / 2 - .9), P.sy(y + G.h * 1.08), '#e53935', 10);
      }
    }
    P.tagPx('Energía', P.sx(G.x1 + 1.3), P.sy(barY(n) + .15), C('--muted'), 12);
    P.tagPx('Luz solar', P.sx(G.x0 + .9), P.sy(G.y0 - .3), '#d9a400', 12);
  }
  // Partículas: de cada diez que llegan a un nivel, una sube y nueve se van como calor.
  function update(dt, n) {
    st.acc += dt * 22;
    while (st.acc >= 1) { st.acc--; st.parts.push({ lv: 0, x: (Math.random() - .5) * barW(0, n) * .8, y: barY(0) + .1, v: .9 + Math.random() * .5 }); }
    const cx = (G.x0 + G.x1) / 2;
    for (const p of st.parts) {
      if (p.heat) { p.x -= dt * 1.6; p.y += dt * .5; p.a -= dt * .9; continue; }
      p.y += dt * p.v;
      const top = barY(p.lv) + G.h * .85;
      if (p.y >= top) {
        st.sent[p.lv] = (st.sent[p.lv] || 0) + 1;
        if (p.lv < n - 1 && st.sent[p.lv] % 10 === 0) { p.lv++; p.x *= barW(p.lv, n) / barW(p.lv - 1, n); }
        else { p.heat = 1; p.a = 1; p.x = Math.min(p.x, -barW(p.lv, n) / 2 + .3); p.y = top - .2; }
      }
    }
    st.parts = st.parts.filter(p => !p.heat || p.a > 0).slice(-400);
  }
  function particles() {
    const g = P.g, cx = (G.x0 + G.x1) / 2;
    for (const p of st.parts) { g.save(); g.globalAlpha = p.heat ? Math.max(0, p.a) : 1; g.fillStyle = p.heat ? '#e53935' : '#ffd84d';
      g.beginPath(); g.arc(P.sx(cx + p.x), P.sy(p.y), p.heat ? 3 : 4, 0, Math.PI * 2); g.fill(); g.restore(); }
  }
  function info() {
    const L = levelsOf(), n = L.length, top = energy(n - 1);
    K.setExplain(`<h2>${CHAINS[st.chain].name}${st.extra ? ' con un quinto eslabón' : ''}</h2>
      <div class="row eq">${L.map((l, i) => `${l}: ${num(energy(i))}`).join(' → ')}</div>
      <div class="row">Cada nivel recibe el 10 % del anterior; el 90 % se pierde en respiración y calor (segunda ley de la termodinámica).</div>
      <div class="tip">${st.extra ? `Al quinto eslabón solo llega el ${fmt(100 / 10 ** (n - 1), 4)} % de la energía inicial: por eso las cadenas tienen de cuatro a cinco eslabones como máximo.` : 'Las cifras van a la derecha; el ancho de las barras no está a escala para que se vean todos los niveles.'}</div>`);
    K.setStats([['Productores', num(st.E0)], ['Último nivel', num(top)], ['Llega arriba', fmt(100 / 10 ** (n - 1), 4) + ' %']]);
  }
  function sim() {
    K.lead = 'Cambia la cadena o la energía de los productores. Cada punto amarillo es energía; los rojos se pierden como calor.';
    const reset = () => { st.parts = []; st.sent = []; st.acc = 0; info(); K.redraw(); };
    K.buttons(Object.entries(CHAINS).map(([id, c]) => [c.name, () => { st.chain = id; st.E0 = c.E0; sl.set(st.E0); reset(); }]));
    const sl = K.slider('Energía de los productores', { min: 1000, max: 100000, step: 1000, value: st.E0, d: 0 }, v => { st.E0 = v; info(); });
    K.buttons([['Agregar o quitar un eslabón', () => { st.extra = !st.extra; reset(); }]]);
    K.draw = () => { const n = levelsOf().length; P.view(0, 10, 0, .9 + n * G.h + .7); pyramid(n); particles(); };
    info(); K.loop(dt => { update(dt, levelsOf().length); return true; });
  }
  // ---------- ejercicios resueltos ----------
  const EX = [
    { title: 'Puna de Imata', sub: 'El ichu fija 50 000 unidades de energía. ¿Cuánta llega al puma, que come camélidos?', chain: 'puna', E0: 50000,
      steps: [{ t: 'Cuenta niveles desde el productor: ichu (1), camélidos (2), puma (3).' }, { t: 'Camélidos: 10 % de 50 000 = 5 000.' }, { t: 'Puma: 10 % de 5 000 = <b>500</b>.' }], answer: '500 unidades.' },
    { title: 'Pradera de cuatro niveles', sub: 'El pasto fija 10 000 unidades. ¿Cuánta energía llega al cóndor (consumidor terciario)?', chain: 'pradera', E0: 10000,
      steps: [{ t: 'Pasto 10 000 → conejo 1 000.' }, { t: 'Conejo 1 000 → zorro 100.' }, { t: 'Zorro 100 → cóndor <b>10</b>: 10 000 dividido entre 10 elevado a 3.' }], answer: '10 unidades.' },
    { title: 'Cálculo inverso', sub: 'Un consumidor terciario necesita 20 unidades. ¿Cuánta energía deben fijar los productores?', chain: 'pradera', E0: 20000,
      steps: [{ t: 'Del productor al terciario hay tres saltos.' }, { t: 'Cada salto divide entre 10; al revés, multiplica por 10.' }, { t: '20 × 10 × 10 × 10 = <b>20 000</b>.' }], answer: '20 000 unidades.' },
    { title: '¿Se puede invertir?', sub: '¿Por qué la pirámide de energía nunca se invierte, aunque la de biomasa marina sí?', chain: 'lago', E0: 80000,
      steps: [{ t: 'En cada nivel los organismos respiran y liberan calor.' }, { t: 'Esa energía no vuelve: la energía fluye, no circula.' }, { t: 'Cada nivel tiene <b>siempre menos energía</b> que el anterior (segunda ley de la termodinámica).' }], answer: 'Porque la energía se pierde como calor en cada nivel; la biomasa o el número pueden invertirse, la energía no.' }
  ];
  function drawEx(Pl, ex, step, k) {
    st.chain = ex.chain; st.E0 = ex.E0; st.extra = false;
    const n = levelsOf().length, cnt = [2, Math.min(3, n), n], prev = step ? cnt[step - 1] : 1;
    P.view(0, 10, 0, .9 + n * G.h + .7); pyramid(n, (prev + (cnt[step] - prev) * k) / n);
  }
  K.modes([['sim', 'Ver el flujo de energía'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') { st.chain = 'pradera'; st.E0 = 10000; sim(); } else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.stop(); K.worked(EX, drawEx); }
  });
})();
