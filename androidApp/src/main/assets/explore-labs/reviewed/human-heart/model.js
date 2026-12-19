'use strict';
/* Corazón 3D con el visor propio de RASTRO (anatomia/runtime/anatomia.js): bordes nítidos, rótulos en columnas,
 * separar piezas, aislar y vista interior. Malla: BodyParts3D (CC BY-SA 2.1 Japón), ya convertida a GLB por RASTRO.
 * El GLB se lee aquí mismo (posiciones, normales e índices): no hace falta GLTFLoader. */

// Colores de identificación (no son los reales): lado derecho en azules, lado izquierdo en rojos, como en el esquema.
const HEART_COLORS = {
  ra: '#4a90d9', la: '#e0566a', rv: '#2f6fb8', lv: '#c8384f', tricuspid: '#f2c14e', mitral: '#a77bdb',
  pulmonic: '#3cc4b4', aortic: '#f39545', papillary: '#c98a6b', coronary: '#d7263d', veins: '#3e5bbf'
};
const HEART_WALL = '#c0605a';
const HEART_SHELLS = ['ra', 'la', 'rv', 'lv'];
const HEART_INNER = ['tricuspid', 'mitral', 'pulmonic', 'aortic', 'papillary'];

function readHeartGLB(b64) {
  const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)), dv = new DataView(bin.buffer);
  const jl = dv.getUint32(12, true), json = JSON.parse(new TextDecoder().decode(bin.subarray(20, 20 + jl)));
  const binStart = 20 + jl + 8;
  const read = i => {
    const a = json.accessors[i], bv = json.bufferViews[a.bufferView], n = a.count * (a.type === 'VEC3' ? 3 : 1);
    const off = binStart + (bv.byteOffset || 0) + (a.byteOffset || 0);
    if (a.componentType === 5126) return new Float32Array(bin.buffer.slice(off, off + n * 4));
    if (a.componentType === 5125) return new Uint32Array(bin.buffer.slice(off, off + n * 4));
    return new Uint16Array(bin.buffer.slice(off, off + n * 2));
  };
  return json.nodes.filter(nd => nd.mesh !== undefined).map(nd => {
    const pr = json.meshes[nd.mesh].primitives[0], g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(read(pr.attributes.POSITION), 3));
    if (pr.indices !== undefined) g.setIndex(new THREE.BufferAttribute(read(pr.indices), 1));
    if (pr.attributes.NORMAL !== undefined) g.setAttribute('normal', new THREE.BufferAttribute(read(pr.attributes.NORMAL), 3)); else g.computeVertexNormals();
    return { name: nd.name, geo: g };
  });
}

async function createHeartModel(container) {
  container.querySelector('#modelStatus').hidden = true;
  const meshes = readHeartGLB(window.HEART_GLB); window.HEART_GLB = null;
  const byMesh = new Map(HEART_PARTS.flatMap(p => p.meshes.map(id => [id, p.id])));
  const inside = document.getElementById('inside');
  let insideOn = inside.checked, ctxRef = null, walls = [];
  const def = {
    title: 'Corazón humano',
    parts: HEART_PARTS.map(p => ({ id: p.id, name: p.name, info: p.text })),
    view: { theta: 0, phi: 86, zoom: 3.7 },
    focus: true,
    labelIf: id => (insideOn ? HEART_SHELLS.concat(HEART_INNER) : HEART_SHELLS.concat(['coronary', 'veins'])).includes(id),
    build(c) {
      ctxRef = c;
      for (const m of meshes) {
        const part = byMesh.get(m.name);
        const thinValve = ['tricuspid', 'mitral', 'pulmonic', 'aortic'].includes(part);
        const mesh = c.mesh(m.geo, part ? HEART_COLORS[part] : HEART_WALL, { double: true, rough: .5, outline: !thinValve });
        if (part) c.add(part, mesh); else { c.deco(mesh); walls.push(mesh); }
      }
    }
  };
  // «Ver por dentro»: cavidades y paredes se vuelven translúcidas y aparecen válvulas y músculos papilares.
  function applyInside() {
    insideOn = inside.checked;
    if (!ctxRef) return;
    const see = HEART_SHELLS.flatMap(id => ctxRef.byPart.get(id) || []).concat(walls);
    see.forEach(o => o.traverse(m => {
      if (!m.isMesh || !m.material.userData || m.material.userData.baseOpacity === undefined) return;
      m.material.userData.baseOpacity = insideOn ? .16 : 1; m.material.userData.baseTransparent = insideOn;
    }));
    ctrl?.repaint();
  }
  const ctrl = Rastro3D.embed(container, def, {
    theme: { bg: '#fffcf4', fg: '#182332', surface: '#ffffff', accent: '#13795f' },
    controls: document.getElementById('modelControls'),
    onSelect(id) {
      const p = HEART_PARTS.find(x => x.id === id) || null;
      document.getElementById('partSelect').value = p ? p.id : '';
      document.getElementById('modelPartTitle').textContent = p ? p.name : 'Explora sus partes';
      document.getElementById('modelPartText').textContent = p ? p.text : 'Toca el corazón o elige una parte. Usa «Separar» para abrir sus piezas y «Ver por dentro» para ver válvulas y músculos papilares.';
    }
  });
  inside.onchange = () => { applyInside(); ctrl.redraw(); };
  applyInside();
  return {
    get meshes() { return meshes.length; }, get selected() { return ctrl.selected; },
    select(id) { ctrl.select(id || null); }, reset() { ctrl.reset(); },
    setVisible(v) { ctrl.setVisible(v); }, destroy() { ctrl.destroy(); }
  };
}
