'use strict';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
function add(container,tag,text,cls=''){
  const item=document.createElement(tag);
  item.className=cls;
  item.textContent=text;
  container.append(item);
  return item;
}
function link(container,text,href){
  const a=add(container,'a',text);
  a.href=href;
  return a;
}
function download(a,obj,name){
  if(a.href.startsWith('blob:'))URL.revokeObjectURL(a.href);
  a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
  a.download=name+'.json';
}
const v5=params.get('batch')==='v5';
const pilot=v5||params.get('batch')==='p0';
const vrChecks={
  'p0-wanxiang-pumpkin-2':'参考程序用手柄两次完整拼好南瓜，均为 32 步。已记录抓取、错放与吸附振动。',
  'p0-wanxiang-rocket-3':'参考程序用手柄两次完整拼好火箭，均为 49 步。错放、最后一片未松手均未判胜。',
  'p0-wanxiang-penguin-6':'参考程序用手柄重新抓取后排拼片，两次完整通关，每次 115 步。',
  'xr-ape-pilot-v1':'手掌接触时双手均有振动请求。完整攀登仍待复验。',
  'xr-questbox-pilot-v1':'已记录命中振动。三次命中只作诊断，待核实原生整场结算。'
};
const vrPlan='https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/f3b9f3e0ca2d0225274e1989c1e68069cb84ff63/scripts/vr_feedback/README.md';
const stageNames={local:'本地四项通过',startup:'仅启动与复位',pending:'待验收'};
function start(data){
  const classes=data.classes;
  const names={Level:'关卡',Match:'对局',Mission:'任务链',Skill:'专项技能'};
  const points={Level:[[6,22],[29,15],[54,6]],Match:[[6,14],[30,14],[54,14]],
    Mission:[[6,14],[30,5],[30,23],[54,5],[54,23]],Skill:[[6,14],[30,14],[54,14]]};
  const lines={Level:'M6 22H18V15H42V6H54',Match:'M6 14H54',Mission:'M6 14H18V5H54M18 14V23H54',Skill:''};
  const games=Object.values(classes).flatMap(c=>c.games);
  const total=g=>Object.keys(g.nodes).length;
  const groups=Object.keys(classes);
  if(pilot){
    document.body.classList.add(v5?'review':'pilot');
    document.querySelector('footer').hidden=true;
    document.querySelector('.task-views [aria-current]').removeAttribute('aria-current');
    $(v5?'rc':'pilot').setAttribute('aria-current','page');
    const count=games.reduce((n,g)=>n+total(g),0);
    $('batch').hidden=false;
    $('batch').textContent='P0 试验 · '+games.length+' 款游戏 / '+count+' 个配置，含旧任务改版。独立验收，不计入原版 179 题或实验得分。';
    document.querySelector('.task-views a').textContent='原版结构图';
    document.querySelector('.task-views a:nth-child(2)').textContent='原版逐题表';
    document.title=(v5?'V5 候选':'P0 试验')+' · GameBench';
    if(v5){
      const audit=Object.values(data.counts).reduce((s,v)=>s+v,0);
      const abilities=['视觉空间','非视觉感知','语言与情境','学习与记忆','推理与规划','知识应用','动作控制','响应速度'];
      const nodes=games.flatMap(g=>Object.values(g.nodes));
      const band=$('batch');
      const check=data.preflight, stages=check.stages;
      if(Object.keys(check.status).length!==count ||
        games.some(g=>Object.keys(g.nodes).some(id=>!stageNames[check.status[id]])))
        throw Error('任务与验收表不匹配');
      band.textContent='V5 RC1 · 已审查 '+audit+' 项，候选 '+count+' 题。'+
        '本地四项通过 '+stages.local+' · 仅启动与复位 '+stages.startup+' · 待验收 '+stages.pending+'。未冻结，未跑模型。 ';
      link(band,'下载逐题验收表 ↓','v5-acceptance.csv').download='v5-acceptance.csv';
      band.append('　');
      link(band,'查看 FPS 单发测试 ↗','design.html?batch=v5&example=Skill&game=ViZDoom');
      const details=add(band,'details','');
      add(details,'summary','八维分布与下一步 · 优先验证原生 VR 反馈');
      const metrics=add(details,'div','','abilities');
      for(const name of abilities){
        const n=nodes.filter(r=>r.ability===name).length;
        add(metrics,'span',name+'  '+(n||'未测'));
      }
      const vr=add(details,'p','非视觉感知待验证。已在 4 款 WebXR 游戏中记录原作发出的手柄振动。万象归形已有 3 关经参考程序复验，使用了内部几何信息。接下来验证 Ape Climb VR 的完整攀登。保留双眼画面，对比有无振动和手柄位姿时的通关表现。');
      link(vr,' 查看企鹅六片复验 ↗','design.html?batch=v5&task=p0-wanxiang-penguin-6');
      add(details,'p','P0 已建库。P1 正核对 VR 反馈和逐题判分。P2 补任务链及薄弱能力。P3 由 AMP1 与 Qwen3.8 Flash 试跑。P4 独立复核后冻结。');
      add(details,'p',Object.entries(data.counts).map(([k,n])=>k+' '+n).join('　')+'。只统计候选归属。FPS 测动作控制，虚拟时间不计模型响应速度。');
      add(details,'p','本地四项包括正确操作、错误操作、差一步和重开复现。参考操作已通过统一入口，不能当作模型成绩。任务卡与判据是否一致、前置任务能否被跳过仍待复核。');
      add(details,'p',check.version+' · 代码 '+check.commit.slice(0,10)+' · 题包 '+check.suite_sha256.slice(0,12));
      link(details,'下载 VR 复验记录 ↓','v5-vr-checks.csv').download='v5-vr-checks.csv';
      details.append('　');
      link(details,'查看 V5 计划与原生判据 ↗',vrPlan);
      details.append('　');
      link(details,'下载全部 '+audit+' 项审查表 ↓','v5-review.csv').download='v5-review.csv';
    }
  }
  let selected,task,proposal=false;
  const completed=new Set();
  const buttons={};

  for(const k of groups){
    const c=classes[k],b=buttons[k]=add($('types'),'button','',k);
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 60 28"><path fill="none" d="'+lines[k]+'"/>'+
      points[k].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.7"/>').join('')+'</svg>';
    add(b,'b',k+' · '+names[k]);
    const n=c.games.filter(g=>g.source==='游戏').length;
    add(b,'small',n+' 款游戏'+(c.games.length>n?' + '+(c.games.length-n)+' 仿真':'')+' · '+c.games.reduce((s,g)=>s+total(g),0)+' 题');
    b.onclick=()=>{ $('search').value=''; choose(c.games.find(g=>g.game===c.default)) };
  }
  function sync(){
    const p=new URLSearchParams({example:selected.kind,game:selected.game});
    if(pilot)p.set('batch',v5?'v5':'p0');
    if(proposal)p.set('view','demo');
    else p.set('task',task);
    history.replaceState(null,'','?'+p);
  }
  function list(){
    const q=$('search').value.trim().toLowerCase();
    const items=$('items'),mobile=$('mobile');
    items.replaceChildren();mobile.replaceChildren();
    const matches=[];
    for(const g of q?games:classes[selected.kind].games){
      const id=Object.keys(g.nodes).find(i=>[i,g.nodes[i].title].join(' ').toLowerCase().includes(q));
      if(!q||g.game.toLowerCase().includes(q)||id)matches.push({g,id:q?id:null});
    }
    const labels=new Set(matches.map(({g})=>q?g.kind:g.source));
    for(const label of labels){
      const section=matches.filter(({g})=>(q?g.kind:g.source)===label);
      add(items,'h3',label+' · '+section.length);
      const opt=add(mobile,'optgroup','');
      opt.label=label;
      for(const {g,id} of section){
        const b=add(items,'button',g.game);
        add(b,'small',total(g));
        b.setAttribute('aria-pressed',selected===g);
        b.onclick=()=>choose(g,id);
        opt.append(new Option(g.game+' · '+total(g),games.indexOf(g),false,selected===g));
      }
    }
    mobile.disabled=!matches.length;
    mobile.onchange=()=>{
      const choice=matches.find(({g})=>g===games[Number(mobile.value)]);
      choose(choice.g,choice.id);
    };
    $('blank').hidden=Boolean(matches.length);
    $('selected').hidden=!matches.length;
    return matches;
  }
  function selectNode(id){
    task=id;
    const n=selected.nodes[id], inspect=$('inspect');
    for(const b of $('graph').querySelectorAll('[data-task]'))
      b.setAttribute('aria-pressed',b.dataset.task===id);
    inspect.replaceChildren();
    const line=add(inspect,'div','','row');
    add(line,'h3',n.title);
    add(line,'small',n.ability+' · '+n.track+(v5?' · dev1 '+stageNames[data.preflight.status[id]]:''));
    add(inspect,'p',n.goal);
    add(inspect,'p','判据 · '+n.evidence);
    if(v5 && Object.hasOwn(vrChecks,id)){
      const note=add(inspect,'p','反馈复验 · '+vrChecks[id]+' 仅作工程检查，未计入非视觉感知。');
      link(note,' 查看依据 ↗',vrPlan);
    }
    if(pilot&&n.rules)add(inspect,'p','操作 · '+n.rules);
    if(n.note)add(inspect,'p',n.note,'warn');
    const links=add(inspect,'div','','links');
    if(pilot){
      if(v5&&n.origin==='V4')link(links,'核对原版判据 ↗','evaluation.html?task='+encodeURIComponent(id));
      if(v5&&n.origin==='P0')link(links,'核对试验配置 ↗','design.html?batch=p0&task='+encodeURIComponent(id));
      for(const parent of n.requires){
        add(links,'button','前置 · '+selected.nodes[parent].title).onclick=()=>selectNode(parent);
      }
    }else link(links,'查看判分与实验 ↗','evaluation.html?task='+encodeURIComponent(id));
    add(links,'code',id);
    sync();
  }
  function draw(){
    const graph=$('graph');
    graph.className=''; graph.replaceChildren();
    if(pilot&&Object.values(selected.nodes).some(n=>n.requires.length))graph.className='fork';
    for(const group of selected.groups){
      const box=add(graph,'div','','group'+(group.ids.length>12?' dense':''));
      const ordered=['sequence','tiers'].includes(group.mode);
      const paths=group.mode==='paths';
      add(box,'h3',group.label+' · '+group.ids.length+' 题');
      const grid=add(box,'div','',paths?'paths':'grid');
      group.ids.forEach((id,index)=>{
        const n=selected.nodes[id];
        const b=add(grid,'button','',paths?'path':'tile');
        b.dataset.task=id;
        b.title=n.title+' · '+n.ability;
        if(paths){
          add(b,'b',n.title);
          n.steps.forEach((text,i)=>{
            if(i)add(b,'i','→');
            add(b,'span',text);
          });
        }else{
          const num=String(index+1).padStart(2,'0');
          if(ordered)add(b,'em',num);
          add(b,'span',n.title.replace(/^Easy \d+ · /,''));
          if(ordered&&index<group.ids.length-1)add(b,'span','→','next');
        }
        b.onclick=()=>{
          selectNode(id);
          if(innerWidth<=820 && $('inspect').getBoundingClientRect().top>innerHeight-90)
            $('inspect').scrollIntoView({block:'center'});
        };
      });
    }
    selectNode(task);
  }
  function tree(){
    const graph=$('graph');
    graph.className='tree';graph.replaceChildren();
    for(const n of selected.proposal.nodes){
      const done=completed.has(n.key),locked=Boolean(n.parent&&!completed.has(n.parent));
      const node=add(graph,'div','','branch'+(done?' done':locked?' locked':''));
      add(node,'small',n.key+' · '+n.ability+' · '+n.state);
      add(node,'h3',n.title);
      add(node,'p',n.test);
      const b=add(node,'button',done?'✓ 已通过':locked?'需先通过 '+n.parent:'模拟通过');
      b.disabled=locked||done;
      b.dataset.key=n.key;
      b.onclick=()=>{
        if(n.parent&&!completed.has(n.parent))return;
        completed.add(n.key); tree();
        (graph.querySelector('button:enabled')||$('reset')).focus({preventScroll:true});
      };
    }
    const inspect=$('inspect');
    inspect.replaceChildren();
    add(inspect,'b','模拟通过 '+completed.size+' / '+selected.proposal.nodes.length);
    add(inspect,'p','两个分支从相同的父状态开始。已有两题独立运行，另外三题及跨题解锁均为提案，不写入实验。');
    sync();
  }
  function choose(g,id,showDemo=false){
    const changed=selected!==g;
    selected=g;
    proposal=Boolean(g.proposal&&showDemo);
    task=Object.hasOwn(g.nodes,id)?id:g.groups[0].ids[0];
    if(changed)completed.clear();
    const c=classes[g.kind];
    document.querySelector('.workspace').className='workspace '+g.kind;
    for(const k of groups)buttons[k].setAttribute('aria-pressed',k===g.kind);
    list();
    const active=$('items').querySelector('[aria-pressed=true]');
    if(active){
      const y=active.getBoundingClientRect().top-$('items').getBoundingClientRect().top;
      if(y<0||y+active.offsetHeight>$('items').clientHeight)$('items').scrollTop+=y-60;
    }
    $('name').textContent=g.game;
    $('meta').textContent=g.source+' · '+g.kind+' · '+total(g)+' 题'+(g.primary!==g.kind?'　开发主类 '+g.primary:'');
    $('rule').textContent=c.label+' · '+c.description;
    $('fields').textContent='本类关注'+c.fields+'。groups 定义分组与顺序，nodes 按任务 ID 存放目标、能力和判据。requires 为空表示可独立运行。steps 是题内阶段，proposal 仅供演示。';
    const planned=$('planned');
    planned.replaceChildren();
    const missing=games.filter(o=>o.source==='游戏'&&o.primary===g.kind&&
      !c.games.some(v=>v.game===o.game));
    if(missing.length){
      add(planned,'p','以下游戏计划开发 '+g.kind+'，点击查看现有题型。');
      const links=add(planned,'div','','links');
      for(const o of missing)link(links,o.game+' · '+o.kind,'design.html?example='+o.kind+'&game='+encodeURIComponent(o.game));
    }
    $('all').textContent='下载 '+g.kind+' 全类 JSON ↓';
    download($('all'),{version:data.version,catalog:data.catalog,kind:g.kind,...c},g.kind);
    const record={version:data.version,catalog:data.catalog,...g};
    $('code').textContent=JSON.stringify(record,null,2);
    $('code').scrollTop=0;
    download($('save'),record,g.kind+'-'+g.game);
    const picker=$('picker');
    picker.replaceChildren();
    if(g.proposal){
      add(picker,'span',proposal?'设计演示 · 不计入题库':'现有题目各自从开局开始');
      if(proposal){
        const reset=add(picker,'button','重置演示');
        reset.id='reset';reset.onclick=()=>{completed.clear();tree()};
      }
      add(picker,'button',proposal?'返回现有题目':'模拟分支解锁 →').onclick=()=>choose(g,task,!proposal);
    }
    if(proposal)tree();else draw();
    const other=$('other');
    other.replaceChildren();
    const more=games.filter(o=>o.game===g.game&&o!==g);
    if(v5){
      link(other,'下载候选目录 ↓','v5-structures.json').download='v5-structures.json';
      link(other,'下载逐项审查表 ↓','v5-review.csv').download='v5-review.csv';
    }else if(pilot)link(other,'下载试验目录 ↓','p0-structures.json').download='p0-structures.json';
    else link(other,'该游戏逐题表 ↗','evaluation.html?game='+encodeURIComponent(g.game));
    if(more.length)add(other,'span','其他题型');
    for(const o of more)add(other,'button',o.kind+' · '+total(o)+' 题').onclick=()=>{$('search').value='';choose(o)};
  }
  $('json').onclick=()=>{
    $('raw').hidden=!$('raw').hidden;
    $('json').setAttribute('aria-expanded',!$('raw').hidden);
    $('json').textContent=$('raw').hidden?'查看 JSON':'收起 JSON';
  };
  $('search').oninput=()=>{
    const matches=list();
    if(!matches.length)return;
    const {g,id}=matches[0];
    if($('search').value.trim())choose(g,id);
    else choose(selected,task);
  };
  $('clear').onclick=()=>{$('search').value='';choose(selected,task);$('search').focus()};
  const kind=[params.get('kind'),params.get('example'),params.get('primary')].find(k=>groups.includes(k))||'Level';
  const q=params.get('query')||'';
  const id=params.get('task')||q;
  const name=params.get('game')||q;
  const c=classes[kind];
  const g=games.find(g=>Object.hasOwn(g.nodes,id))||c.games.find(g=>g.game===name)||
    games.find(g=>g.game===name)||c.games.find(g=>g.game===c.default);
  $('loading').hidden=true;
  document.querySelector('.workspace').hidden=false;
  choose(g,id,params.get('view')==='demo');
}
fetch(v5?'v5-structures.json':pilot?'p0-structures.json':'task-structures.json').then(r=>{
  if(!r.ok)throw Error(r.status);
  return r.json();
}).then(async data=>{
  if(v5){
    const r=await fetch('v5-checks.json');
    if(!r.ok)throw Error(r.status);
    data.preflight=await r.json();
  }
  start(data);
}).catch(error=>{
  $('loading').hidden=false;
  $('loading').textContent='未能加载结构，刷新后重试。';
  link($('loading'),'打开逐题表 →','evaluation.html');
  console.error(error);
});
