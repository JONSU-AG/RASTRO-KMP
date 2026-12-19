/* Guía ilustrada: la Luna en ocho posiciones alrededor de la Tierra, iluminada siempre desde el Sol (derecha). RASTRO (MIT). */
(() => {
  const C = [170, 140], R = 100, ids = ['nueva', 'creciente', 'cuarto_creciente', 'gibosa_creciente', 'llena', 'gibosa_menguante', 'cuarto_menguante', 'menguante'];
  const moon = (id, k) => {
    const a = k * Math.PI / 4, x = C[0] + R * Math.cos(a), y = C[1] - R * Math.sin(a);
    return `<g data-part="${id}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="#3a3f4a"/><path d="M${x.toFixed(1)},${(y - 15).toFixed(1)} A15,15 0 0 1 ${x.toFixed(1)},${(y + 15).toFixed(1)} Z" fill="#f2f0e6"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="none" stroke="#2c3e57" stroke-width="1.2"/></g>`;
  };
  let rays = ''; for (let i = 0; i < 6; i++) rays += `<path d="M370,${50 + i * 36} H320" stroke="#f2b400" stroke-width="2" marker-end="url(#fa)"/>`;
  const svg = `<rect width="380" height="280" fill="#101830"/><defs><marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#f2b400"/></marker></defs>
  <g data-part="sol">${rays}<text x="350" y="30" text-anchor="middle" font-size="11" font-weight="800" fill="#ffd36e" font-family="system-ui">luz del Sol</text></g>
  <circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="#56688a" stroke-width="1.5" stroke-dasharray="4 5"/>
  <g data-part="tierra"><circle cx="${C[0]}" cy="${C[1]}" r="26" fill="#1f3f6e"/><path d="M${C[0]},${C[1] - 26} A26,26 0 0 1 ${C[0]},${C[1] + 26} Z" fill="#4a90d9"/><path d="M160,130 c8,-6 16,-2 14,6 c-2,8 -12,10 -16,4 Z" fill="#6da452"/></g>
  ${ids.map(moon).join('')}`;
  const anchors = { sol: [345, 140], tierra: [170, 140] };
  ids.forEach((id, k) => { const a = k * Math.PI / 4; anchors[id] = [C[0] + R * Math.cos(a), C[1] - R * Math.sin(a)]; });
  window.LUNA_GUIDE = { viewBox: '0 0 380 280', svg, anchors };
})();
