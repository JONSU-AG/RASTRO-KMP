/* Guía ilustrada del ojo en corte horizontal, con la luz enfocándose en la retina (RASTRO, MIT). */
(() => {
  const C = [210, 135], R = 100;
  const arc = (r, a0, a1) => { const p = a => [C[0] + r * Math.cos(a * Math.PI / 180), C[1] + r * Math.sin(a * Math.PI / 180)]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 1 1 ${x1.toFixed(1)},${y1.toFixed(1)}`; };
  const svg = `<rect width="390" height="270" fill="#f6f8fc"/>
  <g data-part="esclerotica"><path d="${arc(R, 215, 145)}" fill="#fbfbf7" stroke="#b9b29a" stroke-width="7"/></g>
  <g data-part="coroides"><path d="${arc(R - 7, 218, 142)}" fill="none" stroke="#8a4a3a" stroke-width="5"/></g>
  <g data-part="retina"><path d="${arc(R - 12, 222, 138)}" fill="none" stroke="#e5484d" stroke-width="4"/></g>
  <g data-part="vitreo"><circle cx="${C[0]}" cy="${C[1]}" r="${R - 15}" fill="#eaf4fb"/></g>
  <g data-part="fovea"><circle cx="${C[0] + R - 13}" cy="${C[1]}" r="5" fill="#f2b400"/></g>
  <g data-part="nervio"><path d="M${C[0] + R - 4},${C[1] + 14} L380,${C[1] + 30} L380,${C[1] + 50} L${C[0] + R - 10},${C[1] + 34} Z" fill="#f2d07a" stroke="#a88a2a" stroke-width="2"/></g>
  <g data-part="cornea"><path d="M128,80 C88,110 88,160 128,190" fill="#d6ecfa" stroke="#4a8fb0" stroke-width="4"/></g>
  <g data-part="acuoso"><path d="M128,84 C100,112 100,158 128,186 L134,186 L134,84 Z" fill="#cfe8f8"/></g>
  <g data-part="iris"><path d="M134,84 L134,118 M134,152 L134,186" stroke="#6b4a2a" stroke-width="7"/></g>
  <g data-part="pupila"><path d="M134,118 L134,152" stroke="#1c1c1c" stroke-width="3"/></g>
  <g data-part="ciliar"><path d="M138,80 L150,100 M138,190 L150,170" stroke="#a86a50" stroke-width="7"/></g>
  <g data-part="cristalino"><ellipse cx="150" cy="135" rx="14" ry="34" fill="#fff6d0" stroke="#c9a24a" stroke-width="2"/></g>
  <g data-part="luz"><path d="M10,110 L120,122 L${C[0] + R - 13},${C[1]} M10,160 L120,148 L${C[0] + R - 13},${C[1]}" fill="none" stroke="#f2b400" stroke-width="2.5" stroke-dasharray="8 6"><animate attributeName="stroke-dashoffset" values="0;-28" dur="1s" repeatCount="indefinite"/></path></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.ojo_3d = { viewBox: '0 0 390 270', svg, anchors: { cornea: [96, 135], iris: [134, 96], pupila: [134, 135], cristalino: [150, 115], ciliar: [146, 90], acuoso: [116, 110], vitreo: [220, 190], esclerotica: [210, 32], coroides: [214, 44], retina: [244, 52], fovea: [297, 135], nervio: [360, 170], luz: [40, 113] } };
})();
