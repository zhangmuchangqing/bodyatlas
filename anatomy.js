import * as T from './public/three.module.min.js';
import {decode,buildLayers} from './layers.js';
import {regions} from './data/regions.js';

async function loadModel(){
  const response = await fetch('./public/body.bin');
  if (!response.ok) throw Error(`HTTP ${response.status}`);
  const bytes = await response.arrayBuffer();
  const gzip = new Uint8Array(bytes,0,2);
  const raw = gzip[0]===31 && gzip[1]===139 ? await new Response(
    new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
  ).arrayBuffer() : bytes;
  return decode(new Uint8Array(raw));
}

export async function createAtlas(canvas,guides,select){
  const model = await loadModel();
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.outputColorSpace=T.LinearSRGBColorSpace;
  const scene = new T.Scene(), group = new T.Group(), camera = new T.PerspectiveCamera(20,1,.2,25);
  scene.add(group);
  const {uniforms:u,setFlags,highlight} = buildLayers(model,group);
  const ray = new T.Raycaster(), tip=document.querySelector('#tip');
  const skin = model.L[0], owner = [[],[],[],[]];
  const keys = Object.keys(regions);
  // Resolve overlapping terms before the general rules: "oral" also occurs
  // in pectoral/femoral, and scapular also occurs in interscapular.
  const skinKeys = skin.reg.map(name=>{
    if (/pectoral/i.test(name)) return 'chest';
    if (/femoral triangle/i.test(name)) return 'thigh';
    if (/interscapular|infrascapular/i.test(name)) return 'upback';
    if (/antihelica|intertragic|fossae triangularis/i.test(name)) return 'head';
    return keys.find(id=>regions[id].r && new RegExp(regions[id].r,'i').test(name));
  });
  for (const [id,r] of Object.entries(regions)) {
    for (const [layer,part] of r.ids||[]) owner[layer][part] ??= id;
  }
  let mode='p', current=null, side='l', yaw=-.23, drag, hover, width, height, ratio;
  let lens=null;
  function activeParts(r){
    if (r.ids) return r.ids;
    const matches=r.parts.filter(s=>!s.startsWith('!')).map(s=>new RegExp(s));
    const parts=[];
    model.L.forEach((layer,i)=>layer.names.forEach((name,q)=>{
      if (/\.[lr]$/.test(name) && !name.endsWith('.'+side)) return;
      if (matches.some(re=>re.test(name))) parts.push([i,q]);
    }));
    return parts;
  }
  function draw(){
    const small=width<=820, r=regions[current];
    const sign=side==='r'?-1:1;
    const anchor=new T.Vector3(r ? sign*r.at[0] : 0, r ? r.at[1]-.86 : 0, 0);
    group.rotation.y=yaw;
    group.updateMatrixWorld();
    anchor.applyMatrix4(group.matrixWorld);
    // Fit the whole model between the title and the scrollable list, including short landscape screens.
    const top=small ? (height<=560 ? 60 : 78+Math.min(width*.121,height*.078)+Math.min(width*.25,height*.12)) : 0;
    const freeHeight=Math.max(110,height-top-140);
    const span=r ? r.z*(small?1.88:1.36) : small ? Math.max(1.74*height/freeHeight,.8*height/width) : 1.93;
    const distance=span/2/Math.tan(Math.PI/18);
    camera.position.set(anchor.x,anchor.y,distance);
    const dx=r && !small ? Math.min(460,width*.37)*.5 : 0;
    const dy=r && small ? .28*height : !r && small ? (140-top)/2 : 0;
    camera.setViewOffset(width,height,dx,dy,width,height);
    camera.updateMatrixWorld();
    const center=[width/2-dx,height/2-dy];
    const [x,y]=r?center:(lens||[width*.5,center[1]-.145*height/span]);
    const radius = mode!=='p' ? Math.hypot(width,height)*1.15 : r ? height*(small ? .2 : .37) : Math.min(width*.24,height*(small ? .085 : .135));
    u.uL.value.set(x*ratio,(height-y)*ratio,radius*ratio,ratio);
    u.uMid.value=distance+.012;
    u.uW.value=hover && !r ? .85:0;
    renderer.render(scene,camera);
  }
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    if (!width || !height) return;
    ratio=Math.min(devicePixelRatio||1,2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width,height,false);
    hideTip();draw();
  }
  function hit(x,y){
    ray.setFromCamera(new T.Vector2(2*x/width-1,1-2*y/height),camera);
    const layer=mode==='p'?0:mode==='m'?1:2;
    const mesh=model.L[layer];
    for (const h of ray.intersectObject(mesh.m,false)) {
      const vertex=h.face.a;
      if (mode==='p') {
        const region=skin.R[vertex];
        let id=skinKeys[region];
        if (id==='upback' && h.point.y<.30) id='back';
        return id ? {id,side:skin.reg[region].endsWith('.r')?'r':'l'} : null;
      }
      const sid=mesh.g.attributes.sid.getX(vertex);
      if (u.tS.value.image.data[sid*4+1]) continue;
      const index=sid-mesh.base;
      let id=owner[layer][index];
      if (id==='m_obliques') {
        const local=group.worldToLocal(h.point.clone());
        if(Math.abs(local.x)<.058 && local.z>0) id='m_abs';
      }
      if (id) return {id,side:mesh.names[index].endsWith('.r')?'r':'l'};
    }
    return null;
  }
  function hideTip(){
    tip.hidden=true;hover=null;lens=null;
    if (!current) highlight([]);
  }
  function preview(id,x,y){
    if(current) return;
    hover=id;
    if (mode!=='p') highlight(regions[id]?.ids||[]);
    if (x!=null && id) {
      tip.textContent=guides[id].name;
      const hint=document.createElement('small');
      hint.textContent={p:'点击查看疼痛指南',m:'点击查看训练动作',o:'点击了解功能与风险'}[mode];
      tip.append(hint);tip.hidden=false;
      const offset=mode==='p'?height*.135+16:30;
      tip.style.left=`${Math.max(8,Math.min(width-tip.offsetWidth-8,x+offset+tip.offsetWidth<width?x+offset:x-offset-tip.offsetWidth))}px`;
      tip.style.top=`${Math.min(height-tip.offsetHeight-8,Math.max(8,y-20))}px`;
    } else tip.hidden=true;
    draw();
  }
  function update(state){
    const wasReading=!!current;
    ({mode,selected:current,side}=state);
    hideTip();
    const r=regions[current];
    setFlags(mode,r,current);
    u.uM.value={p:0,m:1,o:2}[mode];
    u.uF.value=r?1:0;
    const [left,right]=r?.x||[-9,9];
    if (side==='r') u.uX.value.set(-right,-left); else u.uX.value.set(left,right);
    if (r) yaw=r.yaw*Math.PI/180*(side==='r'?-1:1);
    else if (wasReading) yaw=-.23;
    highlight(r?activeParts(r):[]);
    draw();
  }
  let frame=0;
  canvas.onpointerdown=e=>{
    if (!e.isPrimary||e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,angle:yaw,moved:false};
  };
  canvas.onpointermove=e=>{
    if (!e.isPrimary) return;
    cancelAnimationFrame(frame);
    if (drag) {
      const dx=e.clientX-drag.x;
      if (Math.hypot(dx,e.clientY-drag.y)>6) drag.moved=true;
      if (drag.moved) {hideTip();yaw=drag.angle+dx*.0085;draw()}
    } else if (!current && e.pointerType!=='touch') {
      frame=requestAnimationFrame(()=>{
        const {clientX:x,clientY:y}=e;
        lens=[x,y];preview(hit(x,y)?.id,x,y);
      });
    }
  };
  canvas.onpointerup=e=>{
    if (!e.isPrimary) return;
    const tap=drag&&!drag.moved;drag=null;
    if (!tap) return;
    const target=hit(e.clientX,e.clientY);
    if(target)select(target.id,target.side,canvas);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
  canvas.onpointerleave=()=>{cancelAnimationFrame(frame);if(!current){hideTip();draw()}};
  canvas.onwheel=e=>{if(!current){yaw+=e.deltaY*.0012;draw()}};
  canvas.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();yaw+=e.key==='ArrowRight' ? .22 : -.22;draw();
  };
  const chips=document.querySelector('#chips');
  chips.onpointerover=e=>{if(e.pointerType!=='touch'&&mode!=='p')preview(e.target.dataset.key)};
  chips.onpointerleave=()=>{if(!current && mode!=='p')preview(null)};
  new ResizeObserver(resize).observe(canvas);
  resize();
  return {update};
}
