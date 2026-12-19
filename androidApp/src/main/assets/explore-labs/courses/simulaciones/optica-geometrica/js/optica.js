/* Óptica geométrica paso a paso: lentes y espejo cóncavo con rayos principales. RASTRO (MIT). */
(() => {
  const K = RastroLab.init({ title: 'Óptica geométrica', lead: 'Con dos o tres rayos principales se encuentra la imagen: donde se cruzan, ahí se forma.', aspect: .72 });
  const { P, fmt } = K;
  const C = n => P.color(n), H = 5;
  const XL = 46;
  function image(f, p) { const q = Math.abs(p - f) < 1e-6 ? Infinity : 1 / (1 / f - 1 / p); return { q, m: -q / p }; }
  function arrowObj(x, h, color, dashed) { P.arrow([x, 0], [x, h], color, { width: 4.5, dashed }); }
  function scene(kind, f, p, show = 3, k = 1) {
    P.view(-XL, XL, -14, 14, { equal: false });
    P.line([[-XL, 0], [XL, 0]], C('--muted'), { width: 1.5 });
    const fa = Math.abs(f), mirror = kind === 'espejo', { q, m } = image(f, p), hi = m * H;
    // Instrumento
    if (mirror) { const R = 2 * fa, pts = []; for (let yy = -12; yy <= 12; yy += .5) pts.push([-(yy * yy) / (2 * R * 2.2), yy]); P.line(pts, C('--a'), { width: 5 }); }
    else { P.line([[0, -12], [0, 12]], C('--a'), { width: 4 }); const tip = f > 0 ? 1 : -1; for (const s of [1, -1]) P.line([[-1.2, s * 12 - s * tip * 1.2], [0, s * 12], [1.2, s * 12 - s * tip * 1.2]], C('--a'), { width: 3 }); }
    for (const s of mirror ? [-1] : [-1, 1]) { P.dot([s * fa, 0], 5, C('--p'), false); P.tag(s < 0 ? 'F' : "F'", [s * fa, 0], C('--p'), 0, 16); }
    if (mirror) { P.dot([-2 * fa, 0], 5, C('--p'), false); P.tag('C', [-2 * fa, 0], C('--p'), 0, 16); }
    arrowObj(-p, H, C('--b')); P.tag('objeto', [-p, H], C('--b'), 0, -16);
    const col = C('--accent'), lw = 2.5, ext = (pts) => P.line(pts, col, { width: 1.8, dashed: true, alpha: .7 });
    const clipT = (x0, y0, x1, y1) => { const t = (XL - x0) / (x1 - x0); return [x0 + (x1 - x0) * Math.max(t, 1), y0 + (y1 - y0) * Math.max(t, 1)]; };
    if (!mirror) {
      if (show >= 1) { const end = [XL, H - H * XL / f]; P.line([[-p, H], [0, H], [XL * k, H - H * XL * k / f]], col, { width: lw }); if (q < 0) ext([[0, H], [q, hi]]); }
      if (show >= 2) { P.line([[-p, H], [XL * k, -H * XL * k / p]], col, { width: lw }); if (q < 0) ext([[0, 0], [q, hi]]); }
      if (show >= 3 && Math.abs(p - f) > .5) { const y3 = H * f / (f - p); P.line([[-p, H], [0, y3], [XL * k, y3]], col, { width: lw }); if (q < 0) ext([[0, y3], [q, y3]]); }
    } else {
      if (show >= 1) { P.line([[-p, H], [0, H], [-XL * k, H - H * XL * k / fa]], col, { width: lw }); if (q < 0) ext([[0, H], [-q, hi]]); }
      if (show >= 2) { P.line([[-p, H], [0, 0], [-XL * k, -H * XL * k / p]], col, { width: lw }); if (q < 0) ext([[0, 0], [-q, hi]]); }
    }
    if (isFinite(q) && Math.abs(q) < XL && k > .9) { const xi = mirror ? -q : q; arrowObj(xi, hi, C('--r'), q < 0); P.tag('imagen', [xi, hi], C('--r'), 0, hi > 0 ? -16 : 16); }
    return { q, m };
  }
  const st = { kind: 'conv', f: 10, p: 25 };
  function simulate(kind) {
    st.kind = kind;
    K.lead = { conv: 'Lente convergente: los rayos paralelos se juntan en el foco F′. Acerca el objeto y mira cómo cambia la imagen.', div: 'Lente divergente: los rayos parecen salir del foco. La imagen siempre es virtual, derecha y más pequeña.', espejo: 'Espejo cóncavo: refleja hacia el foco. Si el objeto está entre F y el espejo, la imagen es virtual y aumentada.' }[kind];
    const sync = () => { info(); K.redraw(); };
    K.slider('Distancia del objeto p', { min: 3, max: 40, step: 1, value: st.p, unit: 'cm', d: 0 }, v => { st.p = v; sync(); });
    K.slider('Distancia focal |f|', { min: 5, max: 20, step: 1, value: st.f, unit: 'cm', d: 0 }, v => { st.f = v; sync(); });
    K.draw = () => scene(kind, kind === 'div' ? -st.f : st.f, st.p);
    info();
  }
  function info() {
    const f = st.kind === 'div' ? -st.f : st.f, { q, m } = image(f, st.p);
    const desc = !isFinite(q) ? 'El objeto está en el foco: los rayos salen paralelos y <b>no se forma imagen</b>.'
      : `${q > 0 ? 'Real' : 'Virtual'}, ${m < 0 ? 'invertida' : 'derecha'} y ${Math.abs(m) > 1 ? 'más grande' : Math.abs(m) < 1 ? 'más pequeña' : 'del mismo tamaño'} (aumento ${fmt(m)}).`;
    K.setExplain(`<h2>Ecuación de ${st.kind === 'espejo' ? 'espejos' : 'lentes'}</h2>
      <div class="row eq">1/f = 1/p + 1/q → 1/${fmt(f)} = 1/${fmt(st.p)} + 1/q</div>
      <div class="row eq">q = ${isFinite(q) ? fmt(q) + ' cm' : '∞'} &nbsp; A = −q/p = ${isFinite(q) ? fmt(m) : '—'}</div>
      <div class="row">${desc}</div>
      <div class="tip">q positivo: imagen real (se puede proyectar en una pantalla). q negativo: virtual (solo se ve mirando a través).</div>`);
    K.setStats([['q', isFinite(q) ? fmt(q, 1) + ' cm' : '∞'], ['Aumento', isFinite(q) ? fmt(m) : '—']]);
  }
  const EX = [
    { title: 'Lente convergente', sub: 'Un objeto está a 30 cm de una lente convergente de f = 10 cm. Halla la imagen.', kind: 'conv', f: 10, p: 30,
      steps: [{ t: 'Rayo 1: paralelo al eje, se refracta pasando por F′.', show: 1 }, { t: 'Rayo 2: por el centro de la lente, no se desvía.', show: 2 }, { t: '1/10 = 1/30 + 1/q → 1/q = 2/30 → <b>q = 15 cm</b>.', show: 3 }, { t: 'A = −15/30 = <b>−0,5</b>: real, invertida y de la mitad del tamaño.', show: 3 }], answer: 'q = 15 cm; real, invertida y menor.' },
    { title: 'Lupa (objeto dentro del foco)', sub: 'Un objeto a 5 cm de una lente convergente de f = 10 cm. ¿Cómo es la imagen?', kind: 'conv', f: 10, p: 5,
      steps: [{ t: 'Los rayos refractados se separan: no se cruzan del otro lado.', show: 2 }, { t: 'Sus prolongaciones (punteadas) se cruzan del lado del objeto.', show: 3 }, { t: '1/10 = 1/5 + 1/q → q = <b>−10 cm</b>; A = 10/5 = <b>2</b>.', show: 3 }], answer: 'Virtual, derecha y el doble de grande: así funciona la lupa.' },
    { title: 'Espejo cóncavo', sub: 'Un objeto a 30 cm de un espejo cóncavo de f = 10 cm (R = 20 cm). Halla la imagen.', kind: 'espejo', f: 10, p: 30,
      steps: [{ t: 'Rayo paralelo al eje: se refleja pasando por F.', show: 1 }, { t: 'Rayo al vértice: se refleja simétrico respecto del eje.', show: 2 }, { t: 'q = 15 cm (igual que la lente): real, invertida y menor, delante del espejo.', show: 2 }], answer: 'q = 15 cm; real e invertida.' }
  ];
  K.modes([['conv', 'Lente convergente'], ['div', 'Lente divergente'], ['espejo', 'Espejo cóncavo'], ['ej', 'Ejercicios resueltos']], m => {
    if (m === 'ej') { K.lead = 'Problemas tipo examen resueltos paso a paso.'; K.worked(EX, (Pl, ex, step, k) => scene(ex.kind, ex.f, ex.p, ex.steps[step].show, k)); } else simulate(m);
  });
})();
