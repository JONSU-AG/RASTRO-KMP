/* Guía ilustrada: la escala de pH con el color del indicador universal y sustancias de la vida diaria. RASTRO (MIT). */
(() => {
  const { colors, items } = window.PH_DATA, X = ph => 20 + ph * 24;
  let bar = '', ticks = '';
  colors.forEach((c, i) => { ticks += `<text x="${X(i) + 12}" y="176" text-anchor="middle" font-size="10" font-weight="800" fill="#2c3e57" font-family="system-ui">${i}</text>`; });
  const blocks = (a, b) => colors.slice(a, b + 1).map((c, k) => `<rect x="${X(a + k)}" y="140" width="24" height="24" fill="${c}"/>`).join('');
  const subs = items.map(([id, , ph], i) => { const x = X(ph) + 12, up = i % 2 === 0, y = up ? 96 : 210; const ci = colors[Math.round(ph)];
    return `<g data-part="${id}"><line x1="${x}" y1="${up ? 122 : 166}" x2="${x}" y2="${up ? 140 : 196}" stroke="#7d8796" stroke-width="1.2"/><path d="M${x - 9},${y} v18 a3,3 0 0 0 3,3 h12 a3,3 0 0 0 3,-3 v-18" fill="#fff" stroke="#55667a" stroke-width="1.5"/><rect x="${x - 8}" y="${y + 7}" width="16" height="13" rx="2" fill="${ci}"/></g>`; }).join('');
  const svg = `<rect width="400" height="260" fill="#f6f8fc"/>
  <g data-part="zona_acida">${blocks(0, 6)}</g><g data-part="neutro">${blocks(7, 7)}</g><g data-part="zona_basica">${blocks(8, 14)}</g>${ticks}
  <text x="${X(3)}" y="40" text-anchor="middle" font-size="13" font-weight="800" fill="#c81d25" font-family="system-ui">ÁCIDO</text>
  <text x="${X(7) + 12}" y="40" text-anchor="middle" font-size="13" font-weight="800" fill="#2e7d32" font-family="system-ui">NEUTRO</text>
  <text x="${X(11.5)}" y="40" text-anchor="middle" font-size="13" font-weight="800" fill="#4b3a9a" font-family="system-ui">BÁSICO</text>${subs}`;
  const anchors = { zona_acida: [X(3), 152], neutro: [X(7) + 12, 152], zona_basica: [X(11), 152] };
  items.forEach(([id, , ph], i) => { anchors[id] = [X(ph) + 12, i % 2 === 0 ? 104 : 218]; });
  window.PH_GUIDE = { viewBox: '0 0 400 260', svg, anchors };
})();
