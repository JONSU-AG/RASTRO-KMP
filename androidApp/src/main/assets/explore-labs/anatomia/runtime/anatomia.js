/* RASTRO · Explora 3D. Motor propio (MIT, RASTRO) para modelos de Biología y Anatomía hechos con geometría
 * procedimental sobre three.js r128 local. Sin red, sin almacenamiento. Partes señaladas en español, separar piezas,
 * aislar, animación y modo «Ponme a prueba». Solo representa: no concede XP ni monedas.
 * También se puede incrustar en otra página (Rastro3D.embed), como el corazón de Explora. */
(() => {
'use strict';
const SCRIPT_SRC = document.currentScript ? document.currentScript.src : location.href;
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = (n, node = document.documentElement) => getComputedStyle(node).getPropertyValue(n).trim() || '#7cc4ff';

// ---------- ruido suave determinista para formas orgánicas ----------
function hash(i) { i = Math.imul(i ^ (i >>> 16), 0x45d9f3b); i = Math.imul(i ^ (i >>> 16), 0x45d9f3b); return ((i ^ (i >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y, z, seed) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const s = t => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf);
  const h = (a, b, c) => hash((a * 73856093) ^ (b * 19349663) ^ (c * 83492791) ^ (seed * 2654435761));
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(xi, yi, zi), h(xi + 1, yi, zi), u), l(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v),
           l(l(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), l(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v), w) * 2 - 1;
}
function fbm(x, y, z, seed, oct = 3) { let a = 0, f = 1, amp = 1, n = 0; for (let i = 0; i < oct; i++) { a += amp * vnoise(x * f, y * f, z * f, seed + i); n += amp; f *= 2; amp *= .5; } return a / n; }

// Bordes legibles: cada material se oscurece un poco en los contornos (donde la superficie se pone de canto),
// así las piezas se separan visualmente unas de otras sin dibujar líneas a mano.
function edgeShade(m) {
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>',
      '#include <dithering_fragment>\n{ float rimF = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));\n  gl_FragColor.rgb *= 1.0 - 0.38 * smoothstep(0.55, 1.0, rimF); }');
  };
  m.customProgramCacheKey = () => 'rastro-edge';
}

// ---------- utilidades de construcción ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
class Ctx {
  constructor(root) { this.root = root; this.byPart = new Map(); }
  mat(color, o = {}) {
    const m = new THREE.MeshStandardMaterial({
      // Los colores se escriben en sRGB (como en CSS); three r128 los espera lineales.
      color: new THREE.Color(color).convertSRGBToLinear(), roughness: o.rough ?? .55, metalness: o.metal ?? 0, side: o.side ?? (o.double ? THREE.DoubleSide : THREE.FrontSide),
      transparent: o.opacity !== undefined, opacity: o.opacity ?? 1, depthWrite: o.opacity === undefined || o.opacity > .55,
      emissive: new THREE.Color(o.glow ? color : 0x000000).convertSRGBToLinear(), emissiveIntensity: o.glow || 0, flatShading: !!o.flat
    });
    m.userData.baseOpacity = m.opacity; m.userData.baseTransparent = m.transparent; m.userData.baseEmissive = m.emissive.clone(); m.userData.baseEI = m.emissiveIntensity;
    if (o.outline !== undefined) m.userData.outline = !!o.outline;
    if (!o.glow) edgeShade(m);
    return m;
  }
  mesh(geo, color, o = {}) { const m = new THREE.Mesh(geo, o.material || this.mat(color, o)); return this.place(m, o); }
  place(obj, o = {}) {
    if (o.at) obj.position.set(...o.at);
    if (o.rot) obj.rotation.set(...o.rot.map(d => d * Math.PI / 180));
    if (o.scale !== undefined) Array.isArray(o.scale) ? obj.scale.set(...o.scale) : obj.scale.setScalar(o.scale);
    return obj;
  }
  sphere(r, color, o = {}) { return this.mesh(new THREE.SphereGeometry(r, o.w || 40, o.h || 28), color, o); }
  /** Esfera deformada con ruido: órganos, células, rocas. */
  blob(r, color, o = {}) {
    const g = new THREE.SphereGeometry(r, o.w || 64, o.h || 44), p = g.attributes.position, n = new THREE.Vector3();
    const amp = o.noise ?? .12, fr = o.freq ?? 1.6, seed = o.seed ?? 7, sc = o.stretch || [1, 1, 1];
    for (let i = 0; i < p.count; i++) {
      n.fromBufferAttribute(p, i).normalize();
      let d = 1 + amp * fbm(n.x * fr + 3, n.y * fr + 5, n.z * fr + 7, seed, o.oct || 3);
      if (o.shape) d *= o.shape(n);
      p.setXYZ(i, n.x * r * d * sc[0], n.y * r * d * sc[1], n.z * r * d * sc[2]);
    }
    g.computeVertexNormals(); return this.mesh(g, color, o);
  }
  /** Tubo por una curva, con radio variable opcional r(t). */
  tube(points, radius, color, o = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map(q => Array.isArray(q) ? V(...q) : q), !!o.closed, 'catmullrom', o.tension ?? .5);
    const ts = o.segs || Math.max(32, points.length * 16), rs = o.radial || 16;
    const g = new THREE.TubeGeometry(curve, ts, radius, rs, !!o.closed);
    if (o.r) {
      const p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
      for (let i = 0; i <= ts; i++) {
        const t = i / ts, k = o.r(t); curve.getPointAt(Math.min(t, 1), c);
        for (let j = 0; j <= rs; j++) { const idx = i * (rs + 1) + j; v.fromBufferAttribute(p, idx).sub(c).multiplyScalar(k).add(c); p.setXYZ(idx, v.x, v.y, v.z); }
      }
      g.computeVertexNormals();
    }
    const m = this.mesh(g, color, o); m.userData.curve = curve; return m;
  }
  lathe(profile, color, o = {}) { return this.mesh(new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), o.segs || 56), color, o); }
  box(w, h, d, color, o = {}) { return this.mesh(new THREE.BoxGeometry(w, h, d, o.sx || 1, o.sy || 1, o.sz || 1), color, o); }
  cyl(rt, rb, h, color, o = {}) { return this.mesh(new THREE.CylinderGeometry(rt, rb, h, o.segs || 32, o.hs || 1, !!o.open), color, o); }
  cone(r, h, color, o = {}) { return this.mesh(new THREE.ConeGeometry(r, h, o.segs || 32), color, o); }
  torus(R, r, color, o = {}) { return this.mesh(new THREE.TorusGeometry(R, r, o.rs || 16, o.ts || 64, o.arc ?? Math.PI * 2), color, o); }
  ico(r, color, o = {}) { return this.mesh(new THREE.IcosahedronGeometry(r, o.detail ?? 0), color, o); }
  capsule(r, len, color, o = {}) {
    const half = len / 2, prof = [];
    for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; prof.push([Math.cos(a) * r, -half + Math.sin(a) * r]); }
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; prof.push([Math.cos(a) * r, half + Math.sin(a) * r]); }
    prof[0][0] = .0001; prof[prof.length - 1][0] = .0001;
    return this.lathe(prof, color, o);
  }
  group(children = [], o = {}) { const g = new THREE.Group(); children.forEach(c => g.add(c)); return this.place(g, o); }
  /** Añade objetos a una parte señalada (se puede tocar, aislar y separar). */
  add(partId, ...objs) {
    if (!this.byPart.has(partId)) this.byPart.set(partId, []);
    for (const o of objs) { o.traverse(m => { m.userData.part = partId; }); this.byPart.get(partId).push(o); this.root.add(o); }
    return objs[0];
  }
  /** Une muchas mallas del mismo material en una sola (menos trabajo para el teléfono). Conserva la posición de cada una. */
  merge(objs, color, o = {}) {
    const pos = [], nor = [], m4 = new THREE.Matrix4(), v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3();
    const list = []; objs.forEach(x => { x.updateMatrixWorld(true); x.traverse(y => { if (y.isMesh) list.push(y); }); });
    for (const mesh of list) {
      m4.copy(mesh.matrixWorld); nm.getNormalMatrix(m4);
      const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry, p = g.attributes.position, q = g.attributes.normal;
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m4); pos.push(v.x, v.y, v.z); n.fromBufferAttribute(q, i).applyMatrix3(nm).normalize(); nor.push(n.x, n.y, n.z); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return this.mesh(geo, color ?? list[0]?.material.color.getHex(), o);
  }
  /** Decoración: se ve pero no es una parte. */
  deco(...objs) { objs.forEach(o => this.root.add(o)); return objs[0]; }
  /** Repite un objeto en posiciones dadas. */
  many(make, positions) { return positions.map((p, i) => { const o = make(i); o.position.set(...p); return o; }); }
  rand(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  /** Átomo con color y tamaño de convención (CPK simplificado). */
  atom(sym, at, o = {}) {
    const C = { H: [0xf2f4f7, .2], C: [0x3a3f47, .32], O: [0xe5484d, .31], N: [0x3d6ee8, .31], S: [0xf2c94c, .37], P: [0xf2994a, .37], F: [0x7bd88f, .27], Cl: [0x47c46b, .36], B: [0xf4a7a3, .29], Na: [0x9b6ad6, .4] }[sym] || [0xcccccc, .3];
    return this.sphere(o.r ?? C[1], o.color ?? C[0], { at, w: 32, h: 22, rough: .35, outline: true, ...o });
  }
  /** Enlace entre dos puntos: simple, doble o triple (varillas paralelas). */
  bond(a, b, order = 1, o = {}) {
    const A = V(...a), B = V(...b), d = B.clone().sub(A), len = d.length(), mid = A.clone().add(B).multiplyScalar(.5), u = d.clone().normalize();
    const ref = Math.abs(u.y) > .9 ? V(1, 0, 0) : V(0, 1, 0), off = (o.side ? V(...o.side) : ref.clone().cross(u)).normalize().multiplyScalar(o.gap ?? .1);
    const g = new THREE.Group(), r = o.radius ?? (order > 1 ? .045 : .065);
    for (const k of order === 1 ? [0] : order === 2 ? [-.5, .5] : [-1, 0, 1]) {
      const cy = this.cyl(r, r, len, o.color ?? 0xb9c2cf, { segs: 14, rough: .4 });
      cy.position.copy(mid).addScaledVector(off, k); cy.quaternion.setFromUnitVectors(V(0, 1, 0), u); g.add(cy);
    }
    return g;
  }
  /** Nube translúcida de un par de electrones libre, saliendo de `from` en la dirección `dir`. */
  lobe(from, dir, o = {}) {
    const u = V(...dir).normalize(), m = this.sphere(.2, o.color ?? 0x9bd0ff, { opacity: .45, w: 24, h: 16, ...o });
    m.scale.set(.9, 1.6, .9); m.quaternion.setFromUnitVectors(V(0, 1, 0), u); m.position.copy(V(...from)).addScaledVector(u, o.dist ?? .42); return m;
  }
}

