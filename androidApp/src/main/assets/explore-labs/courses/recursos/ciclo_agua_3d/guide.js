/* Guía ilustrada del ciclo hidrológico. RASTRO (MIT). */
(() => {
  const up = (x, y, h) => `<path d="M${x},${y} q-6,-${h / 4} 0,-${h / 2} t0,-${h / 2}" fill="none" stroke="#2f86d6" stroke-width="2.5" marker-end="url(#ca)"/>`;
  const rain = [...Array(14)].map((_, i) => `<line x1="${236 + i * 7}" y1="${92 + (i % 3) * 6}" x2="${230 + i * 7}" y2="${112 + (i % 3) * 6}" stroke="#2f86d6" stroke-width="1.8"/>`).join('');
  const svg = `<defs><linearGradient id="cs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8ff"/><stop offset="1" stop-color="#f3f9ff"/></linearGradient>
    <marker id="ca" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#2f86d6"/></marker></defs>
  <rect width="380" height="200" fill="url(#cs)"/>
  <g data-part="sol"><circle cx="40" cy="38" r="22" fill="#ffcf4a"/></g>
  <rect x="0" y="200" width="380" height="80" fill="#9c7652"/>
  <g data-part="agua_subterranea"><rect x="0" y="236" width="380" height="22" fill="#5aa5e6" opacity=".75"/><path d="M300,247 H150" stroke="#1d5fa0" stroke-width="2.5" marker-end="url(#ca)"/></g>
  <g data-part="oceano"><path d="M0,190 H150 L160,200 V236 H0 Z" fill="#2f6db3"/></g>
  <path d="M150,200 C190,196 220,150 262,80 L278,70 C300,110 330,170 380,190 V236 H160 V200 Z" fill="#6f9b52" stroke="#3f6a2c" stroke-width="1.5"/>
  <g data-part="nieve"><path d="M255,90 L262,80 L278,70 L290,90 C280,86 270,94 255,90 Z" fill="#ffffff" stroke="#b8c8d8"/></g>
  <g data-part="escorrentia"><path d="M286,104 C270,140 230,170 200,186 C180,194 168,198 152,200" fill="none" stroke="#3c8fe0" stroke-width="5" stroke-linecap="round"/></g>
  <g data-part="infiltracion">${[210, 240].map(x => `<path d="M${x},204 V228" stroke="#1d5fa0" stroke-width="2.5" marker-end="url(#ca)"/>`).join('')}</g>
  <g data-part="evaporacion">${up(50, 186, 80)}${up(90, 186, 90)}${up(130, 186, 80)}</g>
  <g data-part="transpiracion"><path d="M190,178 l-6,18 h12 Z M214,166 l-6,18 h12 Z" fill="#2f6b2a"/>${up(196, 168, 54)}</g>
  <g data-part="condensacion"><path d="M70,74 a14,14 0 0 1 24,-10 a18,18 0 0 1 32,4 a12,12 0 0 1 4,22 h-58 a10,10 0 0 1 -2,-16 Z M226,70 a14,14 0 0 1 24,-10 a18,18 0 0 1 32,4 a12,12 0 0 1 4,22 h-58 a10,10 0 0 1 -2,-16 Z" fill="#fff" stroke="#9fb4c8" stroke-width="1.5"/></g>
  <g data-part="precipitacion">${rain}</g>`;
  window.AGUA_GUIDE = { viewBox: '0 0 380 280', svg, anchors: { sol: [40, 38], oceano: [70, 214], evaporacion: [90, 140], transpiracion: [196, 150], condensacion: [110, 72], precipitacion: [262, 108], nieve: [272, 80], escorrentia: [236, 160], infiltracion: [225, 216], agua_subterranea: [330, 247] } };
})();
