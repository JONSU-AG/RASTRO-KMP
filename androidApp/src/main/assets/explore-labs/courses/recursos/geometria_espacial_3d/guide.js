/* Guía ilustrada: elementos de un prisma y de un cono. RASTRO (MIT). */
(() => {
  const t = (x, y, s) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="11" font-weight="800" fill="#2c3e57" font-family="system-ui">${s}</text>`;
  const svg = `<rect width="360" height="260" fill="#f6f8fc"/>${t(95, 24, 'Prisma')}${t(270, 24, 'Cono')}
  <g data-part="caras_laterales"><path d="M40,80 L120,80 L120,210 L40,210 Z" fill="#cfe0f7"/><path d="M120,80 L160,60 L160,190 L120,210 Z" fill="#b5cdef"/><path d="M200,206 Q270,250 340,206 L270,52 Z" fill="#f7e2c4"/></g>
  <g data-part="base"><path d="M40,80 L120,80 L160,60 L80,60 Z" fill="#9fc0ea" stroke="#2f5d9a" stroke-width="2"/><ellipse cx="270" cy="206" rx="70" ry="18" fill="#efc98f" stroke="#a87b12" stroke-width="2"/></g>
  <g data-part="aristas"><path d="M40,80 L40,210 L120,210 L160,190 L160,60 M120,80 L120,210" fill="none" stroke="#2f5d9a" stroke-width="2.5"/></g>
  <g data-part="altura"><line x1="270" y1="52" x2="270" y2="206" stroke="#e5484d" stroke-width="2.5" stroke-dasharray="5 4"/>${t(282, 140, 'h')}</g>
  <g data-part="radio"><line x1="270" y1="206" x2="340" y2="206" stroke="#2fb47e" stroke-width="3"/>${t(305, 200, 'r')}</g>
  <g data-part="generatriz"><line x1="270" y1="52" x2="340" y2="206" stroke="#9b6ad6" stroke-width="3"/>${t(318, 124, 'g')}</g>`;
  window.ESPACIAL_GUIDE = { viewBox: '0 0 360 260', svg, anchors: { caras_laterales: [80, 150], base: [100, 70], aristas: [40, 150], altura: [270, 120], radio: [320, 206], generatriz: [305, 130] } };
})();
