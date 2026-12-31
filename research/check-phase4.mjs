// Run from research/ with Node 24 and a locally installed Chrome. No login, no user profile.
import assert from 'node:assert/strict';
import {guides,search} from '../guides.js';
import {equipment,sources} from '../data/catalog.js';
import {exercises} from '../data/muscles.js';
import {regions} from '../data/regions.js';
const snapshot=JSON.parse(fs.readFileSync('public-data.json','utf8'));
assert.deepEqual(Object.keys(guides),Object.keys(snapshot.PLACES));
const ids=new Set();
for(const [id,g] of Object.entries(guides)){
  const old=snapshot.PLACES[id],pain=snapshot.PAIN[id];
  assert.equal(g.en,old.n);assert.equal(g.type,old.g);
  assert.deepEqual(g.related,old.p?[old.p]:pain?.t||['m_lowback','m_abs','m_glutes']);
  assert.deepEqual(g.refs,old.src||pain?.src||(id==='back'?['back','cback']:['flex','adult']));
  assert.deepEqual(g.moves,old.ex);
  assert(g.sections.length>=3 && g.sections.every(([title,rows])=>title&&rows.length&&rows.every(Boolean)),id);
  assert(g.related.every(k=>guides[k]) && g.refs.every(k=>sources[k][1].startsWith('https://')));
  for(const mode of ['p','m','o']) assert.equal(search(g.name,mode)[0].id,id);
  assert.equal(g.structures.length,3);assert.equal(regions[id].parts.length,3);
  for (const k of g.moves||[]){ids.add(k);assert(exercises[k]?.length===2 && equipment[k]===snapshot.EX[k][2]);assert(fs.statSync('../public/exercises/'+k+'.webp').size>0)}
}
assert.equal(ids.size,89);console.log('Data: 56 IDs and links, 89 exercises');
fs.mkdirSync('screenshots/phase4',{recursive:true});
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {spawn} from 'node:child_process';import {once} from 'node:events';import {setTimeout as wait} from 'node:timers/promises';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'bg-observe-'));
const chrome=spawn(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--user-data-dir='+dir,'--remote-debugging-port=0','--no-first-run','--no-default-browser-check','--disable-background-networking','--enable-unsafe-swiftshader','--disable-dev-shm-usage','about:blank'],{stdio:['ignore','ignore','pipe']});
let ws,session,id=0;const events=[],pending=new Map(),metrics={};
function send(method,params={},root=false){return new Promise((resolve,reject)=>{const n=++id;const tm=setTimeout(()=>{reject(Error('timeout '+method))},60000);pending.set(n,m=>{clearTimeout(tm);m.error?reject(Error(JSON.stringify(m.error))):resolve(m.result)});ws.send(JSON.stringify({id:n,method,params,sessionId:root?undefined:session}))})}
async function ev(expression){let r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value}
async function until(expr,max=10000){let end=Date.now()+max;while(Date.now()<end){if(await ev(expr))return;await wait(140)}throw Error('not ready '+expr)}
async function viewport(width,height,mobile=false){await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await send('Emulation.setTouchEmulationEnabled',{enabled:mobile,maxTouchPoints:2});await wait(200)}
async function shot(name){let r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync('screenshots/phase4/'+name+'.png',Buffer.from(r.data,'base64'))}
const save=(name,x)=>fs.writeFileSync(name+'.json',JSON.stringify(x,null,2));
try{
const endpoint=await new Promise((res,rej)=>{let t=setTimeout(()=>rej(Error('no debugging port')),15000);chrome.stderr.on('data',b=>{let m=b.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);if(m){clearTimeout(t);res(m[1])}})});
ws=new WebSocket(endpoint);await once(ws,'open');ws.onmessage=e=>{let o=JSON.parse(e.data);if(o.id){pending.get(o.id)?.(o);pending.delete(o.id)}else if(o.method==='Network.responseReceived'){let r=o.params.response;events.push([r.status,r.url.slice(0,180),r.mimeType])}else if(o.method==='Network.loadingFailed'||o.method==='Runtime.exceptionThrown'){events.push([o.method,o.params.errorText||o.params.exceptionDetails.exception?.description])}};
const {targetId}=await send('Target.createTarget',{url:'about:blank'});session=(await send('Target.attachToTarget',{targetId,flatten:true})).sessionId;
for(let c of ['Network','Runtime','Page'])await send(c+'.enable');metrics.browser=(await send('Browser.getVersion',{},true)).product;
const mouse=(type,x,y,options={})=>send('Input.dispatchMouseEvent',{type,x,y,...options});
const point=async q=>ev(`(()=>{let a=document.querySelector(${JSON.stringify(q)});a.scrollIntoView({block:'nearest',inline:'center'});let r=a.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(!a.contains(document.elementFromPoint(x,y)))throw Error('obscured '+a.outerHTML.slice(0,70));return [x,y]})()`);
async function click(q,touch=false){const [x,y]=typeof q=='string'?await point(q):q;if(touch){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}else{await mouse('mouseMoved',x,y);for(const a of ['mousePressed','mouseReleased'])await mouse(a,x,y,{button:'left',clickCount:1})}}
async function key(key,code){for(const type of ['keyDown','keyUp'])await send('Input.dispatchKeyEvent',{type,key,code:key,windowsVirtualKeyCode:code,text:type==='keyDown'&&key==='Enter'?'\r':''})}
const url='http://127.0.0.1:4179/';
await viewport(1366,768);await send('Page.navigate',{url});
await until('document.querySelector("canvas")?.dataset.ready || document.querySelector("#model-error")?.hidden===false',22000);
assert(await ev('!!document.querySelector("canvas").dataset.ready'),JSON.stringify(events));
await shot('home');
const active=id=>until(`document.querySelector('#article').dataset.id==='${id}' && !document.querySelector('#detail').inert && document.activeElement.id==='back'`);
const close=async touch=>{await click('#back',touch);await until('document.querySelector("#detail").inert')};
const opened=[];
for(const [mode,count] of [['p',15],['m',18],['o',23]]){
  await click(`[data-mode=${mode}]`);
  assert.equal(await ev('document.querySelectorAll("#chips button").length'),count);
  await wait(300);await shot('home-'+mode);
  for(const g of Object.values(guides).filter(x=>x.type===mode)){
    await click(`#chips [data-key="${g.id}"]`);await active(g.id);
    const row=await ev(`(()=>{let a=document.querySelector('#article');return [a.querySelector('h2').textContent,a.querySelectorAll('.links button').length,a.querySelectorAll('.exercise').length,a.querySelectorAll('.sources a').length,a.textContent.includes('NOT VERIFIED'),a.querySelectorAll('h3').length]})()`);
    assert.equal(row[0],g.name);assert.equal(row[1],g.related.length);assert.equal(row[2],g.moves?.length||0);assert(row[3]>=g.refs.length && !row[4] && row[5]>=4);
    if(g.moves)await until('[...document.querySelectorAll(".pose img")].every(i=>i.complete && i.naturalWidth===700)');
    if(['chest','m_biceps','o_heart'].includes(g.id)){
      await wait(520);await shot(g.id);
      if(g.id==='m_biceps'){await click('[data-filter=d]');assert(await ev(`[...document.querySelectorAll('.exercise:not([hidden])')].every(x=>x.dataset.group==='d') && document.querySelectorAll('.exercise:not([hidden])').length>0`));await shot('filter')}
    }
    opened.push(g.id);await key('Escape',27);await until('document.querySelector("#detail").inert');
  }
  console.log(mode,opened.length);
}
metrics.opened=opened;assert.equal(opened.length,56);
await click('#find');await until('document.activeElement.id==="search"');await send('Input.insertText',{text:'腰痛'});assert.equal(await ev('document.querySelector("#results button").dataset.key'),'back');await key('Enter',13);await active('back');await wait(440);
await click('.links [data-key=m_abs]');await active('m_abs');await wait(450);await close(false);
await click('#find');await send('Input.insertText',{text:'zzzzz'});await key('Enter',13);assert(await ev('document.querySelector("#status").innerText.includes("没有找到")'));await key('Escape',27);
await until('!document.querySelector("dialog[open]")');
await click('[data-mode=p]');await click('#chips [data-key=chest]');await active('chest');assert(await ev('!!document.querySelector("#article .urgent")'));metrics.canvas=await ev('document.querySelector("#article").dataset.id');await key('Escape',27);
await click('#chips [data-key=head]');await active('head');await key('Escape',27);
await click('#chips [data-key=belly]');await active('belly');await key('Escape',27);
metrics.viewports=[];
for(const [w,h] of [[1440,900],[1024,768],[768,1024],[390,844],[320,680],[375,812],[430,932],[758,482],[1920,1080]]){
 const t=w<=820;await viewport(w,h,t);await click('[data-mode=p]',t);await wait(180);await shot(w+'-home');
 const home=await ev(`(()=>{const r=document.scrollingElement,b=document.querySelector('#chips').getBoundingClientRect(),n=document.querySelector('nav').getBoundingClientRect();return [innerWidth,r.clientWidth,r.scrollWidth,n.bottom,b.top]})()`);
 console.log('view',home);assert(home[0]===w&&home[2]<=home[1]+1&&home[3]<=home[4]);
 await click('#chips [data-key=chest]',t);await active('chest');await wait(500);await shot(w+'-chest');
 assert(await ev(`document.querySelector('.urgent') && document.querySelector('#detail').scrollWidth<=document.querySelector('#detail').clientWidth+1`));
 await close(t);await click('[data-mode=o]',t);await click('#chips [data-key=o_heart]',t);await active('o_heart');await wait(440);await close(t);
 if(w===390||w===320){await click('#find',true);await until('document.activeElement.id==="search"');await send('Input.insertText',{text:'肱二头肌'});await click('#results button',true);await active('m_biceps');await wait(500);await shot(w+'-biceps');await close(t)}
 metrics.viewports.push(home);
}
const errors=events.filter(([status])=>status!==200&&status!==304);
console.log('canvas',metrics.canvas,'errors',errors);assert.equal(errors.length,0);
save('phase4-results',{...metrics,errors});
} finally {
  if(ws?.readyState===1){await send('Browser.close',{},true).catch(()=>{});ws.close()}else chrome.kill();
  if(chrome.exitCode===null)await Promise.race([once(chrome,'exit'),wait(2000)]);
  if(chrome.exitCode!==null)fs.rmSync(dir,{recursive:true,force:true,maxRetries:5});
}