// ---------- contorno de silueta (casco invertido, grosor constante en píxeles) ----------
const OUTLINE_VS = `uniform float px; uniform vec2 res;
void main(){
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  vec2 d = (projectionMatrix * vec4(n, 0.0)).xy; float l = length(d);
  if (l > 1e-5) d /= l;
  clip.xy += d * px * 2.0 / res * clip.w;
  gl_Position = clip;
}`;
const OUTLINE_FS = 'uniform vec3 color; uniform float alpha; void main(){ gl_FragColor = vec4(color, alpha); }';
function outlineMaterial(color, px, alpha, res) {
  return new THREE.ShaderMaterial({
    uniforms: { px: { value: px }, res: { value: res }, color: { value: new THREE.Color(color) }, alpha: { value: alpha } },
    vertexShader: OUTLINE_VS, fragmentShader: OUTLINE_FS, side: THREE.BackSide, transparent: alpha < 1, depthWrite: alpha >= 1
  });
}

// ---------- interfaz ----------
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
const SVGNS = 'http://www.w3.org/2000/svg';
const sel = (tag, attrs) => { const e = document.createElementNS(SVGNS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

// three.js solo se descarga al abrir el modelo 3D de un recurso con guía ilustrada.
// La ruta se resuelve desde este archivo, así sirve igual para anatomia/… que para otras carpetas.
function loadThree() {
  if (typeof THREE !== 'undefined') return Promise.resolve();
  return new Promise((ok, fail) => { const s = document.createElement('script'); s.src = new URL('../../runtime/three.min.js', SCRIPT_SRC).href; s.onload = ok; s.onerror = fail; document.head.append(s); });
}

function applyThemeParams() {
  const Q = new URLSearchParams(location.search);
  for (const [k, p] of [['--bg', 'bg'], ['--fg', 'fg'], ['--surface', 'surface'], ['--accent', 'accent']]) {
    const c = Q.get(p); if (/^[a-f0-9]{6}$/i.test(c || '')) document.documentElement.style.setProperty(k, '#' + c);
  }
}

/**
 * def.parts: [{ id, name, info, fact?, anchor?, explode?, spread?, shell? }]
 * def.build(ctx): modelo 3D (opcional si hay guía)
 * def.guide: { viewBox, svg, anchors: { id: [x, y] } } — ilustración plana con las mismas partes (opcional).
 * Con guía, la vista inicial es la ilustración y el 3D se prepara solo cuando se pide; la selección es común.
 */
function start(def) {
  applyThemeParams();
  // en la miniatura el modelo se ve un poco más cerca
  if (new URLSearchParams(location.search).get('preview')) def.view = { ...(def.view || {}), zoom: (def.view?.zoom ?? 3.1) * (def.view?.previewZoom ?? .8) };
  const app = document.getElementById('app');
  // Panel al costado solo si la ventana es horizontal y ancha. Se mide aquí porque, dentro del WebView
  // de Android, las media queries de orientación/proporción pueden responder «horizontal» en vertical.
  const layout = () => {
    document.documentElement.classList.toggle('wide', innerWidth >= 640 && innerWidth > innerHeight);
    document.documentElement.classList.toggle('roomy', innerWidth >= 1000 && innerWidth > innerHeight);
  };
  layout(); addEventListener('resize', layout);   // registrado antes que los redibujos
  const main = el('div', 'main'), header = el('header'), t = el('div', 't');
  const hasGuide = !!def.guide, has3D = typeof def.build === 'function';
  t.append(el('h1', '', def.title), el('p', '', def.subtitle || (hasGuide ? 'Toca un nombre o una estructura' : 'Gira con un dedo · pellizca para ampliar · toca una parte')));
  header.append(t); main.append(header);
  const stage = el('div', 'stage'); main.append(stage);
  const sheet = el('div', 'sheet');
  app.append(main, sheet);
  const hud = el('div', 'hud'); stage.append(hud);

  const parts = def.parts.slice();
  const info = new Map(parts.map(p => [p.id, p]));
  let selected = null, labelsOn = def.labels !== false, quiz = null, mode = hasGuide ? 'guide' : '3d';
  let view3 = null, view2 = null, loading3 = null;
  const current = () => (mode === 'guide' ? view2 : view3);

  // ---------- hoja (abajo en vertical, al costado en horizontal) ----------
  const title = el('h2', '', def.title), text = el('p', 'info', def.intro || 'Toca una parte o elige un nombre abajo para ver qué es y qué hace.');
  const hint = el('p', 'hint', '');
  const chips = el('div', 'parts');
  const chipById = new Map();
  for (const p of parts) { const b = el('button', 'chip', p.name); b.setAttribute('aria-pressed', 'false'); b.onclick = () => pick(p.id, true); chips.append(b); chipById.set(p.id, b); }
  const controls = el('div', 'row');
  const quizBox = el('div', 'quiz'); quizBox.hidden = true;
  const partsTitle = el('p', 'section', 'Partes');
  sheet.append(title, text, hint, quizBox, controls, partsTitle, chips);
  const credits = def.credits ? el('details', 'credits') : null;
  if (credits) { credits.append(el('summary', '', 'Fuentes y créditos'), el('p', '', def.credits)); sheet.append(credits); }

  function toggle(label, on, fn) { const b = el('button', 'chip', label); b.setAttribute('aria-pressed', String(on)); b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); fn(v); }; return b; }
  const labelsBtn = toggle('Rótulos', labelsOn, v => { labelsOn = v; current()?.fit?.(); redraw(); });
  const centerBtn = el('button', 'chip', 'Centrar'); centerBtn.onclick = () => current()?.reset();
  const extra3 = el('span', 'hudgroup');
  hud.append(labelsBtn, extra3, centerBtn);

  // Cambio de vista: ilustración o modelo 3D (solo si el recurso tiene ambas).
  if (hasGuide && has3D) {
    const sw = el('div', 'switch');
    const bG = el('button', 'chip', 'Guía ilustrada'), b3 = el('button', 'chip', 'Modelo 3D');
    const paint = () => { bG.setAttribute('aria-pressed', String(mode === 'guide')); b3.setAttribute('aria-pressed', String(mode === '3d')); };
    bG.onclick = () => setMode('guide').then(paint); b3.onclick = () => setMode('3d').then(paint);
    paint(); sw.append(bG, b3); header.append(sw);
  }

  const quizBtn = el('button', 'chip', 'Ponme a prueba'); quizBtn.onclick = () => nextQuiz(); controls.append(quizBtn);
  const controls3 = el('span', 'row'); controls.prepend(controls3);

  function redraw() { view2?.redraw(); view3?.redraw(); }
  function refresh() { view2?.onSelect(); view3?.onSelect(); syncChips(); }
  function syncChips() {
    const v = current();
    chipById.forEach((b, k) => { b.style.display = !v || v.has(k) ? '' : 'none'; b.setAttribute('aria-pressed', String(k === selected)); });
  }

  function nextQuiz() {
    const v = current(); const pool = parts.filter(p => (!v || v.has(p.id)) && (!quiz || p.id !== quiz.id));
    quiz = pool[Math.floor(Math.random() * pool.length)];
    quizBox.hidden = false; quizBox.innerHTML = ''; quizBox.append(document.createTextNode(mode === 'guide' ? 'Toca en la ilustración: ' : 'Toca en el modelo: '), el('b', '', quiz.name));
    selected = null; labelsOnBeforeQuiz = labelsOn; labelsOn = false; refresh(); redraw();
  }
  let labelsOnBeforeQuiz = labelsOn;
  function answer(id) {
    if (!quiz) return false;
    quizBox.innerHTML = '';
    if (id === quiz.id) { quizBox.append(el('span', 'ok', '¡Correcto! ' + quiz.name + '. ')); }
    else { quizBox.append(el('span', 'bad', 'Esa es ' + (info.get(id)?.name || 'otra parte') + '. ')); quizBox.append(document.createTextNode('Busca: '), el('b', '', quiz.name), document.createTextNode('. ')); }
    const next = el('button', 'chip', 'Otra'); next.onclick = () => nextQuiz();
    const end = el('button', 'chip', 'Terminar'); end.onclick = () => { quiz = null; quizBox.hidden = true; labelsOn = labelsOnBeforeQuiz; redraw(); };
    quizBox.append(next, end);
    if (id === quiz.id) { const done = quiz; quiz = null; labelsOn = labelsOnBeforeQuiz; show(done.id); }
    return true;
  }

  function show(id) {
    selected = id; const p = info.get(id);
    title.textContent = p ? p.name : def.title; text.textContent = p ? p.info : (def.intro || '');
    hint.textContent = p && p.fact ? p.fact : '';
    refresh(); redraw();
    if (id) chipById.get(id)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: REDUCE ? 'auto' : 'smooth' });
  }
  // Un toque cambia de parte directamente; tocar otra vez la misma la deselecciona.
  // Al elegirla por su nombre, el modelo gira para mostrarla si estaba detrás.
  function pick(id, fromChip) {
    if (!fromChip && quiz && answer(id)) return;
    show(selected === id && !fromChip ? null : id);
    if (fromChip && selected) current()?.focus?.(selected);
  }
  function showCustom(r) {
    selected = null; refresh(); redraw();
    title.textContent = r.title; text.textContent = r.text; hint.textContent = r.hint || '';
  }
  const shared = { get selected() { return selected; }, get labelsOn() { return labelsOn; }, get quiz() { return quiz; }, pick, show, showCustom, syncChips, info, parts, def };

  function setMode(m) {
    if (m === mode && current()) return Promise.resolve();
    if (m === '3d' && !view3) {
      if (!loading3) {
        const wait = el('div', 'fail', 'Preparando el modelo 3D…'); stage.append(wait);
        loading3 = loadThree().then(() => { wait.remove(); view3 = init3D(stage, extra3, controls3, shared); })
          .catch(() => { wait.remove(); loading3 = null; failBox('No se pudo abrir el modelo 3D.', () => setMode('3d')); throw new Error('3d'); });
      }
      return loading3.then(() => { mode = '3d'; apply(); }).catch(() => { });
    }
    mode = m; apply(); return Promise.resolve();
  }
  function apply() {
    view2?.setActive(mode === 'guide'); view3?.setActive(mode === '3d');
    extra3.style.display = controls3.style.display = mode === '3d' ? '' : 'none';
    syncChips(); redraw();
  }
  function failBox(msg, retry) {
    const box = el('div', 'fail'); const inner = el('div'); inner.append(el('p', '', msg));
    const b = el('button', 'chip', 'Reintentar'); b.onclick = () => { box.remove(); retry(); }; inner.append(b); box.append(inner); stage.append(box);
  }

  if (hasGuide) view2 = initGuide(stage, def, shared);
  if (!hasGuide) view3 = init3D(stage, extra3, controls3, shared);
  apply();
  if (def.select) show(def.select);
  // ?preview=1: solo el dibujo, sin textos ni botones (miniatura de la tarjeta en Explora).
  if (new URLSearchParams(location.search).get('preview')) {
    document.documentElement.classList.add('preview'); labelsOn = false;
    if (has3D) setMode('3d').then(redraw); else redraw();
  }

  window.RastroExplore = {
    setMode() { }, reset() { current()?.reset(); },
    setVisible(v) { view3?.setVisible(!!v); },
    destroy() { view3?.destroy(); },
    get partCount() { return parts.length; }
  };
}

