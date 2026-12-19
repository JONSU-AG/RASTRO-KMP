/* Origen de la vida: cuatro experimentos dibujados paso a paso. RASTRO (MIT).
 * Datos de la lección bio_t12_s01: Redi 1668 (carne con gasa), Spallanzani 1768 (caldo hervido y sellado), Pasteur 1862
 * (matraz cuello de cisne), Miller-Urey 1953 (metano, amoníaco, vapor de agua e hidrógeno, sin oxígeno; descargas;
 * glicina y alanina). Omne vivum ex vivo. */
(() => {
  const K = RastroLab.init({ title: 'Origen de la vida', lead: 'Cuatro experimentos que cambiaron la pregunta: ¿la vida surge sola o viene de otra vida?', aspect: .8 });
  const { P } = K;
  const C = n => n.startsWith('#') ? n : P.color(n);
  const text = (s, x, y, color, size, w = 700) => { const g = P.g; g.save(); g.font = `${w} ${size}px system-ui, sans-serif`; g.fillStyle = C(color); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };
  const g = () => P.g;
  let seed = 3; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function jar(x, y, w, h, cover, meat) {
    const c = g(); c.save(); c.strokeStyle = C('--fg'); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - w / 2, y - h); c.lineTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x + w / 2, y - h); c.stroke();
    if (meat) { c.fillStyle = '#b5523b'; c.beginPath(); c.ellipse(x, y - 14, w * .32, 11, 0, 0, Math.PI * 2); c.fill(); }
    if (cover === 'gasa') { c.strokeStyle = '#cfc6ad'; c.lineWidth = 1; for (let i = -w / 2; i <= w / 2; i += 5) { c.beginPath(); c.moveTo(x + i, y - h - 3); c.lineTo(x + i, y - h + 3); c.stroke(); } c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2 - 4, y - h); c.lineTo(x + w / 2 + 4, y - h); c.stroke(); }
    c.restore();
  }
  function fly(x, y) { const c = g(); c.save(); c.fillStyle = C('--fg'); c.beginPath(); c.ellipse(x, y, 5, 3, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = 'rgba(200,220,255,.6)'; c.beginPath(); c.ellipse(x - 3, y - 4, 4, 2.5, -.6, 0, Math.PI * 2); c.ellipse(x + 3, y - 4, 4, 2.5, .6, 0, Math.PI * 2); c.fill(); c.restore(); }
  function dots(x, y, w, n, col, r = 2) { seed = 11; const c = g(); c.save(); c.fillStyle = col; for (let i = 0; i < n; i++) { c.beginPath(); c.arc(x + (rnd() - .5) * w, y + (rnd() - .5) * 10, r, 0, Math.PI * 2); c.fill(); } c.restore(); }
  function flask(x, y, s, { neck = 'recto', broth, sealed, broken } = {}) {
    const c = g(); c.save(); c.strokeStyle = C('--fg'); c.lineWidth = 2.5;
    c.fillStyle = broth; c.beginPath(); c.arc(x, y, 34 * s, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath();
    if (neck === 'cisne' && !broken) { c.moveTo(x, y - 34 * s); c.bezierCurveTo(x, y - 70 * s, x + 50 * s, y - 40 * s, x + 56 * s, y - 2 * s); c.bezierCurveTo(x + 60 * s, y + 10 * s, x + 78 * s, y + 6 * s, x + 82 * s, y - 18 * s); }
    else { c.moveTo(x, y - 34 * s); c.lineTo(x, y - (broken ? 48 : 70) * s); }
    c.lineWidth = 6 * s; c.stroke();
    if (sealed) { c.fillStyle = C('--fg'); c.beginPath(); c.arc(x, y - 72 * s, 4 * s, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  const TURBIO = 'rgba(170,150,80,.85)', CLARO = 'rgba(200,220,170,.35)';
  const EX = [
    { title: 'Redi (1668)', sub: '¿Salen las larvas de la carne podrida?', draw: (s, k) => {
        const W = P.W, H = P.H, y = H * .72, w = Math.min(220, W * .3), jh = Math.min(200, w * .85);
        jar(W * .3, y, w, jh, 'abierto', true); jar(W * .7, y, w, jh, 'gasa', true);
        text('Frasco abierto', W * .3, y + 22, '--muted', 12, 600); text('Frasco con gasa', W * .7, y + 22, '--muted', 12, 600);
        if (s >= 1) { const t = s === 1 ? k : 1; fly(W * .3 + 30 - 30 * t, y - jh - 50 + (jh - 10) * t); fly(W * .7 - 20, y - jh - 50 + 40 * t); fly(W * .7 + 25, y - jh - 45 + 36 * t); }
        if (s >= 2) { dots(W * .3, y - 16, w * .5, 10, '#f1e6c8', 3); dots(W * .7, y - jh - 2, w * .7, 8, '#f1e6c8', 2); text('larvas', W * .3, y - 44, '--accent', 13); text('huevos sobre la gasa', W * .7, y - jh - 22, '--accent', 13); }
      },
      steps: [{ t: 'Pone carne en dos frascos: uno abierto y otro cubierto con gasa.' }, { t: 'Las moscas entran al abierto; en el otro solo llegan a la gasa.' }, { t: 'Solo hay larvas donde las moscas pusieron <b>huevos</b>: no salen de la carne.' }], answer: 'Las larvas vienen de huevos de moscas, no de la carne.' },
    { title: 'Spallanzani (1768)', sub: '¿Aparecen microbios en un caldo hervido y sellado?', draw: (s, k) => {
        const W = P.W, H = P.H, y = H * .55, sc = Math.min(1.7, W / 250);
        const t = s === 0 ? k : 1;
        flask(W * .3, y, sc, { broth: s >= 2 ? CLARO : `rgba(200,220,170,${.35 + .4 * (1 - t)})`, sealed: true });
        flask(W * .7, y, sc, { broth: s >= 2 ? TURBIO : CLARO });
        if (s === 0) { for (let i = 0; i < 4; i++) text('~', W * .3 - 18 + i * 12, y + 46 * sc + (i % 2) * 4, '#e0651a', 18); text('hervir', W * .3, y + 66 * sc, '#e0651a', 12); }
        text('Hervido y sellado', W * .3, y + 86 * sc, '--muted', 12, 600); text('Mal esterilizado (Needham)', W * .7, y + 86 * sc, '--muted', 12, 600);
        if (s >= 2) { text('transparente', W * .3, y - 90 * sc, '--r', 13); text('turbio', W * .7, y - 90 * sc, '--b', 13); }
      },
      steps: [{ t: 'Hierve el caldo para matar los microbios.' }, { t: 'Sella el cuello del matraz.' }, { t: 'El sellado sigue transparente; el de Needham, mal esterilizado, se contamina.' }], answer: 'Sin microbios previos no hay crecimiento.' },
    { title: 'Pasteur (1862)', sub: '¿Es el aire el que da vida al caldo?', draw: (s, k) => {
        const W = P.W, H = P.H, y = H * .58, sc = Math.min(2.0, W / 185), x = W * .38;
        flask(x, y, sc, { neck: 'cisne', broth: s >= 2 ? (k > .5 ? TURBIO : CLARO) : CLARO, broken: s >= 2 });
        // aire que entra y polvo que queda en la curva
        if (s >= 1) { const t = s === 1 ? k : 1; for (let i = 0; i < 6; i++) { const f = Math.min(1, t * 1.4 - i * .1); if (f <= 0) continue; const px = x + 82 * sc - 26 * sc * f, py = y - 18 * sc + 20 * sc * Math.sin(f * 3); P.g.save(); P.g.fillStyle = '#8c8c8c'; P.g.beginPath(); P.g.arc(px, py, 3, 0, Math.PI * 2); P.g.fill(); P.g.restore(); }
          text('el polvo con microbios queda en la curva', W / 2, y + 70 * sc, '--muted', 12, 600); }
        if (s >= 2) text('al romper el cuello, el caldo se enturbia', W / 2, y - 78 * sc, '--b', 13);
        else text('el aire entra; el caldo sigue estéril', W / 2, y - 78 * sc, '--r', 13);
      },
      steps: [{ t: 'Usa un matraz con cuello de cisne: abierto al aire.' }, { t: 'El aire pasa, pero los microbios del polvo quedan atrapados en la curva: el caldo sigue estéril por meses.' }, { t: 'Al romper el cuello, los microbios llegan al caldo y en horas se <b>enturbia</b>.' }], answer: 'Omne vivum ex vivo: la vida viene de vida preexistente. Fin de la generación espontánea.' },
    { title: 'Miller-Urey (1953)', sub: '¿Pueden formarse moléculas de la vida en la Tierra primitiva?', draw: (s, k) => {
        const W = P.W, H = P.H, sc = Math.min(1.7, W / 260), c = P.g, A = [W * .32, H * .3], O = [W * .32, H * .72], R = 38 * sc;
        c.save(); c.strokeStyle = C('--fg'); c.lineWidth = 2.5;
        c.beginPath(); c.arc(...A, R, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(...O, R * .8, 0, Math.PI * 2); c.fillStyle = 'rgba(90,150,200,.35)'; c.fill(); c.stroke();
        c.lineWidth = 5; c.beginPath(); c.moveTo(A[0] + R, A[1]); c.lineTo(W * .72, A[1]); c.lineTo(W * .72, O[1]); c.lineTo(O[0] + R * .8, O[1]); c.stroke();
        c.beginPath(); c.moveTo(O[0] - R * .8, O[1]); c.lineTo(W * .1, O[1]); c.lineTo(W * .1, A[1]); c.lineTo(A[0] - R, A[1]); c.stroke(); c.restore();
        text('CH₄  NH₃  H₂O  H₂', A[0], A[1] - R - 14, '--a', 13); text('sin oxígeno', A[0], A[1] + 8, '--muted', 11, 600);
        text('condensador', W * .72 + 4, H * .5, '--muted', 11, 600); text('océano', O[0], O[1] + R + 12, '--muted', 11, 600);
        if (s >= 1) { const f = (performance.now() / 120) % 2 < 1; c.save(); c.strokeStyle = '#ffd84d'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(A[0] - 14, A[1] - 6); c.lineTo(A[0] - 2, A[1] + (f ? 6 : -8)); c.lineTo(A[0] + 6, A[1] - 2); c.lineTo(A[0] + 16, A[1] + 8); c.stroke(); c.restore(); text('chispas = relámpagos', A[0], A[1] + R + 12, '#d9a400', 11); }
        if (s >= 1) { const t = (performance.now() / 1500) % 1; c.save(); c.fillStyle = '#7fb3e6'; for (let i = 0; i < 3; i++) { const yy = A[1] + (O[1] - A[1]) * ((t + i / 3) % 1); c.beginPath(); c.arc(W * .72, yy, 4, 0, Math.PI * 2); c.fill(); } c.restore(); }
        if (s >= 2) { const n = Math.round(8 * (s === 2 ? k : 1)); for (let i = 0; i < n; i++) text(i % 2 ? 'Ala' : 'Gly', O[0] - 22 + (i % 4) * 15, O[1] - 8 + Math.floor(i / 4) * 16, '--accent', 11); text('glicina y alanina', W * .72, O[1] + R + 12, '--accent', 12); }
      },
      steps: [{ t: 'En un balón pone metano, amoníaco, vapor de agua e hidrógeno: una atmósfera reductora, <b>sin oxígeno</b>.' }, { t: 'Descargas eléctricas imitan relámpagos; el condensador hace llover hacia un océano en miniatura.' }, { t: 'Al cabo de días aparecen <b>aminoácidos</b>: glicina y alanina, entre otros.' }], answer: 'Moléculas orgánicas pueden formarse de gases simples con energía (sopa primitiva).' }
  ];
  function timeline(k) {
    const W = P.W, H = P.H, y = H * .45, x0 = W * .1, x1 = W * .9, c = P.g;
    c.save(); c.strokeStyle = C('--fg'); c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
    const ev = [[1668, 'Redi', 'larvas de huevos'], [1768, 'Spallanzani', 'caldo sellado'], [1862, 'Pasteur', 'cuello de cisne'], [1953, 'Miller-Urey', 'aminoácidos']];
    ev.forEach(([yr, who, what], i) => { const x = x0 + (x1 - x0) * i / 3, a = Math.min(1, Math.max(0, k * 4 - i));
      c.save(); c.globalAlpha = a; P.dot([P.wx(x), P.wy(y)], 8, C('--accent')); c.restore();
      if (a > 0) { text(String(yr), x, y - 26, '--accent', 15); text(who, x, y + 26, '--fg', 13); text(what, x, y + 44, '--muted', 11, 600); } });
    text('Omne vivum ex vivo: toda vida viene de vida preexistente', W / 2, H * .82, '--fg', 13);
  }
  let tl = 0;
  K.modes([['ej', 'Experimentos'], ['tl', 'Línea del tiempo']], m => {
    if (m === 'ej') { K.lead = 'Cada experimento, paso a paso.'; K.worked(EX, (Pl, ex, s, k) => { ex.draw(s, k); });
      K.loop(() => true); // las chispas y la lluvia de Miller-Urey se mueven solas
    } else {
      K.lead = 'El orden de los experimentos: 1668, 1768, 1862 y 1953.';
      K.setExplain('<h2>Del vitalismo a la biogénesis</h2><div class="row">Redi, Spallanzani y Pasteur derribaron la generación espontánea; Miller-Urey mostró cómo pudieron formarse las primeras moléculas orgánicas en los océanos primitivos.</div><div class="tip">En la sopa primitiva no había oxígeno; la energía venía de la luz ultravioleta sin capa de ozono y de los relámpagos.</div>');
      tl = 0; K.draw = () => timeline(tl); K.loop(dt => { tl = Math.min(1, tl + dt / 2); return tl < 1; });
    }
  });
})();
