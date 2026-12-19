/* Guía ilustrada: capas de la atmósfera con su altitud, la curva de temperatura y lo que hay en cada una.
 * Dibujo vectorial de RASTRO (MIT), mismas partes que el modelo 3D. Altitudes en escala comprimida por tramos. */
(() => {
  // altitud (km) → y del dibujo, por tramos: cada capa recibe un alto parecido para poder leerla
  const A = [[0, 290], [12, 236], [50, 176], [85, 120], [600, 62], [1000, 20]];
  const yOf = km => { for (let i = 1; i < A.length; i++) if (km <= A[i][0]) { const [a0, y0] = A[i - 1], [a1, y1] = A[i]; return y0 + (y1 - y0) * (km - a0) / (a1 - a0); } return 20; };
  // temperatura (°C) → x
  const xOf = t => 170 + (t + 100) * 1.25;
  const band = (id, k0, k1, fill) => `<g data-part="${id}"><rect x="40" y="${yOf(k1)}" width="320" height="${yOf(k0) - yOf(k1)}" fill="${fill}"/></g>`;
  const tick = km => `<line x1="34" y1="${yOf(km)}" x2="40" y2="${yOf(km)}" stroke="#2c3e57" stroke-width="1.2"/><text x="31" y="${yOf(km) + 3.5}" text-anchor="end" font-size="9" fill="#2c3e57" font-family="system-ui">${km}</text>`;
  const T = [[0, 15], [12, -56], [20, -56], [50, -2], [85, -90], [120, 20], [200, 120]];
  const curve = T.map(([k, t], i) => `${i ? 'L' : 'M'}${xOf(t).toFixed(1)},${yOf(k).toFixed(1)}`).join(' ');
  const svg = `
  <defs><linearGradient id="aSpace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2140"/><stop offset="1" stop-color="#3b3f78"/></linearGradient></defs>
  ${band('exosfera', 600, 1000, 'url(#aSpace)')}
  ${band('termosfera', 85, 600, '#5a5fa8')}
  ${band('mesosfera', 50, 85, '#7d8fd0')}
  ${band('estratosfera', 12, 50, '#9cc3ee')}
  ${band('troposfera', 0, 12, '#cfe8ff')}
  <g data-part="capa_ozono"><rect x="40" y="${yOf(35)}" width="320" height="${yOf(15) - yOf(35)}" fill="#7fd6c2" opacity=".55"/><text x="352" y="${yOf(25) + 3}" text-anchor="end" font-size="9" fill="#0f4f44" font-weight="700" font-family="system-ui">O₃</text></g>
  <path d="M40,290 L80,262 L96,270 L118,238 L140,268 L170,256 L200,272 L360,272 L360,300 L40,300 Z" fill="#7a9a5b" stroke="#4b6a35" stroke-width="1.5"/>
  <g data-part="nubes"><path d="M210,262 a10,10 0 0 1 18,-8 a12,12 0 0 1 22,4 a8,8 0 0 1 2,16 h-40 a8,8 0 0 1 -2,-12 Z M288,252 a8,8 0 0 1 14,-6 a10,10 0 0 1 18,4 a7,7 0 0 1 0,13 h-30 a6,6 0 0 1 -2,-11 Z" fill="#ffffff" stroke="#9fb4c8" stroke-width="1.2"/></g>
  <g data-part="avion" transform="translate(296 ${yOf(11)})"><path d="M-16,0 L14,-2 Q20,0 14,2 Z M-2,0 L-8,-9 L-4,-9 L6,0 L-4,9 L-8,9 Z M-14,0 L-18,-6 L-15,-6 L-10,0 Z" fill="#f4f6f9" stroke="#3c4a5c" stroke-width="1.2"/></g>
  <g data-part="globo_sonda" transform="translate(250 ${yOf(33)})"><ellipse cx="0" cy="-8" rx="8" ry="10" fill="#f5f7fa" stroke="#55667a" stroke-width="1.2"/><line x1="0" y1="2" x2="0" y2="12" stroke="#55667a"/><rect x="-3" y="12" width="6" height="5" fill="#e0904a"/></g>
  <g data-part="meteoros"><path d="M300,${yOf(80)} l-34,22" stroke="#ffd36e" stroke-width="3" stroke-linecap="round"/><path d="M330,${yOf(75)} l-24,16" stroke="#ffe7a8" stroke-width="2" stroke-linecap="round"/><circle cx="266" cy="${yOf(80) + 22}" r="3" fill="#fff4c4"/></g>
  <g data-part="aurora"><path d="M60,${yOf(250)} C80,${yOf(160)} 100,${yOf(300)} 120,${yOf(170)} C140,${yOf(320)} 160,${yOf(180)} 176,${yOf(260)} L176,${yOf(110)} L60,${yOf(110)} Z" fill="#5df2a6" opacity=".55"/></g>
  <g data-part="eei" transform="translate(300 ${yOf(400)})"><rect x="-4" y="-3" width="8" height="6" fill="#d9dee6" stroke="#3c4a5c"/><rect x="-18" y="-6" width="12" height="12" fill="#3b6fb6" stroke="#1f3f6e"/><rect x="6" y="-6" width="12" height="12" fill="#3b6fb6" stroke="#1f3f6e"/></g>
  <g data-part="satelite" transform="translate(250 ${yOf(800)})"><rect x="-4" y="-4" width="8" height="8" fill="#f0c94a" stroke="#6b5414"/><rect x="-15" y="-3" width="10" height="6" fill="#3b6fb6"/><rect x="5" y="-3" width="10" height="6" fill="#3b6fb6"/></g>
  <path d="${curve}" fill="none" stroke="#e5484d" stroke-width="2.6" stroke-linejoin="round"/>
  <text x="${xOf(120) + 4}" y="${yOf(200) + 4}" font-size="9" fill="#ffd0d0" font-family="system-ui" font-weight="700">T (°C)</text>
  ${[0, 12, 50, 85, 600].map(tick).join('')}
  <text x="10" y="14" font-size="9" fill="#2c3e57" font-family="system-ui" font-weight="700">km</text>`;
  window.ATMOSFERA_GUIDE = {
    viewBox: '0 0 370 300', svg,
    anchors: {
      troposfera: [70, yOf(6)], estratosfera: [70, yOf(42)], capa_ozono: [200, yOf(25)], mesosfera: [70, yOf(68)],
      termosfera: [220, yOf(200)], exosfera: [100, yOf(800)], nubes: [230, 262], avion: [296, yOf(11)], globo_sonda: [250, yOf(33) - 8],
      meteoros: [283, yOf(80) + 11], aurora: [118, yOf(150)], eei: [300, yOf(400)], satelite: [250, yOf(800)]
    }
  };
})();
