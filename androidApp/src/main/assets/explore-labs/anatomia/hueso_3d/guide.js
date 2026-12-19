/* Guía ilustrada: hueso largo en corte longitudinal (RASTRO, MIT). */
(() => {
  const R = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(6);
  const trab = (y0, y1) => { let s = ''; for (let i = 0; i < 26; i++) { const x = 130 + R() * 100, y = y0 + R() * (y1 - y0); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3 + R() * 4).toFixed(1)}" fill="#c0392b" opacity=".75"/>`; } return s; };
  const svg = `<rect width="360" height="330" fill="#f6f8fc"/>
  <g data-part="periostio"><path d="M118,70 L118,260 M242,70 L242,260" stroke="#e0a88a" stroke-width="6"/></g>
  <g data-part="compacto"><path d="M110,50 C100,18 260,18 250,50 L240,90 L236,250 L250,290 C260,320 100,320 110,290 L124,250 L120,90 Z" fill="#f4ead2" stroke="#a88a5a" stroke-width="3"/></g>
  <g data-part="esponjoso"><path d="M120,46 C116,30 244,30 240,46 L232,84 L128,84 Z M128,252 L232,252 L240,286 C244,304 116,304 120,286 Z" fill="#e8d6b0"/></g>
  <g data-part="roja">${trab(40, 82)}${trab(254, 296)}</g>
  <g data-part="amarilla"><rect x="146" y="96" width="68" height="148" rx="20" fill="#f6d36e" stroke="#c9a24a" stroke-width="1.5"/></g>
  <g data-part="cartilago"><path d="M114,40 C108,12 252,12 246,40 C230,28 130,28 114,40 Z M114,296 C108,322 252,322 246,296 C230,308 130,308 114,296 Z" fill="#a8d8ef" stroke="#4a8fb0" stroke-width="1.5"/></g>
  <g data-part="metafisis"><path d="M126,86 L234,86 M126,250 L234,250" stroke="#8a6d3a" stroke-width="2.5" stroke-dasharray="6 4"/></g>
  <g data-part="vasos"><path d="M60,170 L122,170 L150,160" fill="none" stroke="#e5484d" stroke-width="4"/></g>
  <g data-part="epifisis"><path d="M268,22 h10 v62 h-10" fill="none" stroke="#55667a" stroke-width="3"/><text x="284" y="58" font-size="10" font-weight="800" fill="#55667a" font-family="system-ui">epífisis</text></g>
  <g data-part="diafisis"><path d="M268,92 h10 v154 h-10" fill="none" stroke="#55667a" stroke-width="3"/><text x="284" y="172" font-size="10" font-weight="800" fill="#55667a" font-family="system-ui">diáfisis</text></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.hueso_3d = { viewBox: '0 0 360 330', svg, anchors: { cartilago: [180, 22], epifisis: [278, 40], metafisis: [230, 86], diafisis: [278, 130], compacto: [128, 200], esponjoso: [212, 72], roja: [180, 60], amarilla: [180, 170], periostio: [242, 200], vasos: [70, 170] } };
})();