// ---------- vista ilustrada (SVG con rótulos en columnas) ----------
function initGuide(stage, def, S) {
  const layer = el('div', 'layer guide'); stage.append(layer);
  const svg = sel('svg', { viewBox: def.guide.viewBox, preserveAspectRatio: 'xMidYMid meet', class: 'drawing', role: 'img', 'aria-label': def.title });
  const content = sel('g', {}); content.innerHTML = def.guide.svg; svg.append(content);
  const lines = sel('svg', { class: 'leaders' });
  const tags = el('div', 'tags');
  layer.append(svg, lines, tags);
  const groups = new Map();
  content.querySelectorAll('[data-part]').forEach(g => { const id = g.getAttribute('data-part'); if (!groups.has(id)) groups.set(id, []); groups.get(id).push(g); });
  const ids = S.parts.map(p => p.id).filter(id => groups.has(id) && def.guide.anchors[id]);
  const tagById = new Map();
  for (const id of ids) { const b = el('button', 'tag', S.info.get(id).name); b.onclick = () => S.pick(id, false); tags.append(b); tagById.set(id, b); }

  let zoom = 1, tx = 0, ty = 0, active = true, queued = false;
  const vb = def.guide.viewBox.split(/\s+/).map(Number);
  function applyZoom() { content.setAttribute('transform', `translate(${tx} ${ty}) scale(${zoom})`); redraw(); }
  function clampPan() { const mx = vb[2] * (zoom - 1), my = vb[3] * (zoom - 1); tx = Math.min(0, Math.max(-mx, tx)); ty = Math.min(0, Math.max(-my, ty)); }

  function redraw() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; draw(); }); } }
  function draw() {
    if (!active) return;
    const w = stage.clientWidth, h = stage.clientHeight, top = 50, bottom = 8;
    // Teléfono vertical: el dibujo a todo el ancho y los nombres en filas arriba y abajo.
    // Pantallas anchas: el dibujo al centro y los nombres en dos columnas laterales.
    // guías cuyos pasos ya llevan su nombre dentro del dibujo: sin rótulos externos, el dibujo usa todo el espacio
    const bare = def.guideLabels === false;
    const stack = !bare && w < 560 && h > w * 1.05;
    const col = stack || bare ? 0 : Math.round(Math.min(190, Math.max(92, w * .2)));
    lines.innerHTML = '';
    const shown = [];
    for (const id of ids) {
      const tag = tagById.get(id), on = id === S.selected;
      if (bare || !((S.labelsOn || on) && !S.quiz)) { tag.style.display = 'none'; continue; }
      tag.style.display = 'block'; tag.classList.toggle('on', on); tag.classList.toggle('row', stack);
      tag.style.maxWidth = stack ? (w - 12) + 'px' : (col - 10) + 'px';
      shown.push({ id, tag, on, tw: tag.offsetWidth, th: tag.offsetHeight });
    }
    const gap = 6;
    // Filas de una banda, con el ancho real de cada nombre y en orden horizontal de su estructura.
    const rowsOf = list => {
      const rows = []; let row = [], x = 6;
      for (const it of list.slice().sort((p, q) => def.guide.anchors[p.id][0] - def.guide.anchors[q.id][0])) {
        if (row.length && x + it.tw > w - 6) { rows.push(row); row = []; x = 6; }
        row.push(it); x += it.tw + gap;
      }
      if (row.length) rows.push(row);
      return rows;
    };
    const bandH = rows => rows.reduce((a, r) => a + Math.max(...r.map(i => i.th)) + gap, 0);
    let topBand = 0, botBand = 0;
    if (stack) {
      const half = Math.ceil(shown.length / 2);
      const order = shown.map(it => ({ it, y: def.guide.anchors[it.id][1] })).sort((a, b) => a.y - b.y).map(o => o.it);
      order.forEach((it, i) => { it.band = i < half ? 0 : 1; });
      topBand = bandH(rowsOf(order.filter(i => !i.band))) + 10;
      botBand = bandH(rowsOf(order.filter(i => i.band))) + 10;
    }
    // un <svg> con posición absoluta no se estira con top/bottom: se fijan ancho y alto
    const box = stack ? { l: 6, t: top + topBand, w: w - 12, h: h - top - topBand - bottom - botBand }
      : { l: col, t: top, w: w - 2 * col, h: h - top - bottom };
    // Apilado en pantallas altas: nombres, dibujo y nombres forman un bloque compacto y centrado,
    // para que las líneas guía sean cortas en vez de cruzar toda la pantalla.
    let shift = 0;
    if (stack) {
      const drawH = Math.min(box.h, box.w * vb[3] / vb[2]);
      shift = Math.max(0, (box.h - drawH) / 2);
      box.t += shift; box.h = drawH;
    }
    Object.assign(svg.style, { left: box.l + 'px', top: box.t + 'px', width: Math.max(10, box.w) + 'px', height: Math.max(10, box.h) + 'px' });
    const ctm = content.getScreenCTM(), base = stage.getBoundingClientRect(), r = svg.getBoundingClientRect();
    if (!ctm) return;
    const sp = (x, y) => ({ x: ctm.a * x + ctm.c * y + ctm.e - base.left, y: ctm.b * x + ctm.d * y + ctm.f - base.top });
    // caja real del dibujo dentro del svg (preserveAspectRatio deja márgenes)
    const vbW = vb[2], vbH = vb[3], s0 = Math.min(r.width / vbW, r.height / vbH);
    const dl = r.left - base.left + (r.width - vbW * s0) / 2, dt = r.top - base.top + (r.height - vbH * s0) / 2;
    const items = [];
    for (const it of shown) {
      const p = sp(...def.guide.anchors[it.id]);
      const inside = p.x >= dl - 1 && p.x <= dl + vbW * s0 + 1 && p.y >= dt - 1 && p.y <= dt + vbH * s0 + 1;
      if (!inside) { it.tag.style.display = 'none'; continue; }
      Object.assign(it, { x: p.x, y: p.y }); items.push(it);
    }
    const link = (it, ex, ey) => {
      // halo oscuro debajo: la línea se lee también sobre zonas claras del dibujo
      lines.append(sel('line', { x1: it.x, y1: it.y, x2: ex, y2: ey, class: it.on ? 'halo sel' : 'halo' }),
        sel('line', { x1: it.x, y1: it.y, x2: ex, y2: ey, class: it.on ? 'on' : '' }),
        sel('circle', { cx: it.x, cy: it.y, r: it.on ? 4.5 : 3, class: it.on ? 'on' : '' }));
    };
    if (stack) {
      for (const band of [0, 1]) {
        // filas: cada nombre lo más cerca posible de la vertical de su estructura, sin solaparse
        const rows = rowsOf(items.filter(i => i.band === band));
        let y = band === 0 ? top + 4 + shift : h - bottom - botBand + 6 - shift;
        rows.forEach(rw => {
          let pos = rw.map(it => Math.min(w - 6 - it.tw, Math.max(6, it.x - it.tw / 2)));
          for (let k = 1; k < rw.length; k++) pos[k] = Math.max(pos[k], pos[k - 1] + rw[k - 1].tw + gap);
          for (let k = rw.length - 1; k >= 0; k--) { const lim = k === rw.length - 1 ? w - 6 : pos[k + 1] - gap; pos[k] = Math.min(pos[k], lim - rw[k].tw); }
          rw.forEach((it, k) => {
            it.tag.style.left = Math.max(6, pos[k]) + 'px'; it.tag.style.top = y + 'px';
            link(it, Math.max(6, pos[k]) + it.tw / 2, band === 0 ? y + it.th : y);
          });
          y += Math.max(...rw.map(i => i.th)) + gap;
        });
      }
    } else {
      const cx = (r.left + r.right) / 2 - base.left;
      items.forEach(it => { it.side = it.x >= cx ? 1 : 0; });
      // Cada nombre va en la columna de su lado. Solo si una columna no cabe en el alto disponible,
      // pasan a la otra los rótulos más cercanos al centro (así ninguna línea cruza el dibujo sin necesidad).
      const room = h - bottom - top + 4, need = list => list.reduce((s, i) => s + i.th + gap, 0);
      for (let guard = 0; guard < items.length; guard++) {
        const L = items.filter(i => !i.side), R = items.filter(i => i.side);
        const [big, small] = need(L) > room && need(L) > need(R) ? [L, 1] : need(R) > room && need(R) > need(L) ? [R, 0] : [null];
        if (!big) break;
        big.sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0].side = small;
      }
      for (const side of [0, 1]) {
        const colItems = items.filter(i => i.side === side).sort((a, b) => a.y - b.y);
        let last = top - 4;
        for (const it of colItems) { it.ly = Math.max(it.y - it.th / 2, last + gap); last = it.ly + it.th; }
        let lim = h - bottom;
        for (let i = colItems.length - 1; i >= 0; i--) { const it = colItems[i]; it.ly = Math.min(it.ly, lim - it.th); lim = it.ly - gap; }
        for (const it of colItems) {
          const lx = side ? w - col + 6 : col - 6 - it.tw;
          it.tag.style.left = lx + 'px'; it.tag.style.top = it.ly + 'px';
          link(it, side ? lx : lx + it.tw, it.ly + it.th / 2);
        }
      }
    }
    // la línea seleccionada se dibuja encima de las demás
    lines.querySelectorAll('.on, .halo.sel').forEach(n => lines.append(n));
  }
  function onSelect() {
    content.classList.toggle('has-sel', !!S.selected);
    groups.forEach((gs, id) => gs.forEach(g => g.classList.toggle('sel', id === S.selected)));
  }

  // gestos: tocar selecciona; arrastrar mueve la vista ampliada; pellizco o rueda amplían.
  const pts = new Map(); let downAt = null, moved = 0, lastPinch = 0, lastMid = null;
  const unit = () => { const m = svg.getScreenCTM(); return m ? m.a : 1; };
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { downAt = { x: e.clientX, y: e.clientY, t: performance.now(), target: e.target }; moved = 0; } lastPinch = pinch(); lastMid = mid(); });
  svg.addEventListener('pointermove', e => {
    const old = pts.get(e.pointerId); if (!old) return; const now = { x: e.clientX, y: e.clientY }; pts.set(e.pointerId, now);
    if (pts.size === 1) { const dx = now.x - old.x, dy = now.y - old.y; moved += Math.abs(dx) + Math.abs(dy); if (zoom > 1) { tx += dx / unit(); ty += dy / unit(); clampPan(); applyZoom(); } }
    else if (pts.size === 2) { moved += 99; const d = pinch(), m = mid(); if (lastPinch > 0 && d > 0) zoomAt(m, d / lastPinch); lastPinch = d; lastMid = m; }
  });
  const up = e => {
    pts.delete(e.pointerId); lastPinch = pinch(); lastMid = mid();
    if (pts.size === 0 && downAt && moved < 10 && performance.now() - downAt.t < 450) {
      const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-part]');
      if (hit && ids.includes(hit.getAttribute('data-part'))) S.pick(hit.getAttribute('data-part'), false); else if (!S.quiz) S.show(null);
    }
    if (pts.size === 0) downAt = null;
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt({ x: e.clientX, y: e.clientY }, Math.exp(-e.deltaY * .0015)); }, { passive: false });
  function zoomAt(p, k) {
    const m = svg.getScreenCTM(); if (!m) return;
    const vx = (p.x - m.e) / m.a, vy = (p.y - m.f) / m.d;
    const nz = Math.min(4, Math.max(1, zoom * k)); const f = nz / zoom;
    tx = vx - (vx - tx) * f; ty = vy - (vy - ty) * f; zoom = nz; clampPan(); applyZoom();
  }
  function pinch() { const p = [...pts.values()]; return p.length === 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0; }
  function mid() { const p = [...pts.values()]; return p.length === 2 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : null; }
  addEventListener('resize', redraw);
  onSelect(); redraw();
  return {
    has: id => ids.includes(id), onSelect, redraw,
    reset() { zoom = 1; tx = 0; ty = 0; applyZoom(); },
    setActive(v) { active = v; layer.style.display = v ? '' : 'none'; if (v) redraw(); }
  };
}

