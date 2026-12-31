import { guides, groups, byMode, search, guideButton, renderGuide } from './guides.js';

const $ = selector => document.querySelector(selector);
const chips = $('#chips'), detail = $('#detail'), lookup = $('#lookup'), input = $('#search');
const canvas = $('#body-canvas');
const prompts = { p:'哪里不舒服？点一下疼痛部位。', m:'想练哪里？选择一组肌肉。', o:'选择一个器官，了解它的作用。' };
const tabs = [...document.querySelectorAll('[data-mode]')];
const state = { mode:'p', selected:null, side:'l' };
let model, origin;

function changeMode(mode) {
  state.mode = mode;
  document.body.className = `mode-${mode}`;
  for (const tab of tabs) tab.setAttribute('aria-pressed',tab.dataset.mode===mode);
  $('#prompt').textContent = prompts[mode];
  chips.replaceChildren(...byMode(mode).map(guideButton));
  chips.scrollLeft = 0;
  model?.update(state);
}
function select(id,side='l',trigger=canvas) {
  const g = guides[id];
  if (!g) return;
  if (!state.selected) origin = trigger;
  state.selected = id;
  state.side = side;
  if (g.type !== state.mode) changeMode(g.type);
  else model?.update(state);
  renderGuide($('#article'),g);
  $('#category').textContent = g.type==='p'?'疼痛指南':groups[g.type]+'指南';
  document.title = `${g.name}｜身体指南`;
  document.body.classList.add('reading');
  detail.inert = false;
  detail.classList.add('open');
  detail.scrollTop = 0;
  $('#back').focus({preventScroll:true});
}
function home() {
  if (!state.selected) return;
  state.selected = null;
  detail.classList.remove('open');
  detail.inert = true;
  $('#article').replaceChildren();
  $('#article').removeAttribute('data-id');
  document.body.classList.remove('reading');
  document.title = '身体指南｜了解你的身体';
  model?.update(state);
  const target = origin?.isConnected ? origin : chips.firstElementChild;
  target.focus({preventScroll:true});
  if (chips.contains(target)) target.scrollIntoView({block:'nearest',inline:'nearest'});
}
for (const tab of tabs) tab.onclick = () => changeMode(tab.dataset.mode);
for (const area of [chips,$('#article'),$('#results')]) {
  area.addEventListener('click',e=>{
    const button = e.target.closest('[data-key]');
    if (!button) return;
    if (lookup.open) lookup.close();
    select(button.dataset.key,'l', area===chips?button:$('#find'));
  });
}
$('#back').onclick = home;
$('#about-btn').onclick = () => $('#about').showModal();
for (const btn of document.querySelectorAll('.dismiss')) btn.onclick=()=>btn.closest('dialog').close();
document.addEventListener('keydown',e=>{
  if (e.key!=='Escape' || e.isComposing) return;
  const modal=document.querySelector('dialog[open]');
  if(modal){e.preventDefault();modal.close()}
  else home();
});
function results() {
  const hits = search(input.value,state.mode);
  const buttons = hits.map(g=>{
    const b = guideButton(g);
    const label = document.createElement('small');
    label.textContent = g.type==='p'?'疼痛':groups[g.type];
    b.append(label);
    return b;
  });
  $('#results').replaceChildren(...buttons);
  $('#results').scrollTop = 0;
  $('#status').textContent = !input.value.trim()?'输入身体部位、肌肉、器官或动作名称。':
    hits.length?`找到 ${hits.length} 条指南`:'没有找到匹配的指南。请试试“腰痛”或“心脏”。';
  return hits;
}
$('#find').onclick = () => {input.value=''; results();lookup.showModal();input.focus()};
input.oninput = results;
$('#search-form').onsubmit = e => {
  e.preventDefault();
  const hits = results();
  if (!hits.length) {input.focus();return}
  lookup.close();
  select(hits[0].id,'l',$('#find'));
};
$('#counts').textContent = `${byMode('m').length} 组肌肉，${byMode('o').length} 个器官与系统，${byMode('p').length} 种疼痛。免费阅读。`;
changeMode('p');

// The text guide remains usable even when WebGL or the model is unavailable.
$('#retry').onclick = () => location.reload();
try {
  const { createAtlas } = await import('./anatomy.js');
  model = await createAtlas(canvas, guides, select);
  model.update(state);
  canvas.dataset.ready = 'true';
} catch (error) {
  console.warn('无法显示三维人体',error);
  $('#model-error').hidden = false;
  canvas.hidden = true;
} finally {
  $('#model-loading').hidden = true;
}
