// Run from research/ with Node 24 and a locally installed Chrome. No login, no user profile.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';import {once} from 'node:events';import {setTimeout as wait} from 'node:timers/promises';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bg-observe-'));
const chrome=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--user-data-dir='+dir,'--remote-debugging-port=0','--no-first-run','--no-default-browser-check','--disable-background-networking','--enable-unsafe-swiftshader','--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','pipe']});
let ws,session,id=0;const events=[],pending=new Map(),metrics={};
function send(method,params={},root=false){return new Promise((resolve,reject)=>{const n=++id;const tm=setTimeout(()=>{reject(Error('timeout '+method))},60000);pending.set(n,m=>{clearTimeout(tm);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result)});ws.send(JSON.stringify({id:n,method,params,sessionId:root?undefined:session}))})}
async function ev(expression){let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function until(expr,max=10000){let end=Date.now()+max;while(Date.now()<end){if(await ev(expr))return;await wait(140)}throw Error('not ready '+expr)}
async function viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await send('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:2});await wait(400)}
async function shot(name){let r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('screenshots/'+name+'.png',Buffer.from(r.data,'base64'))}
const save=(name,x)=>fs.writeFileSync(name+'.json',JSON.stringify(x,null,2));
try{
const endpoint=await new Promise((res,rej)=>{let t=setTimeout(()=>rej(Error('no debugging port')),15000);chrome.stderr.on('data',b=>{let m=b.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(t);res(m[1])}})});
ws=new WebSocket(endpoint);await once(ws,'open');ws.onmessage=e=>{let o=JSON.parse(e.data);if(o.id){pending.get(o.id)?.(o);pending.delete(o.id)}else if(o.method==='Network.responseReceived'){let r=o.params.response;events.push([r.status,r.url.slice(0,180),r.mimeType])}else if(o.method==='Network.loadingFailed'||o.method==='Runtime.exceptionThrown'){events.push([o.method,o.params.errorText||o.params.exceptionDetails.exception?.description])}};
const {targetId}=await send('Target.createTarget',{url:'about:blank'});session=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
for(let c of ['Network','Runtime','Page'])await send(c+'.enable');metrics.browser=(await send('Browser.getVersion',{},true)).product;
await viewport(1366,768);await send('Page.navigate',{url:'https://bodyguide.tech/'});await until('document.querySelector("#ch button") && (window.__ready || document.body.classList.contains("bad"))',45000).catch(e=>console.log(e.message));
console.log(metrics.browser,events.slice(0,13),await ev('[location.href,document.title,document.body.innerText.slice(0,600),window.__ready]'));await wait(2200);if(!process.argv[2])await shot('probe');
if(!await ev('window.__ready'))throw Error('WebGL not ready');
const mouse=(type,x,y,options={})=>send('Input.dispatchMouseEvent',{type,x,y,...options});
const point=async q=>ev(`(()=>{let a=document.querySelector(${JSON.stringify(q)});a.scrollIntoView({block:'nearest',inline:'center'});let r=a.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(!a.contains(document.elementFromPoint(x,y)))throw Error('obscured '+a.outerHTML.slice(0,70));return [x,y]})()`);
async function click(q,touch=false){const [x,y]=typeof q=='string'?await point(q):q;if(touch){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}else{await mouse('mouseMoved',x,y);for(const a of ['mousePressed','mouseReleased'])await mouse(a,x,y,{button:'left',clickCount:1})}}
async function key(key,code){for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code})}
const info=()=>ev(`(()=>{let get=e=>{let r=e.getBoundingClientRect(),c=getComputedStyle(e);return [r.x,r.y,r.width,r.height,c.fontSize,c.fontWeight,c.color,c.backgroundColor,c.borderRadius,c.lineHeight,c.letterSpacing,c.visibility,e.scrollWidth,e.scrollHeight]};return {width:innerWidth,height:innerHeight,root:[document.documentElement.clientWidth,document.documentElement.scrollWidth,scrollY],url:location.href,mode:document.body.dataset.m,active:document.querySelector('#tb [aria-pressed=true]').dataset.m,boxes:Object.fromEntries(['.lg','.lg svg','#tb','#op','#sub','#sub small','h1 .l','h1 .r','#ch','#ch div','#cv','#pn','#tip','#pn h2','#bk','#pn .go','.al.r','#ga'].flatMap(q=>document.querySelector(q)?[[q,get(document.querySelector(q))]]:[])),nav:[...document.querySelectorAll('#tb button')].map(get),buttons:Object.fromEntries([...document.querySelectorAll('#ch button')].map(b=>[b.dataset.k,[b.innerText,...get(b)]])),prompt:document.querySelector('#ch p').textContent}})()`);
const detail=()=>ev(`({title:document.querySelector('#pn h2').innerText,intro:document.querySelector('#pn .ln').innerText,labels:[...document.querySelectorAll('#lb div')].map(e=>e.textContent),toc:[...document.querySelectorAll('#pn li')].map(e=>e.textContent),images:[...document.querySelectorAll('#pn .ex')].map(e=>e.ariaLabel),warning:document.querySelector('#pn .al')?.innerText,href:location.href,top:document.querySelector('#pn').scrollTop,back:document.querySelector('#bk').innerText})`);
const open=async(q,t=false)=>{await click(q,t);await until('document.body.classList.contains("in")');await wait(820)};
const close=async(t=false)=>{await click('#bk',t);await until('!document.body.classList.contains("fo")')};
const tab=async(m,t=false)=>{await click('[data-m="'+m+'"]:is(button)',t);await until(`document.body.dataset.m==='${m}'`);await wait(500)};
const job=process.argv[2];
if(job==='inventory'){
 save('public-data',await ev('({PLACES,EX,PAIN,SRC,GUIDE})'));
 metrics.rows={};for(const m of ['p','m','o']){
 await tab(m);await wait(1400);metrics[m]=await info();await shot('1366-'+m);
 for(const [k,[name]] of Object.entries(metrics[m].buttons)){
 const q=`button[data-k="${k}"]`;await open(q);const row=metrics.rows[k]=await detail();if(row.title!==name)throw Error('title '+k);
 if(['chest','back','m_chest','o_heart','o_bones','o_brain','m_lats'].includes(k)){await wait(900);row.state=await info();await shot('1366-'+k)}
 if(k==='chest'){await click('#pn .go');await until('document.querySelector("#ga").open');metrics.dialog=await info();await shot('1366-dialog');await click('#gx');await key('Escape',27);await until('!document.body.classList.contains("fo")')}else await close();
 save('inventory',metrics);console.log(k,row.title,row.labels.length);
 }}
}else if(job==='mobile'){
 for(const [w,h] of [[375,812],[390,844],[430,932],[768,1024],[1024,768],[1920,1080]]){
 const t=w<=820;await viewport(w,h,t);await tab('p',t);await wait(2400);const group=metrics[w]={home:await info()};await shot(w+'-home');
 await open('[data-k="chest"]',t);group.chest=await info();await shot(w+'-chest');await close(t);
 if(t){for(const m of ['m','o']){await tab(m,t);await wait(1100);group[m]=await info();if(w===390)await shot(w+'-'+m);await open(m==='m'?'[data-k="m_biceps"]':'[data-k="o_heart"]',true);group[m+'Detail']=await info();if(w===390)await shot(w+'-'+m+'-detail');await close(true)}}
 save('mobile',metrics);console.log(w,group.home.root,group.chest.boxes['#pn'].slice(0,4));}
}
}finally{save('network-'+(process.argv[2]||'probe'),events);if(ws?.readyState===1){await send('Browser.close',{},true).catch(()=>{});ws.close()}else chrome.kill();if(chrome.exitCode===null)await Promise.race([once(chrome,'exit'),wait(3000)]);if(chrome.exitCode!==null)fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})}
