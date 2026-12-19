(()=>{'use strict';document.querySelectorAll('button[title]').forEach(b=>{if(!b.textContent.trim()&&!b.querySelector('svg'))b.textContent=b.title;});const canvas=document.getElementById('canvas-container'),header=document.querySelector('.top-bar')||document.getElementById('header-hud')||document.querySelector('body>header');
if(canvas&&header&&(canvas.parentElement===document.body||canvas.parentElement.id==='app-container'||canvas.contains(header))){
 document.body.classList.add('rastro-scene-page');
 if(canvas.contains(header))canvas.before(header);
 const scene=document.createElement('div');scene.className='course-scene';header.after(scene);
 for(const node of [canvas,document.getElementById('indicator-svg'),document.getElementById('labels-container'),document.getElementById('labels-layer')].filter(Boolean))scene.append(node);
 for(const node of [...canvas.querySelectorAll('.bottom-controls-overlay,.viewport-dashboard-overlay,.digital-meter-overlay')])scene.after(node);
 let last='';new ResizeObserver(()=>{const key=scene.clientWidth+':'+scene.clientHeight;if(key===last)return;last=key;window.dispatchEvent(new Event('resize'));}).observe(scene);
}

if(typeof LabelsManager!=='undefined'&&LabelsManager.prototype.update){const original=LabelsManager.prototype.update;LabelsManager.prototype.update=function(...args){original.apply(this,args);const items=this.labels||this.items;if(!Array.isArray(items)||!this.container)return;const active=items.filter(l=>(l.element||l.badge)&&((l.element||l.badge).style.display!=='none'));const w=this.container.clientWidth,h=this.container.clientHeight;active.forEach((l,i)=>{const el=l.element||l.badge;if(!el)return;if(!l.path){const side=i%2,row=Math.floor(i/2),rows=Math.ceil(active.length/2),lx=side?w-60:60,ly=35+(h-70)*(row+.5)/rows;el.style.left=lx+'px';el.style.top=ly+'px';el.style.transform='translate(-50%,-50%)';if(l.position&&this.camera){if(!this.rastroLines){this.rastroLines=document.createElementNS('http://www.w3.org/2000/svg','svg');Object.assign(this.rastroLines.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',overflow:'hidden'});this.container.prepend(this.rastroLines);}if(!l.rastroPath){l.rastroPath=document.createElementNS('http://www.w3.org/2000/svg','path');l.rastroPath.setAttribute('fill','none');this.rastroLines.append(l.rastroPath);el.style.cursor='pointer';el.addEventListener('click',()=>{this.rastroSelected=l;});}const p=l.position.clone().project(this.camera),x=(p.x*.5+.5)*w,y=(-p.y*.5+.5)*h; l.rastroPath.setAttribute('d',`M ${x} ${y} L ${side?w-114:114} ${ly}`);l.rastroPath.setAttribute('stroke',this.rastroSelected===l?'#24d3a0':'#7ba0bc');l.rastroPath.setAttribute('stroke-width',this.rastroSelected===l?'4':'1.3');el.querySelector('.label-box')?.classList.toggle('selected',this.rastroSelected===l);}return;}const d=l.path.getAttribute('d')||'',numbers=d.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi);if(!numbers||numbers.length<2)return;const x=Number(numbers[0]),y=Number(numbers[1]),side=i%2,row=Math.floor(i/2),rows=Math.ceil(active.length/2),lx=side?w-58:58,ly=35+(h-70)*(row+.5)/rows;el.style.left='0';el.style.top='0';el.style.transform=`translate(-50%,-50%) translate(${lx}px,${ly}px)`;l.path.setAttribute('d',`M ${x} ${y} L ${side?w-115:115} ${ly} L ${side?w-105:105} ${ly}`);});};}
})();

// RASTRO 2026-11-12 · Fondo azul noche con degradado en lugar del negro puro de las escenas originales
// (y la niebla del mismo tono). three r128 crea render() en cada instancia, así que se cambia la escena
// de cada laboratorio (window.xxxApp.scene) en vez de interceptar el renderizado.
(()=>{'use strict';
 if(typeof THREE==='undefined')return;
 let tex=null;
 const sky=()=>{if(tex)return tex;const c=document.createElement('canvas');c.width=4;c.height=256;const g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#2b3d60');gr.addColorStop(1,'#131b2f');g.fillStyle=gr;g.fillRect(0,0,4,256);tex=new THREE.CanvasTexture(c);return tex;};
 const fixScene=sc=>{if(!sc||!sc.isScene||sc.userData.rastroBg)return;sc.userData.rastroBg=true;const b=sc.background;
  if(b&&b.isColor){const h={};b.getHSL(h);if(h.l<.09){sc.background=sky();if(sc.fog&&sc.fog.color)sc.fog.color.set(0x16213a);}}};
 const scan=()=>{for(const k of Object.keys(window)){let v;try{v=window[k];}catch(e){continue;}
  if(!v||typeof v!=='object'||v===window)continue;
  if(v.scene&&v.scene.isScene){fixScene(v.scene);continue;}
  if(/App$|app$/.test(k))for(const q of Object.keys(v)){const w=v[q];if(w&&typeof w==='object'&&w.scene&&w.scene.isScene)fixScene(w.scene);}}
  window.dispatchEvent(new Event('resize'));};
 if(document.readyState==='complete')setTimeout(scan,50);else addEventListener('load',()=>setTimeout(scan,50));
 setTimeout(scan,1500);
})();
