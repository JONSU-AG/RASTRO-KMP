/* Corte transversal de una hoja con sus tejidos. Modelo procedimental RASTRO (MIT). */
Rastro3D.start({
  guide: (window.GUIDES || {})['hoja_3d'],
  title: 'Corte transversal de la hoja',
  subtitle: 'Tejidos vegetales de la hoja · toca una capa',
  intro: 'La hoja es el órgano de la fotosíntesis. En su corte se ven tejidos protectores, fundamentales (parénquima) y vasculares (xilema y floema).',
  view: { theta: 30, phi: 70, zoom: 2.88 },
  parts: [
    { id: 'cuticula', name: 'Cutícula', info: 'Capa cerosa que evita la pérdida de agua.', explode: [0, 1, 0] },
    { id: 'epi_sup', name: 'Epidermis superior', info: 'Capa de células transparentes, sin cloroplastos, que protege la hoja.', explode: [0, 1, 0] },
    { id: 'empalizada', name: 'Parénquima en empalizada', info: 'Células alargadas y apretadas llenas de cloroplastos: es donde más fotosíntesis ocurre.' },
    { id: 'esponjoso', name: 'Parénquima esponjoso', info: 'Células sueltas con espacios de aire que permiten el intercambio de gases.' },
    { id: 'xilema', name: 'Xilema', info: 'Vasos que suben el agua y las sales minerales (savia bruta) desde la raíz.' },
    { id: 'floema', name: 'Floema', info: 'Tubos cribosos que reparten los azúcares fabricados (savia elaborada).' },
    { id: 'epi_inf', name: 'Epidermis inferior', info: 'Capa protectora de la cara de abajo, con muchos estomas.', explode: [0, -1, 0] },
    { id: 'estomas', name: 'Estomas', info: 'Poros rodeados por dos células oclusivas que se abren y cierran para regular el paso de CO₂, O₂ y vapor de agua.', explode: [0, -1, 0] },
    { id: 'cloroplastos', name: 'Cloroplastos', info: 'Organelos verdes donde se realiza la fotosíntesis.' }
  ],
  build(c) {
    const W = 5, D = 1.6;
    c.add('cuticula', c.box(W, .05, D, 0xf9e79f, { at: [0, 1.32, 0], opacity: .8 }));
    const cell = (w, h, d, color, at, o) => c.blob(1, color, { noise: .05, stretch: [w / 2, h / 2, d / 2], at, w: 16, h: 12, ...o });
    const epiS = [], epiI = [], pal = [], spg = [], chl = [];
    for (let i = 0; i < 12; i++) { const x = -W / 2 + .21 + i * .42; epiS.push(cell(.42, .3, D * .95, 0xeaf7e4, [x, 1.12, 0], { opacity: .8 })); epiI.push(cell(.42, .28, D * .95, 0xeaf7e4, [x, -1.1, 0], { opacity: .8 })); }
    for (let i = 0; i < 16; i++) { const x = -W / 2 + .16 + i * .31; pal.push(cell(.27, .75, D * .85, 0x8ccf6b, [x, .55, 0])); for (let k = 0; k < 3; k++) chl.push(c.sphere(.05, 0x1e8449, { w: 8, h: 6, at: [x + .06 * (k - 1), .35 + k * .2, .7] })); }
    const r = c.rand(9);
    for (let i = 0; i < 22; i++) { const x = (r() - .5) * W * .95, y = -.55 + (r() - .5) * .6; if (Math.abs(x) < .45) continue; spg.push(cell(.35, .3, D * .7, 0xb6e388, [x, y, 0])); chl.push(c.sphere(.045, 0x229954, { w: 8, h: 6, at: [x, y, .55] })); }
    c.add('epi_sup', ...epiS); c.add('epi_inf', ...epiI); c.add('empalizada', ...pal); c.add('esponjoso', ...spg); c.add('cloroplastos', ...chl);
    c.add('xilema', c.cyl(.12, .12, D, 0x2e86c1, { rot: [90, 0, 0], at: [-.12, -.25, 0] }), c.cyl(.1, .1, D, 0x2e86c1, { rot: [90, 0, 0], at: [.12, -.2, 0] }));
    c.add('floema', c.cyl(.07, .07, D, 0xe67e22, { rot: [90, 0, 0], at: [-.1, -.55, 0] }), c.cyl(.07, .07, D, 0xe67e22, { rot: [90, 0, 0], at: [.12, -.58, 0] }));
    for (const x of [-1.6, 1.3]) c.add('estomas', c.capsule(.06, .2, 0x7dcea0, { rot: [90, 0, 0], at: [x - .07, -1.22, .5] }), c.capsule(.06, .2, 0x7dcea0, { rot: [90, 0, 0], at: [x + .07, -1.22, .5] }));
  }
});
