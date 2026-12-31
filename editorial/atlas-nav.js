// Additional controls outside the protected atlas. Selection stays with app.js.
const index = document.querySelector('.ba-atlas-index');
const expand = document.querySelector('#ba-all');
const chips = document.querySelector('#chips');
const labels = {p:'疼痛部位索引',m:'肌肉系统索引',o:'器官系统索引'};
const selectedMode = () => document.querySelector('[data-mode][aria-pressed=true]').dataset.mode;

function toggle(on) {
  index.classList.toggle('ba-expanded',on);
  expand.setAttribute('aria-expanded',String(on));
  expand.textContent = on ? '收起列表' : '全部部位';
  if(on) {
    chips.scrollTop=0;
    chips.querySelector('button')?.focus({preventScroll:true});
  }
}
expand.onclick=()=>toggle(!index.classList.contains('ba-expanded'));
matchMedia('(max-width:820px)').addEventListener('change',()=>toggle(false));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && !event.defaultPrevented && !event.isComposing && index.classList.contains('ba-expanded')) {
    toggle(false);
    expand.focus({preventScroll:true});
  }
});
chips.addEventListener('click', event=>{
  const choice=event.target.closest('button');
  if(!choice)return;
  for(const btn of chips.children) btn.removeAttribute('aria-current');
  choice.setAttribute('aria-current','true');
  toggle(false);
});
document.querySelector('.mode-tabs').addEventListener('click',()=>toggle(false));
const prompt=document.querySelector('#prompt');
function updateLabel(){
  prompt.textContent=labels[selectedMode()];
}
new MutationObserver(updateLabel).observe(chips,{childList:true});
updateLabel();

if (window.parent!==window) {
  for (const link of document.querySelectorAll('.ba-home,.ba-atlas-jump a')) {
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey) return;
      const target=parent.document.getElementById(link.hash.slice(1));
      if(!target)return;
      event.preventDefault();
      if(parent.location.hash!==link.hash)parent.location.hash=link.hash;
      target.scrollIntoView({block:'start'});
      (target.querySelector('a,button,[tabindex]')||target).focus({preventScroll:true});
    });
  }
}
