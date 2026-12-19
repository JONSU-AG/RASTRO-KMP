/* Guía ilustrada de la piel en corte (RASTRO, MIT). */
(() => {
  const fat = [...Array(12)].map((_, i) => `<circle cx="${30 + (i % 6) * 60 + (i > 5 ? 30 : 0)}" cy="${226 + (i > 5 ? 26 : 0)}" r="20" fill="#fbe7a8" stroke="#d1b25a" stroke-width="1.5"/>`).join('');
  const svg = `<rect width="380" height="280" fill="#f6f8fc"/>
  <g data-part="hipodermis"><rect x="0" y="200" width="380" height="80" fill="#fdf1cf"/>${fat}</g>
  <g data-part="dermis"><rect x="0" y="70" width="380" height="130" fill="#f6c9b5"/></g>
  <g data-part="epidermis"><path d="M0,40 C40,30 80,50 120,40 C160,30 200,50 240,40 C280,30 320,50 380,40 L380,72 C320,82 280,62 240,72 C200,82 160,62 120,72 C80,82 40,62 0,72 Z" fill="#e8a68a" stroke="#a8604a" stroke-width="1.5"/></g>
  <g data-part="pelo"><path d="M110,4 L118,40 L126,170" stroke="#5a3a2a" stroke-width="5" fill="none"/><path d="M114,120 C102,140 104,176 126,180 C146,176 146,140 134,120" fill="none" stroke="#a8604a" stroke-width="3"/></g>
  <g data-part="erector"><path d="M134,150 L176,96" stroke="#c0392b" stroke-width="6" stroke-linecap="round"/></g>
  <g data-part="sebacea"><ellipse cx="146" cy="124" rx="12" ry="9" fill="#fff3a8" stroke="#c9a24a" stroke-width="1.5"/></g>
  <g data-part="sudoripara"><path d="M260,40 L262,150" stroke="#6ab8e8" stroke-width="3" fill="none"/><path d="M252,152 c-8,8 0,22 10,18 c12,-4 14,-16 4,-20 c-8,-2 -16,4 -8,10" fill="none" stroke="#2f86d6" stroke-width="4"/></g>
  <g data-part="vasos"><path d="M0,190 C80,170 120,200 200,180 C260,166 320,196 380,180" fill="none" stroke="#e5484d" stroke-width="5"/><path d="M0,198 C80,184 140,210 220,192 C280,180 330,204 380,190" fill="none" stroke="#3d6ee8" stroke-width="5"/></g>
  <g data-part="receptores"><ellipse cx="320" cy="112" rx="10" ry="16" fill="#f0d7f5" stroke="#7a3fb0" stroke-width="2"/><ellipse cx="60" cy="150" rx="8" ry="12" fill="#f0d7f5" stroke="#7a3fb0" stroke-width="2"/></g>
  <g data-part="nervio"><path d="M320,128 C320,160 340,190 380,204" fill="none" stroke="#f2b400" stroke-width="4"/></g>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.piel_3d = { viewBox: '0 0 380 280', svg, anchors: { epidermis: [60, 54], dermis: [210, 110], hipodermis: [180, 260], pelo: [113, 20], erector: [160, 118], sebacea: [146, 124], sudoripara: [262, 160], vasos: [60, 186], receptores: [320, 112], nervio: [350, 196] } };
})();
