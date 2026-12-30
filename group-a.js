'use strict';
// A-clock-switch 640b3a5. Keep the frozen task cards separate from runner settings.
function groupAClock(game){
  const step={
    '2048':'棋盘按合法输入更新','汉诺塔':'棋盘按合法输入更新',
    '关灯谜题':'棋盘按合法输入更新','扫雷':'棋盘按合法输入更新',
    '密室逃脱':'每个有效 XR 输入推进 100 毫秒','韦诺之战':'按游戏回合推进',
    'shapez Demo':'提交布局与生产秒数后推进','Mindustry':'提交布局后按波次结算'
  };
  return Object.hasOwn(step,game)?'输入驱动 · '+step[game]+'。实时模式也不会自动操作。':
    '实时驱动 · 主表推理期间按游戏原生规则运行。';
}

// Review assignments never determine experiment inclusion or scoring.
async function unifiedCatalog(data) {
  const [plan,archive]=await Promise.all(['catalog.json?v=1230','rc4-A.json?v=rc4r1'].map(async url=>{
    const r=await fetch(url);if(!r.ok)throw Error('Missing catalog');return r.json();
  }));
  const {classes,split}=data;
  const previous=new Map(archive.tasks.map(t=>[t.id,t]));
  const bound=new Set(Object.values(plan.paths).flat());
  if(plan.version!=='GB-20261230'||bound.size!==plan.bound||plan.tasks.length!==289)throw Error('Catalog mismatch');
  for(const c of Object.values(classes))c.games=[];
  split.ability={};
  const rows=[];
  const games=new Map();
  for(const t of plan.tasks){
    if(t.bound!==bound.has(t.id))throw Error(t.id);
    if(t.bound){
      const old=previous.get(t.id);
      if(old?.card_sha256!==t.card_sha256)throw Error('Historical ID drift '+t.id);
      t.verified=old.verified;t.example=old.example;
    }else{
      data.platforms[t.game]=[t.id.slice(7,-3),t.platform];
      t.start='审查设计 · 尚未绑定统一运行包';
      t.controls='具体输入及观测权限待运行验收。';
      t.budget='拟沿用统一上限，内部时限待核验。';
      t.negative=t.review;
      t.evidence='审查条目 '+t.source_ref;
    }
    split.ability[t.game]=t.dimension;
    const owner=Object.keys(split.axes).find(k=>split.axes[k].includes(t.dimension));
    if(!games.has(t.game)){
      const g={game:t.game,kind:t.type,primary:t.type,source:'游戏',nodes:{},groups:[]};
      games.set(t.game,g);
      classes[t.type].games.push(g);
    }
    const g=games.get(t.game);
    if(g.kind!==t.type||t.parent&&!g.nodes[t.parent])throw Error('题型或前置冲突 '+t.id);
    const mode=t.type==='Mission'&&!t.bound?'parallel':t.type==='Mission'?'paths':t.type==='Level'?'sequence':'parallel';
    const label=t.type==='Mission'&&!t.bound?'独立地图 · 题内按序计分':t.type==='Mission'?(t.parent?'完成「'+g.nodes[t.parent].title+'」后':'起点'):
      t.game==='GCompris'?t.name.split(' · ')[0]:t.game==='Aim Trainer 3D'?t.params.tier:
      t.type==='Level'?'关卡':t.type==='Match'?'独立对局':'独立专项';
    let group=g.groups.find(s=>s.label===label);
    if(!group){group={label,mode,ids:[]};g.groups.push(group)}
    group.ids.push(t.id);
    const node={title:t.name,ability:t.dimension,owner,place:t.bound?'已有执行路径':t.stage,track:t.type,requires:t.parent?[t.parent]:[],
      steps:t.parent?[t.parent,t.id]:[t.id],goal:t.goal,evidence:t.rule,method:t.type+' · '+t.dimension,
      note:t.status,rules:t.controls,card_sha256:t.card_sha256,rc4:t};
    g.nodes[t.id]=node;
    rows.push({...node,id:t.id,game:t.game,kind:t.type,source:'游戏'});
    data.reviews[t.id]={rc4:t,status:t.bound?'未录入本版成绩':'待验收',changed:true,rules:{
      游戏介绍:t.game+' · '+t.type,观测与图例:t.start,操作方式:t.controls,当前任务:t.goal,
      胜利条件:t.rule,失败与限制:t.negative,资源预算:t.budget}};
  }
  for(const c of Object.values(classes)){
    if(!c.games.some(g=>g.game===c.default))c.default=c.games[0].game;
  }
  classes.Mission.description='分支任务从根独立开局，共享节点只计一次。独立地图的题内节点按顺序累计进度。';
  if(games.size!==plan.games||new Set(rows.map(t=>t.id)).size!==rows.length)throw Error('Identity mismatch');
  return {...data,version:'八维目录 · 2026.12.30',catalog:'unified',plan,rows,games:games.size,
    total:rows.length,candidates:plan.bound,excluded:[],split:{...split,reasons:{}},
    codeURL:'https://github.com/leiyingshan644-beep/game-agent-benchmark/tree/c58db54/scripts/group_a'};
}

function currentExample(t,open){
  const box=document.createElement('details');
  box.className='task-review';box.open=open;
  function add(host,tag,text,cls){
    const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;host.append(el);return el;
  }
  if(!t.bound){
    add(box,'summary','审查依据 · '+t.stage);
    const body=add(box,'div','','review-body');
    add(body,'p',t.source_ref+' · '+t.rule);
    add(body,'p','复核重点　'+t.review);
    add(body,'p','目录编号仅用于追踪设计，未计入实验。','review-meta');
    add(body,'a','查看审查原文 ↗').href='review-details.html#'+t.id;
    return box;
  }
  add(box,'summary','核对任务 · 证据、反例与计分');
  const body=add(box,'div','','review-body');
  for(const [k,v] of [['开局',t.start],['判分证据',t.evidence],['反例',t.negative],
     ['工程正例',t.example],['前置任务',t.parent],['单题得分',t.formula],['资源预算',t.budget],['工程进度',t.status]]){
    if(!v)continue;
    const row=add(body,'p','');add(row,'strong',k+'　');add(row,'span',v);
  }
  const clock=add(body,'p','','review-meta');
  add(clock,'strong','环境时钟　');
  add(clock,'span',groupAClock(t.game)+' 推理暂停仅用于独立对照。');
  add(clock,'a',' 时钟验收与计分 ↗').href='design.html#score';
  add(body,'p','以上为默认主表规则。工程检查与模型通关分开记录。','review-meta');
  return box;
}
