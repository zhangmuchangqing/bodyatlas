// The homepage only delegates to the existing atlas controls. It does not own model state.
import {search, groups} from '../guides.js';
const $=q=>document.querySelector(q);
const frame=$('#atlas-frame');
const menu=$('#ba-nav');
const toggle=$('#ba-toggle');
const lookup=$('#ba-lookup');
const input=$('#ba-query');
const status=$('#ba-status');
const results=$('#ba-results');
let request=0;

function setMenu(open) {
  menu.classList.toggle('is-open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'关闭导航':'打开导航');
}
toggle.onclick=()=>{
  const open=!menu.classList.contains('is-open');
  setMenu(open);
  if(open) (menu.querySelector('[aria-current]')||menu.querySelector('a')).focus();
};
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape'||event.isComposing)return;
  if(lookup.open){event.preventDefault();lookup.close()}
  else if(menu.classList.contains('is-open')){setMenu(false);toggle.focus()}
});
document.addEventListener('click',e=>{
  if(!menu.classList.contains('is-open')||toggle.contains(e.target))return;
  const focusedInMenu=menu.contains(document.activeElement);
  setMenu(false);
  if(focusedInMenu&&document.activeElement===document.body)toggle.focus({preventScroll:true});
});
menu.addEventListener('focusout',e=>{if(e.relatedTarget&&!menu.contains(e.relatedTarget)&&!$('.ba-tools').contains(e.relatedTarget))setMenu(false)});
const narrow=matchMedia('(max-width:960px)');
narrow.onchange=()=>setMenu(false);
function mark() {
  const hash=location.hash || '#home';
  for(const a of menu.querySelectorAll('a')) {
    if(a.hash===hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
  }
}
addEventListener('hashchange',mark);mark();

async function go(mode,id,about=false) {
  const ticket=++request;
  $('#ba-error').hidden=true;
  if(location.hash!=='#atlas')location.hash='atlas';
  // A deliberate visit must not depend on the browser's lazy-loading threshold.
  frame.loading='eager';
  frame.scrollIntoView({block:'start'});
  frame.focus({preventScroll:true});
  if (!frame.contentDocument?.querySelector('#chips button')) await new Promise(resolve=>{
    let probe;
    const stop=()=>{clearInterval(probe);clearTimeout(deadline);resolve()};
    const deadline=setTimeout(stop,10000);
    probe=setInterval(()=>{
      if(ticket!==request||frame.contentDocument?.querySelector('#chips button'))stop();
    },80);
  });
  if(ticket!==request)return;
  const doc=frame.contentDocument;
  if(!doc?.querySelector('#chips button')){$('#ba-error').hidden=false;return}
  if (about){doc.querySelector('#about-btn').click();return}
  if (!doc.querySelector('#detail').inert)doc.querySelector('#back').click();
  if(mode)doc.querySelector(`[data-mode="${mode}"]`).click();
  if(id)doc.querySelector(`#chips [data-key="${id}"]`).click();
  else doc.querySelector('[data-mode][aria-pressed=true]').focus({preventScroll:true});
}
function showGuide(id){go(id.startsWith('m_')?'m':id.startsWith('o_')?'o':'p',id)}
for(const link of document.querySelectorAll('a[href="#atlas"]')){
  link.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    if(link.dataset.guide)showGuide(link.dataset.guide);else go(link.dataset.category);
  });
}
$('[data-open="about"]').onclick=()=>go(null,null,true);
function updateResults() {
  const mode=frame.contentDocument?.querySelector('[data-mode][aria-pressed=true]')?.dataset.mode || 'p';
  const hits=search(input.value,mode);
  results.replaceChildren();
  for(const guide of hits){
    const button=document.createElement('button');
    const label=document.createElement('small');
    label.textContent=guide.type==='p'?'疼痛指南':groups[guide.type];
    const title=document.createElement('b');title.textContent=guide.name;
    const abstract=document.createElement('span');abstract.textContent=guide.intro;
    button.append(label,title,abstract);
    button.onclick=()=>{lookup.close();showGuide(guide.id)};
    results.append(button);
  }
  results.scrollTop=0;
  status.textContent=!input.value.trim()?'可搜索部位、肌肉、器官与训练动作。':hits.length?`找到 ${hits.length} 条相关指南`:'未找到相关指南，请尝试「腰痛」或「深蹲」。';
  return hits;
}
$('[data-open="lookup"]').onclick=()=>{input.value='';updateResults();lookup.showModal();input.focus()};
$('.ba-dismiss').onclick=()=>lookup.close();
input.oninput=updateResults;
const searchForm=lookup.querySelector('form');
// Finish the input's keystroke before moving focus into the iframe.
// Otherwise Enter delivery can also activate the new detail's Back button.
let enterPending=false;
input.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||e.keyCode===229)return;
  e.preventDefault();
  enterPending=true;
});
input.addEventListener('keyup',e=>{
  if(e.key!=='Enter'||!enterPending)return;
  enterPending=false;
  if(e.isComposing)return;
  e.preventDefault();
  requestAnimationFrame(()=>{if(lookup.open&&document.activeElement===input)searchForm.requestSubmit()});
});
input.addEventListener('blur',()=>{enterPending=false});
searchForm.onsubmit=e=>{
  e.preventDefault();const [first]=updateResults();
  if(first){lookup.close();showGuide(first.id)}else input.focus();
};
