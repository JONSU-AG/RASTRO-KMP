/* Titulación ácido fuerte – base fuerte paso a paso: curva de pH, indicador y punto de equivalencia. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Titulación ácido-base', lead: 'Se agrega base gota a gota a un ácido. En el punto de equivalencia los moles de H⁺ y OH⁻ son iguales.', aspect: 1 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const IND = {
    fenol: { name: 'Fenolftaleína', range: [8.2, 10], c0: [250, 250, 245], c1: [236, 72, 153], txt: 'incolora en ácido, rosada desde pH ≈ 8,2' },
    tornasol: { name: 'Tornasol', range: [5, 8], c0: [231, 76, 60], c1: [52, 120, 219], txt: 'rojo en ácido, azul en base' },
    metilo: { name: 'Anaranjado de metilo', range: [3.1, 4.4], c0: [231, 76, 60], c1: [243, 176, 36], txt: 'rojo debajo de pH 3,1, amarillo encima de 4,4' }
  };
  const st = { Ca: .1, Va: 25, Cb: .1, Vb: 0, ind: 'fenol' };
  function pH(Ca, Va, Cb, Vb) { const na = Ca * Va, nb = Cb * Vb, Vt = Va + Vb; if (Math.abs(na - nb) < 1e-9) return 7; return nb < na ? -Math.log10((na - nb) / Vt) : 14 + Math.log10((nb - na) / Vt); }
  function color(ph, ind) { const I = IND[ind], t = Math.max(0, Math.min(1, (ph - I.range[0]) / (I.range[1] - I.range[0]))); const c = I.c0.map((v, i) => Math.round(v + (I.c1[i] - v) * t)); return `rgb(${c})`; }
  function scene(Ca, Va, Cb, Vb, ind, opt = {}) {
    const Vmax = Math.max(50, Ca * Va / Cb * 2);
    P.view(-Vmax * .12, Vmax * 1.04, -1.2, 25, { equal: false, pad: 18 });
    P.grid({ step: 10, stepY: 2, xLabel: 'V base (mL)', yLabel: 'pH', top: 14.3 });
    const Veq = Ca * Va / Cb;
    P.line([[-Vmax * .1, 7], [Vmax, 7]], C('--line'), { dashed: true, width: 1.5 });
    if (opt.eq !== false) { P.line([[Veq, 0], [Veq, 14]], C('--p'), { dashed: true, width: 2 }); P.tag('equivalencia: ' + fmt(Veq, 1) + ' mL', [Veq, 13.4], C('--p')); }
    const I = IND[ind]; P.rect([Vmax / 2, (I.range[0] + I.range[1]) / 2], Vmax, I.range[1] - I.range[0], color((I.range[0] + I.range[1]) / 2, ind), { alpha: .18 });
    P.plot(v => pH(Ca, Va, Cb, v), C('--line'), { from: 0, to: Vmax, width: 2, n: 600 });
    P.plot(v => pH(Ca, Va, Cb, v), C('--a'), { from: 0, to: Math.max(.01, Vb), width: 4, n: 600 });
    const ph = pH(Ca, Va, Cb, Vb); P.dot([Vb, ph], 8, C('--accent'));
    // Bureta y matraz (arriba)
    const bx = Vmax * .5, top = 24.2;
    P.rect([bx, top - 2.2], Vmax * .035, 4.2, C('--surface'), { stroke: C('--fg') });
    const lvl = Math.max(0, 4 - Vb / Vmax * 4); P.rect([bx, top - 4.3 + lvl / 2], Vmax * .028, lvl, 'rgba(52,152,219,.55)');
    P.line([[bx, top - 4.3], [bx, top - 5]], C('--fg'), { width: 3 });
    const fx = bx, fy = 16.2, fl = [[fx - Vmax * .03, fy + 2.4], [fx - Vmax * .03, fy + 1.6], [fx - Vmax * .1, fy], [fx + Vmax * .1, fy], [fx + Vmax * .03, fy + 1.6], [fx + Vmax * .03, fy + 2.4]];
    P.line(fl.slice(1, 5), C('--fg'), { width: 2.5, close: true, fill: color(ph, ind) });
    P.line(fl, C('--fg'), { width: 2.5 });
    P.tag('NaOH ' + fmt(Cb) + ' M', [bx + Vmax * .12, top - 1.5], C('--a')); P.tag('HCl ' + fmt(Ca) + ' M · ' + fmt(Va) + ' mL', [bx + Vmax * .24, fy + .8], C('--b'));
    P.tag('pH = ' + fmt(ph, 2), [bx - Vmax * .25, fy + 1], C('--accent'));
  }
  function sim() {
    K.lead = 'Agrega base con el deslizador. Mira el salto brusco de pH cerca del punto de equivalencia y el color del indicador.';
    const sync = () => { info(); K.redraw(); };
    K.slider('Volumen de NaOH agregado', { min: 0, max: 50, step: .5, value: st.Vb, unit: 'mL', d: 1 }, v => { st.Vb = v; sync(); });
    K.slider('Concentración del ácido', { min: .05, max: .2, step: .05, value: st.Ca, unit: 'M', d: 2 }, v => { st.Ca = v; sync(); });
    K.slider('Concentración de la base', { min: .05, max: .2, step: .05, value: st.Cb, unit: 'M', d: 2 }, v => { st.Cb = v; sync(); });
    K.buttons(Object.entries(IND).map(([id, I]) => [I.name, () => { st.ind = id; sync(); }]));
    K.draw = () => scene(st.Ca, st.Va, st.Cb, st.Vb, st.ind);
    info();
  }
  function info() {
    const na = st.Ca * st.Va, nb = st.Cb * st.Vb, ph = pH(st.Ca, st.Va, st.Cb, st.Vb), Veq = na / st.Cb;
    K.setExplain(`<h2>HCl + NaOH → NaCl + H₂O</h2>
      <div class="row eq">mmol de H⁺ = ${fmt(st.Ca)}·${fmt(st.Va)} = ${fmt(na)}; mmol de OH⁻ = ${fmt(st.Cb)}·${fmt(st.Vb)} = ${fmt(nb)}</div>
      <div class="row eq">${Math.abs(na - nb) < 1e-9 ? 'Iguales: neutralización completa → pH = 7' : nb < na ? `Sobra ácido: [H⁺] = ${fmt(na - nb)}/${fmt(st.Va + st.Vb)} → pH = ${fmt(ph)}` : `Sobra base: [OH⁻] = ${fmt(nb - na)}/${fmt(st.Va + st.Vb)} → pH = ${fmt(ph)}`}</div>
      <div class="row eq">Punto de equivalencia: Ma·Va = Mb·Vb → Vb = ${fmt(Veq, 1)} mL</div>
      <div class="row">${IND[st.ind].name}: ${IND[st.ind].txt}.</div>
      <div class="tip">Ácido fuerte con base fuerte: en la equivalencia el pH es 7 y la sal (NaCl) es neutra.</div>`);
    K.setStats([['pH', fmt(ph, 2)], ['V agregado', fmt(st.Vb, 1) + ' mL'], ['V equivalencia', fmt(Veq, 1) + ' mL']]);
  }
  const EX = [
    { title: 'Punto de equivalencia', sub: '25 mL de HCl 0,1 M se titulan con NaOH 0,1 M. ¿Qué volumen de base se necesita?', Vb: [0, 25],
      steps: [{ t: 'En la equivalencia: Ma·Va = Mb·Vb.' }, { t: '0,1·25 = 0,1·Vb → <b>Vb = 25 mL</b>, con pH = 7.' }], answer: 'Vb = 25 mL.' },
    { title: 'pH inicial', sub: '¿Cuál es el pH del HCl 0,1 M antes de agregar base?', Vb: [0, 0],
      steps: [{ t: 'Ácido fuerte: se disocia por completo, [H⁺] = 0,1 M = 10⁻¹ M.' }, { t: 'pH = −log 10⁻¹ = <b>1</b>.' }], answer: 'pH = 1.' },
    { title: 'Antes de la equivalencia', sub: 'Se han agregado 20 mL de NaOH 0,1 M a los 25 mL de HCl 0,1 M. Halla el pH.', Vb: [0, 20],
      steps: [{ t: 'mmol H⁺ = 2,5; mmol OH⁻ = 2. Sobran 0,5 mmol de H⁺.' }, { t: 'Volumen total = 45 mL → [H⁺] = 0,5/45 ≈ 0,0111 M.' }, { t: 'pH = −log 0,0111 ≈ <b>1,95</b>. Todavía es ácido.' }], answer: 'pH ≈ 1,95.' }
  ];
  K.modes([['sim', 'Titular'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'sim') sim(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => scene(.1, 25, .1, step >= ex.steps.length - 1 ? ex.Vb[1] * k : 0, 'fenol', { eq: step >= 1 || ex.title !== 'Punto de equivalencia' })); }
  });
})();
