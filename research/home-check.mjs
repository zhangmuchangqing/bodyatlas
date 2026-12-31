import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
let inside=false;
const after=process.argv[2]==='after',out='home-audit/'+(after?'after':'before');
const url=process.env.SITE||'http://127.0.0.1:4180/';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';import {once} from 'node:events';import {setTimeout as wait} from 'node:timers/promises';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bg-observe-'));
const chrome=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--user-data-dir='+dir,'--remote-debugging-port=0','--no-first-run','--no-default-browser-check','--disable-background-networking','--enable-unsafe-swiftshader','--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','pipe']});
let ws,session,id=0;const events=[],pending=new Map(),metrics={};
function send(method,params={},root=false){return new Promise((resolve,reject)=>{const n=++id;const tm=setTimeout(()=>{reject(Error('timeout '+method))},60000);pending.set(n,m=>{clearTimeout(tm);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result)});ws.send(JSON.stringify({id:n,method,params,sessionId:root?undefined:session}))})}
async function ev(expression){expression=inside?`(()=>{let document=window.document.querySelector("#atlas-frame").contentDocument;return (${expression})})()`:expression;let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function until(expr,max=10000){let end=Date.now()+max;while(Date.now()<end){if(await ev(expr))return;await wait(140)}throw Error('not ready '+expr)}
async function viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await send('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:2});await wait(200)}
async function shot(name){let r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(out+'/'+name+'.png',Buffer.from(r.data,'base64'))}
const save=(name,x)=>fs.writeFileSync(name+'.json',JSON.stringify(x,null,2));
fs.mkdirSync(out,{recursive:true});
try{
const endpoint=await new Promise((res,rej)=>{let t=setTimeout(()=>rej(Error('no debugging port')),15000);chrome.stderr.on('data',b=>{let m=b.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(t);res(m[1])}})});
ws=new WebSocket(endpoint);await once(ws,'open');ws.onmessage=e=>{let o=JSON.parse(e.data);if(o.id){pending.get(o.id)?.(o);pending.delete(o.id)}else if(o.method==='Network.responseReceived'){let r=o.params.response;events.push([r.status,r.url.slice(0,180),r.mimeType])}else if(o.method==='Network.loadingFailed'||o.method==='Runtime.exceptionThrown'){events.push([o.method,o.params.errorText||o.params.exceptionDetails?.exception?.description])}};
const {targetId}=await send('Target.createTarget',{url:'about:blank'});session=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
for(let c of ['Network','Runtime','Page'])await send(c+'.enable');metrics.browser=(await send('Browser.getVersion',{},true)).product;
const mouse=(type,x,y,options={})=>send('Input.dispatchMouseEvent',{type,x,y,...options});
const point=async q=>ev(`(()=>{let a=document.querySelector(${JSON.stringify(q)});a.scrollIntoView({block:'nearest',inline:'center'});let r=a.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(!a.contains(document.elementFromPoint(x,y)))throw Error('obscured '+a.outerHTML.slice(0,70));return [x,y]})()`);
async function click(q,touch=false){const [x,y]=typeof q=='string'?await point(q):q;if(touch){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}else{await mouse('mouseMoved',x,y);for(const a of ['mousePressed','mouseReleased'])await mouse(a,x,y,{button:'left',clickCount:1})}}
async function key(key,code){for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code,text:type==='keyDown'&&key==='Enter'?'\r':''})}
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
metrics.files=Object.fromEntries(['app.js','anatomy.js','guides.js','layers.js','style.css','public/body.bin','public/three.module.min.js','public/three.core.min.js',...fs.readdirSync('../data').sort().map(f=>'data/'+f)].map(f=>[f,sha(fs.readFileSync('../'+f))]));
const entry=fs.readFileSync(after?'../atlas.html':'../index.html','utf8');
metrics.stage=entry.match(/<div id="body-stage">[\s\S]+?\n    <\/div>/)[0];
const record=(label)=>save(out+'/'+label,metrics);
const sizes=[[1366,768],[1440,900],[1280,800],[1024,768],[768,1024],[375,812],[430,932],[320,680],[390,844]];
async function navigate(w,h,fail=false){
  inside=false;await viewport(w,h,w<=820);
  await send('Page.navigate',{url});
  await until('document.readyState==="complete" && !!document.body');
  if(after){
    await until('document.querySelector("#atlas-frame")?.contentDocument?.querySelector("canvas")');
    await ev('document.querySelector("#atlas-frame").scrollIntoView({block:"start",behavior:"instant"})');
    await wait(300);inside=true;
  }
  await until(fail?'document.querySelector("#model-error")?.hidden===false':'document.querySelector("canvas")?.dataset.ready==="true"',20000);
  await wait(320);
}
const rect=()=>ev(`(()=>{let s=document.querySelector('#body-stage'),c=s.querySelector('canvas'),r=s.getBoundingClientRect();return [r.x,r.y,r.width,r.height,c.width,c.height,c.clientWidth,c.clientHeight]})()`);
const active=()=>ev(`document.querySelector('#article').dataset.id||''`);
const returnToAtlas=async()=>{await key('Escape',27);await until('document.querySelector("#detail").inert');await wait(230)};
const canvasHash=async()=>sha(Buffer.from((await send('Page.captureScreenshot',{format:'png',clip:{x:585,y:145+(after?await ev('window.scrollY'):0),width:196,height:440,scale:1}})).data,'base64'));
metrics.sizes={};metrics.picks={};
for(const [w,h] of sizes){
  await navigate(w,h);metrics.sizes[w]=await rect();console.log(w,metrics.sizes[w].join(','));
  await shot('model-'+w);
  if(w===1366){
    for(const [x,y] of [[683,205],[680,76],[680,319]]){
      await click([x,y]);await wait(540);metrics.picks[y]=await active();await shot('select-'+y);
      if(await active()) await returnToAtlas();
    }
    await mouse('mouseMoved',445,420);await wait(200);metrics.frames=[await canvasHash()];
    await mouse('mousePressed',445,420,{button:'left',buttons:1,clickCount:1});
    await mouse('mouseMoved',840,420,{button:'left',buttons:1});await mouse('mouseReleased',840,420,{button:'left',clickCount:1});await wait(250);
    metrics.frames.push(await canvasHash());await shot('drag');assert.equal(await active(),'');
    assert.equal(await ev('document.activeElement.id'),'body-canvas');await key('ArrowRight',39);await wait(250);metrics.frames.push(await canvasHash());
    await mouse('mouseWheel',645,370,{deltaY:300,deltaX:0});await wait(300);metrics.frames.push(await canvasHash());
    assert.equal(new Set(metrics.frames).size,4);
  }
  if(w===390){await click([195,401],true);await wait(600);metrics.phonePick=await active();await shot('touch');if(metrics.phonePick)await returnToAtlas()}
  record('progress');
}
metrics.errors=events.filter(([status])=>![200,304].includes(status));
await send('Network.setCacheDisabled',{cacheDisabled:true});await send('Network.setBlockedURLs',{urls:['*body.bin*']});
await navigate(1366,768,true);await shot('failure');metrics.failure=await ev('[document.querySelector("canvas").hidden,document.querySelector("#model-error").textContent]');
await click('#chips [data-key=chest]');await wait(430);metrics.offline=await active();assert.equal(metrics.offline,'chest');
record('guard');console.log(metrics.picks,metrics.phonePick,metrics.errors);
if(after){const baseline=JSON.parse(fs.readFileSync('home-audit/before/guard.json'));for(const key of ['files','stage','sizes','picks','phonePick','offline','failure'])assert.deepEqual(metrics[key],baseline[key],key);console.log('Pixel comparison:',metrics.frames.map((f,i)=>f===baseline.frames[i]));}
}finally{
 if(ws?.readyState===1){await send('Browser.close',{},true).catch(()=>{});ws.close()}else chrome.kill();
 if(chrome.exitCode===null)await Promise.race([once(chrome,'exit'),wait(2000)]);
 if(chrome.exitCode!==null)fs.rmSync(dir,{recursive:true,force:true,maxRetries:5});
}
