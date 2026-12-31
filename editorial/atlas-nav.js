// Additional controls outside the protected atlas. Selection stays with app.js.
const index = document.querySelector('.ba-atlas-index');
const expand = document.querySelector('#ba-all');
const chips = document.querySelector('#chips');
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
document.addEventListener('keydown',event=>{
  if(event.key==='Escape' && index.classList.contains('ba-expanded')) {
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
if (window.parent!==window) {
  document.querySelector('.ba-home').addEventListener('click',event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey) return;
    event.preventDefault();
    window.parent.location.hash='home';
  });
  document.querySelector('.ba-atlas-jump a').onclick=event=>{
    event.preventDefault();window.parent.location.hash='explore';
  };
}
