/* Guía ilustrada de la pila de Daniell (RASTRO, MIT). Los electrones viajan del zinc al cobre por el cable. */
(() => {
  const svg = `<rect width="380" height="290" fill="#f6f8fc"/>
  <g data-part="electrones"><path id="pdWire" d="M90,120 L90,40 L290,40 L290,120" fill="none" stroke="#55667a" stroke-width="4"/>
    ${[0, 1, 2, 3].map(i => `<circle r="5" fill="#2fb4ff" stroke="#fff"><animateMotion dur="3s" begin="${-i * .75}s" repeatCount="indefinite"><mpath href="#pdWire"/></animateMotion></circle>`).join('')}
    <text x="190" y="30" text-anchor="middle" font-size="10" font-weight="800" fill="#1d5fa0" font-family="system-ui">e⁻ →</text></g>
  <g data-part="voltimetro"><circle cx="190" cy="40" r="20" fill="#fff" stroke="#2c3e57" stroke-width="2.5"/><text x="190" y="45" text-anchor="middle" font-size="11" font-weight="800" fill="#2c3e57" font-family="system-ui">1,10 V</text></g>
  <g data-part="znso4"><path d="M40,130 L40,260 L150,260 L150,130" fill="#e6eef6" stroke="#55667a" stroke-width="3"/><rect x="43" y="160" width="104" height="97" fill="#d8e4ee"/></g>
  <g data-part="cuso4"><path d="M230,130 L230,260 L340,260 L340,130" fill="#e6eef6" stroke="#55667a" stroke-width="3"/><rect x="233" y="160" width="104" height="97" fill="#7cb6e6"/></g>
  <g data-part="anodo"><rect x="78" y="110" width="24" height="130" fill="#9aa7b8" stroke="#4b5768" stroke-width="2"/><text x="90" y="104" text-anchor="middle" font-size="11" font-weight="800" fill="#2c3e57" font-family="system-ui">Zn (−)</text></g>
  <g data-part="catodo"><rect x="278" y="110" width="24" height="130" fill="#c87533" stroke="#7a4a1a" stroke-width="2"/><text x="290" y="104" text-anchor="middle" font-size="11" font-weight="800" fill="#2c3e57" font-family="system-ui">Cu (+)</text></g>
  <g data-part="puente"><path d="M128,200 L128,150 C128,120 252,120 252,150 L252,200" fill="none" stroke="#f2e6a0" stroke-width="16"/><path d="M128,200 L128,150 C128,120 252,120 252,150 L252,200" fill="none" stroke="#c9b25a" stroke-width="2"/></g>
  <g data-part="iones"><circle cx="70" cy="220" r="5" fill="#9aa7b8"><animate attributeName="cy" values="200;240" dur="2s" repeatCount="indefinite"/></circle><text x="62" y="250" font-size="9" fill="#2c3e57" font-family="system-ui">Zn²⁺</text>
    <circle cx="316" cy="200" r="5" fill="#3d6ee8"><animate attributeName="cx" values="320;302" dur="2s" repeatCount="indefinite"/></circle><text x="306" y="250" font-size="9" fill="#2c3e57" font-family="system-ui">Cu²⁺</text></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.pila_daniell_3d = { viewBox: '0 0 380 290', svg, anchors: { anodo: [90, 180], catodo: [290, 180], znso4: [130, 240], cuso4: [250, 240], puente: [190, 125], electrones: [150, 40], voltimetro: [190, 40], iones: [70, 220] } };
})();
