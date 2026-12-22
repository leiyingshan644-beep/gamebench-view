'use strict';
const {types, games, tasks, dimensions, examples} = window.taskDesign;
const $ = id => document.getElementById(id);
const entries = Object.entries(tasks);
const params = new URLSearchParams(location.search);
const add = (parent, tag, text, cls='') => {
  const item = document.createElement(tag);
  item.textContent = text;
  item.className = cls;
  parent.append(item);
  return item;
};
const icons = {
  Level: [[6,22],[29,15],[54,6]],
  Match: [[6,14],[30,14],[54,14]],
  Mission: [[6,14],[30,5],[30,23],[54,5],[54,23]],
  Skill: [[6,14],[30,14],[54,14]]
};
const lines = {Level:'M6 22H18V15H42V6H54',Match:'M6 14H54',Mission:'M6 14H18V5H54M18 14V23H54',Skill:''};
const completed = new Set();
for (const [k,label] of Object.entries(types)) {
  const button = add($('types'),'button','',k);
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 60 28"><path fill="none" d="'+lines[k]+'"/>'+
    icons[k].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.7"/>').join('')+'</svg>';
  add(button,'b',k+' · '+label);
  add(button,'span',examples[k].label);
  const n = Object.values(games).filter(g=>g.gid && g.primary===k).length;
  add(button,'small','主类 '+n+' 款 · '+entries.filter(([,t])=>t.kind===k).length+' 题');
  button.onclick = () => demo(k);
  for (const id of ['primary','kind']) $(id).add(new Option(k+' · '+label,k));
}
for (const d of [...dimensions,'不计能力分']) $('ability').add(new Option(d,d));

function demo(k) {
  const e = examples[k], tree = k==='Mission';
  for (const button of $('types').children)
    button.setAttribute('aria-pressed',button.className===k);
  $('demo').className=k;
  $('heading').textContent=e.game+' · '+e.label;
  $('intro').textContent=e.intro;
  $('rule').textContent=e.rule;
  $('reset').hidden=!tree;
  $('reset').onclick=()=>{completed.clear();demo(k)};
  $('state').textContent=tree?'解锁模拟 · 已通过 '+completed.size+' / '+e.nodes.length:'目录实例';
  $('see').onclick=()=>{clear();$('query').value=e.game;$('source').value='游戏';list()};
  const path=$('path');
  path.className='path '+(tree?'tree':k==='Skill'?'':'series');
  path.replaceChildren();
  for (const n of e.nodes) {
    const done=completed.has(n.key), locked=n.parent && !completed.has(n.parent);
    const node=add(path,'div','','node'+(done?' done':locked?' locked':''));
    const top=add(node,'div','','line');
    add(top,'b',n.key+' · '+n.ability,'mark');
    add(top,'small',n.state);
    add(node,'h3',n.title);
    add(node,'p',n.test);
    const links=add(node,'div','','links');
    if(n.id) add(links,'a','查看判据 ↗').href='evaluation.html?task='+encodeURIComponent(n.id);
    if(tree){
      const b=add(links,'button',done?'✓ 已通过':locked?'需先通过 '+n.parent:'模拟通过');
      b.dataset.key=n.key;
      b.disabled=Boolean(done||locked);
      b.onclick=()=>{
        if(n.parent&&!completed.has(n.parent)) return;
        completed.add(n.key);
        demo(k);
        ($('path').querySelector('button:enabled')||$('reset')).focus({preventScroll:true});
      };
    }
  }
  const skills=$('skills');
  skills.replaceChildren();
  if(k==='Skill'){
    add(skills,'p','按八维查看 Skill 题量 · 含未验收条目，数量不代表有效成绩。');
    for(const d of [...dimensions,'不计能力分']){
      const count=entries.filter(([,t])=>t.kind===k&&t.ability===d).length;
      const link=add(skills,'a',d+' '+count);
      link.href='#directory';
      link.onclick=()=>{clear();$('kind').value=k;$('ability').value=d;list()};
    }
    add(skills,'p','优先补充规则变化后的单步推断，以及去掉视觉提示后的声音定位。两项均为设计建议。');
  }
  updateURL(k);
}
const filters=['query','source','primary','kind','ability'];
function updateURL(k){
  const url=new URL(location.href);
  url.searchParams.set('example',k||$('demo').className);
  for(const id of filters){
    if($(id).value) url.searchParams.set(id,$(id).value);
    else url.searchParams.delete(id);
  }
  history.replaceState(null,'',url);
}
function list(){
  const query=$('query').value.toLowerCase().trim();
  const matched=entries.filter(([id,t])=>{
    const g=games[t.game];
    return (!$('source').value||g.source===$('source').value) &&
      (!$('primary').value||g.primary===$('primary').value) &&
      (!$('kind').value||t.kind===$('kind').value) &&
      (!$('ability').value||t.ability===$('ability').value) &&
      [id,t.legacy,t.game,t.title].join(' ').toLowerCase().includes(query);
  });
  $('rows').replaceChildren();
  let count=0;
  for(const [game,g] of Object.entries(games)){
    const items=matched.filter(([,t])=>t.game===game);
    if(!items.length)continue;
    count++;
    const row=add($('rows'),'tr',''), name=add(row,'td','');
    add(name,'b',game);
    add(name,'small',g.source+' · '+items.length+' 项');
    const label=add(row,'td',g.primary+' · '+types[g.primary],g.primary+' tag');
    label.dataset.name='主类型';
    const cell=add(row,'td','');
    for(const [id,t] of items){
      const group=add(cell,'div','');
      add(group,'span',t.kind+'　',t.kind+' tag');
      const a=add(group,'a',t.title);
      a.href='evaluation.html?task='+encodeURIComponent(id);
      a.title=id+' · '+t.ability+' · '+t.track;
      add(group,'small',t.ability+' · '+t.track).style.marginBottom='7px';
    }
    add(row,'td',g.plan).dataset.name='建议';
  }
  $('count').textContent=count+' 个条目 · '+matched.length+' / '+entries.length+' 项任务';
  $('empty').hidden=matched.length>0;
  updateURL();
}
function clear(){for(const id of filters)$(id).value=''}
for(const id of filters){
  $(id).value=params.get(id)||'';
  $(id).addEventListener(id==='query'?'input':'change',list);
}
$('clear').onclick=()=>{clear();list()};
demo(Object.hasOwn(types,params.get('example'))?params.get('example'):'Level');
list();
