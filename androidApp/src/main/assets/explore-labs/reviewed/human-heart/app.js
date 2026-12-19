'use strict';
const $=id=>document.getElementById(id),{phases,parts}=HeartCycle;
let phase=0,playing=false,elapsed=0,last=0,frame=0,view='function',modelController=null;
const paths=['rightFill','leftFill','pulmonary','aorta','venousReturn','pulmonaryReturn'];
const particles=paths.flatMap(id=>Array.from({length:8},(_,i)=>{const dot=document.createElementNS('http://www.w3.org/2000/svg','circle');dot.setAttribute('r','4.6');dot.setAttribute('fill',['leftFill','aorta','pulmonaryReturn'].includes(id)?'#a42442':'#035d8a');dot.setAttribute('stroke','#fff');dot.setAttribute('stroke-width','1');$('dots').append(dot);return{id,i,dot,path:$(id),length:$(id).getTotalLength()};}));
phases.forEach((p,i)=>{const b=document.createElement('button');b.setAttribute('aria-label',p.title);b.onclick=()=>{setPlaying(false);phase=i;elapsed=0;render();};$('phaseDots').append(b);});
function valve(id,open,outlet=false){const g=$(id),sign=outlet?-1:1,w=outlet?11:22;g.querySelector('.leafA').setAttribute('d',`M${-w} 0L${open?-w*.45:0} ${open?sign*15:0}`);g.querySelector('.leafB').setAttribute('d',`M${w} 0L${open?w*.45:0} ${open?sign*15:0}`);g.dataset.open=String(open);}
function render(){const p=phases[phase];$('phaseCount').textContent=`FASE ${phase+1} DE ${phases.length}`;$('phaseTitle').textContent=p.title;$('phaseText').textContent=p.text;$('avState').textContent=`Tricúspide y mitral: ${p.av?'abiertas':'cerradas'}`;$('slState').textContent=`Pulmonar y aórtica: ${p.sl?'abiertas':'cerradas'}`;[...$('phaseDots').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===phase));valve('tricuspid',p.av);valve('mitral',p.av);valve('pulmonic',p.sl,true);valve('aortic',p.sl,true);updateDrawing();}
function updateDrawing(){const p=phases[phase],t=Math.min(1,elapsed/p.duration);particles.forEach(({id,i,dot,path,length})=>{dot.style.display=p.flow.includes(id)?'':'none';const q=path.getPointAtLength(((elapsed/2200+i/8)%1)*length);dot.setAttribute('cx',q.x);dot.setAttribute('cy',q.y);});
 ['rightFill','leftFill'].forEach(id=>$(id).style.opacity=p.av?'.35':'0');
 // Reduced chamber outlines are qualitative: no clinical volumes or heart-rate inference.
 const ventricular=phase===3?1-.2*t:phase===0?.8+.2*t:phase===4?.8:phase===2?1-.03*Math.sin(t*Math.PI):1;
 const atrial=phase===1?1-.16*Math.sin(t*Math.PI):1;
 for(const [id,cx,cy,s] of [['rv',143,285,ventricular],['lv',235,285,ventricular],['ra',140,192,atrial],['la',240,192,atrial]]){
  $(id).querySelector('path').setAttribute('transform',`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`);
 }
}
function tick(now){frame=0;if(!playing||document.hidden||view!=='function')return;const dt=last?Math.min(100,now-last):0;last=now;elapsed+=dt;if(elapsed>=phases[phase].duration){elapsed=0;phase=(phase+1)%phases.length;render();}else updateDrawing();frame=requestAnimationFrame(tick);}
function setPlaying(value){playing=value;last=0;cancelAnimationFrame(frame);frame=0;$('play').innerHTML=value?'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2v12M12 2v12" stroke="currentColor" stroke-width="4"/></svg> Pausar':'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L15 8L3 15Z" fill="currentColor"/></svg> Reproducir';$('play').setAttribute('aria-label',value?'Pausar ciclo':'Reproducir ciclo');if(value&&!document.hidden&&view==='function')frame=requestAnimationFrame(tick);}
$('play').onclick=()=>setPlaying(!playing);$('next').onclick=()=>{setPlaying(false);phase=(phase+1)%phases.length;elapsed=0;render();};
document.querySelectorAll('[data-part]').forEach(el=>{function choose(){document.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');const [title,text]=parts[el.dataset.part];$('partTitle').textContent=title;$('partText').textContent=text;$('partInfo').hidden=false;}el.addEventListener('click',choose);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose();}});});
$('closePart').onclick=()=>{$('partInfo').hidden=true;document.querySelectorAll('.selected').forEach(x=>x.classList.remove('selected'));};
// One shared gesture surface; zoom stays inside the diagram, page remains scrollable outside it.
const viewport=$('viewport'),pointers=new Map();let scale=1,panX=0,panY=0,gesture=null,moved=false;
function applyTransform(){const maxX=190*(scale-1),maxY=235*(scale-1);panX=Math.max(-maxX,Math.min(maxX,panX));panY=Math.max(-maxY,Math.min(maxY,panY));$('world').setAttribute('transform',`translate(${190+panX} ${235+panY}) scale(${scale}) translate(-190 -235)`);}
function gestureStart(){const pts=[...pointers.values()];gesture={x:pts.reduce((s,p)=>s+p.x,0)/pts.length,y:pts.reduce((s,p)=>s+p.y,0)/pts.length,d:pts.length>1?Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y):0,scale,panX,panY};}
viewport.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});viewport.setPointerCapture(e.pointerId);moved=false;gestureStart();});
viewport.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const pts=[...pointers.values()],x=pts.reduce((s,p)=>s+p.x,0)/pts.length,y=pts.reduce((s,p)=>s+p.y,0)/pts.length;const factor=380/viewport.clientWidth;if(Math.hypot(x-gesture.x,y-gesture.y)>6)moved=true;if(pts.length>1&&gesture.d){scale=Math.max(1,Math.min(4,gesture.scale*Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)/gesture.d));moved=true;}panX=gesture.panX+(x-gesture.x)*factor;panY=gesture.panY+(y-gesture.y)*factor;applyTransform();});
for(const type of ['pointerup','pointercancel'])viewport.addEventListener(type,e=>{pointers.delete(e.pointerId);if(pointers.size)gestureStart();});
viewport.addEventListener('click',e=>{if(moved){e.stopPropagation();return;} // Capture retargeting: preserve selection of SVG parts after a tap.
 const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-part]');if(el&&e.target===viewport)el.dispatchEvent(new MouseEvent('click',{bubbles:false}));
},true);
viewport.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();scale=Math.max(1,Math.min(4,scale*Math.exp(-e.deltaY*.003)));applyTransform();},{passive:false});
$('reset').onclick=()=>{scale=1;panX=panY=0;applyTransform();};
function loadScript(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=()=>reject(new Error('No se pudo cargar '+src));document.head.append(s);});}
let loading=null;
async function selectView(value){view=value;setPlaying(false);$('functionView').hidden=value!=='function';$('anatomyView').hidden=value!=='anatomy';$('functionTab').setAttribute('aria-pressed',value==='function');$('anatomyTab').setAttribute('aria-pressed',value==='anatomy');if(value==='anatomy'){
 if(!loading)loading=(async()=>{await loadScript('../../runtime/three.min.js');await loadScript('../../anatomia/runtime/anatomia.js');await loadScript('heart-data.js');await loadScript('model.js');modelController=await createHeartModel($('model'));})();
 try{await loading;modelController.setVisible(view==='anatomy'&&!document.hidden);}catch(e){$('modelStatus').textContent='No se pudo abrir el corazón 3D. El esquema funcional sigue disponible.';console.error(e);}
 }else modelController?.setVisible(false);
}
$('functionTab').onclick=()=>selectView('function');$('anatomyTab').onclick=()=>selectView('anatomy');$('center3d').onclick=()=>modelController?.reset();
HEART_PARTS.forEach(part=>{const option=document.createElement('option');option.value=part.id;option.textContent=part.name;$('partSelect').append(option);});
$('partSelect').onchange=()=>modelController?.select($('partSelect').value);
document.addEventListener('visibilitychange',()=>{if(document.hidden){setPlaying(false);modelController?.setVisible(false);}else modelController?.setVisible(view==='anatomy');});
window.addEventListener('pagehide',()=>{setPlaying(false);modelController?.destroy();});
window.Pilot={get elapsed(){return elapsed;},get phase(){return phase;},get playing(){return playing;},get scale(){return scale;},get view(){return view;},get model(){return modelController;}};
render();setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);

// ?preview=1: solo el corazón 3D, para la miniatura de la tarjeta en Explora.
if(new URLSearchParams(location.search).get('preview')){document.documentElement.classList.add('preview');selectView('anatomy');}
