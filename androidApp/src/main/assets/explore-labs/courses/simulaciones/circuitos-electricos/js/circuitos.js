/* Circuitos eléctricos paso a paso: serie, paralelo y mixto con ley de Ohm. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Circuitos eléctricos', lead: 'Ley de Ohm: V = I·R. La corriente sale del polo positivo, recorre el circuito y vuelve al negativo.', aspect: .78 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const st = { V: 12, R: [2, 4, 6], t: 0 };
  // Elementos del esquema
  function resistor(a, b, label, color = C('--fg')) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L], n = [-u[1], u[0]], pts = [a];
    const s0 = .3, s1 = .7, z = 8;
    pts.push([a[0] + dx * s0, a[1] + dy * s0]);
    for (let i = 1; i < z; i++) { const t = s0 + (s1 - s0) * i / z, w = (i % 2 ? 1 : -1) * .22; pts.push([a[0] + dx * t + n[0] * w, a[1] + dy * t + n[1] * w]); }
    pts.push([a[0] + dx * s1, a[1] + dy * s1], b); P.line(pts, color, { width: 3 });
    if (label) P.tag(label, [(a[0] + b[0]) / 2 + n[0] * .55, (a[1] + b[1]) / 2 + n[1] * .55], color);
  }
  function battery(a, b, V) { // vertical, + arriba
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    P.line([a, [m[0], m[1] + .15]], C('--fg'), { width: 3 }); P.line([[m[0], m[1] - .15], b], C('--fg'), { width: 3 });
    P.line([[m[0] - .45, m[1] + .15], [m[0] + .45, m[1] + .15]], C('--b'), { width: 4 }); P.line([[m[0] - .25, m[1] - .15], [m[0] + .25, m[1] - .15]], C('--b'), { width: 6 });
    P.tag('+', [m[0] + .6, m[1] + .35], C('--b')); P.tag(fmt(V) + ' V', [m[0] - .95, m[1]], C('--b'));
  }
  const wire = pts => P.line(pts, C('--fg'), { width: 3 });
  // Puntos de corriente que avanzan por un camino con rapidez proporcional a I
  function flow(path, I, t, color = C('--accent')) {
    const seg = []; let tot = 0; for (let i = 1; i < path.length; i++) { const l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(l); tot += l; }
    const n = Math.max(3, Math.round(tot * 1.2)), off = (t * I * .35) % (tot / n);
    for (let k = 0; k < n; k++) { let d = (k * tot / n + off) % tot, i = 0; while (d > seg[i]) d -= seg[i++]; const a = path[i], b = path[i + 1], f = d / seg[i]; P.dot([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], 4.5, color, false); }
  }
  function solve(kind, V, R) {
    if (kind === 'serie') { const Req = R[0] + R[1] + R[2], I = V / Req; return { Req, I, Ib: [I, I, I], Vb: R.map(r => I * r) }; }
    if (kind === 'paralelo') { const Ib = R.map(r => V / r), I = Ib[0] + Ib[1] + Ib[2]; return { Req: V / I, I, Ib, Vb: [V, V, V] }; }
    const R23 = R[1] * R[2] / (R[1] + R[2]), Req = R[0] + R23, I = V / Req, V23 = I * R23; return { Req, I, R23, Ib: [I, V23 / R[1], V23 / R[2]], Vb: [I * R[0], V23, V23] };
  }
  function scheme(kind, V, R, t, sol, show = { flow: true, labels: true }) {
    P.view(-4.6, 4.6, -3.2, 3.2);
    const lab = i => show.labels ? `R${i + 1} = ${fmt(R[i])} Ω` : `R${i + 1}`;
    battery([-3.5, -2.2], [-3.5, 2.2], V);
    if (kind === 'serie') {
      wire([[-3.5, 2.2], [-2.2, 2.2]]); resistor([-2.2, 2.2], [2.2, 2.2], lab(0)); wire([[2.2, 2.2], [3.5, 2.2]]); resistor([3.5, 2.2], [3.5, -2.2], lab(1)); wire([[3.5, -2.2], [2.2, -2.2]]); resistor([2.2, -2.2], [-2.2, -2.2], lab(2)); wire([[-2.2, -2.2], [-3.5, -2.2]]);
      if (show.flow) flow([[-3.5, 2.2], [3.5, 2.2], [3.5, -2.2], [-3.5, -2.2], [-3.5, 2.2]], sol.I, t);
    } else if (kind === 'paralelo') {
      wire([[-3.5, 2.2], [3.2, 2.2]]); wire([[-3.5, -2.2], [3.2, -2.2]]);
      [-1.4, .9, 3.2].forEach((x, i) => { resistor([x, 2.2], [x, -2.2], lab(i)); if (show.flow) flow([[-3.5, 2.2], [x, 2.2], [x, -2.2], [-3.5, -2.2]], sol.Ib[i], t + i * .37); });
    } else {
      wire([[-3.5, 2.2], [-2.6, 2.2]]); resistor([-2.6, 2.2], [.6, 2.2], lab(0)); wire([[.6, 2.2], [3.4, 2.2]]); wire([[-3.5, -2.2], [3.4, -2.2]]);
      resistor([1.2, 2.2], [1.2, -2.2], lab(1)); resistor([3.4, 2.2], [3.4, -2.2], lab(2));
      if (show.flow) { flow([[-3.5, 2.2], [1.2, 2.2], [1.2, -2.2], [-3.5, -2.2]], sol.Ib[1], t); flow([[-3.5, 2.2], [3.4, 2.2], [3.4, -2.2], [-3.5, -2.2]], sol.Ib[2], t + .5); }
    }
    if (show.I !== false) P.tag('I = ' + fmt(sol.I) + ' A', [-2.3, 0], C('--accent'));
  }
  let kind = 'serie';
  function simulate(k) {
    kind = k;
    K.lead = { serie: 'En serie la corriente es la misma en todo el circuito y los voltajes se reparten.', paralelo: 'En paralelo todas las ramas tienen el mismo voltaje y la corriente se reparte.', mixto: 'R1 está en serie con el grupo R2 ∥ R3.' }[k];
    const sync = () => { info(); K.redraw(); };
    K.slider('Voltaje de la fuente V', { min: 1, max: 30, step: 1, value: st.V, unit: 'V', d: 0 }, v => { st.V = v; sync(); });
    [0, 1, 2].forEach(i => K.slider(`Resistencia R${i + 1}`, { min: 1, max: 20, step: 1, value: st.R[i], unit: 'Ω', d: 0 }, v => { st.R[i] = v; sync(); }));
    K.draw = () => scheme(kind, st.V, st.R, st.t, solve(kind, st.V, st.R));
    K.loop(dt => { st.t += dt; return true; });
    info();
  }
  function info() {
    const s = solve(kind, st.V, st.R), R = st.R, V = st.V;
    const body = kind === 'serie' ? `<div class="row eq">Req = R1 + R2 + R3 = ${fmt(R[0])} + ${fmt(R[1])} + ${fmt(R[2])} = ${fmt(s.Req)} Ω</div><div class="row eq">I = V / Req = ${fmt(V)} / ${fmt(s.Req)} = <b>${fmt(s.I)} A</b> (igual en todas)</div><div class="row eq">V1 = ${fmt(s.Vb[0])} V, V2 = ${fmt(s.Vb[1])} V, V3 = ${fmt(s.Vb[2])} V (suman ${fmt(V)} V)</div>`
      : kind === 'paralelo' ? `<div class="row eq">1/Req = 1/${fmt(R[0])} + 1/${fmt(R[1])} + 1/${fmt(R[2])} → Req = ${fmt(s.Req)} Ω</div><div class="row eq">I1 = ${fmt(s.Ib[0])} A, I2 = ${fmt(s.Ib[1])} A, I3 = ${fmt(s.Ib[2])} A</div><div class="row eq">I total = <b>${fmt(s.I)} A</b> (suma de ramas)</div>`
      : `<div class="row eq">R2 ∥ R3 = (${fmt(R[1])}·${fmt(R[2])})/(${fmt(R[1])} + ${fmt(R[2])}) = ${fmt(s.R23)} Ω</div><div class="row eq">Req = ${fmt(R[0])} + ${fmt(s.R23)} = ${fmt(s.Req)} Ω → I = <b>${fmt(s.I)} A</b></div><div class="row eq">V1 = ${fmt(s.Vb[0])} V; V2 = V3 = ${fmt(s.Vb[1])} V; I2 = ${fmt(s.Ib[1])} A, I3 = ${fmt(s.Ib[2])} A</div>`;
    K.setExplain(`<h2>Circuito ${kind}</h2>${body}<div class="row eq">Potencia P = V·I = ${fmt(V * s.I)} W</div><div class="tip">Los puntos naranjas representan la corriente: van más rápido donde hay más corriente.</div>`);
    K.setStats([['Req', fmt(s.Req) + ' Ω'], ['I total', fmt(s.I) + ' A'], ['Potencia', fmt(V * s.I) + ' W']]);
  }
  const EX = [
    { title: 'Resistencias en serie', sub: 'R1 = 2 Ω, R2 = 3 Ω y R3 = 5 Ω en serie con 20 V. Halla la corriente y el voltaje de cada una.', kind: 'serie', V: 20, R: [2, 3, 5],
      steps: [{ t: 'En serie se suman: Req = 2 + 3 + 5 = <b>10 Ω</b>.' }, { t: 'Ley de Ohm: I = 20 / 10 = <b>2 A</b>, la misma en las tres.' }, { t: 'V1 = 2·2 = 4 V, V2 = 2·3 = 6 V, V3 = 2·5 = 10 V. Suman 20 V.' }], answer: 'I = 2 A; 4 V, 6 V y 10 V.' },
    { title: 'Resistencias en paralelo', sub: 'R1 = 6 Ω, R2 = 3 Ω y R3 = 2 Ω en paralelo con 12 V. Halla Req y la corriente total.', kind: 'paralelo', V: 12, R: [6, 3, 2],
      steps: [{ t: '1/Req = 1/6 + 1/3 + 1/2 = 1/6 + 2/6 + 3/6 = 1 → <b>Req = 1 Ω</b> (menor que la más pequeña).' }, { t: 'Cada rama recibe los 12 V: I1 = 12/6 = 2 A, I2 = 12/3 = 4 A, I3 = 12/2 = 6 A.' }, { t: 'I total = 2 + 4 + 6 = <b>12 A</b> = 12 V / 1 Ω.' }], answer: 'Req = 1 Ω e I = 12 A.' },
    { title: 'Circuito mixto', sub: 'R1 = 4 Ω en serie con R2 = R3 = 12 Ω en paralelo, con 30 V. Halla la corriente total.', kind: 'mixto', V: 30, R: [4, 12, 12],
      steps: [{ t: 'Paralelo de iguales: R2 ∥ R3 = 12/2 = <b>6 Ω</b>.' }, { t: 'Serie con R1: Req = 4 + 6 = <b>10 Ω</b>.' }, { t: 'I = 30/10 = <b>3 A</b>. V1 = 12 V y el paralelo recibe 18 V: 1,5 A por cada rama.' }], answer: 'I = 3 A.' }
  ];
  let tt = 0;
  K.modes([['serie', 'Serie'], ['paralelo', 'Paralelo'], ['mixto', 'Mixto'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => { tt += .03; scheme(ex.kind, ex.V, ex.R, tt, solve(ex.kind, ex.V, ex.R), { flow: step >= 1, labels: true, I: step >= 1 }); }); }
    else simulate(m);
  });
})();
