/* Ondas mecánicas paso a paso: transversal y longitudinal, λ, A, f y v = λ·f. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Ondas mecánicas', lead: 'La onda lleva energía de un lugar a otro; las partículas del medio solo vibran en su sitio.', aspect: .7 });
  const { P, fmt } = K;
  const C = n => P.color(n), TAU = Math.PI * 2;
  const st = { A: 1.5, lam: 4, f: .5, t: 0, kind: 'trans' };
  const y = (x, t, A = st.A, lam = st.lam, f = st.f) => A * Math.sin(TAU * (x / lam - f * t));
  function wave(A, lam, f, t, kind, show = {}) {
    P.view(-.6, 12.6, -4, 4, { equal: false }); P.grid({ step: 1, stepY: 1, xLabel: 'x (m)', yLabel: kind === 'trans' ? 'y (m)' : '' });
    if (kind === 'trans') {
      P.plot(x => y(x, t, A, lam, f), C('--a'), { from: 0, to: 12, width: 4 });
      const xc = ((lam / 4 + f * t * lam) % lam) + (show.shift || 0), xv = xc + lam / 2;
      if (show.marks !== false) { P.dot([xc, A], 7, C('--r')); P.tag('cresta', [xc, A], C('--r'), 0, -18); if (xv < 12) { P.dot([xv, -A], 7, C('--b')); P.tag('valle', [xv, -A], C('--b'), 0, 18); } }
      if (show.lam !== false && xc + lam < 12.3) { P.line([[xc, A + .8], [xc + lam, A + .8]], C('--p'), { width: 2.5 }); P.tag('λ = ' + fmt(lam) + ' m', [xc + lam / 2, A + .8], C('--p'), 0, -14); }
      if (show.amp !== false) { P.line([[11.8, 0], [11.8, A]], C('--accent'), { width: 2.5 }); P.tag('A', [11.8, A / 2], C('--accent'), -14, 0); }
      const px = 2; P.line([[px, -A], [px, A]], C('--line'), { width: 2, dashed: true }); P.dot([px, y(px, t, A, lam, f)], 9, C('--accent'));
    } else {
      for (let i = 0; i <= 60; i++) { const x0 = i * .2, x = x0 + .25 * A * Math.sin(TAU * (x0 / lam - f * t)); P.line([[x, -2.2], [x, 2.2]], i === 10 ? C('--accent') : C('--a'), { width: i === 10 ? 4 : 2 }); }
      P.tagPx('Zonas juntas: compresiones · zonas separadas: enrarecimientos', P.W / 2, P.sy(-3), C('--muted'), 13);
    }
  }
  function simulate(kind) {
    st.kind = kind;
    K.lead = kind === 'trans' ? 'Transversal: el medio vibra perpendicular a la dirección de la onda (cuerda, olas). El punto naranja solo sube y baja.' : 'Longitudinal: el medio vibra en la misma dirección de la onda (sonido, resorte). La línea naranja va y viene.';
    const sync = () => { info(); K.redraw(); };
    K.slider('Amplitud A', { min: .5, max: 3, step: .25, value: st.A, unit: 'm', d: 2 }, v => { st.A = v; sync(); });
    K.slider('Longitud de onda λ', { min: 2, max: 8, step: .5, value: st.lam, unit: 'm', d: 1 }, v => { st.lam = v; sync(); });
    K.slider('Frecuencia f', { min: .1, max: 2, step: .1, value: st.f, unit: 'Hz', d: 1 }, v => { st.f = v; sync(); });
    K.draw = () => wave(st.A, st.lam, st.f, st.t, st.kind);
    K.loop(dt => { st.t += dt; return true; });
    info();
  }
  function info() {
    K.setExplain(`<h2>Elementos de la onda</h2>
      <div class="row eq">v = λ·f = ${fmt(st.lam)} · ${fmt(st.f)} = <b>${fmt(st.lam * st.f)} m/s</b></div>
      <div class="row eq">T = 1/f = ${fmt(1 / st.f)} s (tiempo de una oscilación)</div>
      <div class="row">Amplitud A = ${fmt(st.A)} m: la mayor separación desde la posición de equilibrio. No cambia la velocidad.</div>
      <div class="tip">En un periodo T la onda avanza exactamente una longitud de onda λ. Entre una cresta y el valle siguiente hay λ/2.</div>`);
    K.setStats([['Velocidad', fmt(st.lam * st.f) + ' m/s'], ['Periodo', fmt(1 / st.f) + ' s'], ['Frecuencia', fmt(st.f) + ' Hz']]);
  }
  const EX = [
    { title: 'Velocidad de una onda', sub: 'Una onda tiene λ = 2 m y f = 5 Hz. ¿Cuál es su velocidad?',
      steps: [{ t: 'Identifica los datos: λ = 2 m (distancia entre crestas) y f = 5 Hz (5 oscilaciones por segundo).' }, { t: 'v = λ·f = 2 · 5 = <b>10 m/s</b>.' }], answer: 'v = 10 m/s.', p: [1.5, 2, 0] },
    { title: 'Contar crestas', sub: 'Entre la 1.ª y la 4.ª cresta hay 12 m. Halla λ.',
      steps: [{ t: 'De la 1.ª a la 4.ª cresta hay <b>3</b> longitudes de onda (no 4).' }, { t: 'λ = 12 / 3 = <b>4 m</b>.' }], answer: 'λ = 4 m.', p: [1.5, 4, 0], crests: true },
    { title: 'Periodo y distancia', sub: 'Una onda de 4 Hz viaja a 20 m/s. Halla su periodo y su longitud de onda.',
      steps: [{ t: 'T = 1/f = 1/4 = <b>0,25 s</b>.' }, { t: 'λ = v/f = 20/4 = <b>5 m</b>: en 0,25 s la onda avanza 5 m.' }], answer: 'T = 0,25 s y λ = 5 m.', p: [1.5, 5, 0] }
  ];
  function drawEx(Pl, ex, step, k) {
    const [A, lam] = ex.p;
    wave(A, lam, 0, 0, 'trans', { lam: step >= 1 || !ex.crests, amp: true, marks: !ex.crests });
    if (ex.crests) { for (let i = 0; i < 4; i++) { const x = lam / 4 + i * lam; if (x <= 12.5) { P.dot([x, A], 8, C('--r')); P.tag(String(i + 1) + '.ª', [x, A], C('--r'), 0, -18); } } if (step >= 1) { P.line([[lam / 4, -A - .9], [lam / 4 + 3 * lam * k, -A - .9]], C('--p'), { width: 3 }); P.tag('12 m = 3λ', [lam / 4 + 1.5 * lam, -A - .9], C('--p'), 0, 16); } }
  }
  K.modes([['trans', 'Transversal'], ['long', 'Longitudinal'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, drawEx); } else simulate(m);
  });
})();