// ---------- vista 3D ----------
function init3D(stage, hudExtra, controls3, S) {
  const layer = el('div', 'layer'); stage.append(layer);
  const canvas = document.createElement('canvas'); layer.append(canvas);
  const leaders = document.createElement('canvas'); leaders.className = 'leaders3'; layer.append(leaders);
  const tags = el('div', 'tags3'); layer.append(tags);
  const def = S.def;
  const tone = n => css(n, layer);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (e) { layer.append(el('div', 'fail', 'Este dispositivo no pudo abrir la vista 3D.')); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08; renderer.localClippingEnabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, .01, 200);
  scene.add(camera);
  if (def.lighting) {
    // Luz del Sol real (fases de la Luna, estaciones): la cara iluminada depende de dónde está el Sol, no de la cámara.
    scene.add(new THREE.HemisphereLight(0xffffff, 0x223344, def.lighting.ambient ?? .22));
    if (def.lighting.point) { const pl = new THREE.PointLight(0xfff4e0, def.lighting.power ?? 1.6, 0, 0); pl.position.set(...def.lighting.point); scene.add(pl); }
    if (def.lighting.from) { const dl = new THREE.DirectionalLight(0xfff4e0, def.lighting.power ?? 1.5); dl.position.set(...def.lighting.from); scene.add(dl); }
  } else {
    scene.add(new THREE.HemisphereLight(0xffffff, 0x334455, .78));
    const rim = new THREE.DirectionalLight(0x9fd4ff, .45); rim.position.set(-4, 2, -5); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffe2c4, .3); fill.position.set(-3, -4, 4); scene.add(fill);
    // La luz principal acompaña a la cámara: la cara que se mira nunca queda en sombra al girar.
    const key = new THREE.DirectionalLight(0xffffff, .95); key.position.set(2.2, 3, 2.5);
    camera.add(key); camera.add(key.target); key.target.position.set(0, 0, -4);
  }
  const root = new THREE.Group(); scene.add(root);
  const ctx = new Ctx(root);
  try { def.build(ctx); } catch (e) { console.error(e); layer.append(el('div', 'fail', 'No se pudo construir el modelo.')); return null; }

  // ---------- partes ----------
  const parts = S.parts.filter(p => ctx.byPart.has(p.id));
  const box = new THREE.Box3().setFromObject(root), center = box.getCenter(V(0, 0, 0)), size = box.getSize(V(0, 0, 0));
  const radius = Math.max(size.x, size.y, size.z) * .55 || 1;
  const vol = b => { const s = b.getSize(V(0, 0, 0)); return Math.max(1e-9, s.x) * Math.max(1e-9, s.y) * Math.max(1e-9, s.z); };
  const modelVol = vol(box);
  const anchors = new Map();
  // El rótulo se ancla en un punto real de la pieza (un vértice visible hacia la cámara inicial),
  // no en el centro de su caja: si no, las piezas repartidas por toda la célula apuntan todas al centro.
  const th0 = (def.view?.theta ?? 25) * Math.PI / 180, ph0 = (def.view?.phi ?? 72) * Math.PI / 180;
  const camDir = V(Math.sin(ph0) * Math.sin(th0), Math.cos(ph0), Math.sin(ph0) * Math.cos(th0));
  root.updateMatrixWorld(true);
  const used = [];
  const surfacePoint = objs => {
    const pts = [], v = V(0, 0, 0);
    for (const o of objs) o.traverse(m => {
      if (!m.isMesh) return; const p = m.geometry.attributes.position, ix = m.geometry.index;
      // Con índice, solo vértices que de verdad forman triángulos (los lóbulos recortan una esfera completa).
      const n = ix ? ix.count : p.count, step = Math.max(1, Math.floor(n / 160));
      for (let i = 0; i < n; i += step) pts.push({ q: v.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(m.matrixWorld).clone(), o });
    });
    if (!pts.length) return null;
    const mean = pts.reduce((s, x) => s.add(x.q), V(0, 0, 0)).multiplyScalar(1 / pts.length);
    let best = pts[0], score = -Infinity;
    for (const x of pts) {
      const q = x.q;
      let s = q.clone().sub(center).dot(camDir) / radius - .9 * q.distanceTo(mean) / radius;
      // Alejarse de los anclajes ya elegidos: capas anidadas (cápsula, pared, membrana) no comparten punto.
      for (const u of used) { const d = q.distanceTo(u) / (radius * .3); if (d < 1) s -= 1.4 * (1 - d); }
      if (s > score) { score = s; best = x; }
    }
    used.push(best.q); return best;
  };
  // Separar: cada objeto se aleja del centro del modelo en la dirección de su propio centro
  // (las cinco mitocondrias se abren cada una hacia su lado). Las envolturas que ocupan casi todo
  // el modelo (membrana, pared, citoplasma) no se mueven: se aclaran para dejar ver el interior.
  const spreadOf = (b, hint) => {
    const off = b.getCenter(V(0, 0, 0)).sub(center), len = off.length() / radius;
    if (len < .08) { const d = hint ? hint.clone().sub(center).normalize() : V(0, 1, 0); return { dir: isFinite(d.x) ? d : V(0, 1, 0), k: .25 }; }
    return { dir: off.normalize(), k: .45 + .55 * Math.min(1, len / .6) };
  };
  for (const p of parts) {
    const objs = ctx.byPart.get(p.id), b = new THREE.Box3(); objs.forEach(o => b.expandByObject(o));
    const sp = p.anchor ? null : surfacePoint(objs);
    const a = p.anchor ? V(...p.anchor) : (sp ? sp.q : b.getCenter(V(0, 0, 0)));
    const shell = p.shell ?? (vol(b) / modelVol > .38);
    let anchorObj = objs[0];
    if (sp) anchorObj = objs.find(o => { let hit = false; o.traverse(m => { if (m === sp.o) hit = true; }); return hit; }) || objs[0];
    for (const o of objs) {
      o.userData.base = o.position.clone(); o.traverse(m => { m.userData.shell = shell; });
      let s;
      if (p.explode) s = { dir: V(...p.explode).normalize(), k: 1 };
      else if (shell) s = { dir: V(0, 1, 0), k: 0 };
      else s = spreadOf(objs.length > 1 ? new THREE.Box3().setFromObject(o) : b, a);
      o.userData.ex = s;
    }
    // el ancla se guarda también en coordenadas de la malla que la contiene: así sigue a la pieza si gira o se mueve
    anchors.set(p.id, { a, obj: anchorObj, mesh: sp ? sp.o : null, local: sp ? sp.o.worldToLocal(a.clone()) : null });
  }

  // ---------- contornos ----------
  const res = new THREE.Vector2(1, 1);
  const lineColor = new THREE.Color(def.outlineColor ?? 0x0b1220);
  const outlineMat = outlineMaterial(lineColor, def.outlineWidth ?? 1.35, .9, res);
  const outlineSel = outlineMaterial(new THREE.Color(tone('--accent')), 2.6, 1, res);
  const outlines = [];
  if (def.outlines !== false) {
    const meshes = []; root.traverse(m => { if (m.isMesh) meshes.push(m); });
    for (const m of meshes) {
      const mt = m.material, d = mt.userData || {};
      if (!mt.isMeshStandardMaterial || d.baseOpacity === undefined) continue;
      const want = d.outline ?? (d.baseOpacity > .55 && mt.side !== THREE.DoubleSide);
      if (!want || !m.geometry.attributes.normal) continue;
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      const s = m.getWorldScale(V(0, 0, 0)), r = m.geometry.boundingSphere.radius * Math.max(s.x, s.y, s.z);
      if (r < radius * .018) continue;
      const o = new THREE.Mesh(m.geometry, outlineMat); o.raycast = () => { }; o.userData.isOutline = true; o.renderOrder = -1;
      m.add(o); m.userData.outlineMesh = o; outlines.push(o);
    }
  }

  // ---------- cámara orbital ----------
  const view = { theta: th0, phi: ph0, dist: radius * (def.view?.zoom ?? 3.1), target: center.clone() };
  const home = { ...view, target: center.clone() };
  function applyCamera() {
    view.phi = Math.min(Math.PI - .05, Math.max(.05, view.phi));
    view.dist = Math.min(radius * 12, Math.max(radius * .6, view.dist));
    camera.position.set(view.target.x + view.dist * Math.sin(view.phi) * Math.sin(view.theta), view.target.y + view.dist * Math.cos(view.phi), view.target.z + view.dist * Math.sin(view.phi) * Math.cos(view.theta));
    camera.lookAt(view.target); dirty = true;
  }

  // ---------- estado ----------
  let isolate = false, explodeAmt = 0, playing = !!def.animate && !REDUCE && def.autoplay !== false, visible = true, active = true, dirty = true;
  const accent = new THREE.Color(tone('--accent')).convertSRGBToLinear();
  function paintSelection() {
    const selected = S.selected;
    root.traverse(m => {
      if (!m.isMesh) return; const mt = m.material, d = mt.userData; if (!d || d.baseOpacity === undefined) return;
      const mine = m.userData.part && m.userData.part === selected;
      const dim = isolate && selected && !mine;
      // Al separar, las envolturas se aclaran para dejar ver lo que hay dentro.
      const ghost = m.userData.shell && !mine ? explodeAmt : 0;
      let op = d.baseOpacity;
      if (ghost) op = op + (Math.min(op, .13) - op) * ghost;
      if (dim) op = Math.min(.12, op);
      const tr = d.baseTransparent || op < .999;
      if (mt.transparent !== tr) { mt.transparent = tr; mt.needsUpdate = true; }
      mt.opacity = op; mt.depthWrite = op > .55;
      if (mine) { mt.emissive.copy(accent); mt.emissiveIntensity = .38; } else { mt.emissive.copy(d.baseEmissive); mt.emissiveIntensity = d.baseEI; }
      const o = m.userData.outlineMesh;
      if (o) { o.visible = op > .55; o.material = mine ? outlineSel : outlineMat; }
    });
    dirty = true;
  }

  function toggle(label, on, fn) { const b = el('button', 'chip', label); b.setAttribute('aria-pressed', String(on)); b.onclick = () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(v)); fn(v); }; return b; }
  hudExtra.append(toggle('Aislar', false, v => { isolate = v; paintSelection(); }));
  let range = null, sepBtn = null, tween = 0;
  // Separar: un toque abre las piezas con una animación corta; el deslizador permite dejarlas a medias.
  function animateExplode(to) {
    cancelAnimationFrame(tween);
    const from = explodeAmt, t0 = performance.now(), dur = REDUCE ? 1 : 650;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setExplode(from + (to - from) * e);
      if (k < 1) tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  }
  function setExplode(v) {
    explodeAmt = v; if (range) range.value = Math.round(v * 100);
    if (sepBtn) sepBtn.setAttribute('aria-pressed', String(v > .02));
    layout(); paintSelection();
  }
  if (def.explode !== false) {
    sepBtn = el('button', 'chip', 'Separar'); sepBtn.setAttribute('aria-pressed', 'false');
    sepBtn.onclick = () => animateExplode(explodeAmt > .02 ? 0 : 1);
    hudExtra.append(sepBtn);
    const lab = el('label', '', 'Separar piezas'); range = document.createElement('input');
    range.type = 'range'; range.min = 0; range.max = 100; range.value = 0;
    range.oninput = () => { cancelAnimationFrame(tween); setExplode(range.value / 100); };
    const wrap = el('span', 'range'); wrap.append(lab, range);
    controls3.append(wrap);
  }
  if (def.animate) hudExtra.append(toggle(def.animateLabel || 'Animación', playing, v => { playing = v; dirty = true; }));
  if (def.extraControls) def.extraControls(controls3, { ctx, el, toggle, redraw: () => { dirty = true; }, repaint: () => paintSelection() });

  // ---------- separar piezas ----------
  let zoomF = 1;
  function layout() {
    for (const p of parts) {
      const d = explodeAmt * radius * (p.spread ?? .68);
      ctx.byPart.get(p.id).forEach(o => { const { dir, k } = o.userData.ex; o.position.copy(o.userData.base).addScaledVector(dir, d * k); });
    }
    // la cámara se aleja un poco para que las piezas separadas sigan dentro de la pantalla
    const z = 1 + .6 * explodeAmt;
    view.dist *= z / zoomF; zoomF = z; applyCamera();
    dirty = true;
  }

  // ---------- gestos ----------
  const gestureHint = el('div', 'gesture', 'Arrastra para girar · Pellizca para ampliar · Toca una parte');
  layer.append(gestureHint);
  const hideHint = () => { gestureHint.classList.add('gone'); };
  setTimeout(hideHint, 6000);
  const pts = new Map(); let downAt = null, moved = 0, lastPinch = 0, lastMid = null;
  canvas.addEventListener('pointerdown', e => { hideHint(); stopFocus(); canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 1) { downAt = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; } lastPinch = pinchDist(); lastMid = mid(); });
  canvas.addEventListener('pointermove', e => {
    const old = pts.get(e.pointerId); if (!old) return; const now = { x: e.clientX, y: e.clientY }; pts.set(e.pointerId, now);
    if (pts.size === 1) { const dx = now.x - old.x, dy = now.y - old.y; moved += Math.abs(dx) + Math.abs(dy); view.theta -= dx * .008; view.phi -= dy * .008; applyCamera(); }
    else if (pts.size === 2) {
      moved += 99; const d = pinchDist(), m = mid();
      if (lastPinch > 0 && d > 0) view.dist *= lastPinch / d;
      if (lastMid) { const s = view.dist / canvas.clientHeight * .9, right = V(0, 0, 0).setFromMatrixColumn(camera.matrix, 0), up = V(0, 0, 0).setFromMatrixColumn(camera.matrix, 1);
        view.target.addScaledVector(right, -(m.x - lastMid.x) * s).addScaledVector(up, (m.y - lastMid.y) * s); }
      lastPinch = d; lastMid = m; applyCamera();
    }
  });
  const up = e => { pts.delete(e.pointerId); lastPinch = pinchDist(); lastMid = mid(); if (pts.size === 0 && downAt && moved < 10 && performance.now() - downAt.t < 450) tap(e.clientX, e.clientY); if (pts.size === 0) downAt = null; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => { pts.delete(e.pointerId); });
  canvas.addEventListener('wheel', e => { e.preventDefault(); hideHint(); view.dist *= Math.exp(e.deltaY * .001); applyCamera(); }, { passive: false });
  function pinchDist() { const p = [...pts.values()]; return p.length === 2 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0; }
  function mid() { const p = [...pts.values()]; return p.length === 2 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : null; }
  const ray = new THREE.Raycaster();
  function tap(x, y) {
    const r = canvas.getBoundingClientRect(), selected = S.selected;
    ray.setFromCamera({ x: (x - r.left) / r.width * 2 - 1, y: -(y - r.top) / r.height * 2 + 1 }, camera);
    const hits = ray.intersectObject(root, true).filter(h => isShown(h.object) && !h.object.userData.isOutline);
    // Una envoltura casi transparente (al separar o aislar) no tapa lo que hay detrás.
    const hit = hits.find(h => h.object.userData.part && h.object.material.opacity > .2)
      || hits.find(h => h.object.userData.part && !(isolate && selected && h.object.userData.part !== selected));
    const surface = hits.find(h => h.object.userData.surface);
    if (surface && def.onSurfaceTap && (!hit || surface.distance < hit.distance - 1e-3)) {
      const res = def.onSurfaceTap(surface, api); if (res) S.showCustom?.(res);
      return;
    }
    if (hit) S.pick(hit.object.userData.part, false); else if (!S.quiz) S.show(null);
  }
  function isShown(o) { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; }
  function partShown(id) { return ctx.byPart.get(id).some(isShown); }

  // Girar suavemente hacia una parte que estaba del otro lado del modelo.
  let focusRaf = 0;
  function stopFocus() { cancelAnimationFrame(focusRaf); focusRaf = 0; }
  function focus(id) {
    if (def.focus === false || !anchors.has(id)) return;
    const { a } = anchors.get(id), d = a.clone().applyMatrix4(root.matrixWorld).sub(view.target);
    if (d.length() < radius * .25) return;
    const toCam = camera.position.clone().sub(view.target).normalize();
    if (d.clone().normalize().dot(toCam) > -.05) return;   // ya se ve de frente
    let th = Math.atan2(d.x, d.z), ph = Math.min(Math.PI - .4, Math.max(.4, Math.acos(Math.max(-1, Math.min(1, d.y / d.length())))));
    while (th - view.theta > Math.PI) th -= 2 * Math.PI; while (th - view.theta < -Math.PI) th += 2 * Math.PI;
    stopFocus();
    const t0 = performance.now(), a0 = view.theta, p0 = view.phi, dur = REDUCE ? 1 : 700;
    const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); view.theta = a0 + (th - a0) * e; view.phi = p0 + (ph - p0) * e; applyCamera(); if (k < 1) focusRaf = requestAnimationFrame(step); };
    focusRaf = requestAnimationFrame(step);
  }

  // ---------- rótulos con línea guía ----------
  const tagById = new Map();
  for (const p of parts) { const b = el('button', 'tag', p.name); b.onclick = () => S.pick(p.id, false); tags.append(b); tagById.set(p.id, b); }
  const lctx = leaders.getContext('2d');
  // En pantallas anchas los nombres van en dos columnas pegadas a los bordes: el modelo queda libre al centro.
  const columns = () => { const w = layer.clientWidth, h = layer.clientHeight; return w >= 620 && w > h * 1.05 ? Math.round(Math.min(200, Math.max(118, w * .17))) : 0; };
  function drawLabels() {
    const w = layer.clientWidth, h = layer.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2), selected = S.selected;
    if (leaders.width !== Math.round(w * dpr) || leaders.height !== Math.round(h * dpr)) { leaders.width = Math.round(w * dpr); leaders.height = Math.round(h * dpr); }
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0); lctx.clearRect(0, 0, w, h);
    const items = [], col = columns(), top = col ? 52 : 4;
    S.syncChips();
    for (const p of parts) {
      const vis = partShown(p.id);
      const tag = tagById.get(p.id), filtered = def.labelIf && !def.labelIf(p.id);
      const show = vis && ((S.labelsOn && !filtered) || p.id === selected) && !(isolate && selected && p.id !== selected);
      if (!show) { tag.style.display = 'none'; continue; }
      const { a, obj, mesh, local } = anchors.get(p.id);
      // el ancla viaja con el objeto al que pertenece (también cuando la animación lo mueve)
      let wp;
      if (mesh && isShown(mesh)) wp = mesh.localToWorld(local.clone());
      else if (isShown(obj)) wp = a.clone().add(obj.position).sub(obj.userData.base).applyMatrix4(root.matrixWorld);
      else {
        // con modos, la pieza del ancla puede estar oculta: se usa el centro de la primera pieza visible
        let m = null; for (const o of ctx.byPart.get(p.id)) { if (m) break; o.traverse(x => { if (!m && x.isMesh && !x.userData.isOutline && isShown(x)) m = x; }); }
        if (!m) { tag.style.display = 'none'; continue; }
        // un vértice real de la pieza (el centro de un anillo cae en el vacío)
        wp = m.localToWorld(V(0, 0, 0).fromBufferAttribute(m.geometry.attributes.position, 0));
      }
      if (def.cullBackLabels) { const n = wp.clone().sub(center.clone().applyMatrix4(root.matrixWorld)).normalize(); if (n.dot(camera.position.clone().sub(wp)) < 0) { tag.style.display = 'none'; continue; } }
      const s = wp.clone().project(camera);
      if (s.z > 1) { tag.style.display = 'none'; continue; }
      items.push({ p, tag, x: (s.x + 1) / 2 * w, y: (1 - s.y) / 2 * h });
    }
    // Los nombres largos pasan a dos líneas (sin cortarse); se apilan según su altura real.
    for (const it of items) { it.tag.style.display = 'block'; it.tag.style.maxWidth = col ? (col - 10) + 'px' : ''; it.h = it.tag.offsetHeight; }
    const fg = tone('--fg'), ac = tone('--accent'), bg = tone('--bg');
    const draw = [];
    for (const side of [0, 1]) {
      const list = items.filter(i => (i.x >= w / 2) === !!side).sort((a, b) => a.y - b.y);
      let last = top;
      for (const it of list) { it.ly = Math.max(it.y, last + it.h / 2 + 4); last = it.ly + it.h / 2; }
      for (let i = list.length - 1, lim = h - 4; i >= 0; i--) { list[i].ly = Math.min(list[i].ly, lim - list[i].h / 2); lim = list[i].ly - list[i].h / 2 - 4; }
      for (const it of list) {
        it.tag.classList.toggle('on', it.p.id === selected);
        const tw = it.tag.offsetWidth;
        const lx = col ? (side ? w - 8 - tw : 8)
          : side ? Math.min(w - tw - 6, Math.max(it.x + 36, w * .68)) : Math.max(6, Math.min(it.x - 36 - tw, w * .32 - tw));
        it.tag.style.left = lx + 'px'; it.tag.style.top = (it.ly - it.h / 2) + 'px';
        draw.push({ on: it.p.id === selected, x: it.x, y: it.y, ex: side ? lx : lx + tw, ey: it.ly, side });
      }
    }
    // primero las normales, al final la seleccionada; cada línea con un halo del color de fondo
    draw.sort((a, b) => a.on - b.on);
    for (const d of draw) {
      const elbow = d.side ? d.ex - 14 : d.ex + 14;
      const path = () => { lctx.beginPath(); lctx.moveTo(d.x, d.y); lctx.lineTo(elbow, d.ey); lctx.lineTo(d.ex, d.ey); };
      lctx.lineJoin = 'round'; lctx.lineCap = 'round';
      lctx.globalAlpha = .55; lctx.strokeStyle = bg; lctx.lineWidth = d.on ? 5.5 : 3.6; path(); lctx.stroke();
      lctx.globalAlpha = d.on ? 1 : .85; lctx.strokeStyle = d.on ? ac : fg; lctx.lineWidth = d.on ? 2.6 : 1.3; path(); lctx.stroke();
      lctx.globalAlpha = 1; lctx.fillStyle = bg; lctx.beginPath(); lctx.arc(d.x, d.y, d.on ? 5.5 : 4.2, 0, Math.PI * 2); lctx.fill();
      lctx.fillStyle = d.on ? ac : fg; lctx.beginPath(); lctx.arc(d.x, d.y, d.on ? 4 : 2.8, 0, Math.PI * 2); lctx.fill();
    }
  }

  // ---------- bucle ----------
  // Encuadre: si la zona libre (sin las columnas de nombres) es más alta que ancha, la cámara se aleja.
  let fitK = 1;
  function fit() {
    const w = layer.clientWidth, h = layer.clientHeight; if (!w || !h) return;
    const col = S.labelsOn ? columns() : 0, effA = (w - 2 * col) / Math.max(1, h);
    const k = effA < 1 ? Math.pow(1 / Math.max(effA, .45), .9) : 1;
    if (k !== fitK) { view.dist *= k / fitK; home.dist *= k / fitK; fitK = k; applyCamera(); }
  }
  function resize() {
    const w = layer.clientWidth, h = layer.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix();
    res.set(w, h); fit();
    dirty = true;
  }
  addEventListener('resize', resize);
  let ro = null; if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(() => resize()); ro.observe(layer); }
  const clock = new THREE.Clock(); let time = 0, raf = 0;
  function frame() {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), .05);
    if (!visible || !active) return;
    if (playing && def.animate) { time += dt; def.animate(time, api); dirty = true; }
    if (!dirty) return;
    renderer.render(scene, camera); drawLabels(); dirty = false;
  }
  const api = { ctx, parts: ctx.byPart, three: THREE, scene, root, get explode() { return explodeAmt; }, redraw() { dirty = true; }, repaint: () => paintSelection() };
  resize(); applyCamera(); paintSelection(); frame();
  if (def.animate && !playing) def.animate(0, api);
  // Modos (planeta, elemento, sólido…): botones en la hoja; cada modo muestra su explicación.
  if (def.modes) {
    const M = def.modes, wrap = el('span', 'modes'), btns = [];
    if (M.label) wrap.append(el('label', '', M.label + ':'));
    const choose = (id, quiet) => {
      btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      M.onChange?.(id, api);
      const it = M.items.find(x => x.id === id);
      if (!quiet && it && it.info) S.showCustom?.({ title: it.title || it.name, text: it.info, hint: it.fact || '' });
      paintSelection(); S.syncChips(); dirty = true;
    };
    for (const it of M.items) { const b = el('button', 'chip', it.name); b.dataset.id = it.id; b.onclick = () => choose(it.id); btns.push(b); wrap.append(b); }
    controls3.prepend(wrap);
    choose(M.initial || M.items[0].id, true);
  }

  return {
    has: id => parts.some(p => p.id === id) && partShown(id),
    onSelect: paintSelection,
    redraw() { dirty = true; },
    repaint: () => paintSelection(),
    focus, fit: () => { fit(); dirty = true; },
    reset() { stopFocus(); cancelAnimationFrame(tween); setExplode(0); zoomF = 1; Object.assign(view, { ...home, target: home.target.clone() }); applyCamera(); },
    setActive(v) { active = v; layer.style.display = v ? '' : 'none'; if (v) { resize(); dirty = true; } },
    setVisible(v) { visible = v; dirty = true; },
    destroy() { cancelAnimationFrame(raf); stopFocus(); ro?.disconnect(); renderer.dispose(); }
  };
}

