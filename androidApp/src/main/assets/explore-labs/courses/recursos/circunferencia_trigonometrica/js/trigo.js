/* Circunferencia trigonométrica paso a paso: seno, coseno y tangente como segmentos. RASTRO (MIT). */
(() => {
  let mode = 'circ';
  const st = { deg: 30, drag: false };
  const K = RastroLab.init({ title: 'Circunferencia trigonométrica', lead: 'En una circunferencia de radio 1, el punto del ángulo θ tiene coordenadas (cos θ; sen θ).', aspect: 1,
    onPointer(type, e, P) {
      if (mode !== 'circ') return;
      const [px, py] = K.local(e);
      if (type === 'down') { st.drag = true; K.canvas.setPointerCapture(e.pointerId); }
      if ((type === 'down' || type === 'move') && st.drag) { let a = Math.atan2(P.wy(py), P.wx(px)) * 180 / Math.PI; if (a < 0) a += 360; const near = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330, 360].find(n => Math.abs(n - a) < 3); st.deg = Math.round(near ?? a) % 360; slider && slider.set(st.deg); info(); K.redraw(); }
      if (type === 'up') st.drag = false;
    } });
  const { P, fmt } = K;
  const C = n => P.color(n), rad = d => d * Math.PI / 180;
  const EXACT = { 0: ['0', '1', '0'], 30: ['1/2', '√3/2', '√3/3'], 45: ['√2/2', '√2/2', '1'], 60: ['√3/2', '1/2', '√3'], 90: ['1', '0', 'no existe'] };
  function exact(d) {
    d = ((d % 360) + 360) % 360;
    const ref = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d, e = EXACT[ref];
    if (!e) return null;
    const sS = d > 180 && d < 360 ? -1 : 1, sC = d > 90 && d < 270 ? -1 : 1, sT = sS * sC;
    const sg = (s, v) => v === '0' || v === 'no existe' ? v : (s < 0 ? '−' : '') + v;
    return [sg(sS, e[0]), sg(sC, e[1]), ref === 90 ? 'no existe' : sg(sT, e[2]), ref];
  }
  function circle(deg, opt = {}) {
    P.view(-1.7, 1.7, -1.7, 1.7); P.grid({ step: .5, every: 1 });
    const pts = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2; pts.push([Math.cos(a), Math.sin(a)]); } P.line(pts, C('--fg'), { width: 2.5 });
    ['I', 'II', 'III', 'IV'].forEach((q, i) => { const a = rad(45 + 90 * i); P.tag(q, [Math.cos(a) * 1.4, Math.sin(a) * 1.4], C('--muted')); });
    const a = rad(deg), c = Math.cos(a), s = Math.sin(a);
    if (opt.tan !== false && Math.abs(c) > .05) { const t = s / c; if (Math.abs(t) < 1.65) { P.line([[1, -1.65], [1, 1.65]], C('--line'), { width: 1.5, dashed: true }); P.line([[0, 0], [1, t]], C('--line'), { width: 1.5, dashed: true }); P.line([[1, 0], [1, t]], C('--b'), { width: 5 }); P.tag('tan', [1, t / 2], C('--b'), 26, 0); } }
    P.line([[0, 0], [c, s]], C('--fg'), { width: 2.5 });
    if (opt.cos !== false) { P.line([[0, 0], [c, 0]], C('--a'), { width: 5 }); P.tag('cos', [c / 2, 0], C('--a'), 0, s >= 0 ? 16 : -16); }
    if (opt.sin !== false) { P.line([[c, 0], [c, s]], C('--r'), { width: 5 }); P.tag('sen', [c, s / 2], C('--r'), c >= 0 ? 24 : -24, 0); }
    if (deg % 360) P.arc([0, 0], 30, 0, deg, C('--p'), fmt(deg, 0) + '°');
    P.dot([c, s], 9, C('--accent'));
    if (opt.ref) { const e = exact(deg); if (e && e[3] !== deg % 360) P.tag('ángulo de referencia ' + e[3] + '°', [0, -1.55], C('--p')); }
  }
  let slider = null;
  function circMode() {
    K.lead = 'Arrastra el punto naranja o usa los ángulos notables. Las flechas de colores son sen, cos y tan.';
    slider = K.slider('Ángulo θ', { min: 0, max: 359, step: 1, value: st.deg, unit: '°', d: 0 }, v => { st.deg = v; info(); K.redraw(); });
    K.buttons([30, 45, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(d => [d + '°', () => { st.deg = d; slider.set(d); info(); K.redraw(); }]));
    K.draw = () => circle(st.deg, { ref: true });
    info();
  }
  function info() {
    const a = rad(st.deg), e = exact(st.deg), q = st.deg === 0 || st.deg % 90 === 0 ? 'sobre un eje' : `cuadrante ${['I', 'II', 'III', 'IV'][Math.floor(st.deg / 90)]}`;
    K.setExplain(`<h2>θ = ${st.deg}° (${q})</h2>
      <div class="row eq"><span class="r">sen θ</span> = ${e ? e[0] + ' ≈ ' : ''}${fmt(Math.sin(a), 3)}</div>
      <div class="row eq"><span class="a">cos θ</span> = ${e ? e[1] + ' ≈ ' : ''}${fmt(Math.cos(a), 3)}</div>
      <div class="row eq"><span class="b">tan θ</span> = ${e ? e[2] : ''}${Math.abs(Math.cos(a)) > 1e-9 && (!e || e[2] !== 'no existe') ? (e ? ' ≈ ' : '') + fmt(Math.tan(a), 3) : ''}</div>
      <div class="row eq">sen²θ + cos²θ = ${fmt(Math.sin(a) ** 2 + Math.cos(a) ** 2, 3)}</div>
      <div class="tip">Signos: en el I todo es positivo; en el II solo el seno; en el III solo la tangente; en el IV solo el coseno.</div>`);
    K.setStats([['Radianes', fmt(a, 3)], ['Signo de sen', Math.sin(a) >= -1e-9 ? '+' : '−'], ['Signo de cos', Math.cos(a) >= -1e-9 ? '+' : '−']]);
  }
  const EX = [
    { title: 'Reducción al primer cuadrante', sub: 'Calcula sen 150°.', d: 150,
      steps: [{ t: '150° está en el II cuadrante.' }, { t: 'Ángulo de referencia: 180° − 150° = <b>30°</b>.' }, { t: 'En el II cuadrante el seno es positivo: sen 150° = sen 30° = <b>1/2</b>.' }], answer: 'sen 150° = 1/2.' },
    { title: 'Coseno en el III cuadrante', sub: 'Calcula cos 240°.', d: 240,
      steps: [{ t: '240° está en el III cuadrante.' }, { t: 'Ángulo de referencia: 240° − 180° = <b>60°</b>.' }, { t: 'En el III el coseno es negativo: cos 240° = −cos 60° = <b>−1/2</b>.' }], answer: 'cos 240° = −1/2.' },
    { title: 'Tangente en el IV cuadrante', sub: 'Calcula tan 315°.', d: 315,
      steps: [{ t: '315° está en el IV cuadrante.' }, { t: 'Ángulo de referencia: 360° − 315° = <b>45°</b>.' }, { t: 'En el IV la tangente es negativa: tan 315° = −tan 45° = <b>−1</b>.' }], answer: 'tan 315° = −1.' }
  ];
  K.modes([['circ', 'Circunferencia'], ['ej', 'Ejercicios resueltos']], m => {
    mode = m;
    if (m === 'circ') circMode(); else { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => { const d = step === 0 ? ex.d * k : ex.d; circle(d, { ref: step >= 1, tan: step >= 2 || ex.d === 315, sin: true, cos: true }); }); }
  });
})();
