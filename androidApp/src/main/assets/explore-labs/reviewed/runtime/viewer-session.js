/* MIT. Audit improvements, 2026-11-05. No remote services. */
class RastroViewerSession {
  constructor(model, target, minZoom, maxZoom) {
    this.model=model; this.target=target; this.minZoom=minZoom; this.maxZoom=maxZoom;
    this.listeners=[]; this.frames=new Set(); this.dead=false; this.onScreen=true;
    this.pointers=new Map(); this.canvas=model.renderer.domElement;
    this.center=new THREE.Vector3();this.viewDirection=model.camera.position.clone().normalize();
    if(getComputedStyle(model.container).position==='static')model.container.style.position='relative';
    this.resetButton=document.createElement('button');this.resetButton.type='button';
    this.resetButton.textContent='Restablecer vista';
    this.resetButton.style.cssText='position:absolute;bottom:10px;right:10px;z-index:5;padding:9px 12px;border:1px solid #475569;border-radius:8px;background:#0f172a;color:#f1f5f9;cursor:pointer;font:inherit;font-size:12px';
    model.container.appendChild(this.resetButton);
    this.canvas.style.touchAction='none';
    this.canvas.setAttribute('aria-label','Modelo 3D: arrastra para girar; usa dos dedos para ampliar');
    this.canvas.setAttribute('role','img');
    const listen=(element,type,fn,opts)=>{element.addEventListener(type,fn,opts);this.listeners.push(()=>element.removeEventListener(type,fn,opts));};
    listen(this.resetButton,'click',()=>this.fitToView(true));
    const distance=()=>{const p=[...this.pointers.values()];return p.length===2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0;};
    listen(this.canvas,'pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      this.canvas.setPointerCapture(e.pointerId);this.pinch=distance();
    });
    listen(this.canvas,'pointermove',e=>{
      const old=this.pointers.get(e.pointerId);if(!old)return;
      this.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(this.pointers.size===2){const d=distance();if(this.pinch>0&&d>0)this.zoom(model.camera.position.distanceTo(this.center)*this.pinch/d);this.pinch=d;}
      else if(!model.guideMode){const obj=this.target();if(obj){obj.rotation.y+=(e.clientX-old.x)*0.008;obj.rotation.x=Math.max(-1.2,Math.min(1.2,obj.rotation.x+(e.clientY-old.y)*0.005));}}
    });
    const release=e=>{this.pointers.delete(e.pointerId);this.pinch=distance();};
    listen(this.canvas,'pointerup',release);listen(this.canvas,'pointercancel',release);listen(this.canvas,'lostpointercapture',release);
    listen(this.canvas,'wheel',e=>{e.preventDefault();this.zoom(model.camera.position.distanceTo(this.center)*Math.exp(e.deltaY*0.001));},{passive:false});
    listen(window,'resize',()=>this.resize());
    const resume=()=>{this.resize();if(this.visible()&&this.frames.size===0)model.animate();};
    listen(document,'visibilitychange',resume);
    this.observer=new ResizeObserver(resume);this.observer.observe(model.container);
    this.intersection=new IntersectionObserver(entries=>{this.onScreen=entries[0].isIntersecting;resume();});
    this.intersection.observe(model.container);
    // Each project owns one scene; release it when its standalone page closes.
    listen(window,'pagehide',e=>{if(!e.persisted)this.dispose();});
    listen(window,'pageshow',resume);
  }
  zoom(distance){
    const camera=this.model.camera,desired=Math.max(this.minZoom,Math.min(this.maxZoom,distance));
    camera.position.sub(this.center).normalize().multiplyScalar(desired).add(this.center);camera.lookAt(this.center);
  }
  fitToView(force=false){
    const object=this.target(),m=this.model;if(!object||!this.visible())return;
    const key=object.uuid+':'+m.camera.aspect;
    if(!force&&this.fitKey===key)return;
    object.updateWorldMatrix(true,true);const bounds=new THREE.Box3();object.traverseVisible(n=>{if(n.geometry){n.geometry.computeBoundingBox();bounds.union(n.geometry.boundingBox.clone().applyMatrix4(n.matrixWorld));}});if(bounds.isEmpty())return;
    const size=bounds.getSize(new THREE.Vector3());bounds.getCenter(this.center);
    // Fit the projected bounds rather than a sphere: tall models fill phone screens.
    const vertical=m.camera.fov*Math.PI/360,tanY=Math.tan(vertical),tanX=tanY*m.camera.aspect;
    const right=new THREE.Vector3().crossVectors(m.camera.up,this.viewDirection).normalize();
    const up=new THREE.Vector3().crossVectors(this.viewDirection,right).normalize();
    let distance=1;
    for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
      const p=new THREE.Vector3(x,y,z).sub(this.center),depth=p.dot(this.viewDirection);
      distance=Math.max(distance,depth+Math.abs(p.dot(right))/tanX,depth+Math.abs(p.dot(up))/tanY);
    }
    distance*=1.08;
    m.camera.position.copy(this.center).addScaledVector(this.viewDirection,distance*1.16);m.camera.lookAt(this.center);
    m.camera.near=Math.min(.1,distance/100);m.camera.far=Math.max(1000,distance*10);m.camera.updateProjectionMatrix();
    this.minZoom=distance*.25;this.maxZoom=distance*4;this.fitKey=key;
  }
  visible(){return !this.dead&&!document.hidden&&this.onScreen&&this.model.container.getBoundingClientRect().width>0&&this.model.container.getBoundingClientRect().height>0;}
  requestFrame(callback){
    if(!this.visible())return null;this.fitToView();
    const id=requestAnimationFrame(t=>{this.frames.delete(id);if(this.visible())callback(t);});
    this.frames.add(id);return id;
  }
  resize(){
    if(this.dead)return;const m=this.model,w=m.container.clientWidth,h=m.container.clientHeight;
    if(w<=0||h<=0)return;
    m.width=w;m.height=h;m.camera.aspect=w/h;m.camera.updateProjectionMatrix();
    if(this.lastWidth!==w||this.lastHeight!==h){m.renderer.setSize(w,h);this.lastWidth=w;this.lastHeight=h;}
  }
  dispose(){
    if(this.dead)return;this.dead=true;
    this.frames.forEach(cancelAnimationFrame);this.frames.clear();this.listeners.forEach(remove=>remove());
    this.observer.disconnect();this.intersection.disconnect();
    const disposed=new Set();const release=asset=>{if(asset&&!disposed.has(asset)&&asset.dispose){disposed.add(asset);asset.dispose();}};
    this.model.scene.traverse(node=>{release(node.geometry);for(const material of [node.material].flat().filter(Boolean)){for(const value of Object.values(material))if(value&&value.isTexture)release(value);release(material);}});
    this.model.renderer.dispose();this.canvas.remove();this.resetButton.remove();
  }
}
