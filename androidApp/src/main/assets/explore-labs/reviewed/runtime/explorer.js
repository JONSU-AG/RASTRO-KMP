/* MIT. Compact offline RASTRO adapter; the original laboratory UI is not loaded. */
(()=>{
 'use strict';
 const id=location.pathname.split('/').slice(-2)[0],modelBox=document.getElementById('model'),diagram=document.getElementById('diagram'),image=document.getElementById('scheme'),status=document.getElementById('status'),select=document.getElementById('variant');
 const query=new URLSearchParams(location.search);
 for(const [key,param]of [['--bg','bg'],['--fg','fg'],['--surface','surface'],['--accent','accent']]){const color=query.get(param);if(/^[a-f0-9]{6}$/i.test(color||''))document.documentElement.style.setProperty(key,'#'+color);}
 let model=null,mode='2d',scale=1,pan={x:0,y:0},shown=true;
 const options={
 ciclo_calvin_interactivo:[['rubisco','RuBisCO'],['stroma','Estroma'],['photorespiration','CO₂ y O₂']],
 fermentacion_celular_interactiva:[['comparative','Comparación'],['lactic','Ruta láctica'],['alcoholic','Ruta alcohólica']],
 ciclo_nitrogeno_microbiano:[['overview','Vista general'],['rhizobium','Nódulos de la raíz'],['nitrification','Nitrificación'],['denitrification','Desnitrificación']],
 regulacion_hormonal_feedback:[['hpt','Tiroides y tráquea'],['pituitary','Hipotálamo e hipófisis'],['glucose','Páncreas']],
 potencial_accion_neuronal:[['membrane','Membrana y canales'],['axon','Axón']],
 sistema_nervioso_autonomo:[['dual','Vista comparada'],['sympathetic','Simpático'],['parasympathetic','Parasimpático']],
 ciclos_vida_parasitos:[['plasmodium','Plasmodium'],['taenia_solium','Taenia solium'],['ascaris_lumbricoides','Ascaris lumbricoides'],['trypanosoma_cruzi','Trypanosoma cruzi']],
 clasificacion_seres_vivos:[['bacteria','Bacteria'],['archaea','Archaea'],['eukaryote','Célula eucariota'],['plant','Célula vegetal']],
 biotecnologia_edicion_genetica:[['recombinant_dna','Plásmido'],['pcr','PCR'],['electrophoresis_sequencing','Electroforesis'],['crispr_cas9','CRISPR-Cas9']]
 };
 function createModel(){switch(id){
 case 'ciclo_calvin_interactivo':return new StromaScene('model');
 case 'fermentacion_celular_interactiva':return new Fermentation3D('model');
 case 'ciclo_nitrogeno_microbiano':return new SoilRootScene('model');
 case 'regulacion_hormonal_feedback':return new Endocrine3D('model');
 case 'potencial_accion_neuronal':return new Membrane3D('model');
 case 'sistema_nervioso_autonomo':return new Autonomic3D('model');
 case 'homeostasis_termorregulacion':return new ThermoModel3D('model');
 case 'formacion_orina_nefrona':return new Nephron3D('model');
 case 'digestion_absorcion_nutrientes':return new Villus3D('model');
 case 'ciclos_vida_parasitos':return new Parasite3DViewer('model');
 case 'clasificacion_seres_vivos':return new Tree3DViewer('model');
 case 'biotecnologia_edicion_genetica':return new Biotech3DViewer('model');
 default:throw new Error('Modelo desconocido');}}
 function choose(value){if(id==='regulacion_hormonal_feedback')image.src='guide-'+value+(innerWidth>=700?'-wide':'')+'.svg';if(!model)return;
 switch(id){
 case 'ciclo_calvin_interactivo':model.setViewMode(value);model.stromaGroup.visible=value==='stroma';model.particles.visible=false;break;
 case 'fermentacion_celular_interactiva':model.setMode(value);break;
 case 'ciclo_nitrogeno_microbiano':model.setFocusTarget(value);break;
 case 'regulacion_hormonal_feedback':model.setAxis(value);break;
 case 'potencial_accion_neuronal':model.setView(value);break;
 case 'sistema_nervioso_autonomo':model.setDivision(value);break;
 case 'ciclos_vida_parasitos':model.loadParasite(value);break;
 case 'clasificacion_seres_vivos':model.loadModel(value);break;
 case 'biotecnologia_edicion_genetica':model.loadModel(value);break;
 }
 model._viewerSession?.fitToView(true); model._labels?.refresh();
 }
 const variants=options[id]||[];
 for(const [value,label]of variants){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);}
 select.addEventListener('change',()=>{try{choose(select.value)}catch(e){fail('No se pudo abrir esta vista. Vuelve a centrar o selecciona otra.')}});
 function fail(text){status.textContent=text;status.hidden=false;document.body.dataset.failed='true';}
 image.onload=()=>{if(mode==='2d'){status.hidden=true;document.body.dataset.ready='true';}};
 image.onerror=()=>fail('No se pudo abrir la imagen. Puedes intentar la vista 3D.');
 image.src=id==='regulacion_hormonal_feedback'?'guide-hpt'+(innerWidth>=700?'-wide':'')+'.svg':'scheme.'+(id==='potencial_accion_neuronal'||id==='clasificacion_seres_vivos'?'png':'svg');
 function setMode(next){mode=next==='3d'?'3d':'2d';document.body.dataset.mode=mode;document.getElementById('mode2').setAttribute('aria-pressed',mode==='2d');document.getElementById('mode3').setAttribute('aria-pressed',mode==='3d');
  const liveGuide=id==='regulacion_hormonal_feedback';modelBox.hidden=(!liveGuide&&mode!=='3d')||!shown;diagram.hidden=liveGuide||mode!=='2d';select.hidden=(mode!=='3d'&&id!=='regulacion_hormonal_feedback')||variants.length<2;
  if(mode==='3d'||liveGuide){
   try{
    if(!model){model=createModel();const bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();model.scene.background=new THREE.Color(bg);if(model.scene.fog)model.scene.fog.color.set(bg);
      // The outer viewer has one Center control; remove the duplicate in the scene.
      model._viewerSession?.resetButton.remove();
      if(variants.length)choose(select.value||variants[0][0]); model._labels=new StudyLabels(model);
    }
    model.guideMode=liveGuide&&mode==='2d';if(model.guideMode){model.bodyGroup.rotation.set(0,0,0);model._viewerSession.fitToView(true);}model.scene.fog=null;model.onResize();status.hidden=true;document.body.dataset.ready='true';
   }catch(e){if(liveGuide&&mode==='2d'){modelBox.hidden=true;diagram.hidden=false;if(image.complete&&image.naturalWidth)status.hidden=true;else fail('No se pudo abrir la guía. Recarga la página.');}else fail('El modelo 3D no está disponible en este dispositivo. Puedes usar la imagen.');}
  }else if(image.complete&&image.naturalWidth>0){status.hidden=true;document.body.dataset.ready='true';}
 }
 window.addEventListener('resize',()=>{if(id==='regulacion_hormonal_feedback')image.src='guide-'+(select.value||'hpt')+(innerWidth>=700?'-wide':'')+'.svg';});function reset(){scale=1;pan={x:0,y:0};image.style.transform='';const map=diagram.querySelector('svg');if(map)map.style.transform='';model?._viewerSession?.fitToView(true);}
 document.getElementById('reset').addEventListener('click',reset);
 const pointers=new Map();let pinch=0;
 const distance=()=>{const p=[...pointers.values()];return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0;};
 function paint(){const r=diagram.getBoundingClientRect();pan.x=Math.max(-r.width*(scale-1)/2,Math.min(r.width*(scale-1)/2,pan.x));pan.y=Math.max(-r.height*(scale-1)/2,Math.min(r.height*(scale-1)/2,pan.y));image.style.transform=`translate(${pan.x}px,${pan.y}px) scale(${scale})`;const map=diagram.querySelector('svg');if(map)map.style.transform=image.style.transform;}
 diagram.addEventListener('pointerdown',e=>{pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});diagram.setPointerCapture(e.pointerId);pinch=distance();});
 diagram.addEventListener('pointermove',e=>{const old=pointers.get(e.pointerId);if(!old)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){const d=distance();if(pinch>0)scale=Math.max(1,Math.min(6,scale*d/pinch));pinch=d;}else if(scale>1){pan.x+=e.clientX-old.x;pan.y+=e.clientY-old.y;}paint();});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])diagram.addEventListener(event,e=>{pointers.delete(e.pointerId);pinch=distance();});
 diagram.addEventListener('wheel',e=>{e.preventDefault();scale=Math.max(1,Math.min(6,scale*Math.exp(-e.deltaY*.001)));paint();},{passive:false});
 window.RastroExplore={setMode,reset,get model(){return model},get scale(){return scale},setVisible(value){shown=!!value;setMode(mode);},destroy(){model?.destroy();model=null;}};
 document.getElementById('mode2').onclick=()=>setMode('2d');document.getElementById('mode3').onclick=()=>setMode('3d');setMode('2d');
})();
