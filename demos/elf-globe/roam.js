/* Enchanted Cottage — interior walk, using the original flower-bud elf mesh. */
window.createElfRoam=function(api){
  const {app,stage,camera,ball,interior,glass,floorY,T}=api;
  const {Vector3,Group,Box3,Raycaster,Mesh,OctahedronGeometry,MeshBasicMaterial}=T;
  const $=id=>document.getElementById(id), btn=$('roam-enter'), hud=$('roam-hud'), count=$('roam-count'), collect=$('roam-collect'), message=$('roam-message');
  const desktopGate=matchMedia('(max-width:800px), (pointer:coarse)'),mobileOnly=()=>!!window.ELF_MOBILE||desktopGate.matches,coarse=matchMedia('(pointer:coarse)').matches, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let active=false,elf=null,avatar=null,clone=null,terrain=null,markers=[],found=0,viewYaw=0,viewPitch=.26,viewDist=1.02,drag=null,keys=new Set(),touchKeys=new Set(),walkPhase=0,lastHeight=-1.31,targetHeight=-1.31,groundTimer=0,readyTimer=0,camReady=false,noticeUntil=0,originalGlass=true,lastFrame=0;
  const pos=new Vector3(),camPos=new Vector3(),look=new Vector3(),candidate=new Vector3(),forward=new Vector3(),right=new Vector3(),move=new Vector3(),origin=new Vector3(),down=new Vector3(0,-1,0),camTarget=new Vector3(),ray=new Raycaster();
  const starPoints=[[-.32,.60],[.98,.50],[.02,1.20]];
  // Footprints are constrained to the existing cottage grounds, not the outer wooden base.
  const obstacles=[ [.06,-.18,.38,.36],[-.62,-.53,.36,.31],[.92,-.20,.27,.30],[-.80,-.04,.39,.37],[-.60,.10,.22,.24],[.56,-.43,.29,.32],[.38,-.09,.12,.13] ];
  const current=()=>new Set([...keys,...touchKeys]);
  const isFree=(x,z)=>Math.hypot(x,z)<1.43&&!obstacles.some(([cx,cz,rx,rz])=>((x-cx)/(rx+.09))**2+((z-cz)/(rz+.09))**2<1);
  function heightAt(x,z){
    if(!terrain)return floorY-.07;
    origin.set(x,.3,z);ray.set(origin,down);ray.near=0;ray.far=2.2;
    const hits=ray.intersectObject(terrain,true);
    const ground=hits.find(h=>h.point.y<-.98&&h.point.y>-1.43);
    return ground?ground.point.y+.012:-1.34;
  }
  function checkReady(){
    if(mobileOnly()||elf)return;interior.traverse(o=>{if(!elf&&/^20_/.test(o.name||''))elf=o;});
    if(elf){btn.disabled=false;btn.title='操控原始花苞小精灵，探索小屋';}
  }
  function say(text,hold=1300){message.textContent=text;noticeUntil=performance.now()+hold;}
  function clearInput(){keys.clear();touchKeys.clear();drag=null;hud.querySelectorAll('[data-dir]').forEach(b=>b.classList.remove('pressed'));}
  function label(){
    btn.hidden=mobileOnly();btn.disabled=mobileOnly()||!elf;btn.textContent=active?'退出漫游':'进入小屋';btn.setAttribute('aria-pressed',String(active));
    app.classList.toggle('roaming',active);hud.hidden=!active;app.dataset.roam=String(active);
  }
  function buildAvatar(){
    if(avatar)return;
    ball.updateMatrixWorld(true);
    interior.traverse(o=>{if(!terrain&&(/^(12_)/.test(o.name||'')||o.name==='tripo_node_01a2a298'))terrain=o});
    const bounds=new Box3().setFromObject(elf),center=bounds.getCenter(new Vector3());
    const foot=new Vector3(center.x,bounds.min.y,center.z);
    avatar=new Group();avatar.name='OriginalFlowerBudElf_Explorer';ball.add(avatar);
    avatar.position.copy(foot);clone=elf.clone(true);clone.name='ExplorerMesh';elf.parent.add(clone);ball.updateMatrixWorld(true);avatar.attach(clone);
    for(const [x,z] of starPoints){
      const m=new Group(),size=.048;
      const gem=new Mesh(new OctahedronGeometry(size,0),new MeshBasicMaterial({color:0xffcf66}));
      gem.scale.set(.78,1.45,.78);m.add(gem);
      const halo=new Mesh(new OctahedronGeometry(size*1.47,0),new MeshBasicMaterial({color:0xffe8a4,transparent:true,opacity:.27,depthWrite:false}));halo.scale.set(.78,1.45,.78);m.add(halo);
      m.position.set(x,heightAt(x,z)+.24,z);ball.add(m);markers.push({m,baseY:m.position.y,collected:false});
    }
  }
  function writePosition(){
    app.dataset.roamX=pos.x.toFixed(3);app.dataset.roamZ=pos.z.toFixed(3);app.dataset.roamStars=String(found);
  }
  function enter(){
    if(mobileOnly())return;checkReady();if(!elf||active)return;
    api.upright();ball.updateMatrixWorld(true);
    originalGlass=glass.visible;buildAvatar();
    const box=new Box3().setFromObject(elf),p=box.getCenter(new Vector3());
    pos.set(p.x,0,p.z);if(!isFree(pos.x,pos.z))pos.set(.30,0,.57);
    lastHeight=targetHeight=heightAt(pos.x,pos.z);pos.y=lastHeight;
    avatar.position.copy(pos);avatar.rotation.set(0,Math.PI,0);avatar.visible=true;elf.visible=false;glass.visible=false;api.particleMode(true);
    found=0;for(const {m} of markers)m.visible=true;markers.forEach(s=>s.collected=false);
    count.textContent='0 / 3';collect.disabled=true;collect.textContent='拾取星光';
    clearInput();viewYaw=0;viewPitch=.26;viewDist=1.02;walkPhase=0;lastFrame=performance.now();groundTimer=0;camReady=false;active=true;label();
    $('orbit').classList.remove('active');$('orbit').setAttribute('aria-pressed','false');
    camera.fov=coarse?67:61;camera.near=.018;camera.updateProjectionMatrix();
    stage.tabIndex=0;stage.focus({preventScroll:true});writePosition();
    say('沿着小径，寻找散落的三颗星光。',2400);$('hint').textContent=coarse?'方向键移动 / 拖动看四周 / 靠近星光拾取':'WASD / 方向键移动 · 拖动视角 · E 拾取 · Esc 退出';
  }
  function exit(){
    if(!active)return;
    clearInput();active=false;avatar.visible=false;elf.visible=true;glass.visible=originalGlass;api.particleMode(false);markers.forEach(s=>s.m.visible=false);
    camera.fov=39;camera.near=.05;camera.updateProjectionMatrix();api.upright();api.restore();$('orbit').setAttribute('aria-pressed','true');
    if(coarse)$('hint').textContent='手指慢拖：旋转观察 / 上下拖动：翻转 / 快速滑动：摇晃 / 轻点：涟漪';
    stage.removeAttribute('tabindex');label();btn.focus({preventScroll:true});
  }
  function nearest(){
    let best=null,len=Infinity;for(const star of markers){if(star.collected)continue;const d=Math.hypot(star.m.position.x-pos.x,star.m.position.z-pos.z);if(d<len){best=star;len=d;}}
    return {best,len};
  }
  function interact(){
    if(!active)return;const {best,len}=nearest();
    if(!best){say('星光已全部收集。可以自由漫游，或返回水晶球。',2800);return;}
    if(len>.24){say('再靠近一点，就能拾起星光。');return;}
    best.collected=true;best.m.visible=false;found++;count.textContent=found+' / 3';writePosition();api.spark(.24);
    say(found===3?'三颗星光已点亮！尽情欣赏小屋吧。':'拾起一颗星光，继续探索。',2300);
  }
  function pointerDown(e){
    if(!active||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId);
  }
  function pointerMove(e){
    if(!active||!drag||drag.id!==e.pointerId)return;viewYaw-=(e.clientX-drag.x)*.0055;viewPitch=clamp(viewPitch+(e.clientY-drag.y)*.0035,-.02,.68);drag.x=e.clientX;drag.y=e.clientY;
  }
  function pointerEnd(e){if(!drag||drag.id!==e.pointerId)return;drag=null;if(stage.hasPointerCapture(e.pointerId))stage.releasePointerCapture(e.pointerId);}
  function wheel(e){if(active)viewDist=clamp(viewDist+e.deltaY*.001,.62,1.25);}
  for(const ev of ['pointerdown','pointermove','pointerup','pointercancel'])stage.addEventListener(ev,ev==='pointerdown'?pointerDown:ev==='pointermove'?pointerMove:pointerEnd);
  stage.addEventListener('wheel',wheel,{passive:true});
  const map={'w':'up','arrowup':'up','s':'down','arrowdown':'down','a':'left','arrowleft':'left','d':'right','arrowright':'right'};
  document.addEventListener('keydown',e=>{
    if(!active||e.ctrlKey||e.metaKey||e.altKey)return;const key=e.key.toLowerCase();
    if(map[key]){keys.add(map[key]);e.preventDefault();}else if(key==='e'&&!e.repeat){interact();e.preventDefault();}else if(key==='escape'){exit();e.preventDefault();}
  });
  document.addEventListener('keyup',e=>{const dir=map[e.key.toLowerCase()];if(dir){keys.delete(dir);if(active)e.preventDefault();}});
  window.addEventListener('blur',clearInput);document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
  hud.querySelectorAll('[data-dir]').forEach(b=>{
    const dir=b.dataset.dir;
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.add(dir);b.classList.add('pressed');});
    for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{touchKeys.delete(dir);b.classList.remove('pressed');});
  });
  btn.addEventListener('click',()=>active?exit():enter());collect.addEventListener('click',interact);
  function update(dt){
    if(!active){if(!mobileOnly()&&!elf){readyTimer-=dt;if(readyTimer<=0){checkReady();readyTimer=.3;}}return false;}
    const now=performance.now();dt=Math.min(.085,Math.max(dt,(now-lastFrame)/1000));lastFrame=now;const input=current(),mx=Number(input.has('right'))-Number(input.has('left')),mz=Number(input.has('up'))-Number(input.has('down'));
    forward.set(-Math.sin(viewYaw),0,-Math.cos(viewYaw));right.set(Math.cos(viewYaw),0,-Math.sin(viewYaw));move.copy(forward).multiplyScalar(mz).addScaledVector(right,mx);
    let moving=false;
    if(move.lengthSq()>.01){
      move.normalize();const speed=.455;candidate.copy(pos).addScaledVector(move,speed*dt);
      if(isFree(candidate.x,candidate.z)){pos.x=candidate.x;pos.z=candidate.z;moving=true;}
      else {if(isFree(candidate.x,pos.z)){pos.x=candidate.x;moving=true;}if(isFree(pos.x,candidate.z)){pos.z=candidate.z;moving=true;}}
      if(moving){walkPhase+=dt*15;const heading=Math.atan2(move.x,move.z),angle=Math.atan2(Math.sin(heading-avatar.rotation.y),Math.cos(heading-avatar.rotation.y));avatar.rotation.y+=angle*Math.min(1,dt*14);}
      groundTimer-=dt;if(groundTimer<=0){targetHeight=heightAt(pos.x,pos.z);groundTimer=.065;}writePosition();
    }
    lastHeight+=(targetHeight-lastHeight)*Math.min(1,dt*11);
    avatar.position.set(pos.x,lastHeight+(moving?.015*Math.abs(Math.sin(walkPhase)):.003*Math.sin(performance.now()*.002)),pos.z);
    // Behind the actual moving model; drag rotates the observation angle independently.
    const dist=viewDist*(coarse?1.15:1);
    camTarget.set(pos.x+Math.sin(viewYaw)*dist,lastHeight+.57+viewPitch*.63,pos.z+Math.cos(viewYaw)*dist);
    look.set(pos.x-Math.sin(viewYaw)*.28,lastHeight+.39-viewPitch*.17,pos.z-Math.cos(viewYaw)*.28);
    if(!camReady){camPos.copy(camTarget);camReady=true;}else camPos.lerp(camTarget,Math.min(1,dt*7));
    camera.position.copy(camPos);camera.lookAt(look);
    for(const {m,baseY,collected} of markers)if(!collected){m.rotation.y+=dt*1.45;m.position.y=baseY+Math.sin(performance.now()*.003+m.position.x*3)*.025;}
    const {best,len}=nearest();collect.disabled=!!best&&len>.24;collect.textContent=found===3?'星光已点亮':'拾取星光';
    if(performance.now()>noticeUntil)message.textContent=found===3?'星光集齐 · 可继续自由参观':len<.24?'星光就在身边 · 轻触拾取':'星光 '+found+'/3 · 沿小径靠近金色星光';
    return true;
  }
  desktopGate.addEventListener('change',()=>{if(mobileOnly()&&active)exit();checkReady();label()});label();return {get active(){return active},enter,exit,update};
};