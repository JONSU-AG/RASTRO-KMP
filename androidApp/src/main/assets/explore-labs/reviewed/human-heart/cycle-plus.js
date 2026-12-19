'use strict';
/* RASTRO: capa didáctica sobre «Cómo funciona». Electrocardiograma esquemático con un cursor que avanza con la fase,
 * vasos resaltados mientras circula la sangre por ellos y una línea de tiempo con la fase actual.
 * El ECG es cualitativo (onda P, complejo QRS y onda T alineados con las fases), no un registro clínico. */
(() => {
  const { phases } = HeartCycle, total = phases.reduce((s, p) => s + p.duration, 0), starts = [];
  phases.reduce((s, p) => { starts.push(s); return s + p.duration; }, 0);
  const W = 600, H = 90, X = t => t / total * W, NS = 'http://www.w3.org/2000/svg';
  // ECG: P en la contracción auricular, QRS al iniciar la contracción ventricular, T al final de la eyección.
  const g = (t, c, w, a) => a * Math.exp(-(((t - c) / w) ** 2));
  const y = t => 52 - g(t, starts[1] + 1400, 420, 10) - g(t, starts[2] + 250, 70, 34) + g(t, starts[2] + 120, 60, 7) + g(t, starts[2] + 420, 70, 9) - g(t, starts[3] + 3200, 700, 13);
  let d = ''; for (let t = 0; t <= total; t += 40) d += `${t ? 'L' : 'M'}${X(t).toFixed(1)},${y(t).toFixed(1)} `;
  const box = document.createElement('div'); box.className = 'ecg-card';
  box.innerHTML = `<div class="ecg-head"><b>Electrocardiograma</b><span id="ecgPhase"></span></div>
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Electrocardiograma esquemático sincronizado con las fases">
    ${phases.map((p, i) => `<rect x="${X(starts[i])}" y="0" width="${X(p.duration)}" height="${H}" class="ecg-band" data-i="${i}"/>`).join('')}
    <path d="${d}" class="ecg-line"/>
    <text x="${X(starts[1] + 1400)}" y="${H - 6}" class="ecg-tag">P</text><text x="${X(starts[2] + 250)}" y="${H - 6}" class="ecg-tag">QRS</text><text x="${X(starts[3] + 3200)}" y="${H - 6}" class="ecg-tag">T</text>
    <line id="ecgCursor" x1="0" x2="0" y1="0" y2="${H}" class="ecg-cursor"/><circle id="ecgDot" r="5" class="ecg-dot"/>
  </svg>
  <p class="ecg-note">P: se contraen las aurículas · QRS: se contraen los ventrículos · T: los ventrículos se relajan.</p>`;
  document.querySelector('.explanation')?.after(box);
  const cursor = box.querySelector('#ecgCursor'), dot = box.querySelector('#ecgDot'), bands = [...box.querySelectorAll('.ecg-band')], label = box.querySelector('#ecgPhase');
  const vessels = ['pulmonary', 'aorta', 'venousReturn', 'pulmonaryReturn', 'rightFill', 'leftFill'];
  const heart = document.querySelector('#world > path[fill="#edb7ac"]');
  let lastPhase = -1;
  function frame() {
    requestAnimationFrame(frame);
    const P = window.Pilot; if (!P || P.view !== 'function') return;
    const i = P.phase, t = starts[i] + Math.min(P.elapsed, phases[i].duration), x = X(t);
    cursor.setAttribute('x1', x); cursor.setAttribute('x2', x); dot.setAttribute('cx', x); dot.setAttribute('cy', y(t));
    if (i !== lastPhase) {
      lastPhase = i; bands.forEach((b, k) => b.classList.toggle('on', k === i)); label.textContent = `Fase ${i + 1}: ${phases[i].title}`;
      vessels.forEach(id => document.getElementById(id)?.classList.toggle('active', phases[i].flow.includes(id)));
      document.querySelectorAll('.valve').forEach(v => v.classList.toggle('open', v.dataset.open === 'true'));
    }
    // el músculo se tiñe más oscuro cuando los ventrículos se contraen (fases 3 y 4)
    if (heart) heart.setAttribute('fill', i === 2 || i === 3 ? '#d98d80' : '#edb7ac');
  }
  requestAnimationFrame(frame);
})();
