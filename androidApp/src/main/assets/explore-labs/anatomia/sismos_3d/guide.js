/* Guía ilustrada de un sismo en corte: falla, hipocentro, ondas y sismograma (RASTRO, MIT). */
(() => {
  const H = [150, 200];
  const ring = (r, c, dur, dash) => `<circle cx="${H[0]}" cy="${H[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="2.5" ${dash ? 'stroke-dasharray="5 4"' : ''}><animate attributeName="r" values="4;${r}" dur="${dur}s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="${dur}s" repeatCount="indefinite"/></circle>`;
  let seis = 'M250,240'; for (let i = 0; i <= 60; i++) { const x = 250 + i * 2, a = i < 10 ? 0 : i < 22 ? 4 : i < 34 ? 9 : i < 50 ? 16 : 6; seis += ` L${x},${(240 + (i % 2 ? a : -a)).toFixed(1)}`; }
  const svg = `<rect width="380" height="280" fill="#f6f8fc"/><rect width="380" height="100" fill="#e3f1ff"/>
  <g data-part="estratos"><rect x="0" y="100" width="380" height="40" fill="#b8956a"/><rect x="0" y="140" width="380" height="50" fill="#9c7652"/><rect x="0" y="190" width="380" height="90" fill="#7d5c45"/></g>
  <g data-part="falla"><line x1="110" y1="280" x2="170" y2="100" stroke="#2c1a10" stroke-width="4"/></g>
  <g data-part="ondasp">${ring(80, '#ff7a2a', 2, false)}</g><g data-part="ondass">${ring(60, '#2f86d6', 3, true)}</g>
  <g data-part="superficiales"><path d="M160,100 q10,-8 20,0 t20,0 t20,0 t20,0" fill="none" stroke="#7a3fb0" stroke-width="3"/></g>
  <g data-part="hipocentro"><circle cx="${H[0]}" cy="${H[1]}" r="7" fill="#e5484d" stroke="#fff" stroke-width="2"/></g>
  <g data-part="epicentro"><path d="M150,100 l-8,-14 h16 Z" fill="#e5484d"/><line x1="150" y1="100" x2="150" y2="196" stroke="#e5484d" stroke-width="1.5" stroke-dasharray="4 4"/></g>
  <g data-part="ciudad">${[[210, 70], [234, 76], [256, 66]].map(([x, y]) => `<g><rect x="${x}" y="${y}" width="18" height="${100 - y}" fill="#d6dbe3" stroke="#55667a"/><animateTransform attributeName="transform" type="translate" values="0 0;2 0;-2 0;0 0" dur=".4s" repeatCount="indefinite"/></g>`).join('')}</g>
  <g data-part="sismografo"><rect x="244" y="214" width="130" height="52" rx="6" fill="#fff" stroke="#55667a" stroke-width="2"/><path d="${seis}" fill="none" stroke="#c0392b" stroke-width="1.6"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.sismos_3d = { viewBox: '0 0 380 280', svg, anchors: { falla: [130, 240], hipocentro: [150, 200], epicentro: [150, 90], ondasp: [230, 200], ondass: [150, 140], superficiales: [200, 96], estratos: [40, 160], ciudad: [234, 80], sismografo: [310, 240] } };
})();
