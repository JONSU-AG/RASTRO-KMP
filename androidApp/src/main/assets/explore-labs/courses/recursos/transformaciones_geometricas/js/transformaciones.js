/* Transformaciones geométricas paso a paso: traslación, rotación, reflexión y homotecia. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Transformaciones geométricas', lead: 'Una transformación mueve cada punto con una misma regla. Mira qué cambia y qué se conserva.', aspect: 1 });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const TRI = [[1, 1], [4, 1], [2, 3]], N = ['A', 'B', 'C'];
  const T = {
    tras: { name: 'Traslación', rule: p => `(x + ${fmt(p.a)}; y + ${fmt(p.b)})`, f: (p, [x, y]) => [x + p.a, y + p.b], keeps: 'Conserva forma, tamaño y orientación: la figura solo se desliza.' },
    rot: { name: 'Rotación respecto del origen', rule: p => ({ 90: '(−y; x)', 180: '(−x; −y)', 270: '(y; −x)' }[p.g] || `giro de ${fmt(p.g)}°`), f: (p, [x, y]) => { const a = p.g * Math.PI / 180; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }, keeps: 'Conserva forma y tamaño; la figura gira alrededor del origen (sentido antihorario).' },
    ref: { name: 'Reflexión', rule: p => ({ x: '(x; −y) respecto del eje x', y: '(−x; y) respecto del eje y', d: '(y; x) respecto de y = x' }[p.e]), f: (p, [x, y]) => p.e === 'x' ? [x, -y] : p.e === 'y' ? [-x, y] : [y, x], keeps: 'Conserva forma y tamaño, pero invierte la orientación (como un espejo).' },
    hom: { name: 'Homotecia con centro en el origen', rule: p => `(${fmt(p.k)}x; ${fmt(p.k)}y)`, f: (p, [x, y]) => [p.k * x, p.k * y], keeps: 'Conserva la forma y los ángulos; las longitudes se multiplican por |k| y el área por k².' }
  };
  const area = t => Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2;
  function draw(kind, p, k = 1) {
    P.view(-7, 7, -7, 7); P.grid({ step: 1, every: 2 });
    const img = TRI.map(q => { const r = T[kind].f(p, q); return [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k]; });
    if (kind === 'ref') P.line(p.e === 'x' ? [[-7, 0], [7, 0]] : p.e === 'y' ? [[0, -7], [0, 7]] : [[-7, -7], [7, 7]], C('--p'), { width: 3, dashed: true });
    if (kind === 'tras') P.arrow(TRI[0], [TRI[0][0] + p.a * k, TRI[0][1] + p.b * k], C('--p'), { label: 'vector', width: 2.5, dashed: true });
    if (kind === 'hom') TRI.forEach((q, i) => P.line([[0, 0], img[i]], C('--line'), { width: 1.5, dashed: true }));
    P.line(TRI, C('--a'), { close: true, fill: 'rgba(31,111,209,.15)', width: 3 });
    P.line(img, C('--b'), { close: true, fill: 'rgba(224,101,26,.18)', width: 3 });
    TRI.forEach((q, i) => { P.dot(q, 5, C('--a'), false); P.tag(N[i], q, C('--a'), -12, -12); P.dot(img[i], 5, C('--b'), false); P.tag(N[i] + '′', img[i], C('--b'), 12, -12); });
    return img;
  }
  const st = { kind: 'tras', a: 3, b: -4, g: 90, e: 'y', k: 2 };
  function setup(kind) {
    st.kind = kind; const sync = () => { info(); K.redraw(); };
    K.lead = T[kind].keeps;
    if (kind === 'tras') { K.slider('Desplazamiento en x', { min: -6, max: 6, step: 1, value: st.a, d: 0 }, v => { st.a = v; sync(); }); K.slider('Desplazamiento en y', { min: -6, max: 6, step: 1, value: st.b, d: 0 }, v => { st.b = v; sync(); }); }
    if (kind === 'rot') K.buttons([90, 180, 270].map(g => [g + '°', () => { st.g = g; sync(); }]));
    if (kind === 'rot') K.slider('Ángulo de giro', { min: 0, max: 360, step: 15, value: st.g, unit: '°', d: 0 }, v => { st.g = v; sync(); });
    if (kind === 'ref') K.buttons([['Eje x', () => { st.e = 'x'; sync(); }], ['Eje y', () => { st.e = 'y'; sync(); }], ['Recta y = x', () => { st.e = 'd'; sync(); }]]);
    if (kind === 'hom') K.slider('Razón k', { min: -2, max: 2, step: .5, value: st.k, d: 1 }, v => { st.k = v; sync(); });
    K.draw = () => draw(st.kind, st);
    info();
  }
  function info() {
    const t = T[st.kind], img = TRI.map(q => t.f(st, q));
    K.setExplain(`<h2>${t.name}</h2>
      <div class="row eq">Regla: (x; y) → ${t.rule(st)}</div>
      ${TRI.map((q, i) => `<div class="row eq"><span class="a">${N[i]}(${fmt(q[0])}; ${fmt(q[1])})</span> → <span class="b">${N[i]}′(${fmt(img[i][0])}; ${fmt(img[i][1])})</span></div>`).join('')}
      <div class="row eq">Área: ${fmt(area(TRI))} → ${fmt(area(img))}</div>
      <div class="tip">${t.keeps}</div>`);
  }
  const EX = [
    { title: 'Trasladar un punto', sub: 'Traslada el triángulo con el vector (3; −4). ¿Dónde queda A(1; 1)?', kind: 'tras', p: { a: 3, b: -4 },
      steps: [{ t: 'La regla es (x; y) → (x + 3; y − 4).' }, { t: 'A′ = (1 + 3; 1 − 4) = <b>(4; −3)</b>. Todos los vértices se mueven igual.' }], answer: 'A′(4; −3).' },
    { title: 'Girar 90°', sub: 'Rota el triángulo 90° en sentido antihorario respecto del origen. ¿Dónde queda B(4; 1)?', kind: 'rot', p: { g: 90 },
      steps: [{ t: 'Rotación de 90°: (x; y) → (−y; x).' }, { t: 'B′ = (−1; 4). El triángulo conserva su tamaño.' }], answer: 'B′(−1; 4).' },
    { title: 'Homotecia de razón 2', sub: 'Aplica una homotecia de centro O y razón 2. ¿Qué pasa con los lados y el área?', kind: 'hom', p: { k: 2 },
      steps: [{ t: 'Regla: (x; y) → (2x; 2y): C(2; 3) pasa a C′(4; 6).' }, { t: 'Cada lado se duplica.' }, { t: 'El área se multiplica por k² = <b>4</b>: de 3 a 12 unidades².' }], answer: 'Lados ×2 y área ×4.' }
  ];
  K.modes([['tras', 'Traslación'], ['rot', 'Rotación'], ['ref', 'Reflexión'], ['hom', 'Homotecia'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => draw(ex.kind, ex.p, step === 0 ? k : 1)); } else setup(m);
  });
})();
