/* Ciclo celular paso a paso: G1, S, G2 y M, contenido de ADN y puntos de control. RASTRO (MIT).
 * Datos de la lección bio_t10_s01: interfase 90 a 95 por ciento, M de 5 a 10 por ciento; S pasa de 2c a 4c sin cambiar 2n;
 * puntos de control G1/S (p53, p21), G2/M (MPF) y M o SAC (APC/C, securina, separasa). Modelo con 2n = 4. */
(() => {
  const K = RastroLab.init({ title: 'Ciclo celular', lead: 'La célula crece (G1), copia su ADN (S), se prepara (G2) y se divide (M). Mira cómo cambian los cromosomas y la cantidad de ADN.', aspect: .78 });
  const { P, fmt } = K;
  const C = n => P.color(n), TAU = Math.PI * 2;
  // Fracción del ciclo que ocupa cada fase (la interfase suma el 90 %).
  const PH = [
    { id: 'G1', a: 0, b: .40, name: 'G1', color: '--r' },
    { id: 'S', a: .40, b: .70, name: 'S', color: '--a' },
    { id: 'G2', a: .70, b: .90, name: 'G2', color: '--p' },
    { id: 'M', a: .90, b: 1, name: 'M', color: '--b' }
  ];
  const SUB = [ // subfases de M
    { a: .90, b: .925, name: 'Profase' }, { a: .925, b: .95, name: 'Metafase' },
    { a: .95, b: .97, name: 'Anafase' }, { a: .97, b: 1, name: 'Telofase y citocinesis' }
  ];
  const CK = [ // puntos de control
    { t: .40, name: 'G1/S', q: '¿Puede copiar?' },
    { t: .90, name: 'G2/M', q: '¿Copió bien?' },
    { t: .95, name: 'SAC', q: '¿Puede separar?' }
  ];
  const phaseOf = t => PH.find(p => t >= p.a && t < p.b) || PH[3];
  const subOf = t => SUB.find(p => t >= p.a && t < p.b) || SUB[3];
  const dnaOf = t => t < .40 ? 2 : t < .70 ? 2 + 2 * (t - .40) / .30 : t < .97 ? 4 : 2;
  const RING = { x: -5.4, y: 1.15, r: 3.5 }, CELL = { x: 5.1, y: 1.15 }, GR = { x0: -9, x1: 9, y0: -7.1, y1: -4.25 };
  // Cuatro cromosomas (2n = 4): un par largo y un par corto; materno y paterno en dos colores.
  const CH = [
    { L: 1.5, c: '--a', p: [-.7, .6], rot: 25, plate: 2.15 },
    { L: 1.5, c: '--b', p: [.65, .7], rot: -35, plate: .55 },
    { L: .85, c: '--a', p: [-.6, -.75], rot: 70, plate: -.72 },
    { L: .85, c: '--b', p: [.75, -.6], rot: 10, plate: -1.67 }
  ];
  const st = { t: .05, play: true, mode: 'normal', held: null };

  // ---------- dibujo ----------
  function ring(t) {
    const g = P.g, cx = P.sx(RING.x), cy = P.sy(RING.y), r = RING.r * P.unit(), w = Math.max(14, r * .2);
    const ang = f => -Math.PI / 2 + f * TAU; // empieza arriba y avanza en sentido horario
    for (const ph of PH) {
      g.save(); g.lineWidth = w; g.lineCap = 'butt'; g.strokeStyle = C(ph.color); g.globalAlpha = phaseOf(t) === ph ? 1 : .45;
      g.beginPath(); g.arc(cx, cy, r, ang(ph.a) + .012, ang(ph.b) - .012); g.stroke(); g.restore();
      const m = ang((ph.a + ph.b) / 2), lr = ph.id === 'M' ? r + w * 1.25 : r;
      P.tagPx(ph.name, cx + Math.cos(m) * lr, cy + Math.sin(m) * lr, C(ph.color), ph.id === 'M' ? 15 : 16);
    }
    // Puntos de control: marcas que cruzan la banda (en rojo si la célula está detenida ahí).
    for (const ck of CK) {
      const a = ang(ck.t), x0 = cx + Math.cos(a) * (r - w * .75), y0 = cy + Math.sin(a) * (r - w * .75), x1 = cx + Math.cos(a) * (r + w * .75), y1 = cy + Math.sin(a) * (r + w * .75);
      const stopped = st.held === ck.name;
      g.save(); g.strokeStyle = stopped ? '#e53935' : C('--fg'); g.lineWidth = stopped ? 5 : 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore();
    }
    // Aguja del momento actual.
    const a = ang(t);
    g.save(); g.strokeStyle = C('--fg'); g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (r - w * .6), cy + Math.sin(a) * (r - w * .6)); g.stroke();
    g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, w * .42, 0, TAU); g.fillStyle = C('--surface'); g.fill(); g.lineWidth = 3; g.stroke(); g.restore();
    P.dot([RING.x, RING.y], 5, C('--fg'), false);
    P.tagPx('Interfase 90 %', cx, cy + r * .42, C('--muted'), 12);
  }

  /** Un cromosoma: una cromátida (antes de S) o dos hermanas unidas por el centrómero. */
  function chrom(x, y, ch, { sis = 1, gap = .17, rot = 0, width = 6, alpha = 1, split = 0, dir = [1, 0] } = {}) {
    const g = P.g, u = P.unit(), R = rot * Math.PI / 180, dx = Math.sin(R), dy = Math.cos(R), nx = Math.cos(R), ny = -Math.sin(R);
    const rod = (ox, oy, a) => {
      g.save(); g.globalAlpha = alpha * a; g.strokeStyle = C(ch.c); g.lineWidth = width; g.lineCap = 'round';
      g.beginPath(); g.moveTo(P.sx(ox - dx * ch.L / 2), P.sy(oy - dy * ch.L / 2)); g.lineTo(P.sx(ox + dx * ch.L / 2), P.sy(oy + dy * ch.L / 2)); g.stroke(); g.restore();
    };
    if (sis <= 0) { rod(x, y, 1); return; }
    const off = gap / 2 + split;
    rod(x - nx * off * (split ? dir[0] : 1), y - ny * off, 1);
    rod(x + nx * off * (split ? dir[0] : 1), y + ny * off, sis);
    if (!split && sis > .5) { g.save(); g.globalAlpha = alpha; g.strokeStyle = g.fillStyle = C('--fg'); g.lineWidth = Math.max(2, width * .45); g.beginPath(); g.moveTo(P.sx(x - nx * off), P.sy(y - ny * off)); g.lineTo(P.sx(x + nx * off), P.sy(y + ny * off)); g.stroke(); g.beginPath(); g.arc(P.sx(x), P.sy(y), width * .5, 0, TAU); g.fill(); g.restore(); }
  }

  function cell(t) {
    const g = P.g, u = P.unit(), ph = phaseOf(t), cx = CELL.x, cy = CELL.y;
    const grow = ph.id === 'G1' ? .82 + .18 * t / .4 : 1, R = 3.45 * grow;
    const damaged = st.mode !== 'normal' && st.mode !== 'colchicina' && t < .45;
    // Membrana: en telofase se estrangula y se forman dos células.
    const k = t >= .97 ? (t - .97) / .03 : 0;
    g.save(); g.lineWidth = 3; g.strokeStyle = C('--fg'); g.fillStyle = C('--surface');
    if (k > 0) {
      const sep = 1.45 * k, rr = R * (1 - .3 * k);
      for (const s of [-1, 1]) { g.beginPath(); g.ellipse(P.sx(cx + s * sep), P.sy(cy), rr * u * (1 - .1 * k), R * u * (1 - .18 * k), 0, 0, TAU); g.fill(); g.stroke(); }
    } else { g.beginPath(); g.arc(P.sx(cx), P.sy(cy), R * u, 0, TAU); g.fill(); g.stroke(); }
    g.restore();
    const sub = ph.id === 'M' ? subOf(t).name : '';
    // Envoltura nuclear: presente en interfase, se deshace en profase y reaparece en telofase.
    const envAlpha = ph.id !== 'M' ? 1 : sub === 'Profase' ? 1 - (t - .90) / .025 : sub.startsWith('Telofase') ? k : 0;
    if (envAlpha > 0) {
      g.save(); g.globalAlpha = envAlpha; g.setLineDash([6, 5]); g.lineWidth = 2; g.strokeStyle = C('--muted');
      if (k > 0) for (const s of [-1, 1]) { g.beginPath(); g.arc(P.sx(cx + s * 1.45 * k), P.sy(cy), 1.15 * u, 0, TAU); g.stroke(); }
      else { g.beginPath(); g.arc(P.sx(cx), P.sy(cy), 2.05 * u, 0, TAU); g.stroke(); }
      g.restore();
    }
    // Huso mitótico desde metafase.
    if (ph.id === 'M' && t >= .915 && t < .985) {
      g.save(); g.globalAlpha = .55; g.strokeStyle = C('--muted'); g.lineWidth = 1.5;
      for (const s of [-1, 1]) { const px = cx + s * 2.9; P.dot([px, cy], 5, C('--p'), false);
        if (st.mode === 'colchicina') continue;
        for (const ch of CH) { g.beginPath(); g.moveTo(P.sx(px), P.sy(cy)); g.lineTo(P.sx(cx), P.sy(cy + ch.plate)); g.stroke(); } }
      g.restore();
    }
    // Cromosomas según la fase.
    const thin = ph.id !== 'M', width = thin ? 4 : 8;
    CH.forEach((ch, i) => {
      if (ph.id === 'G1') chrom(cx + ch.p[0], cy + ch.p[1], ch, { sis: 0, rot: ch.rot, width, alpha: .85 });
      else if (ph.id === 'S') chrom(cx + ch.p[0], cy + ch.p[1], ch, { sis: (t - .40) / .30, rot: ch.rot, width, alpha: .85 });
      else if (ph.id === 'G2') chrom(cx + ch.p[0], cy + ch.p[1], ch, { sis: 1, rot: ch.rot, width, alpha: .85 });
      else if (sub === 'Profase') { const q = (t - .90) / .025; chrom(cx + ch.p[0] * (1 - q * .4), cy + ch.p[1], ch, { sis: 1, rot: ch.rot * (1 - q), width: 4 + 4 * q, gap: .17 + .25 * q }); }
      else if (sub === 'Metafase') {
        const q = Math.min(1, (t - .925) / .012), col = st.mode === 'colchicina';
        const x = col ? cx + ch.p[0] : cx, y = col ? cy + ch.p[1] : cy + ch.p[1] + (ch.plate - ch.p[1]) * q;
        chrom(x, y, ch, { sis: 1, rot: col ? ch.rot : 0, width: 8, gap: .42 });
      } else if (sub === 'Anafase') { const q = (t - .95) / .02; chrom(cx, cy + ch.plate, ch, { sis: 1, width: 8, gap: .42, split: q * 2.0 + .001, rot: 0 }); }
      else { const sep = 1.45 * k; for (const s of [-1, 1]) chrom(cx + s * (2.0 + .21) * (1 - k) + s * sep * k, cy + ch.plate * (1 - .25 * k), ch, { sis: 0, width: 8 - 3 * k }); }
    });
    if (damaged) for (const [x, y] of [[-.3, .3], [.4, -.2]]) P.tagPx('X', P.sx(cx + x), P.sy(cy + y), '#e53935', 16);
    if (st.held) P.tagPx('Detenida en ' + st.held, P.sx(cx), P.sy(cy - R - .45), '#e53935', 14);
    else P.tagPx(ph.id === 'M' ? sub : ph.name, P.sx(cx), P.sy(cy - R - .45), C(ph.color), 15);
  }

  function graph(t) {
    const { x0, x1, y0, y1 } = GR, X = f => x0 + (x1 - x0) * f, Y = c => y0 + (y1 - y0) * (c - 1.5) / 3;
    P.line([[x0, y0], [x1, y0]], C('--line'), { width: 1.5 });
    for (const c of [2, 4]) { P.line([[x0, Y(c)], [x1, Y(c)]], C('--line'), { width: 1, dashed: true }); P.tagPx(c + 'c', P.sx(x0) - 16, P.sy(Y(c)), C('--muted'), 12); }
    for (const ph of PH) P.line([[X(ph.a), Y(dnaOf(ph.a))], [X(ph.a), y0]], C('--line'), { width: 1 });
    const pts = []; for (let i = 0; i <= 200; i++) { const f = i / 200; pts.push([X(f), Y(dnaOf(Math.min(f, .9999)))]); }
    P.line(pts, C('--muted'), { width: 2.5 });
    const done = pts.filter(p => p[0] <= X(t)); P.line(done, C(phaseOf(t).color), { width: 4 });
    P.dot([X(t), Y(dnaOf(t))], 7, C(phaseOf(t).color));
    for (const ph of PH) P.tagPx(ph.name, P.sx(X((ph.a + ph.b) / 2)), P.sy(y0) + 12, C(ph.color), 12);
    P.tagPx('ADN por célula', P.sx((x0 + x1) / 2), P.sy(y1) - 12, C('--fg'), 12);
  }

  // ---------- explicación ----------
  const TEXT = {
    G1: ['G1: la célula crece', 'Fabrica proteínas, ARN y organelos. Ciclina D con CDK4 y CDK6.', 'Al final, el punto G1/S decide si puede copiar el ADN.'],
    S: ['S: copia el ADN', 'Cada cromosoma pasa a tener dos cromátidas hermanas. El ADN va de 2c a 4c, pero sigue siendo 2n. Ciclina A con CDK2.', 'También se duplican los centriolos.'],
    G2: ['G2: se prepara para dividirse', 'Fabrica tubulina y revisa la copia. Ciclina B con CDK1 (MPF).', 'El punto G2/M verifica que la replicación esté completa.'],
    M: ['M: reparte el ADN copiado', 'Solo es el 5 a 10 % del ciclo. Las hermanas se separan en anafase y cada célula hija queda con 2c.', 'El SAC espera a que todos los cinetocoros estén anclados al huso.']
  };
  const MODE_TEXT = {
    normal: '',
    dano: 'ADN dañado: p53 activa p21, pRb frena a E2F y la célula se detiene en G1/S hasta reparar (o entra en apoptosis).',
    sinp53: 'ADN dañado sin p53: nadie frena el ciclo; la célula copia un genoma roto y las hijas heredan las mutaciones.',
    colchicina: 'Colchicina: impide el huso, el SAC no se satisface y la célula queda detenida antes de la anafase.'
  };
  let tick = 0;
  function info(force) {
    if (!force && ++tick % 8) return;
    const ph = phaseOf(st.t), [h, a, b] = TEXT[ph.id], c = dnaOf(st.t), sis = st.t < .40 ? 1 : st.t < .70 ? '1 a 2' : st.t < .955 ? 2 : 1;
    K.setExplain(`<h2>${h}${ph.id === 'M' ? ' · ' + subOf(st.t).name : ''}</h2><div class="row">${a}</div><div class="tip">${b}</div>${st.mode !== 'normal' ? `<div class="row b">${MODE_TEXT[st.mode]}</div>` : ''}`);
    K.setStats([['Fase', ph.id === 'M' ? subOf(st.t).name : ph.name], ['ADN', fmt(c, 1) + 'c'], ['Cromosomas', '2n = 4'], ['Cromátidas por cromosoma', String(sis)]]);
  }

  function sim() {
    K.lead = 'Toca reproducir o mueve el momento del ciclo. Prueba también qué pasa con ADN dañado, sin p53 o con colchicina.';
    let sl;
    const set = m => { st.mode = m; st.held = null; st.t = m === 'colchicina' ? .89 : .2; st.play = true; sl.set(st.t * 100); info(true); K.loop(step); };
    K.buttons([['Pausa / seguir', () => { st.play = !st.play; if (st.play) { st.held = null; K.loop(step); } }, true], ['Reiniciar', () => set(st.mode)]]);
    sl = K.slider('Momento del ciclo', { min: 0, max: 99.9, step: .1, value: st.t * 100, unit: '%', d: 1 }, v => { st.t = v / 100; st.play = false; st.held = null; info(true); K.redraw(); });
    K.buttons([['Ciclo normal', () => set('normal')], ['ADN dañado', () => set('dano')], ['Sin p53', () => set('sinp53')], ['Colchicina', () => set('colchicina')]]);
    function step(dt) {
      if (!st.play) return false;
      const ph = phaseOf(st.t), speed = ph.id === 'M' ? .012 : .06; // la fase M se ralentiza para poder verla
      let nt = st.t + dt * speed;
      if (st.mode === 'dano' && st.t < .40 && nt >= .40) { nt = .399; st.held = 'G1/S'; st.play = false; }
      if (st.mode === 'colchicina' && st.t < .95 && nt >= .95) { nt = .949; st.held = 'SAC'; st.play = false; }
      st.t = nt >= 1 ? 0 : nt; sl.set(st.t * 100); info(!st.play); return st.play;
    }
    K.draw = () => { P.view(-10, 10, -7.7, 5.2); ring(st.t); cell(st.t); graph(st.t); };
    info(true); K.loop(step);
  }

  // ---------- ejercicios resueltos ----------
  const EX = [
    { title: 'Célula humana en G2', sub: 'Una célula somática humana (2n = 46) está en G2. ¿Cuántos cromosomas, cromátidas y cuánto ADN tiene?', t: [.2, .55, .8],
      steps: [{ t: 'En G1 hay 46 cromosomas de una cromátida: 2c.' }, { t: 'En S cada cromosoma se copia: ahora tiene dos cromátidas hermanas.' }, { t: 'En G2: <b>46 cromosomas, 92 cromátidas y 4c</b>. El número de cromosomas no cambia.' }], answer: '46 cromosomas, 92 cromátidas, 4c.' },
    { title: 'Fármaco contra la ADN polimerasa', sub: 'Un fármaco bloquea la ADN polimerasa en un tumor. ¿En qué fase se detienen las células?', t: [.2, .5, .5],
      steps: [{ t: 'La ADN polimerasa copia el ADN.' }, { t: 'La copia ocurre solo en la fase S.' }, { t: 'Sin polimerasa la célula no completa la replicación: <b>se detiene en S</b>.' }], answer: 'En la fase S.' },
    { title: 'Radiación en G1', sub: 'Se irradian dos cultivos en G1: uno con p53 normal y otro tumoral sin p53. ¿Qué hace cada uno?', t: [.3, .399, .5], hold: 1,
      steps: [{ t: 'La radiación rompe el ADN en G1.' }, { t: 'Con p53: p53 activa p21, pRb frena a E2F y la célula <b>se detiene en G1/S</b> para reparar.' }, { t: 'Sin p53: el freno falla, la célula <b>entra en S con el ADN roto</b> y las hijas acumulan mutaciones.' }], answer: 'La normal se detiene en G1/S; la tumoral sigue a S con daño.' },
    { title: 'Colchicina en el laboratorio', sub: '¿Por qué la colchicina deja los cromosomas detenidos antes de separarse?', t: [.91, .94, .949], hold: 2, col: 1,
      steps: [{ t: 'La colchicina impide que se forme el huso.' }, { t: 'Sin huso, los cinetocoros no se anclan.' }, { t: 'El SAC no da permiso, la securina no se destruye y <b>no empieza la anafase</b>.' }], answer: 'El punto de control SAC detiene la célula antes de la anafase.' }
  ];
  function drawEx(Pl, ex, step, k) {
    const t0 = ex.t[Math.max(0, step - 1)], t1 = ex.t[step];
    st.t = step === 0 ? ex.t[0] : t0 + (t1 - t0) * k; st.mode = ex.col ? 'colchicina' : ex.hold && step >= 1 ? 'dano' : 'normal';
    st.held = ex.hold === 1 && step === 1 && k > .95 ? 'G1/S' : ex.hold === 2 && step === 2 && k > .95 ? 'SAC' : null;
    P.view(-10, 10, -7.7, 5.2); ring(st.t); cell(st.t); graph(st.t);
  }
  K.modes([['sim', 'Recorrer el ciclo'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') { st.mode = 'normal'; st.held = null; sim(); }
    else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); K.setStats([]); }
  });
})();
