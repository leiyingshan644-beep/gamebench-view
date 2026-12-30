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
let latest=rc2.latest;
const legacyLink='evaluation.html?batch=v4&';
const stageNames={local:'本地四项通过',startup:'仅启动与复位',pending:'待验收'};
function coverageTable(pane,review,data,eng){
  const dims=['非视觉感知','响应速度','学习与记忆','语言与情境','知识应用','推理与规划','动作控制','视觉空间'];
  const old=Object.values(review.tasks);
  const tasks=data.games.flatMap(g=>g.tasks.map(t=>({...t,ability:g.ability.replace(/待验证$|待标定$/,'')})));
  const additions=Object.values(eng.tasks);
  const known=new Set(Object.keys(review.tasks));
  if(eng.commit!==data.commit||eng.base!==review.version||eng.eligible_for_score!==false||
     Object.keys(eng.base_cards).length!==old.length||old.length+additions.length!==eng.total||
     Object.entries(review.tasks).some(([id,t])=>eng.base_cards[id]!==t.card_sha256))throw Error('RC1 版本不匹配');
  const latest=eng.increment.map(id=>({id,...eng.tasks[id]}));
  const earlier=eng.previous_increment.map(id=>({id,...eng.tasks[id]}));
  const batches=new Set([...eng.previous_increment,...eng.increment]);
  const practice=new Set([...earlier,...latest].filter(t=>!t.accepted&&t.checks.dependency===false).map(t=>t.id));
  const sims=Object.entries(review.tasks).filter(([,r])=>r.accepted&&r.adapter==='q99-simulation').map(([id])=>id);
  if([...sims].sort().join()!==[...eng.simulations].sort().join())throw Error('仿真记录不匹配');
  for(const t of [...tasks,...data.pilots,...earlier,...latest]){
    const row=eng.tasks[t.id];
    if(known.has(t.id)||(batches.has(t.id)?!row:t.in_rc1!==false)||t.score_eligible!==false||!dims.includes(t.ability)||
      (row&&(row.ability!==t.ability||row.score_eligible!==false||t.card_sha256&&row.card_sha256!==t.card_sha256)))
      throw Error('任务不匹配');
    known.add(t.id);
  }
  if(Object.keys(eng.tasks).some(id=>!known.has(id))||tasks.length!==data.tasks||
     tasks.filter(t=>t.state==='重复通过').length!==data.verified)throw Error('增补清单不匹配');
  const prev=Object.entries(eng.tasks).filter(([id,t])=>t.accepted&&!eng.increment.includes(id)).map(([,t])=>t);
  const passed=latest.filter(t=>t.accepted);
  const dev=tasks.filter(t=>!eng.tasks[t.id]&&t.state!=='重复通过');
  const pending=old.filter(t=>!t.accepted).concat(Object.entries(eng.tasks).filter(([id,t])=>!t.accepted&&!practice.has(id)).map(([,t])=>t))
    .concat(tasks.filter(t=>!eng.tasks[t.id]&&t.state==='重复通过'));
  function totals(gamesOnly){
    const base=prev.concat(old.filter(t=>t.accepted&&(!gamesOnly||t.adapter!=='q99-simulation')));
    const rows=dims.map(name=>{
      const [n,x,d,p]=[base,passed,dev,pending].map(group=>group.filter(t=>t.ability===name).length);
      if(n+x!==((gamesOnly?eng.game_counts:eng.counts)[name]||0))throw Error('维度不匹配');
      return [name,n,x,n+x,Math.max(0,20-n-x),d,p];
    });
    const left=rows.reduce((sum,r)=>sum+r[4],0);
    const ready=rows.filter(r=>!r[4]).length;
    const count=base.length+passed.length;
    if(left!==(gamesOnly?eng.game_remaining:eng.remaining)||count!==eng.accepted-(gamesOnly?sims.length:0))throw Error('验收数量不匹配');
    return {rows,left,ready,count,base:base.length};
  }
  const modes=[totals(false),totals(true)];
  const bar=add(pane,'div','','row');
  add(bar,'h3','V5 RC2 工程预览 · 每维至少 20 题');
  const options=add(bar,'div','','count-options');
  const buttons=['含独立仿真','仅游戏'].map((label,i)=>{
    const btn=add(options,'button',label);
    btn.type='button';
    btn.onclick=()=>draw(i);
    return btn;
  });
  const intro=add(pane,'p','','coverage-intro');
  intro.setAttribute('aria-live','polite');
  const score=add(intro,'b','');
  const context=add(intro,'span','');
  const table=add(pane,'table','','coverage-grid');
  const head=add(add(table,'thead',''),'tr','');
  for(const label of ['能力','上轮','本轮','通过','还缺','开发中','待验收'])add(head,'th',label).scope='col';
  function line(section,[name,n,x,now,gap,d,p]){
    const row=add(section,'tr','');
    add(row,section.tagName==='TBODY'?'th':'td',name).scope='row';
    add(row,'td',n);
    add(row,'td',x?'+'+x:'—');
    add(row,'td',now,'gain');
    add(row,'td',gap||'达标',gap?'debt':'');
    add(row,'td',d||'—');
    add(row,'td',p||'—');
  }
  const body=add(table,'tbody','');
  const foot=add(table,'tfoot','');
  const caption=add(pane,'p','');
  function draw(mode){
    const {rows,left,ready,count,base}=modes[mode];
    buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(mode===i)));
    score.textContent=count+' 题通过 · '+ready+'/8 维达到数量门槛'+(left?' · 还缺 '+left+' 题':'');
    context.textContent='候选 '+(eng.total-(mode?sims.length:0))+' 题，参考程序验收，暂无模型分数。';
    body.replaceChildren();
    foot.replaceChildren();
    for(const fields of rows)line(body,fields);
    line(foot,['合计',base,passed.length,count,left,dev.length,pending.length]);
    caption.textContent=(mode?'已排除':'含')+'响应速度和学习记忆各 3 道独立仿真。候选中有 4 题待复验、1 题仅练习。开发中和待验收两列还包括候选外的储备题。';
  }
  draw(0);
  const docs='https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+eng.commit+'/scripts/v5/free/';
  function showItems(parent,items){
    for(const t of items){
      const item=add(parent,'div','','free-item');
      const state=t.accepted?'工程通过':practice.has(t.id)?'仅练习':'待验收';
      add(item,'small',t.game+' · '+t.kind+' · '+t.ability+' · '+state);
      add(item,'div',t.goal);
      add(item,'p','判据 · '+t.win);
      if(practice.has(t.id))add(item,'p','不听声音也能逐一试配，64 局通过 39 局。','why-held');
      link(item,'复核记录 ↗',docs+t.protocol);
      add(item,'small',t.id);
    }
  }
  add(pane,'p','本轮均来自 GCompris。同一任务族的不同关卡分别计数。非视觉感知目前只测听觉，尚无触觉、动觉或嗅觉成绩。');
  const news=add(pane,'details','','pilot-list latest-tasks');
  const families=new Map();
  for(const item of latest){
    if(!item.family)throw Error('任务缺少所属任务族');
    if(!families.has(item.family))families.set(item.family,[]);
    families.get(item.family).push(item);
  }
  add(news,'summary','本轮通过 '+passed.length+' 题 · '+families.size+' 个任务族');
  add(news,'p','听觉题遮去琴键动画或点名提示。迷宫只展示一次地图。游鱼和点数题使用评测附加时限，尚未用模型标定。');
  for(const [name,items] of families){
    const group=add(news,'details','','native-family');
    add(group,'summary',items[0].ability+' · '+name+' · '+items.length+' 题');
    showItems(group,items);
  }
  const notes=add(pane,'details','','coverage-notes');
  add(notes,'summary','哪些任务暂时没算进去？');
  add(notes,'p','GCompris 声音配对第 1 关仅供练习。Impulse Response 的 6 项还没证明依赖声音。');
  add(notes,'p','RFLEX 的 5 关还缺有效游戏帧，Lift/Shift 的 5 题只做了本地单测。Memory Land Extreme 尚未确认原生通关记录，未登记题目。');
  add(notes,'p','动作控制待验收包含 RC1 的 4 道 Neverball 和 10 张 Quaver 谱面。谱面按暂停窗口编排，不能计入实时响应。');
  link(notes,'查看 VR 手柄反馈对照 ↗',docs+'touch.md');
  const prior=add(pane,'details','','pilot-list earlier-tasks');
  add(prior,'summary','往期增补 · '+earlier.length+' 题 · 含 '+practice.size+' 题仅练习');
  showItems(prior,earlier);
  const study=add(pane,'details','','pilot-list prior-tasks');
  add(study,'summary','首轮 ViZDoom 专项 · '+data.pilots.length+' 题 · 逐题查看判据');
  add(study,'p','听声定位在 64 个开局中成功 60 次，静音 7 次，互换声道 5 次。记忆题共用地图，需限制外部记事。响应题含传输时间，750 毫秒门槛待标定。');
  for(const t of data.pilots){
    const item=add(study,'div','','free-item');
    add(item,'small',t.ability+' · '+t.id+' · '+(eng.tasks[t.id].accepted?'工程通过':'待验收'));
    add(item,'div',t.goal);
    add(item,'p',t.win);
  }
}
function freePreview(band,review){
  const ext=add(band,'details','','free-preview');
  add(ext,'summary','V5 RC2 工程预览 · 八维缺口与逐题验收');
  const pane=add(ext,'div','','free-layout');
  pane.id='coverage';
  let loaded=false;
  ext.ontoggle=async()=>{
    const url=new URL(location.href);
    if(ext.open)url.searchParams.set('extra','free');
    else if(url.searchParams.get('extra')==='free')url.searchParams.delete('extra');
    history.replaceState(null,'',url);
    if(!ext.open||loaded)return;
    loaded=true;
    pane.textContent='正在读取验收记录…';
    try{
      const [data,eng]=await Promise.all(['v5-free','v5-engineering'].map(async key=>{
        const res=await fetch(key+'.json?v=e7bf388');
        if(!res.ok)throw Error();
        return res.json();
      }));
      if(data.approved!==false||!(/^[0-9a-f]{40}$/.test(data.commit))||data.games.some(
        g=>g.met!==(g.verified>g.quota)||g.verified>g.tasks.length))throw Error();
      pane.replaceChildren();
      coverageTable(pane,review,data,eng);
      add(pane,'h3','首批免费游戏 · '+data.met+' / '+data.games.length+' 款超过原配额');
      add(pane,'p','共登记 '+data.tasks+' 项，'+data.verified+' 项重复通过。按每款游戏的原配额加一验收，合计至少 '+data.minimum+' 项。各款缺口合计 '+data.shortfall+' 项，超额不抵扣。重复通过指在原作环境或原作判分器中至少两次达到目标。单次通过和本地模拟检查单列。');

      for(const g of data.games){
        const row=add(pane,'details','','free-game');
        const heading=add(row,'summary','');
        add(heading,'b',g.game);
        add(heading,'span','复验 '+g.verified+' · 目标 ≥'+(g.quota+1)+(g.met?' ✓':''),g.met?'done':'pending');
        add(heading,'small',g.tasks.length+' 项登记 · '+g.kind+' · '+g.ability);
        add(row,'p',g.note);
        for(const t of g.tasks){
          const item=add(row,'div','','free-item');
          const status=eng.tasks[t.id]?.accepted?'工程通过':t.state==='重复通过'?'待验收':'开发中';
          add(item,'small',status+' · '+t.id+' · '+t.development);
          add(item,'div',t.goal);
          if(!t.win.startsWith(t.goal))add(item,'p','判据 · '+t.win);
          else if(t.win!==t.goal)add(item,'p',t.win.slice(t.goal.length));
        }
      }
      const refs=add(pane,'div','','links');
      link(refs,'下载 RC2 验收记录 ↓','v5-engineering.json').download='v5-engineering.json';
      link(refs,'下载免费游戏清单 ↓','v5-free.json').download='v5-free.json';
      link(refs,'复核方法与证据 ↗','https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+data.commit+'/scripts/v5/free/native_review.md');
      add(refs,'small','代码版本 '+data.commit.slice(0,8));
      if(location.hash==='#coverage'&&ext.open)pane.scrollIntoView({block:'start'});
    }catch{
      loaded=false;
      pane.textContent='暂时无法读取任务记录，请收起后重试。';
    }
  };
  if(params.get('extra')==='free'||location.hash==='#coverage')ext.open=true;
}
async function factoryPreview(band){
  const ext=add(band,'details','','factory-preview');
  add(ext,'summary','知识应用增补 · Mindustry 供弹与两个分支（未计入 166 题）');
  const pane=add(ext,'div','','factory-layout');
  let loaded=false;
  ext.ontoggle=async()=>{
    const url=new URL(location.href);
    if(ext.open)url.searchParams.set('extra','mindustry');
    else if(url.searchParams.get('extra')==='mindustry')url.searchParams.delete('extra');
    history.replaceState(null,'',url);
    if(!ext.open||loaded)return;
    loaded=true;
    pane.textContent='正在读取任务卡…';
    try {
      const response=await fetch('v5-mindustry.json');
      if(!response.ok)throw Error();
      const bundle=await response.json();
      const [first]=bundle.tasks;
      if(bundle.approved!==false||bundle.tasks.length!==3||bundle.tasks.slice(1).some(t=>t.requires[0]!==first.id)||!(/^[0-9a-f]{40}$/.test(bundle.commit)))throw Error();
      pane.replaceChildren();
      const left=add(pane,'div','');
      add(left,'small','V5 增补候选 · Mission · 原版引擎 / 自定义地图');
      for(const [i,row] of bundle.tasks.entries()){
        add(left,'h3',(i+1)+'　'+row.title);
        add(left,'p',row.card.goal);
      }
      add(left,'p','两个分支都从第一波开始，保留线路和库存。分支目标各自独立。');
      add(left,'p','14 局工程检查符合预期。两个分支分别入库 12 硅、6 石墨。尚无模型成绩。');
      link(left,'三题任务卡 ↓','v5-mindustry.json').download='v5-mindustry.json';
      left.append('　');
      link(left,'查看判据与验收记录 ↗','https://github.com/leiyingshan644-beep/game-agent-benchmark/tree/'+bundle.commit+'/scripts/v5/mindustry');
      const right=add(pane,'div','');
      const img=add(right,'img','');
      img.alt='Mindustry 工厂初始画面，左侧硅炉、下方煤钻，右侧压机与炮塔';
      img.src='mindustry-start.png';
      add(right,'small','智能体初始观测 · 按格号规划线路，启动后自动运行');
    }catch{
      loaded=false;
      pane.textContent='任务卡暂时不可用，收起后重试。';
    }
  };
  if(params.get('extra')==='mindustry')ext.open=true;
}
function start(data){
  const classes=data.classes, vrData=data.vrNative;
  const vrPlan=v5?'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+vrData.commit+'/scripts/vr_feedback/README.md':'';
  function describeProof(id){
    if(id==='xr-questbox-pilot-v1')return '有氧训练命中 3 次，两次都用了 61 个动作块。只打中 2 次不通过。未完成 480 秒整场训练。';
    if(id.startsWith('p0-escape-'))return '完成供电、解色锁、开保险箱、取钥匙、开门和离开六个阶段。两次各用 155 个动作块。只开门不算通关。';
    const proof=vrData.tasks[id];
    if(!proof)return vrData.diagnostics[id]||'';
    const [a,b]=proof.steps;
    const steps=a===b?'每次 '+a+' 步':a+' 步、'+b+' 步';
    if(proof.seconds){
      return '固定手柄路线两次完赛，'+steps+'。游戏计时 '+proof.seconds.map(v=>v.toFixed(2)).join(' / ')+' 秒。走错路线和原地等待均未通过。关闭振动及手部位姿后，固定路线仍能完赛。';
    }
    if(proof.game==='拾径'){
      const edge=proof.boundary?' 另测最后一步，抵达终点判胜，步数耗尽未抵达判负。':'';
      return '限 '+proof.limit+' 步。参考程序读取地图，沿相邻节点移动 '+proof.moves+' 步，两次均在终点判胜。手柄操作'+steps+'（含负例）。闲置、射线指空、抵达前均未通过。'+edge;
    }
    const v=proof.variation;
    const note=v?' 换布局后，照搬原路线归位 '+v.placed+' / 2 片。'+(v.reference?'按新布局操作可通关。':'新布局的参考操作待复核。'):'';
    return '参考程序读取内部几何信息，通过手柄两次完成原生拼图，'+steps+'（含负例）。错放与最后松手前均未判胜。'+note;
  }
  const names={Level:'关卡',Match:'对局',Mission:'任务链',Skill:'专项技能'};
  const points={Level:[[6,22],[29,15],[54,6]],Match:[[6,14],[30,14],[54,14]],
    Mission:[[6,14],[30,5],[30,23],[54,5],[54,23]],Skill:[[6,14],[30,14],[54,14]]};
  const lines={Level:'M6 22H18V15H42V6H54',Match:'M6 14H54',Mission:'M6 14H18V5H54M18 14V23H54',Skill:''};
  const games=Object.values(classes).flatMap(c=>c.games);
  const total=g=>Object.keys(g.nodes).length;
  const groups=Object.keys(classes);
  if(!pilot){
    rc2.banner($('batch'),latest?data:null,'design.html');
    if(!latest)$('table-link').href='evaluation.html?batch=v4';
    if(latest)document.title=data.version+' · 任务与判分 · GameBench';
  }
  if(pilot){
    document.body.classList.add(v5?'review':'pilot');
    document.querySelector('footer').hidden=true;
    document.querySelector('.task-views [aria-current]').removeAttribute('aria-current');
    $(v5?'rc':'pilot').setAttribute('aria-current','page');
    const count=games.reduce((n,g)=>n+total(g),0);
    $('batch').hidden=false;
    $('batch').textContent='P0 试验 · '+games.length+' 款游戏 / '+count+' 个配置，含旧任务改版。独立验收，不计入原版 179 题或实验得分。';
    document.querySelector('.task-views a').textContent='RC2 结构图';
    $('table-link').textContent='RC2 逐题表';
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
      const stats=vrData.counts, extra=Object.keys(vrData.tasks);
      if(extra.some(k=>!check.status[k]||check.status[k]==='local') ||
         extra.length!==stats['原生 VR 独立复验'] || Object.values(stats).reduce((a,b)=>a+b,0)!==count)
        throw Error('独立复验与候选目录不一致');
      const review=data.p1b, rows=Object.values(review.tasks);
      if(rows.length!==count || rows.some(r=>!check.status[r.id]) || review.eligible_for_score!==false)
        throw Error('P1b 表与题库不匹配');
      const left=rows.filter(r=>!r.accepted);
      band.textContent='V5 RC1 · 已审查 '+audit+' 项，候选 '+count+' 题。P1b 工程通过 '+(count-left.length)+' / '+count+
        '（'+((1-left.length/count)*100).toFixed(1)+'%） · 待复验 '+left.length+'。未冻结，尚未全量试跑。 ';
      link(band,'下载逐题验收表 ↓','v5-current-acceptance.csv').download='v5-current-acceptance.csv';
      band.append('　');
      link(band,'查看 FPS 单发测试 ↗','design.html?batch=v5&example=Skill&game=ViZDoom');
      if(left.length){
        const backlog=add(band,'div','待复验　');
        for(const r of left){
          link(backlog,r.title,'design.html?batch=v5&task='+encodeURIComponent(r.id));
          backlog.append('　');
        }
      }
      if(data.ballPilot){
        const q=add(band,'div','Neverball · Qwen3.8 Flash 辅助验收　');
        const runs=Object.values(data.ballPilot);
        q.append(runs.length+' 关复测，原生通关 '+runs.filter(r=>r.outcome===2).length+' 关。仅供排查，未计分。');
        link(q,' 查看脱敏记录 ↓','v5-ball-pilot.json').download='v5-ball-pilot.json';
      }
      const details=add(band,'details','');
      add(details,'summary','原候选目录与 VR 验证计划');
      add(details,'p','下列统计包含所有 '+count+' 项候选，含 '+left.length+' 项待复验。');
      const metrics=add(details,'div','','abilities');
      for(const name of abilities){
        const n=nodes.filter(r=>r.ability===name).length;
        add(metrics,'span',name+'  '+(n||'未测'));
      }
      const puzzleCount=extra.filter(t=>t.startsWith('p0-wanxiang-')).length;
      const walks=extra.filter(t=>t.startsWith('p0-wordloom-')).length;
      const vr=add(details,'p','非视觉感知待验证。已在 4 款 WebXR 游戏中记录原作发出的手柄振动。万象归形已有 '+puzzleCount+' 关由参考程序复验，拾径已复验 '+walks+' 局。Ape Climb VR 在四种反馈条件下都能用固定动作完赛，保留动作控制归属。');
      link(vr,' 查看拼图复验 ↗','design.html?batch=v5&task=p0-wanxiang-pumpkin-2');
      vr.append('　');
      link(vr,' 查看限步对局 ↗','design.html?batch=v5&task=p0-wordloom-hard-01');
      vr.append('　');
      link(vr,' 查看拳击限制 ↗','design.html?batch=v5&task=xr-questbox-pilot-v1');
      vr.append('　');
      link(vr,' 查看攀登复验 ↗','design.html?batch=v5&task=xr-ape-pilot-v1');
      add(details,'p','P0 已建库。P1 正核对 VR 反馈和逐题判分。P2 补任务链及薄弱能力。P3 由 AMP1 与 Qwen3.8 Flash 试跑。P4 独立复核后冻结。');
      add(details,'p',Object.entries(data.counts).map(([k,n])=>k+' '+n).join('　')+'。只统计候选归属。FPS 测动作控制，虚拟时间不计模型响应速度。');
      add(details,'p','逐题核对正例、错误操作、临界未完成、重开、前置防跳和任务卡规则。无前置的题标为不适用。桌面游戏将实机运行与判分器边界测试分开核验。工程通过不代表模型通过。');
      link(details,'查看 P1b 验收代码 · '+review.commit.slice(0,10)+' ↗','https://github.com/leiyingshan644-beep/game-agent-benchmark/tree/'+review.commit+'/scripts/v5');
      add(details,'p','历史快照 · '+check.version+' · 代码 '+check.commit.slice(0,10)+' · VR 补充复验 '+vrData.commit.slice(0,10));
      link(details,'下载 dev1 原验收表 ↓','v5-acceptance.csv').download='v5-acceptance.csv';
      details.append('　');
      link(details,'下载 VR 复验记录 ↓','v5-vr-checks.csv').download='v5-vr-checks.csv';
      details.append('　');
      link(details,'查看 V5 计划与原生判据 ↗',vrPlan);
      details.append('　');
      link(details,'下载全部 '+audit+' 项审查表 ↓','v5-review.csv').download='v5-review.csv';
      freePreview(band,review);
      factoryPreview(band);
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
    if(!pilot&&!latest)p.set('batch','v4');
    if(latest&&data.archive)p.set('batch','archive');
    $('dimensions').href=latest&&selected.nodes[task]&&(!data.archive||selected.nodes[task].place==='主表候选')
      ?'dimensions.html?task='+encodeURIComponent(task):'dimensions.html';
    if(proposal)p.set('view','demo');
    else p.set('task',task);
    if(document.querySelector('.free-preview[open]'))p.set('extra','free');
    else if(document.querySelector('.factory-preview[open]'))p.set('extra','mindustry');
    history.replaceState(null,'','?'+p+(['#score','#latency'].includes(location.hash)?location.hash:''));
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
    add(line,'small',n.ability+' · '+n.track+(v5?' · '+data.p1b.tasks[id].status:''));
    add(inspect,'p',n.goal);
    add(inspect,'p','判据 · '+n.evidence);
    if(v5){
      const rec=data.p1b.tasks[id];
      const block=add(inspect,'details','');
      const labels={positive:'正例',wrong:'错误操作',near:'临界',reset:'重开',dependency:'前置',rule_equivalence:'规则'};
      const summary=Object.entries(labels).map(([k,v])=>v+' '+(rec.checks[k]==='n/a'?'不适用':
        rec.checks[k]===true?'✓':rec.checks[k]===false?'未通过':'待验')).join('　');
      add(block,'summary','验收详情 · '+rec.status);
      add(block,'p',summary);
      add(block,'p','当前胜利条件 · '+rec.rule);
      add(block,'p',rec.method+(rec.actions.length?' · 成功操作块数 '+rec.actions.join(' / '):''));
      add(block,'p',rec.note);
      block.open=!rec.accepted;
      const trace=data.ballPilot?.[id];
      if(trace){
        const note=add(inspect,'div','','ball-check');
        add(note,'strong','Qwen3.8 Flash · AMP1 v4 工程复测（不计分）');
        const state=['结束时未完成','超时','原生通关','掉出场地'][trace.outcome];
        add(note,'p',state+' · 金币 '+trace.coins+' / '+trace.required+' · 发往游戏的动作 '+trace.sent+
          ' · 终局后拦截 '+trace.blocked+' · 模型调用 '+trace.calls+' 次。');
        add(note,'small',trace.first+' 复测时要求一局即止，按原生回放核对结果。');
      }
    }
    if(v5 && describeProof(id)){
      const note=add(inspect,'p','反馈复验 · '+describeProof(id)+' 仅作工程检查，未计入非视觉感知。');
      link(note,' 查看依据 ↗',vrPlan);
    }
    if((pilot||latest)&&n.rules)add(inspect,'p','操作 · '+n.rules);
    if(n.note&&!(v5&&describeProof(id)))add(inspect,'p',n.note,'warn');
    const links=add(inspect,'div','','links');
    if(latest){
      inspect.insertBefore(taskReview.example(data.reviews[id]),links);
      link(links,'逐题判据 ↗','evaluation.html?'+(data.archive?'batch=archive&':'')+'task='+encodeURIComponent(id));
      link(links,n.rc4&&!n.rc4.bound?'审查依据 ↗':n.rc4?'判分代码 ↗':'验收记录 ↗',rc2.evidence(data,{...n,id}));
      for(const parent of n.requires){
        add(links,'button','前置 · '+selected.nodes[parent].title).onclick=()=>selectNode(parent);
      }
    }else if(pilot){
      if(v5&&n.origin==='V4')link(links,'核对原版判据 ↗',legacyLink+'task='+encodeURIComponent(id));
      if(v5&&n.origin==='P0')link(links,'核对试验配置 ↗','design.html?batch=p0&task='+encodeURIComponent(id));
      for(const parent of n.requires){
        add(links,'button','前置 · '+selected.nodes[parent].title).onclick=()=>selectNode(parent);
      }
    }else link(links,'查看判分与实验 ↗',legacyLink+'task='+encodeURIComponent(id));
    add(links,'code',id);
    sync();
  }
  function draw(){
    const graph=$('graph');
    graph.className=''; graph.replaceChildren();
    if((pilot||latest)&&Object.values(selected.nodes).some(n=>n.requires.length))graph.className='fork';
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
    $('fields').textContent='本类关注'+c.fields+'。groups 定义分组与顺序，nodes 按任务 ID 存放目标、能力和判据。requires 为空表示没有外部前置条件。steps 是题内阶段，proposal 仅供演示。';
    const planned=$('planned');
    planned.replaceChildren();
    const missing=games.filter(o=>o.source==='游戏'&&o.primary===g.kind&&
      !c.games.some(v=>v.game===o.game));
    if(missing.length&&(!latest||data.archive)){
      add(planned,'p','以下游戏计划开发 '+g.kind+'，点击查看现有题型。');
      const links=add(planned,'div','','links');
      for(const o of missing)link(links,o.game+' · '+o.kind,'design.html?'+(latest?'':'batch=v4&')+'example='+o.kind+'&game='+encodeURIComponent(o.game));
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
    if(latest){
      link(other,'该游戏逐题表 ↗','evaluation.html?'+(data.archive?'batch=archive&':'')+'game='+encodeURIComponent(g.game));
      const csv=data.archive?'review-tasks.csv':'catalog.csv';
      link(other,'下载审查表 ↓',csv).download=csv;
    }else if(v5){
      link(other,'下载候选目录 ↓','v5-structures.json').download='v5-structures.json';
      link(other,'下载逐项审查表 ↓','v5-review.csv').download='v5-review.csv';
    }else if(pilot)link(other,'下载试验目录 ↓','p0-structures.json').download='p0-structures.json';
    else link(other,'该游戏逐题表 ↗',legacyLink+'game='+encodeURIComponent(g.game));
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
  scoreView();
}
(latest?rc2.catalog:fetch(v5?'v5-structures.json':pilot?'p0-structures.json':'task-structures.json').then(r=>{
  if(!r.ok)throw Error(r.status);
  return r.json();
})).then(async data=>{
  if(latest && params.has('task') && !data.rows.some(t=>t.id===params.get('task'))){
    const old=await (await fetch('task-structures.json')).json();
    if(Object.values(old.classes).some(c=>c.games.some(g=>Object.hasOwn(g.nodes,params.get('task'))))){
      latest=false;
      data=old;
    }else if(params.get('task')!==''){
      const eng=await (await fetch('v5-engineering.json')).json();
      if(eng.base_cards[params.get('task')]){location.replace('design.html?batch=v5&task='+encodeURIComponent(params.get('task')));return}
      throw Error('Unknown task');
    }
  }
  if(v5){
    const r=await fetch('v5-checks.json');
    if(!r.ok)throw Error(r.status);
    data.preflight=await r.json();
    const v=await fetch('v5-vr-native.json?v=3');
    if(!v.ok)throw Error(v.status);
    data.vrNative=await v.json();
    const ledger=await fetch('v5-p1b.json?v=1');
    if(!ledger.ok)throw Error(ledger.status);
    data.p1b=await ledger.json();
    // An optional diagnostic must never replace, or block, the acceptance ledger.
    try{
      const report=await (await fetch('v5-ball-pilot.json?v=1')).json();
      const records=Object.entries(report.tasks);
      if(report.source===data.p1b.commit && report.scored===false && records.length===4 &&
          records.every(([id,row])=>id.startsWith('neverball_v4_') &&
            data.p1b.tasks[id]?.card_sha256===row.card_sha256 &&
            [0,1,2,3].includes(row.outcome)))data.ballPilot=report.tasks;
    }catch{ /* Other snapshots can omit this diagnostic. */ }
  }
  start(data);
}).catch(error=>{
  $('loading').hidden=false;
  $('loading').textContent='未能加载结构，刷新后重试。';
  link($('loading'),'打开逐题表 →','evaluation.html');
  console.error(error);
});
