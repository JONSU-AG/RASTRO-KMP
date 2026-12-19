/* Guía ilustrada: del músculo al sarcómero (RASTRO, MIT). Cada nivel es un acercamiento del anterior. */
(() => {
  let fas = ''; for (let i = 0; i < 5; i++) fas += `<ellipse cx="${140 + (i % 3) * 14}" cy="${48 + i * 9}" rx="8" ry="5" fill="#d9665a" stroke="#8f2a1c"/>`;
  let fib = ''; for (let i = 0; i < 4; i++) fib += `<rect x="40" y="${118 + i * 10}" width="300" height="8" rx="4" fill="#e88a7a" stroke="#a84a3a" stroke-width="1"/>`;
  let myo = ''; for (let i = 0; i < 3; i++) myo += `<rect x="40" y="${178 + i * 8}" width="300" height="6" rx="3" fill="#f2b0a0"/>`;
  let sar = ''; [70, 190, 310].forEach(x => { sar += `<line x1="${x}" y1="226" x2="${x}" y2="272" stroke="#2c3e57" stroke-width="3"/>`; });
  let act = ''; [232, 244, 256, 268].forEach(y => { act += `<line x1="70" y1="${y}" x2="150" y2="${y}" stroke="#2fb47e" stroke-width="2.5"/><line x1="230" y1="${y}" x2="310" y2="${y}" stroke="#2fb47e" stroke-width="2.5"/><line x1="190" y1="${y}" x2="110" y2="${y}" stroke="#2fb47e" stroke-width="2.5"/><line x1="190" y1="${y}" x2="270" y2="${y}" stroke="#2fb47e" stroke-width="2.5"/>`; });
  let mio = ''; [238, 250, 262].forEach(y => { mio += `<line x1="120" y1="${y}" x2="260" y2="${y}" stroke="#7a3fb0" stroke-width="5" stroke-linecap="round"/>`; });
  const svg = `<rect width="380" height="290" fill="#f6f8fc"/>
  <g data-part="tendon"><path d="M20,70 L60,62 L60,82 Z M360,70 L320,62 L320,82 Z" fill="#eee6d6" stroke="#a89a7a" stroke-width="2"/></g>
  <g data-part="musculo"><path d="M60,62 C120,30 260,30 320,62 L320,82 C260,110 120,110 60,82 Z" fill="#c0392b" stroke="#7a1f1a" stroke-width="2"/></g>
  <g data-part="fasciculo">${fas}</g>
  <g data-part="fibra">${fib}</g><g data-part="miofibrilla">${myo}</g>
  <g data-part="actina">${act}</g><g data-part="miosina">${mio}</g><g data-part="lineaz">${sar}</g>
  <text x="350" y="148" text-anchor="end" font-size="9" font-weight="800" fill="#55667a" font-family="system-ui">fibras</text><text x="350" y="214" text-anchor="end" font-size="9" font-weight="800" fill="#55667a" font-family="system-ui">sarcómero</text>`;
  window.GUIDES = window.GUIDES || {};
  window.GUIDES.musculo_3d = { viewBox: '0 0 380 290', svg, anchors: { musculo: [220, 50], tendon: [30, 70], fasciculo: [154, 66], fibra: [90, 122], miofibrilla: [90, 182], lineaz: [70, 230], actina: [90, 232], miosina: [190, 250] } };
})();
