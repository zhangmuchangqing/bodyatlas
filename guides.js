import { catalog, sources, equipment } from './data/catalog.js';
import { pain } from './data/pain.js';
import { muscles, exercises } from './data/muscles.js';
import { organs } from './data/organs.js';
import { landmarks } from './data/structures.js';

const content = { ...pain, ...muscles, ...organs };
export const groups = { p: '哪里疼？', m: '肌肉', o: '器官' };
export const guides = Object.fromEntries(Object.entries(catalog).map(([id, metadata]) =>
  [id, { id, ...metadata, ...content[id], structures: landmarks[id] }]
));
export const byMode = mode => Object.values(guides).filter(g => g.type === mode);
const normalize = s => s.toLowerCase().replace(/[\s与和、&]/g, '').replaceAll('疼', '痛');
const extra = {back:'腰背 腰', upback:'肩胛之间', chest:'胸口', neck:'脖子', head:'头', shoulder:'肩膀', knee:'膝盖', belly:'肚子 肚子痛', calf:'小腿', foot:'脚 脚踝', hip:'髋部 臀部', wrist:'手腕 手', m_chest:'胸大肌', m_shins:'胫骨前肌', o_gullet:'食道'};
export function search(term, mode) {
  const q = normalize(term);
  if (!q) return [];
  const matches = [];
  for (const g of Object.values(guides)) {
    const names = [g.name, g.en, ...g.aliases, ...(extra[g.id]?.split(' ') || [])].map(normalize);
    const rank = names[0]===q ? -1 : names.includes(q) ? 0 : names.some(n=>n.includes(q)) ? 1 :
      g.structures.some(n=>normalize(n).includes(q)) ? 2 :
      g.moves?.some(id=>normalize(exercises[id][0]).includes(q)) ? 3 : 4;
    if (rank < 4) matches.push({g, score: rank*2 + Number(g.type!==mode)});
  }
  return matches.sort((a,b)=>a.score-b.score).map(m=>m.g);
}

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
export function guideButton(g) {
  const button = el('button', g.name);
  button.dataset.key = g.id;
  return button;
}
function paragraph(title, rows) {
  const section = el('section');
  section.append(el('h3', title));
  if (rows.length === 1) section.append(el('p', rows[0]));
  else {
    const list = el('ul');
    for (const text of rows) list.append(el('li', text));
    section.append(list);
  }
  return section;
}
const filterNames = { all:'全部', h:'居家', d:'哑铃', g:'健身房' };
function movements(ids) {
  const section = el('section');
  const filters = el('div', '', 'filters');
  const list = el('ul');
  const heading = el('h3', `训练动作（${ids.length}）`);
  heading.setAttribute('aria-live','polite');
  section.append(heading, filters, list);
  for (const [key,label] of Object.entries(filterNames)) {
    if (key !== 'all' && !ids.some(id=>equipment[id]===key)) continue;
    const btn = el('button',label);
    btn.dataset.filter = key;
    btn.setAttribute('aria-pressed',key==='all');
    btn.onclick = () => {
      for (const b of filters.children) b.setAttribute('aria-pressed',b===btn);
      for (const row of list.children) row.hidden = key!=='all' && row.dataset.group!==key;
      heading.textContent = `训练动作（${list.querySelectorAll('li:not([hidden])').length}）`;
    };
    filters.append(btn);
  }
  for (const id of ids) {
    const [name, cue] = exercises[id];
    const row = el('li','','exercise');
    row.dataset.group = equipment[id];
    const pose = el('div','','pose');
    const image = el('img');
    image.alt = `${name}动作示意`;
    image.onerror = () => pose.hidden = true;
    image.src = `./public/exercises/${id}.webp`;
    pose.append(image);
    const caption = el('div');
    caption.append(el('b',name),el('p',cue),el('small',filterNames[equipment[id]]));
    row.append(pose,caption);
    list.append(row);
  }
  return section;
}
function notice(level, title, text) {
  const box = el('div','',`notice ${level}`);
  box.append(el('b',title),document.createTextNode(text));
  return box;
}
function external(name,url) {
  const link = el('a', name);
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}
export function renderGuide(article,g) {
  const title = el('h2',g.name);
  title.id = 'detail-title';
  article.dataset.id = g.id;
  article.replaceChildren(title);
  const levels = {urgent:'立即联系当地急救服务',today:'今天就医',visit:'预约检查'};
  const alerts = g.alerts || [];
  for (const [level,text] of alerts) if (level==='urgent') article.append(notice(level,levels[level],text));
  article.append(el('p',g.intro,'lead'),el('p',`相关结构：${g.structures.join('、')}`,'structures'));
  for (const [index,[name,rows]] of g.sections.entries()) {
    article.append(paragraph(name,rows));
    if (g.moves && index===0) {
      article.append(movements(g.moves), paragraph('练多少合适？',[
        '每次选 2～3 个动作，先用能控制的负荷。常规力量动作可从每组 8～12 次、每个动作 2 组开始。静态动作按时间练习。',
        '一般每周练习 2 天，同一肌群两次训练之间留出休息日。按身体状况调整，不必做完全部动作。'
      ]));
    }
  }
  if (g.moves) article.append(notice('today','何时停止训练','如果出现刺痛、麻木或疼痛加重，请停止练习。症状持续时应寻求专业评估。'));
  for (const [level,text] of alerts) if (level!=='urgent') article.append(notice(level,levels[level],text));
  const links = el('div','','links');
  for (const key of g.related) links.append(guideButton(guides[key]));
  article.append(el('h3',g.type==='p'?'相关肌肉与器官':'这个部位疼吗？'),links);
  const refs = el('footer','','sources');
  refs.append(el('b','资料来源'),el('br'));
  for (const ref of g.refs) refs.append(external(...sources[ref]));
  const note = el('p');
  note.append('根据 ',external('BodyGuide','https://bodyguide.tech/'),'中文改编。');
  if (g.moves) note.append('动作图：',external('Greg Priday / Everkinetic','https://github.com/everkinetic/data'),'。');
  note.append(external('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/'));
  refs.append(note,el('p','仅供健康教育，不能替代诊断。紧急情况请立即拨打当地急救电话。'));
  article.append(refs);
}
