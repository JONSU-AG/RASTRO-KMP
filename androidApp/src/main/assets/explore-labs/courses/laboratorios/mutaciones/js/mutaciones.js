/* Mutaciones paso a paso: del ADN a la proteína y del cariotipo al síndrome. RASTRO (MIT).
 * Datos de la lección bio_t11_s04: silenciosa (mismo aminoácido), misense (falciforme GAG a GTG, valina por glutámico),
 * nonsense (parada prematura), indel de un nucleótido (corrimiento del marco), Down 47,+21, Edwards 47,+18, Patau 47,+13,
 * Turner 45,X0 sin corpúsculo de Barr, Klinefelter 47,XXY con un Barr, cri du chat deleción 5p. */
(() => {
  const K = RastroLab.init({ title: 'Mutaciones', lead: 'Cambia una letra del ADN y mira qué le pasa a la proteína; o cambia el número de cromosomas y mira el cariotipo.', aspect: .8 });
  const { P } = K;
  const C = n => n.startsWith('#') ? n : P.color(n);
  // Código genético estándar (orden T, C, A, G) y nombres de aminoácidos.
  const B = 'TCAG', AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const NAME = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', '*': 'Stop', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly' };
  const FULL = { Val: 'valina', His: 'histidina', Leu: 'leucina', Thr: 'treonina', Pro: 'prolina', Glu: 'ácido glutámico', Lys: 'lisina', Asn: 'asparagina', Ser: 'serina', Arg: 'arginina', Stop: 'parada' };
  const tr = c => NAME[AA[B.indexOf(c[0]) * 16 + B.indexOf(c[1]) * 4 + B.indexOf(c[2])]];
  const BASE_COL = { A: '#2e9d57', T: '#d64545', U: '#d64545', G: '#d9a400', C: '#2f73c9' };
  // Inicio de la beta-globina (hebra codificante): Val His Leu Thr Pro Glu Glu Lys.
  const ORIG = 'GTGCACCTGACTCCTGAGGAGAAG';
  const MUT = {
    original: { name: 'Gen normal', seq: ORIG, at: -1, txt: 'Inicio del gen de la beta-globina. Cada tres letras (codón) dan un aminoácido.' },
    silenciosa: { name: 'Silenciosa', seq: ORIG.slice(0, 20) + 'A' + ORIG.slice(21), at: 20, kind: 'Sustitución', txt: 'GAG cambia a GAA, pero los dos codones dan ácido glutámico: la proteína no cambia.' },
    falciforme: { name: 'Misense (falciforme)', seq: ORIG.slice(0, 16) + 'T' + ORIG.slice(17), at: 16, kind: 'Sustitución', txt: 'GAG cambia a GTG: entra valina en lugar de ácido glutámico. Es la anemia falciforme: hematíes en hoz que bloquean capilares.' },
    nonsense: { name: 'Nonsense', seq: ORIG.slice(0, 21) + 'T' + ORIG.slice(22), at: 21, kind: 'Sustitución', txt: 'AAG cambia a TAG, un codón de parada: la proteína queda truncada.' },
    insercion: { name: 'Inserción', seq: ORIG.slice(0, 9) + 'A' + ORIG.slice(9), at: 9, kind: 'Indel', txt: 'Se agrega una letra: todos los codones siguientes se leen corridos (corrimiento del marco) y aparece una parada prematura.' },
    delecion: { name: 'Deleción', seq: ORIG.slice(0, 9) + ORIG.slice(10), at: 9, kind: 'Indel', txt: 'Se pierde una letra: el marco de lectura se corre y cambian todos los aminoácidos siguientes.' }
  };
  function codons(seq) { const out = []; for (let i = 0; i + 3 <= seq.length; i += 3) out.push(seq.slice(i, i + 3)); return out; }
  function protein(seq) { const out = []; for (const c of codons(seq)) { const a = tr(c); out.push(a); if (a === 'Stop') break; } return out; }

  // ---------- dibujo del gen ----------
  function text(s, x, y, color, size, w = 700) { const g = P.g; g.save(); g.font = `${w} ${size}px system-ui, sans-serif`; g.fillStyle = C(color); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); g.restore(); }
  function gene(m, k) {
    const g = P.g, W = P.W, H = P.H, M = MUT[m], seq = M.seq, orig = protein(ORIG), prot = protein(seq);
    const perRow = W >= 900 ? 9 : 5, rows = Math.ceil(9 / perRow), bw = Math.min(52, (W - 30) / (perRow * 3 + (perRow - 1) * .5)), gap = bw * .5;
    const rowW = perRow * 3 * bw + (perRow - 1) * gap, x0 = (W - rowW) / 2, rowH = Math.min(H / rows, bw * 6.2), y0 = Math.max(30, (H - rows * rowH) / 2 + 10);
    const kRead = Math.max(0, (k - .25) / .75), shown = Math.floor(kRead * 9 + 1e-6);
    const cods = codons(seq).slice(0, 9);
    const pos = (ci, j) => { const r = Math.floor(ci / perRow), c = ci % perRow; return [x0 + c * (3 * bw + gap) + j * bw, y0 + r * rowH]; };
    // filas: ADN, ARNm, aminoácido
    text('ADN · ARNm (T pasa a U) · aminoácidos', W / 2, y0 - 18, '--muted', 11, 600);
    let stopped = false;
    cods.forEach((cd, ci) => {
      for (let j = 0; j < 3; j++) {
        const idx = ci * 3 + j, [x, y] = pos(ci, j), base = cd[j], hit = idx === M.at, shifted = M.kind === 'Indel' && idx >= M.at;
        g.save(); g.fillStyle = BASE_COL[base]; g.globalAlpha = hit ? 1 : .85; g.fillRect(x + 1, y, bw - 2, bw); g.restore();
        if (hit) { g.save(); g.strokeStyle = C('--fg'); g.lineWidth = 3; g.strokeRect(x - 1, y - 2, bw + 2, bw + 4); g.restore(); }
        text(base, x + bw / 2, y + bw / 2, '#fff', Math.max(10, bw * .5));
        // ARNm (la T pasa a U)
        const mb = base === 'T' ? 'U' : base;
        g.save(); g.globalAlpha = .35 + .5 * Math.min(1, k * 3); g.strokeStyle = BASE_COL[mb]; g.lineWidth = 2; g.strokeRect(x + 2, y + bw * 1.35, bw - 4, bw * .9); g.restore();
        text(mb, x + bw / 2, y + bw * 1.8, BASE_COL[mb], Math.max(9, bw * .42));
        if (shifted && M.at >= 0) { g.save(); g.globalAlpha = .18; g.fillStyle = C('--p'); g.fillRect(x, y - 3, bw, bw * 2.4); g.restore(); }
      }
      // corchete del codón y aminoácido
      const [xa, ya] = pos(ci, 0), cx = xa + 1.5 * bw;
      if (ci < shown && !stopped) {
        const a = tr(cd), changed = orig[ci] !== a, col = a === 'Stop' ? '#e53935' : changed ? '#e0651a' : '#3a9d4f';
        g.save(); g.strokeStyle = C('--muted'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(xa + 2, ya + bw * 2.4); g.lineTo(xa + 2, ya + bw * 2.6); g.lineTo(xa + 3 * bw - 2, ya + bw * 2.6); g.lineTo(xa + 3 * bw - 2, ya + bw * 2.4); g.stroke(); g.restore();
        g.save(); g.beginPath(); g.arc(cx, ya + bw * 3.55, bw * .82, 0, Math.PI * 2); g.fillStyle = C(col); g.fill(); g.restore();
        text(a, cx, ya + bw * 3.55, '#fff', Math.max(9, bw * .4));
        if (ci > 0 && !stopped) { const [xp] = pos(ci - 1, 0); if (Math.floor((ci - 1) / perRow) === Math.floor(ci / perRow)) { g.save(); g.strokeStyle = C('--muted'); g.lineWidth = 2; g.beginPath(); g.moveTo(xp + 1.5 * bw + bw * .82, ya + bw * 3.55); g.lineTo(cx - bw * .82, ya + bw * 3.55); g.stroke(); g.restore(); } }
        if (a === 'Stop') stopped = true;
      } else if (ci < shown && stopped) text('sin leer', cx, ya + bw * 3.55, '--muted', Math.max(9, bw * .36), 600);
    });
    // marco de lectura que avanza
    if (kRead < 1 && shown < cods.length && !stopped) { const ci = shown, [xa, ya] = pos(ci, 0); g.save(); g.strokeStyle = C('--accent'); g.lineWidth = 3; g.strokeRect(xa - 2, ya - 4, 3 * bw + 4, bw * 2.4 + 6); g.restore(); }
    return { prot, orig };
  }

  // ---------- cariotipo ----------
  const SIZE = [248, 242, 198, 190, 181, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51];
  const SYN = {
    normal: { name: 'Normal', kar: s => `46,${s}`, extra: null, sex: null, txt: 'Veintidós pares de autosomas y un par sexual.' },
    down: { name: 'Down', kar: s => `47,${s},+21`, extra: 21, txt: 'Trisomía 21: epicanto, hipotonía y cardiopatía.' },
    edwards: { name: 'Edwards', kar: s => `47,${s},+18`, extra: 18, txt: 'Trisomía 18: micrognatia, puños cerrados y pie en mecedora.' },
    patau: { name: 'Patau', kar: s => `47,${s},+13`, extra: 13, txt: 'Trisomía 13: labio leporino o fisuras faciales y polidactilia.' },
    turner: { name: 'Turner', kar: () => '45,X0', sex: ['X'], txt: 'Mujer con un solo X: talla baja, cuello alado, amenorrea y esterilidad. Es la única monosomía viable y no tiene corpúsculo de Barr.' },
    klinefelter: { name: 'Klinefelter', kar: () => '47,XXY', sex: ['X', 'X', 'Y'], txt: 'Varón con un X de más: talla alta, ginecomastia, atrofia testicular y esterilidad; tiene un corpúsculo de Barr.' },
    cri: { name: 'Cri du chat', kar: s => `46,${s},5p−`, del: 5, txt: 'Deleción del brazo corto del cromosoma 5: llanto agudo parecido al maullido de un gato.' }
  };
  function karyo(id, sexo, k) {
    const S = SYN[id], g = P.g, W = P.W, H = P.H, cols = W >= 560 ? 8 : 6, cells = 23, rows = Math.ceil(cells / cols);
    const cw = (W - 20) / cols, ch = Math.min((H - 70) / rows, cw * 1.25), maxL = ch * .62, x0 = 10, y0 = 10;
    const sex = S.sex || (sexo === 'XY' ? ['X', 'Y'] : ['X', 'X']);
    for (let i = 0; i < cells; i++) {
      const c = i % cols, r = Math.floor(i / cols), cx = x0 + c * cw + cw / 2, base = y0 + r * ch + ch * .78;
      const list = i < 22 ? [i + 1, i + 1] : sex, extra = S.extra === i + 1;
      if (extra) list.push(i + 1);
      const n = list.length, w = Math.max(5, Math.min(9, cw * .1));
      list.forEach((chrom, q) => {
        const L = (typeof chrom === 'number' ? SIZE[chrom - 1] : chrom === 'X' ? 156 : 57) / 248 * maxL, x = cx + (q - (n - 1) / 2) * w * 1.9;
        const isNew = (extra && q === 2) || (i === 22 && S.sex && S.sex.length === 3 && q === 2);
        const del = S.del === i + 1 && q === 1, top = base - L, cut = del ? L * .3 : 0;
        g.save(); g.globalAlpha = isNew ? Math.min(1, k * 2) : 1; g.lineCap = 'round'; g.lineWidth = w;
        g.strokeStyle = isNew || del ? '#e53935' : chrom === 'X' ? '#d64592' : chrom === 'Y' ? '#2f73c9' : C('--fg');
        g.beginPath(); g.moveTo(x, base); g.lineTo(x, top + cut); g.stroke(); g.restore();
        if (del) { g.save(); g.setLineDash([3, 3]); g.strokeStyle = '#e53935'; g.lineWidth = 1.5; g.strokeRect(x - w, top - 1, w * 2, cut); g.restore(); }
        g.save(); g.fillStyle = C('--surface'); g.beginPath(); g.arc(x, top + cut + (L - cut) * .35, w * .32, 0, Math.PI * 2); g.fill(); g.restore();
      });
      text(i < 22 ? String(i + 1) : 'Sexual', cx, base + 12, extra || S.del === i + 1 || (i === 22 && S.sex) ? '#e53935' : '--muted', 11, 600);
    }
    const xs = sex.filter(s => s === 'X').length, barr = Math.max(0, xs - 1);
    text(S.kar(sexo), W / 2, H - 42, '--accent', 18);
    text(`Corpúsculos de Barr: ${barr} (X − 1)`, W / 2, H - 18, '--muted', 12, 600);
    return { barr, total: 46 + (S.extra ? 1 : 0) + (S.sex ? S.sex.length - 2 : 0) };
  }

  // ---------- modos ----------
  const st = { mode: 'gen', m: 'falciforme', syn: 'down', sexo: 'XX', k: 0 };
  const play = () => { st.k = K.REDUCE ? 1 : 0; K.loop(dt => { st.k = Math.min(1, st.k + dt / (st.mode === 'gen' ? 3.2 : 1)); return st.k < 1; }); };
  function geneInfo() {
    const M = MUT[st.m], p = protein(M.seq), o = protein(ORIG), fmtP = a => a.map(x => x === 'Stop' ? '<b style="color:#e53935">Stop</b>' : x).join(' – ');
    K.setExplain(`<h2>${M.name}${M.kind ? ' · ' + M.kind : ''}</h2><div class="row">${M.txt}</div><div class="row eq">Normal: ${fmtP(o)}</div><div class="row eq">Ahora: ${fmtP(p)}</div><div class="tip">Verde: aminoácido igual · naranja: cambiado · rojo: parada. Morado: letras leídas con el marco corrido.</div>`);
    const diff = p.filter((a, i) => a !== o[i]).length;
    K.setStats([['Aminoácidos', String(p.filter(a => a !== 'Stop').length)], ['Cambiados', String(diff)], ['Tipo', M.kind || '—']]);
  }
  function karInfo() {
    const S = SYN[st.syn], sex = S.sex || (st.sexo === 'XY' ? ['X', 'Y'] : ['X', 'X']);
    const total = 46 + (S.extra ? 1 : 0) + (S.sex ? S.sex.length - 2 : 0), barr = Math.max(0, sex.filter(s => s === 'X').length - 1);
    K.setExplain(`<h2>${S.name}: ${S.kar(st.sexo)}</h2><div class="row">${S.txt}</div><div class="tip">Las trisomías y monosomías vienen de una no disyunción en la anafase I o II.</div>`);
    K.setStats([['Cromosomas', String(total)], ['Corpúsculos de Barr', String(barr)]]);
  }
  function sim() {
    K.lead = 'Elige un tipo de mutación o un síndrome. Toca otra vez para repetir la animación.';
    const build = () => {
      document.getElementById('controls').innerHTML = '';
      K.buttons([['Mutación génica', () => { st.mode = 'gen'; build(); play(); }, st.mode === 'gen'], ['Cariotipo', () => { st.mode = 'kar'; build(); play(); }, st.mode === 'kar']]);
      if (st.mode === 'gen') { K.buttons(Object.entries(MUT).map(([id, M]) => [M.name, () => { st.m = id; build(); play(); }, st.m === id])); geneInfo(); }
      else {
        K.buttons(Object.entries(SYN).map(([id, S]) => [S.name, () => { st.syn = id; build(); play(); }, st.syn === id]));
        if (!SYN[st.syn].sex) K.buttons([['Mujer (XX)', () => { st.sexo = 'XX'; build(); play(); }, st.sexo === 'XX'], ['Varón (XY)', () => { st.sexo = 'XY'; build(); play(); }, st.sexo === 'XY']]);
        karInfo();
      }
    };
    K.draw = () => { if (st.mode === 'gen') gene(st.m, st.k); else karyo(st.syn, st.sexo, st.k); };
    build(); play();
  }
  // ---------- ejercicios resueltos ----------
  const EX = [
    { title: 'Anemia falciforme', sub: 'En la beta-globina el codón GAG pasa a GTG. ¿Qué tipo de mutación es y qué cambia en la proteína?', show: ['gen', 'original', 'falciforme', 'falciforme'],
      steps: [{ t: 'Cambia una sola letra (A por T): es una <b>sustitución</b>.' }, { t: 'GAG da ácido glutámico; GTG da valina.' }, { t: 'Otro aminoácido: mutación <b>misense</b>. La hemoglobina deforma los hematíes en hoz.' }], answer: 'Sustitución misense: valina en lugar de ácido glutámico.' },
    { title: 'Una letra de más', sub: 'Se inserta un nucleótido en el cuarto codón. ¿Por qué el efecto es mucho mayor que en una sustitución?', show: ['gen', 'original', 'insercion', 'insercion'],
      steps: [{ t: 'El ribosoma lee de tres en tres sin espacios.' }, { t: 'Al sumar una letra, todos los codones siguientes se leen corridos.' }, { t: 'Cambian todos los aminoácidos siguientes y aparece una <b>parada prematura</b>.' }], answer: 'Por el corrimiento del marco de lectura.' },
    { title: 'Niña de 45 cromosomas', sub: 'Talla baja, cuello alado, amenorrea y 45 cromosomas sin un sexual. ¿Diagnóstico y corpúsculos de Barr?', show: ['kar', 'normal', 'turner', 'turner'],
      steps: [{ t: 'Una persona normal tiene 46 cromosomas.' }, { t: 'Le falta un cromosoma sexual: <b>45,X0</b>, síndrome de Turner.' }, { t: 'Barr = número de X menos uno = 1 − 1 = <b>0</b>.' }], answer: 'Turner 45,X0, sin corpúsculo de Barr.' },
    { title: 'Varón de 47 cromosomas', sub: 'Varón con ginecomastia y atrofia testicular, 47 cromosomas. ¿Cariotipo y corpúsculos de Barr?', show: ['kar', 'normal', 'klinefelter', 'klinefelter'],
      steps: [{ t: 'Es varón: tiene un cromosoma Y.' }, { t: 'Tiene un X de más: <b>47,XXY</b>, síndrome de Klinefelter.' }, { t: 'Barr = 2 − 1 = <b>1</b>.' }], answer: 'Klinefelter 47,XXY, con un corpúsculo de Barr.' }
  ];
  function drawEx(Pl, ex, step, k) {
    const which = ex.show[step + 1], mode = ex.show[0];
    if (mode === 'gen') gene(which, step === 0 ? 1 : step === 1 ? k : 1); else { st.sexo = 'XX'; karyo(which, 'XX', step === 0 ? 1 : k); }
  }
  K.modes([['sim', 'Explorar'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') sim(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); }
  });
})();
