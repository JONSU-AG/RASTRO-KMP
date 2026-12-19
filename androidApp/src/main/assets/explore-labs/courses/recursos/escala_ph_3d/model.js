/* Escala de pH: bloques del 0 al 14 con el color del indicador universal y vasos con sustancias de la vida diaria
 * colocados en su pH. Modelo procedimental RASTRO (MIT) con el motor de Explora 3D. */
(() => {
const { colors, items } = window.PH_DATA, X = ph => (ph - 7) * .42;
Rastro3D.start({
  title: 'Escala de pH',
  subtitle: 'De ácido a básico · toca una sustancia',
  intro: 'El pH mide la acidez: pH = −log[H⁺]. Menor que 7 es ácido, 7 es neutro y mayor que 7 es básico. Cada unidad de pH significa una concentración de H⁺ diez veces distinta.',
  view: { theta: 0, phi: 66, zoom: 2.4 },
  guide: window.PH_GUIDE,
  explode: false, focus: false,
  credits: 'Ilustración y modelo 3D procedimentales creados por RASTRO (licencia MIT); motor 3D three.js r128 (MIT). Valores de pH típicos aproximados; colores del indicador universal.',
  parts: [
    { id: 'zona_acida', name: 'Zona ácida (0 a 7)', info: 'Más iones H⁺ que OH⁻. Cuanto menor el pH, más ácida: pH 2 es diez veces más ácido que pH 3.', fact: 'Los ácidos tienen sabor agrio y vuelven rojo el papel tornasol azul.' },
    { id: 'neutro', name: 'Neutro (7)', info: 'Igual cantidad de H⁺ y OH⁻, como el agua pura a 25 °C.' },
    { id: 'zona_basica', name: 'Zona básica (7 a 14)', info: 'Más OH⁻ que H⁺. Las bases (álcalis) son jabonosas al tacto y vuelven azul el papel tornasol rojo.', fact: 'pH + pOH = 14.' },
    ...items.map(([id, name, ph, info]) => ({ id, name: `${name} (pH ${String(ph).replace('.', ',')})`, info }))
  ],
  build(c) {
    colors.forEach((col, i) => {
      const part = i < 7 ? 'zona_acida' : i === 7 ? 'neutro' : 'zona_basica';
      c.add(part, c.box(.4, .22, .9, col, { at: [X(i), 0, 0], rough: .45, outline: true }));
    });
    items.forEach(([id, , ph], i) => {
      const x = X(ph), z = i % 2 ? .95 : -.95, ci = new THREE.Color(colors[Math.round(ph)]);
      const glass = c.cyl(.17, .15, .5, 0xe8f1fa, { open: true, opacity: .35, double: true, at: [0, .25, 0], segs: 24 });
      const liquid = c.cyl(.155, .14, .32, ci.getHex(), { at: [0, .17, 0], segs: 24, rough: .2, outline: true });
      const g = c.group([glass, liquid, c.cyl(.004, .004, Math.abs(z) - .45, 0x9aa7b8, { rot: [90, 0, 0], at: [0, .01, -Math.sign(z) * (Math.abs(z) - .45) / 2] })], { at: [x, .1, z] });
      c.add(id, g);
    });
  }
});
})();