// ---------- incrustado en otra página (p. ej. el corazón) ----------
const EMBED_CSS = `.r3d{position:relative;overflow:hidden;--line:color-mix(in srgb,var(--fg) 24%,transparent);color:var(--fg);font-family:system-ui,sans-serif}
.r3d .stage{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,color-mix(in srgb,var(--fg) 7%,var(--bg)) 0%,var(--bg) 72%)}
.r3d .layer{position:absolute;inset:0}
.r3d canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.r3d .leaders3{pointer-events:none}.r3d .tags3{position:absolute;inset:0;pointer-events:none}
.r3d .tag{position:absolute;pointer-events:auto;max-width:42%;padding:4px 8px;border-radius:9px;border:1px solid var(--line);background:color-mix(in srgb,var(--surface) 92%,transparent);color:var(--fg);font:650 12px/1.18 system-ui,sans-serif;cursor:pointer;box-shadow:none;min-height:0;transform:none}
.r3d .tag.on{background:var(--accent);color:#fff;border-color:var(--accent)}
.r3d .hud{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;flex-wrap:wrap;pointer-events:none;z-index:5}
.r3d .hud>*{pointer-events:auto}.r3d .hudgroup{display:contents}
.r3d button.chip{border:1.5px solid var(--line);background:var(--surface);color:var(--fg);border-radius:12px;padding:6px 11px;font:700 12px system-ui,sans-serif;min-height:36px;box-shadow:none;transform:none}
.r3d button.chip[aria-pressed=true]{background:var(--accent);color:#fff;border-color:var(--accent)}
.r3d .gesture{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);padding:6px 12px;border-radius:999px;background:color-mix(in srgb,var(--surface) 92%,transparent);border:1px solid var(--line);font:600 12px system-ui,sans-serif;white-space:nowrap;pointer-events:none;transition:opacity .6s;max-width:calc(100% - 20px);overflow:hidden;text-overflow:ellipsis}
.r3d .gesture.gone{opacity:0}
.r3d .fail{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px}`;
/**
 * Monta el visor 3D dentro de `container` (que debe tener alto propio).
 * opt.theme: { bg, fg, surface, accent } · opt.onSelect(id) · opt.controls: elemento para el deslizador.
 */
