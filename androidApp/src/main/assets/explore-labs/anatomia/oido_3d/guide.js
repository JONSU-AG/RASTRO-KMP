/* Guía ilustrada del oído en corte: externo, medio e interno (RASTRO, MIT). */
(() => {
  const waves = [0, 1, 2].map(i => `<path d="M${14 + i * 10},110 q8,20 0,40" fill="none" stroke="#2f86d6" stroke-width="2.5"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" begin="${i * .3}s" repeatCount="indefinite"/></path>`).join('');
  const svg = `<rect width="390" height="270" fill="#f6f8fc"/><rect x="0" y="0" width="390" height="270" fill="#f4e6d6"/>
  <g data-part="onda">${waves}</g>
  <g data-part="pabellon"><path d="M60,60 C30,70 30,190 60,200 C80,206 92,180 80,160 C70,146 76,124 84,110 C96,90 84,56 60,60 Z" fill="#f2c4a8" stroke="#b5785a" stroke-width="2.5"/></g>
  <g data-part="conducto"><path d="M80,122 L160,122 L160,140 L80,140 Z" fill="#fff3ea" stroke="#b5785a" stroke-width="2"/></g>
  <g data-part="timpano"><path d="M160,112 Q168,131 160,150" fill="none" stroke="#c0392b" stroke-width="4"/></g>
  <rect x="168" y="96" width="70" height="70" rx="10" fill="#fff3ea" stroke="#b5785a" stroke-width="1.5"/>
  <g data-part="martillo"><path d="M164,130 L186,108 L192,112 L172,134 Z" fill="#e8d6b0" stroke="#8a6d3a" stroke-width="1.5"/></g>
  <g data-part="yunque"><path d="M188,104 L206,104 L212,128 L204,130 L200,114 L190,114 Z" fill="#e8d6b0" stroke="#8a6d3a" stroke-width="1.5"/></g>
  <g data-part="estribo"><path d="M206,128 L232,128 M212,120 L212,136 M226,120 L226,136 M212,120 L226,120 M212,136 L226,136" stroke="#8a6d3a" stroke-width="3" fill="none"/></g>
  <g data-part="trompa"><path d="M200,166 C206,200 224,230 246,262" fill="none" stroke="#d6a48a" stroke-width="10" stroke-linecap="round"/></g>
  <g data-part="vestibulo"><ellipse cx="252" cy="130" rx="16" ry="14" fill="#a8d8ef" stroke="#2f86d6" stroke-width="2"/></g>
  <g data-part="canales"><path d="M244,118 C230,80 270,62 280,100 M256,116 C262,70 306,80 296,118 M266,126 C300,110 314,140 278,146" fill="none" stroke="#2f86d6" stroke-width="5"/></g>
  <g data-part="coclea"><path d="M268,150 C300,150 310,190 286,200 C264,208 256,180 274,174 C288,170 292,186 282,188" fill="none" stroke="#2f86d6" stroke-width="7" stroke-linecap="round"/></g>
  <g data-part="nervio"><path d="M300,180 C330,170 350,150 380,148" fill="none" stroke="#f2b400" stroke-width="6"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.oido_3d = { viewBox: '0 0 390 270', svg, anchors: { pabellon: [50, 150], conducto: [120, 131], timpano: [163, 131], martillo: [178, 120], yunque: [198, 106], estribo: [222, 128], trompa: [230, 236], coclea: [292, 192], canales: [272, 72], vestibulo: [252, 130], nervio: [360, 150], onda: [24, 130] } };
})();
