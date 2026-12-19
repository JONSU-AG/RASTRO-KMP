/* Números complejos paso a paso en el plano de Argand. RASTRO (MIT). */
(() => {
  let mode = 'forma';
  const st = { z1: [3, 2], z2: [1, -2], drag: null };
  const K = RastroLab.init({ title: 'Números complejos', lead: 'z = a + bi es un punto (o flecha) del plano: a en el eje real e b en el imaginario.', aspect: .95,
    onPointer(type, e, P) {
      if (mode === 'ej') return;
      const [px, py] = K.local(e);
      if (type === 'down') { let best = null, bd = 34; for (const k of mode === 'forma' ? ['z1'] : ['z1', 'z2']) { const [x, y] = st[k], d = Math.hypot(P.sx(x) - px, P.sy(y) - py); if (d < bd) { bd = d; best = k; } } st.drag = best; if (best) K.canvas.setPointerCapture(e.pointerId); }
      else if (type === 'move' && st.drag) { const sn = v => Math.max(-6, Math.min(6, Math.round(v * 2) / 2)); st[st.drag] = [sn(P.wx(px)), sn(P.wy(py))]; info(); K.redraw(); }
      else if (type === 'up') st.drag = null;
    } });
  const { P, fmt } = K;
  const C = n => P.color(n);
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const mod = z => Math.hypot(z[0], z[1]), arg = z => { let a = Math.atan2(z[1], z[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
  const str = z => `${fmt(z[0])} ${z[1] < 0 ? '−' : '+'} ${fmt(Math.abs(z[1]))}i`;
  const O = [0, 0];
  function plane(r) { P.view(-r, r, -r, r); P.grid({ step: 1, every: r > 8 ? 2 : 1, xLabel: 'Re', yLabel: 'Im' }); }
  function vec(z, color, label, from = O, opt = {}) { P.arrow(from, [from[0] + z[0], from[1] + z[1]], color, { label, ...opt }); }
  function draw() {
    const z1 = st.z1, z2 = st.z2;
    if (mode === 'forma') {
      plane(7); P.line([[0, 0], [z1[0], 0], [z1[0], z1[1]]], C('--a'), { dashed: true, width: 2 });
      vec(z1, C('--a'), 'z = ' + str(z1)); vec([z1[0], -z1[1]], C('--muted'), 'z̄ (conjugado)', O, { dashed: true, width: 2.5 });
      if (mod(z1) > .3) P.arc(O, 40, 0, arg(z1), C('--p'), fmt(arg(z1), 1) + '°');
      P.dot(z1, 9, C('--a'));
    } else if (mode === 'suma') {
      const s = add(z1, z2); plane(Math.max(7, Math.ceil(Math.max(...s.map(Math.abs))) + 1));
      vec(z1, C('--a'), 'z₁'); vec(z2, C('--b'), 'z₂'); vec(z2, C('--b'), '', z1, { dashed: true, width: 2.5 }); vec(s, C('--r'), 'z₁ + z₂', O, { width: 5 });
      P.dot(z1, 9, C('--a')); P.dot(z2, 9, C('--b'));
    } else if (mode === 'producto') {
      const p = mul(z1, z2), r = Math.max(7, Math.ceil(Math.max(...p.map(Math.abs))) + 1); plane(r);
      vec(z1, C('--a'), 'z₁'); vec(z2, C('--b'), 'z₂'); vec(p, C('--r'), 'z₁·z₂', O, { width: 5 });
      if (mod(z1) > .3) P.arc(O, 34, 0, arg(z1), C('--a')); if (mod(p) > .3) P.arc(O, 52, 0, arg(p), C('--r'), fmt(arg(p), 1) + '°');
      P.dot(z1, 9, C('--a')); P.dot(z2, 9, C('--b'));
    }
  }
  function info() {
    const z1 = st.z1, z2 = st.z2, r = mod(z1), th = arg(z1);
    if (mode === 'forma') K.setExplain(`<h2>Formas de un complejo</h2>
      <div class="row eq">Binómica: z = ${str(z1)}</div>
      <div class="row eq">Módulo: |z| = √(${fmt(z1[0])}² + ${fmt(z1[1])}²) = ${fmt(r)}</div>
      <div class="row eq">Argumento: θ = ${fmt(th, 1)}°</div>
      <div class="row eq">Polar: z = ${fmt(r)}(cos ${fmt(th, 1)}° + i·sen ${fmt(th, 1)}°)</div>
      <div class="row eq">Conjugado: z̄ = ${str([z1[0], -z1[1]])} (reflejo en el eje real)</div>
      <div class="tip">Arrastra el punto azul. Prueba z = 3 + 4i: su módulo es 5.</div>`);
    else if (mode === 'suma') { const s = add(z1, z2); K.setExplain(`<h2>Suma: como vectores</h2>
      <div class="row eq">z₁ = ${str(z1)} &nbsp; z₂ = ${str(z2)}</div>
      <div class="row eq">z₁ + z₂ = (${fmt(z1[0])} + ${fmt(z2[0])}) + (${fmt(z1[1])} + ${fmt(z2[1])})i = <b>${str(s)}</b></div>
      <div class="tip">Se suman partes reales con reales e imaginarias con imaginarias: igual que el método del polígono.</div>`); }
    else { const p = mul(z1, z2); K.setExplain(`<h2>Producto: gira y estira</h2>
      <div class="row eq">(${str(z1)})(${str(z2)}) = <b>${str(p)}</b></div>
      <div class="row">Se usa i² = −1: (a + bi)(c + di) = (ac − bd) + (ad + bc)i.</div>
      <div class="row eq">Módulos: ${fmt(mod(z1))} × ${fmt(mod(z2))} = ${fmt(mod(p))}</div>
      <div class="row eq">Argumentos: ${fmt(arg(z1), 1)}° + ${fmt(arg(z2), 1)}° = ${fmt((arg(z1) + arg(z2)) % 360, 1)}°</div>
      <div class="tip">Multiplicar por i gira 90°. Arrastra z₂ a (0; 1) y compruébalo.</div>`); }
  }
  const EX = [
    { title: 'Módulo y argumento', sub: 'Halla el módulo y el argumento de z = 3 + 4i.',
      steps: [{ t: 'Ubica z: 3 a la derecha y 4 hacia arriba.' }, { t: '|z| = √(3² + 4²) = √25 = <b>5</b>.' }, { t: 'tan θ = 4/3 → θ = <b>53°</b>. En polar: z = 5(cos 53° + i·sen 53°).' }],
      answer: '|z| = 5 y θ = 53°.', draw: (s, k) => { plane(6); vec([3 * k, 4 * k], C('--a'), 'z'); if (s >= 1) P.line([[0, 0], [3, 0], [3, 4]], C('--a'), { dashed: true, width: 2 }); if (s >= 1) P.tag('|z| = 5', [1.5, 2], C('--a'), -36, 0); if (s >= 2) P.arc(O, 40, 0, 53.13, C('--p'), '53°'); } },
    { title: 'Producto con su conjugado', sub: 'Calcula (2 + 3i)(2 − 3i).',
      steps: [{ t: 'Son conjugados: z·z̄ = a² + b².' }, { t: '= 2² + 3² = 4 + 9 = <b>13</b>, un número real.' }, { t: 'Comprueba: 4 − 6i + 6i − 9i² = 4 + 9 = 13.' }],
      answer: '13.', draw: (s, k) => { plane(14); vec([2, 3], C('--a'), 'z'); vec([2, -3], C('--b'), 'z̄'); if (s >= 1) vec([13 * k, 0], C('--r'), '13', O, { width: 5 }); } },
    { title: 'Potencias de i', sub: 'Calcula i²⁵.',
      steps: [{ t: 'i¹ = i, i² = −1, i³ = −i, i⁴ = 1: se repite cada 4 (cada potencia gira 90°).' }, { t: '25 ÷ 4 = 6, resto <b>1</b>.' }, { t: 'i²⁵ = i¹ = <b>i</b>.' }],
      answer: 'i²⁵ = i.', draw: (s, k) => { plane(2); const pts = [[1, 0, '1 = i⁴'], [0, 1, 'i'], [-1, 0, '−1 = i²'], [0, -1, '−i = i³']]; pts.forEach(([x, y, l], i) => { if (i <= Math.ceil(k * 4) || s) { vec([x, y], s >= 2 && i === 1 ? C('--r') : C('--muted'), l, O, { width: s >= 2 && i === 1 ? 5 : 3 }); } }); P.arc(O, 60, 0, 270 * (s ? 1 : k), C('--p')); } }
  ];
  K.modes([['forma', 'Formas'], ['suma', 'Suma'], ['producto', 'Producto'], ['ej', 'Ejercicios resueltos']], m => {
    mode = m;
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => ex.draw(step, k)); }
    else { K.lead = 'Arrastra las puntas de las flechas. Los números se actualizan solos.'; K.draw = draw; K.buttons([['Reiniciar', () => { st.z1 = [3, 2]; st.z2 = [1, -2]; info(); K.redraw(); }]]); info(); }
  });
})();