function embed(container, def, opt = {}) {
  if (!document.getElementById('r3d-embed-css')) { const s = document.createElement('style'); s.id = 'r3d-embed-css'; s.textContent = EMBED_CSS; document.head.append(s); }
  container.classList.add('r3d');
  const th = opt.theme || {};
  for (const k of ['bg', 'fg', 'surface', 'accent']) if (th[k]) container.style.setProperty('--' + k, th[k]);
  const stage = el('div', 'stage'); container.append(stage);
  const hud = el('div', 'hud'); stage.append(hud);
  const extra = el('span', 'hudgroup'), controls = el('span', 'row');
  let selected = null, labelsOn = def.labels !== false, v = null;
  const labelsBtn = el('button', 'chip', 'Rótulos'); labelsBtn.setAttribute('aria-pressed', String(labelsOn));
  labelsBtn.onclick = () => { labelsOn = !labelsOn; labelsBtn.setAttribute('aria-pressed', String(labelsOn)); v?.fit(); v?.redraw(); };
  hud.append(labelsBtn, extra);
  (opt.controls || container).append(controls);
  const info = new Map(def.parts.map(p => [p.id, p]));
  function show(id, fromChip) {
    selected = id || null; v?.onSelect(); v?.redraw();
    if (fromChip && selected) v?.focus(selected);
    opt.onSelect?.(selected);
  }
  const S = { get selected() { return selected; }, get labelsOn() { return labelsOn; }, quiz: null, info, parts: def.parts, def,
    pick(id, fromChip) { show(selected === id && !fromChip ? null : id, fromChip); }, show: id => show(id), showCustom() { }, syncChips() { } };
  v = init3D(stage, extra, controls, S);
  if (!v) throw new Error('3d');
  return {
    select: id => show(id, true), get selected() { return selected; },
    reset: () => v.reset(), redraw: () => v.redraw(), repaint: () => v.repaint(),
    setVisible: x => { v.setVisible(!!x); v.setActive(!!x); }, destroy: () => { v.destroy(); container.replaceChildren(); }
  };
}

window.Rastro3D = { start, embed, V, fbm, Ctx };
})();
