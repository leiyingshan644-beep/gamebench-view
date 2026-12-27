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

// Compose the new A cards with the untouched B rows. RC3 experiments keep their old IDs.
async function groupA(data) {
  const res=await fetch('rc4-A.json?v=rc4r1');
  if(!res.ok)throw Error('A 组题卡不可用');
  const plan=await res.json();
  const {classes,split}=data;
  const byID=new Map(plan.tasks.map(t=>[t.id,t]));
  if(plan.version!=='A-RC4'||byID.size!==170||plan.tasks.length!==170)throw Error('RC4 manifest');
  const b=data.rows.filter(r=>r.owner==='B');
  const rows=[];
  const legacy=new Set(b.map(t=>t.id));
  for(const c of Object.values(classes)){
    c.games=c.games.filter(g=>Object.keys(g.nodes).some(k=>legacy.has(k)));
  }
  const games=new Map();
  for(const t of plan.tasks){
    if(split.ability[t.game]!==t.dimension||!split.axes.A.includes(t.dimension)||legacy.has(t.id))throw Error(t.id);
    if(!games.has(t.game)){
      const g={game:t.game,kind:t.type,primary:t.type,source:'游戏',nodes:{},groups:[]};
      games.set(t.game,g);
      classes[t.type].games.push(g);
    }
    const g=games.get(t.game);
    if(g.kind!==t.type||t.parent&&!g.nodes[t.parent])throw Error('题型或前置冲突 '+t.id);
    const mode=t.type==='Mission'?'paths':t.type==='Level'?'sequence':'parallel';
    const label=t.type==='Mission'?(t.parent?'完成「'+g.nodes[t.parent].title+'」后':'起点'):
      t.game==='GCompris'?t.name.split(' · ')[0]:t.game==='Aim Trainer 3D'?t.params.tier:
      t.type==='Level'?'原生关卡':t.type==='Match'?'独立对局':'独立专项';
    let group=g.groups.find(s=>s.label===label);
    if(!group){group={label,mode,ids:[]};g.groups.push(group)}
    group.ids.push(t.id);
    const node={title:t.name,ability:t.dimension,owner:'A',place:'主表候选',track:'A 组候选',requires:t.parent?[t.parent]:[],
      steps:t.parent?[t.parent,t.id]:[t.id],goal:t.goal,evidence:t.rule,method:t.type+' · '+t.dimension,
      note:t.status,rules:t.controls,card_sha256:t.card_sha256,rc4:t};
    g.nodes[t.id]=node;
    rows.push({...node,id:t.id,game:t.game,kind:t.type,source:'游戏'});
    data.reviews[t.id]={rc4:t,status:'未盲测',changed:true,rules:{
      游戏介绍:t.game+' · '+t.type,观测与图例:t.start,操作方式:t.controls,当前任务:t.goal,
      胜利条件:t.rule,失败与限制:t.negative,资源预算:t.budget}};
  }
  for(const c of Object.values(classes)){
    if(!c.games.some(g=>g.game===c.default))c.default=c.games[0].game;
  }
  classes.Mission.description='A 组各分支从根独立开局，同一路径内先完成父节点再继续。共享节点按各路径平均，每题只计一次。B 组沿用 RC3。';
  rows.push(...b);
  if(b.length!==82||games.size!==23||new Set(rows.map(t=>t.id)).size!==252)throw Error('分组数据异常');
  return {...data,version:'A 组 RC4 · B 组 RC3',catalog:'rc4',plan,rows,games:new Set(rows.map(t=>t.game)).size,
    total:rows.length,candidates:rows.length,excluded:[],split:{...split,reasons:{}},
    codeURL:'https://github.com/leiyingshan644-beep/game-agent-benchmark/tree/'+plan.commit+'/scripts/group_a'};
}

function currentExample(t,open){
  const box=document.createElement('details');
  box.className='task-review';box.open=open;
  function add(host,tag,text,cls){
    const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;host.append(el);return el;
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
