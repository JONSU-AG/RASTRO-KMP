/* Eutrofización de un lago: más nutrientes no dan más peces, sino anoxia. RASTRO (MIT).
 * Datos de la lección bio_t13_s04: nitratos y fosfatos de fertilizantes y detergentes; secuencia bloom, bloqueo de luz,
 * muerte algal, descomposición, anoxia y muerte de peces (Titicaca); efecto invernadero (CO2, metano, vapor de agua,
 * óxido nitroso), ozono (cloro de los CFC), lluvia ácida (SO2 y óxidos de nitrógeno, pH menor a 5,6);
 * parque nacional y santuarios de uso indirecto, reserva nacional de uso directo (Salinas y Aguada Blanca). */
(() => {
  const K = RastroLab.init({ title: 'Eutrofización de un lago', lead: 'Los fertilizantes y detergentes llevan nitratos y fosfatos al lago. Mira qué pasa día a día.', aspect: .85 });
  const { P, fmt } = K;
  const C = n => n.startsWith('#') ? n : P.color(n);
  const text = (s, x, y, color, size, w = 700, align = 'center') => { const g = P.g; g.save(); g.font = `${w} ${size}px system-ui, sans-serif`; g.fillStyle = C(color); g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
  const DAYS = 60;
  // Modelo ilustrativo (no cuantitativo): algas logísticas según nutrientes; las algas muertas consumen oxígeno al descomponerse.
  function series(N) {
    const out = []; let A = 4, D = 0;
    for (let d = 0; d <= DAYS; d++) {
      const O = Math.max(0, Math.min(100, 100 - 1.1 * D));
      out.push({ A, D, O, L: Math.max(5, 100 - .92 * A) });
      const r = .02 + .3 * N / 100;
      A += r * A * (1 - A / 100) - (A > 55 ? .05 * (A - 55) : 0);
      D += A > 55 ? .09 * (A - 55) : 0; D *= .995;
    }
    return out;
  }
  const STAGE = s => s.O < 20 ? ['Anoxia y mortandad de peces', 'Sin oxígeno, los peces mueren: más nutrientes no dieron más peces.']
    : s.D > 8 ? ['Descomposición', 'Las bacterias descomponen las algas muertas y gastan el oxígeno del agua.']
      : s.A > 55 ? ['Bloqueo de luz y muerte de algas', 'La capa verde no deja pasar la luz; las algas del fondo mueren.']
        : s.A > 25 ? ['Floración de algas (bloom)', 'Con tantos nutrientes las algas se multiplican en la superficie.']
          : ['Agua clara', 'Pocos nutrientes: algas en equilibrio, luz hasta el fondo y oxígeno para los peces.'];
  const st = { N: 70, day: 0, play: true };

  function lake(s, N, day) {
    const g = P.g, W = P.W, H = P.H, top = H * .14, bot = H * .58, x0 = 14, x1 = W - 14, w = x1 - x0;
    // agua
    const grd = g.createLinearGradient(0, top, 0, bot); grd.addColorStop(0, '#3f7fb0'); grd.addColorStop(1, s.O < 30 ? '#2b3a3a' : '#1f4f78');
    g.save(); g.fillStyle = grd; g.beginPath(); g.moveTo(x0, top); g.lineTo(x1, top); g.quadraticCurveTo(x1, bot, W / 2, bot); g.quadraticCurveTo(x0, bot, x0, top); g.fill(); g.restore();
    // luz que penetra
    const depth = top + (bot - top) * s.L / 100;
    g.save(); g.globalAlpha = .25; g.fillStyle = '#ffe680'; for (let i = 0; i < 5; i++) { const x = x0 + w * (i + .5) / 5; g.beginPath(); g.moveTo(x - 6, top); g.lineTo(x + 6, top); g.lineTo(x + 2, depth); g.lineTo(x - 2, depth); g.fill(); } g.restore();
    // capa de algas
    const th = (bot - top) * .35 * s.A / 100;
    g.save(); g.fillStyle = '#3fae49'; g.globalAlpha = .85; g.fillRect(x0, top, w, Math.max(2, th)); g.restore();
    // algas muertas y bacterias
    // el fondo del lago es curvo: los restos se colocan sobre él, nunca fuera del agua
    const floor = x => top + (bot - top) * Math.sqrt(Math.max(0, 1 - ((x - W / 2) / (w / 2)) ** 2));
    g.save(); g.fillStyle = '#7a5a2e'; const nD = Math.min(60, Math.round(s.D)); for (let i = 0; i < nD; i++) { const x = W / 2 + (((i * 97) % 1000) / 1000 - .5) * w * .8, y = floor(x) - 8 - ((i * 37) % 22); g.fillRect(x, y, 5, 3); } g.restore();
    g.save(); g.fillStyle = '#e8e2cf'; for (let i = 0; i < Math.min(40, nD * .7); i++) { const x = W / 2 + (((i * 61) % 1000) / 1000 - .5) * w * .75, y = floor(x) - 20 - ((i * 23) % 36); g.beginPath(); g.arc(x, y, 1.6, 0, Math.PI * 2); g.fill(); } g.restore();
    // peces
    const alive = s.O >= 30;
    for (let i = 0; i < 5; i++) {
      const x = x0 + w * (i + .7) / 6, y = alive ? top + (bot - top) * (.45 + .1 * Math.sin(day * .4 + i)) : top + th + 8 + i * 2;
      g.save(); g.translate(x, y); if (!alive) g.scale(1, -1); g.fillStyle = alive ? '#f0a742' : '#9a9a9a';
      g.beginPath(); g.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(-12, 0); g.lineTo(-20, -6); g.lineTo(-20, 6); g.fill(); g.restore();
    }
    // entrada de nutrientes
    g.save(); g.strokeStyle = C('--muted'); g.lineWidth = 6; g.beginPath(); g.moveTo(x0 - 4, top - 30); g.lineTo(x0 + 30, top - 4); g.stroke(); g.restore();
    if (N > 0) { g.save(); g.fillStyle = '#d9a400'; for (let i = 0; i < Math.round(N / 15); i++) { const f = ((day * .7 + i * .37) % 1); g.beginPath(); g.arc(x0 + 30 + f * 30, top - 4 + f * 30, 2.4, 0, Math.PI * 2); g.fill(); } g.restore(); }
    text('nitratos y fosfatos', x0 + 6, top - 40, '#d9a400', 11, 700, 'left');
    text(`Oxígeno disuelto: ${fmt(s.O, 0)} %`, x1 - 4, top - 14, s.O < 30 ? '#e53935' : '--a', 12, 700, 'right');
  }
  function graph(ser, day) {
    const g = P.g, W = P.W, H = P.H, b = { x: 40, y: H * .68, w: W - 56, h: H * .26 };
    g.save(); g.strokeStyle = C('--line'); g.lineWidth = 1.5; g.strokeRect(b.x, b.y, b.w, b.h); g.restore();
    const line = (key, col, d) => { g.save(); g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); ser.slice(0, d + 1).forEach((s, i) => { const x = b.x + b.w * i / DAYS, y = b.y + b.h * (1 - s[key] / 100); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); g.restore(); };
    line('A', '#3fae49', day); line('O', '#3f8fd8', day);
    text('algas', b.x + 6, b.y + 10, '#3fae49', 11, 700, 'left'); text('oxígeno', b.x + 50, b.y + 10, '#3f8fd8', 11, 700, 'left');
    text(`día ${day}`, b.x + b.w - 4, b.y + b.h + 12, '--muted', 11, 600, 'right');
    g.save(); g.strokeStyle = C('--muted'); g.setLineDash([3, 4]); const xd = b.x + b.w * day / DAYS; g.beginPath(); g.moveTo(xd, b.y); g.lineTo(xd, b.y + b.h); g.stroke(); g.restore();
  }
  function info(ser) {
    const s = ser[st.day], [h, t] = STAGE(s);
    K.setExplain(`<h2>Día ${st.day}: ${h}</h2><div class="row">${t}</div><div class="tip">Secuencia: bloom → bloqueo de luz → muerte de algas → descomposición → anoxia → muerte de peces.</div>`);
    K.setStats([['Nutrientes', fmt(st.N, 0) + ' %'], ['Algas', fmt(s.A, 0) + ' %'], ['Oxígeno', fmt(s.O, 0) + ' %']]);
  }
  function sim() {
    K.lead = 'Elige cuántos nutrientes llegan al lago y mira los días pasar.';
    let ser = series(st.N), acc = 0, sl;
    const restart = () => { ser = series(st.N); st.day = 0; st.play = true; info(ser); K.loop(tick); };
    K.slider('Nitratos y fosfatos que llegan', { min: 0, max: 100, step: 5, value: st.N, unit: '%', d: 0 }, v => { st.N = v; restart(); });
    K.buttons([['Pausa / seguir', () => { st.play = !st.play; if (st.play) K.loop(tick); }, true], ['Reiniciar', restart]]);
    sl = K.slider('Día', { min: 0, max: DAYS, step: 1, value: 0, d: 0 }, v => { st.day = v; st.play = false; info(ser); K.redraw(); });
    function tick(dt) { if (!st.play) return false; acc += dt; if (acc > .25) { acc = 0; st.day = Math.min(DAYS, st.day + 1); sl.set(st.day); info(ser); } if (st.day >= DAYS) st.play = false; return st.play; }
    K.draw = () => { lake(ser[st.day], st.N, st.day); graph(ser, st.day); };
    info(ser); K.loop(tick);
  }
  // ---------- ejercicios resueltos ----------
  const card = (lines) => { const W = P.W, H = P.H; lines.forEach(([s, c, z], i) => text(s, W / 2, H * .25 + i * H * .12, c, z || 15)); };
  const EX = [
    { title: 'Lago Titicaca', sub: 'Llegan detergentes y fertilizantes a una bahía del Titicaca. ¿Por qué aparece espuma verde y mueren peces?', lakeDays: [8, 30, 60],
      steps: [{ t: 'Los nitratos y fosfatos fertilizan a las algas: <b>floración</b> (espuma verde).' }, { t: 'La capa de algas bloquea la luz; las de abajo mueren y las bacterias las descomponen.' }, { t: 'La descomposición gasta el oxígeno: <b>anoxia</b> y muerte de peces.' }], answer: 'Por eutrofización: bloom, descomposición y anoxia.' },
    { title: '¿Más nutrientes, más peces?', sub: 'Un compañero dice: «si echo abono al lago, habrá más algas y más peces». ¿Es cierto?', lakeDays: [5, 22, 60],
      steps: [{ t: 'Al principio crecen las algas, sí.' }, { t: 'Pero el exceso forma un tapón verde que impide la luz.' }, { t: 'El final es <b>anoxia</b> y mortandad de peces, no más peces.' }], answer: 'Falso: el exceso termina en anoxia.' },
    { title: '¿Qué problema es?', sub: 'Una fundición emite dióxido de azufre y los monumentos calcáreos se corroen. ¿Qué problema ambiental es?', cards: [[['SO₂ + óxidos de nitrógeno', '--b', 18]], [['SO₂ + agua → ácido sulfúrico', '--b', 16], ['NOx + agua → ácido nítrico', '--b', 16]], [['Lluvia ácida', '#e53935', 24], ['pH menor a 5,6', '--muted', 14]]],
      steps: [{ t: 'El gas emitido es SO₂ (con óxidos de nitrógeno).' }, { t: 'Con el agua forma ácido sulfúrico y nítrico.' }, { t: 'Es <b>lluvia ácida</b>: pH menor a 5,6; acidifica suelos y corroe.' }], answer: 'Lluvia ácida.' },
    { title: 'Áreas protegidas', sub: '¿En cuál se permite un uso directo regulado, como el chaccu de vicuñas?', cards: [[['Parque nacional: Huascarán, Manú', '--muted', 14], ['Santuario: Lagunas de Mejía', '--muted', 14]], [['Parques y santuarios: uso indirecto', '--muted', 14], ['sin extracción', '--muted', 13]], [['Reserva nacional', '--r', 22], ['Salinas y Aguada Blanca', '--fg', 16], ['uso directo regulado', '--muted', 13]]],
      steps: [{ t: 'Parques nacionales y santuarios son de uso indirecto: no se extrae nada.' }, { t: 'Las reservas nacionales permiten un uso directo, con reglas.' }, { t: 'El chaccu de vicuñas con esquila viva ocurre en la <b>Reserva Nacional de Salinas y Aguada Blanca</b>.' }], answer: 'Reserva nacional (Salinas y Aguada Blanca).' }
  ];
  function drawEx(Pl, ex, step, k) {
    if (ex.lakeDays) { const ser = series(85), d0 = step ? ex.lakeDays[step - 1] : 0, d = Math.round(d0 + (ex.lakeDays[step] - d0) * k); lake(ser[d], 85, d); graph(ser, d); }
    else { P.g.save(); P.g.globalAlpha = Math.min(1, k * 1.5); card(ex.cards[step]); P.g.restore(); }
  }
  K.modes([['sim', 'Simular el lago'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') sim(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
