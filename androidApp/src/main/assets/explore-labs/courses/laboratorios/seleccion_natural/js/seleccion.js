/* Selección natural: la variación ya existe y el ambiente elige quién deja más descendencia. RASTRO (MIT).
 * Datos de las lecciones bio_t12_s02 y bio_t12_s03: Darwin y Wallace 1859 (variabilidad, lucha y selección); fitness igual a
 * descendencia fértil; Weismann 22 generaciones con cola cortada; cefalosporinas que seleccionan betalactamasas previas;
 * homólogos (origen común, función distinta, divergente: quiridio de humano, ballena y caballo) frente a análogos
 * (origen distinto, función común, convergente: ala de libélula y de cóndor). */
(() => {
  const K = RastroLab.init({ title: 'Selección natural', lead: 'La variación ya existe; el ambiente decide quién sobrevive y deja más crías.', aspect: .85 });
  const { P, fmt } = K;
  const C = n => n.startsWith('#') ? n : P.color(n);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const text = (s, x, y, color, size, w = 700, align = 'center') => { const g = P.g; g.save(); g.font = `${w} ${size}px system-ui, sans-serif`; g.fillStyle = C(color); g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); };

  // ---------- población ----------
  const N = 60;
  const pop = { kind: 'polillas', env: 'hollin', ind: [], hist: [], gen: 0, k: 1 };
  const MODES = {
    polillas: { trait: ['Clara', 'Oscura'], col: ['#e8e2cf', '#2b2b2b'], start: .05, env: { clara: 'Corteza clara', hollin: 'Corteza con hollín' }, label: 'Polillas oscuras' },
    bacterias: { trait: ['Sensible', 'Resistente'], col: ['#7fb3e6', '#e0651a'], start: .04, env: { sin: 'Sin antibiótico', con: 'Con cefalosporina' }, label: 'Bacterias resistentes' }
  };
  function reset(kind, env) {
    pop.kind = kind; pop.env = env; pop.gen = 0; seed = 7; const M = MODES[kind];
    pop.ind = Array.from({ length: N }, (_, i) => ({ t: i < Math.round(N * M.start) ? 1 : 0, x: rnd(), y: rnd(), dead: false }));
    pop.hist = [share()];
  }
  const share = () => pop.ind.filter(i => i.t === 1).length / pop.ind.length;
  // Probabilidad de morir: depende del rasgo y del ambiente (camuflaje o antibiótico).
  function risk(t) {
    if (pop.kind === 'polillas') return pop.env === 'hollin' ? (t ? .12 : .55) : (t ? .55 : .12);
    return pop.env === 'con' ? (t ? .02 : .92) : (t ? .08 : .05); // la resistencia tiene un pequeño costo sin antibiótico
  }
  function generation() {
    for (const i of pop.ind) i.dead = rnd() < risk(i.t);
    pop.k = 0;
  }
  function reproduce() {
    const alive = pop.ind.filter(i => !i.dead);
    const base = alive.length ? alive : pop.ind;
    pop.ind = Array.from({ length: N }, () => { const p = base[Math.floor(rnd() * base.length)]; return { t: rnd() < .01 ? 1 - p.t : p.t, x: rnd(), y: rnd(), dead: false }; });
    pop.gen++; pop.hist.push(share());
  }
  function drawPop(k) {
    const g = P.g, W = P.W, H = P.H, M = MODES[pop.kind], box = { x: 12, y: 12, w: W - 24, h: H * .58 };
    // fondo: corteza o placa de cultivo
    if (pop.kind === 'polillas') {
      g.save(); g.fillStyle = pop.env === 'hollin' ? '#3a3631' : '#cfc6ad'; g.fillRect(box.x, box.y, box.w, box.h);
      g.strokeStyle = pop.env === 'hollin' ? '#2a2723' : '#b8ae92'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); const x = box.x + box.w * (i + .5) / 9; g.moveTo(x, box.y); g.bezierCurveTo(x + 14, box.y + box.h * .3, x - 14, box.y + box.h * .7, x + 6, box.y + box.h); g.stroke(); } g.restore();
    } else {
      g.save(); g.fillStyle = pop.env === 'con' ? '#2a3440' : '#22303a'; g.beginPath(); g.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    text(M.env[pop.env], box.x + 10, box.y + 14, pop.kind === 'polillas' && pop.env !== 'hollin' ? '#3a3631' : '#e8e2cf', 12, 700, 'left');
    for (const i of pop.ind) {
      const x = box.x + 18 + i.x * (box.w - 36), y = box.y + 30 + i.y * (box.h - 46), a = i.dead ? 1 - k : 1;
      if (a <= 0) continue;
      g.save(); g.globalAlpha = a; g.fillStyle = M.col[i.t]; g.strokeStyle = i.dead && k > .05 ? '#e53935' : 'rgba(0,0,0,.35)'; g.lineWidth = i.dead && k > .05 ? 2.5 : 1;
      if (pop.kind === 'polillas') { g.beginPath(); g.moveTo(x, y - 7); g.lineTo(x + 11, y + 6); g.lineTo(x, y + 2); g.lineTo(x - 11, y + 6); g.closePath(); g.fill(); g.stroke(); }
      else { g.beginPath(); g.ellipse(x, y, 9, 4.5, i.x * 3, 0, Math.PI * 2); g.fill(); g.stroke(); }
      g.restore();
    }
    // gráfico de la proporción por generación
    const gb = { x: 46, y: box.y + box.h + 26, w: W - 64, h: H - box.h - 62 };
    g.save(); g.strokeStyle = C('--line'); g.lineWidth = 1.5; g.strokeRect(gb.x, gb.y, gb.w, gb.h); g.restore();
    text('100 %', gb.x - 22, gb.y + 4, '--muted', 10, 600); text('0 %', gb.x - 18, gb.y + gb.h - 4, '--muted', 10, 600);
    text(M.label + ' (%) por generación', gb.x + gb.w / 2, gb.y - 11, '--muted', 12, 600);
    const n = Math.max(10, pop.hist.length - 1), pts = pop.hist.map((v, i) => [gb.x + gb.w * i / n, gb.y + gb.h * (1 - v)]);
    g.save(); g.strokeStyle = M.col[1] === '#2b2b2b' ? C('--fg') : M.col[1]; g.lineWidth = 3; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore();
    const [lx, ly] = pts[pts.length - 1]; g.save(); g.fillStyle = C('--accent'); g.beginPath(); g.arc(lx, ly, 5, 0, Math.PI * 2); g.fill(); g.restore();
  }
  function popInfo() {
    const M = MODES[pop.kind], s = share();
    const txt = pop.kind === 'polillas'
      ? (pop.env === 'hollin' ? 'Sobre la corteza con hollín las claras se ven y las aves se las comen más. Las oscuras ya existían: no se oscurecieron por el hollín.' : 'Sobre la corteza clara las oscuras son las más visibles y las más cazadas.')
      : (pop.env === 'con' ? 'La cefalosporina mata a las sensibles. Las resistentes ya tenían betalactamasas antes del tratamiento: el antibiótico no las crea, las selecciona.' : 'Sin antibiótico la resistencia no da ventaja y casi no cambia la proporción.');
    K.setExplain(`<h2>Generación ${pop.gen}</h2><div class="row">${txt}</div><div class="tip">Fitness es la descendencia fértil que deja cada variante, no su fuerza ni su longevidad.</div>`);
    K.setStats([[M.trait[1], fmt(100 * s, 0) + ' %'], [M.trait[0], fmt(100 * (1 - s), 0) + ' %'], ['Generación', String(pop.gen)]]);
  }
  function step(times = 1) {
    let left = times;
    const one = () => { generation(); K.loop(dt => { pop.k = Math.min(1, pop.k + dt / (times > 1 ? .25 : .9)); if (pop.k >= 1) { reproduce(); popInfo(); if (--left > 0) { generation(); return true; } return false; } return true; }); };
    one();
  }

  // ---------- homólogos y análogos ----------
  const BONE = { hum: '#2f73c9', rad: '#e0651a', car: '#3a9d4f' };
  function limb(x, y, s, kind) {
    const g = P.g, seg = (x1, y1, x2, y2, c, w) => { g.save(); g.strokeStyle = c; g.lineWidth = w * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + x1 * s, y + y1 * s); g.lineTo(x + x2 * s, y + y2 * s); g.stroke(); g.restore(); };
    if (kind === 'humano') { seg(0, 0, 0, 50, BONE.hum, 9); seg(-3, 54, -5, 98, BONE.rad, 6); seg(4, 54, 5, 98, BONE.rad, 6); for (let d = -2; d <= 2; d++) seg(d * 4, 104, d * 7, 132, BONE.car, 3.5); }
    if (kind === 'ballena') { seg(0, 0, 0, 26, BONE.hum, 12); seg(-4, 30, -6, 52, BONE.rad, 9); seg(5, 30, 6, 52, BONE.rad, 9); for (let d = -2; d <= 2; d++) seg(d * 5, 58, d * 9, 110 - Math.abs(d) * 10, BONE.car, 4.5); g.save(); g.strokeStyle = C('--muted'); g.setLineDash([4, 4]); g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y + 60 * s, 30 * s, 64 * s, 0, 0, Math.PI * 2); g.stroke(); g.restore(); }
    if (kind === 'caballo') { seg(0, 0, 0, 40, BONE.hum, 10); seg(0, 44, 0, 92, BONE.rad, 8); seg(0, 96, 0, 132, BONE.car, 7); seg(-8, 134, 8, 134, BONE.car, 6); }
    if (kind === 'libelula') { g.save(); g.fillStyle = 'rgba(150,200,230,.35)'; g.strokeStyle = '#7fb3e6'; g.lineWidth = 1.5 * s; g.beginPath(); g.ellipse(x + 38 * s, y + 30 * s, 44 * s, 11 * s, -.15, 0, Math.PI * 2); g.fill(); g.stroke();
      for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x, y + 30 * s); g.lineTo(x + (20 + i * 11) * s, y + (22 + i * 2) * s); g.stroke(); } g.restore(); }
    if (kind === 'condor') { seg(0, 0, 26, 8, BONE.hum, 7); seg(26, 8, 52, 4, BONE.rad, 5); seg(52, 4, 70, 0, BONE.car, 4); g.save(); g.strokeStyle = '#5b5148'; g.lineWidth = 2.5 * s; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(x + (8 + i * 8) * s, y + 6 * s); g.lineTo(x + (2 + i * 9) * s, y + (46 - i * 2) * s); g.stroke(); } g.restore(); }
  }
  const st = { mode: 'pob', prueba: 'homologos' };
  function drawPruebas(which, k) {
    const W = P.W, H = P.H, s = Math.min(W / 420, H / 230, 1.6);
    const items = which === 'homologos' ? [['humano', 'Brazo humano', 'manipular'], ['ballena', 'Aleta de ballena', 'nadar'], ['caballo', 'Pata de caballo', 'correr']]
      : [['libelula', 'Ala de libélula', 'volar'], ['condor', 'Ala de cóndor', 'volar']];
    items.forEach(([kind, name, fn], i) => {
      const cx = W * (i + .5) / items.length, a = Math.min(1, Math.max(0, k * items.length - i));
      P.g.save(); P.g.globalAlpha = a; limb(cx - (kind === 'libelula' || kind === 'condor' ? 34 * s : 0), H * .2, s, kind); P.g.restore();
      text(name, cx, H * .2 + 160 * s, '--fg', 13); text('Función: ' + fn, cx, H * .2 + 178 * s, '--muted', 12, 600);
    });
    if (which === 'homologos') { const y = H - 26; [['húmero', BONE.hum], ['radio y cúbito', BONE.rad], ['carpo y dedos', BONE.car]].forEach(([n, c], i) => text(n, W * (i + .5) / 3, y, c, 12)); }
    else text('Ala de quitina con venas frente a ala de hueso con plumas', W / 2, H - 26, '--muted', 12, 600);
  }
  function pruebaInfo() {
    const h = st.prueba === 'homologos';
    K.setExplain(h ? '<h2>Órganos homólogos</h2><div class="row">Mismo origen (el quiridio: húmero, radio, cúbito y carpo) y funciones distintas. Indican un antepasado común: <b>evolución divergente</b>.</div>'
      : '<h2>Órganos análogos</h2><div class="row">Origen distinto y la misma función (volar). No indican parentesco cercano: <b>evolución convergente</b>.</div><div class="tip">Otro ejemplo de la lección: el ojo del pulpo y el ojo humano.</div>');
    K.setStats([['Origen', h ? 'Común' : 'Distinto'], ['Función', h ? 'Distinta' : 'Común'], ['Evolución', h ? 'Divergente' : 'Convergente']]);
  }
  function sim() {
    K.lead = 'Elige una población y un ambiente, y avanza generación por generación.';
    const build = () => {
      document.getElementById('controls').innerHTML = '';
      K.buttons([['Polillas', () => { st.mode = 'pob'; reset('polillas', 'hollin'); build(); }, st.mode === 'pob' && pop.kind === 'polillas'], ['Bacterias', () => { st.mode = 'pob'; reset('bacterias', 'con'); build(); }, st.mode === 'pob' && pop.kind === 'bacterias'], ['Homólogos y análogos', () => { st.mode = 'pru'; build(); play(); }, st.mode === 'pru']]);
      if (st.mode === 'pob') {
        const M = MODES[pop.kind];
        K.buttons(Object.entries(M.env).map(([id, name]) => [name, () => { reset(pop.kind, id); build(); }, pop.env === id]));
        K.buttons([['Siguiente generación', () => step(1), true], ['Avanzar 10', () => step(10)], ['Reiniciar', () => { reset(pop.kind, pop.env); build(); }]]);
        popInfo();
      } else { K.buttons([['Homólogos', () => { st.prueba = 'homologos'; build(); play(); }, st.prueba === 'homologos'], ['Análogos', () => { st.prueba = 'analogos'; build(); play(); }, st.prueba === 'analogos']]); pruebaInfo(); }
      K.redraw();
    };
    const play = () => { pop.k = K.REDUCE ? 1 : 0; K.loop(dt => { pop.k = Math.min(1, pop.k + dt / 1.2); return pop.k < 1; }); };
    K.draw = () => st.mode === 'pob' ? drawPop(pop.k) : drawPruebas(st.prueba, pop.k);
    reset('polillas', 'hollin'); pop.k = 1; build();
  }
  // ---------- ejercicios resueltos ----------
  const EX = [
    { title: 'La jirafa', sub: '¿Cómo explican el cuello largo de la jirafa Lamarck y Darwin?', draw: 'jirafa',
      steps: [{ t: 'Lamarck: la jirafa estiró el cuello para alcanzar hojas y heredó ese estiramiento (uso y herencia de lo adquirido).' }, { t: 'Darwin: ya había jirafas con cuellos de distinta longitud (variabilidad).' }, { t: 'En la sequía las de cuello largo comían más y <b>dejaron más crías</b>: selección natural.' }], answer: 'Lamarck: herencia de lo adquirido. Darwin: variación previa y selección.' },
    { title: 'Ratones de Weismann', sub: 'Weismann cortó la cola a ratones durante 22 generaciones. ¿Qué observó y qué teoría refutó?', draw: 'raton',
      steps: [{ t: 'Cortar la cola es un cambio somático, adquirido en vida.' }, { t: 'Las crías nacían siempre con cola normal.' }, { t: 'Lo somático no cambia el plasma germinal: <b>refuta la herencia de los caracteres adquiridos</b> de Lamarck.' }], answer: 'Crías con cola normal: refuta el lamarckismo.' },
    { title: 'Resistencia en el hospital', sub: 'Tras usar cefalosporinas, la mayoría de bacterias de una sala son resistentes. ¿El antibiótico las volvió resistentes?', draw: 'bacterias',
      steps: [{ t: 'Antes del tratamiento ya había unas pocas bacterias con betalactamasas.' }, { t: 'La cefalosporina mata a las sensibles; las resistentes sobreviven.' }, { t: 'Las resistentes se multiplican y dominan: <b>selección</b>, no cambio provocado.' }], answer: 'No: el antibiótico seleccionó resistentes que ya existían.' },
    { title: 'Libélula y cóndor', sub: 'Las alas de la libélula y del cóndor sirven para volar. ¿Son homólogas o análogas?', draw: 'analogos',
      steps: [{ t: 'La libélula tiene un ala de quitina con venas; el cóndor, un ala de hueso con plumas.' }, { t: 'Distinto origen y la misma función.' }, { t: 'Son <b>análogas</b>: evolución convergente.' }], answer: 'Análogas (convergentes).' }
  ];
  function drawEx(Pl, ex, step, k) {
    const W = P.W, H = P.H, g = P.g;
    if (ex.draw === 'analogos') { drawPruebas('analogos', step === 0 ? k : 1); return; }
    if (ex.draw === 'bacterias') {
      if (pop.kind !== 'bacterias' || ex._step !== step) { reset('bacterias', 'con'); if (step >= 1) { generation(); if (step >= 2) { reproduce(); generation(); reproduce(); generation(); reproduce(); } } ex._step = step; }
      drawPop(step === 1 ? k : 1); return;
    }
    if (ex.draw === 'raton') {
      for (let i = 0; i < 4; i++) { const x = W * (i + .5) / 4, y = H * .45; g.save(); g.fillStyle = '#b7aea0'; g.beginPath(); g.ellipse(x, y, 26, 15, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(x + 26, y - 6, 9, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#b7aea0'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 26, y); g.quadraticCurveTo(x - 50, y - 10, x - 64, y + 6); g.stroke();
        if (i < 3 && step >= 0) { g.strokeStyle = '#e53935'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 40, y - 14); g.lineTo(x - 30, y + 12); g.stroke(); } g.restore();
        text(i < 3 ? `Generación ${[1, 2, 22][i]}` : 'Crías', x, y + 40, i < 3 ? '--muted' : '--accent', 12); }
      if (step >= 1) text('Todas las crías nacen con cola', W / 2, H * .8, '--accent', 15 * Math.min(1, step === 1 ? k + .2 : 1));
      return;
    }
    // jirafas: variación de cuellos y quién come en la sequía
    const n = 5, tree = H * .18;
    g.save(); g.fillStyle = '#3a9d4f'; g.beginPath(); g.ellipse(W / 2, tree, W * .42, 22, 0, 0, Math.PI * 2); g.fill(); g.restore();
    if (step === 0) text('Lamarck: el cuello se estira y se hereda', W / 2, H - 20, '--b', 13);
    for (let i = 0; i < n; i++) {
      const x = W * (i + .5) / n, neck = step === 0 ? 60 + 70 * k : 50 + i * 24, base = H * .78, alive = step < 2 || i >= 3;
      g.save(); g.globalAlpha = alive ? 1 : 1 - k * .75; g.strokeStyle = '#d9a400'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, base - 18); g.lineTo(x + 8, base - 18 - neck); g.stroke(); g.fillStyle = '#d9a400'; g.fillRect(x - 18, base - 22, 36, 16);
      g.lineWidth = 4; for (const d of [-14, 14]) { g.beginPath(); g.moveTo(x + d, base - 8); g.lineTo(x + d, base + 16); g.stroke(); } g.restore();
      if (step === 2 && i >= 3) text('más crías', x, base + 30, '--accent', 12);
    }
  }
  K.modes([['sim', 'Simular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') { st.mode = 'pob'; sim(); } else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
