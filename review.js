// Read-only crosswalk. Never submit these diagnostic outcomes to the scoring service.
const taskReview=(()=>{
 const extras=['easyhalfpipe','roundlaby','slalom'];
 const add=(parent,tag,text,cls)=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  parent.append(n);
  return n;
 };
 async function attach(d){
  const response=await fetch('review-cases.json?v=review0160');
  if(!response.ok)throw Error('Missing task reviews');
  const {items,code}=await response.json();
  const ball=d.classes.Level.games.find(g=>g.game==='Neverball');
  const ids=extras.map(key=>'neverball_v4_'+key);
  ball.groups.push({label:'补验关卡',mode:'sequence',ids});
  for(const id of ids){
   ball.nodes[id]={title:id.slice(13),ability:'动作控制',track:'原生通关',requires:[],origin:'补验',
    method:'原生关卡与回放',checks:{positive:true,wrong:true,near:true,reset:true,dependency:'n/a',rule_equivalence:true}};
  }
  const seen=new Set();
  for(const c of Object.values(d.classes))for(const g of c.games)for(const [id,n] of Object.entries(g.nodes)){
   const r=items[id];
   if(!r||seen.has(id)||Object.keys(r.rules).length!==7)throw Error('Review mismatch '+id);
   seen.add(id);
   n.goal=r.rules['当前任务'];
   n.evidence=r.rules['胜利条件'];
   n.card_sha256=r.card;
   n.place=r.place;
   if(r.speed){
    n.evidence=r.rules['胜利条件'].split(' 反应时间上限')[0];
    if(r.speed.family==='gcompris')n.evidence+=' 整局 90 秒，单目标按速度和精度计分。';
    n.note='自动开局 · 通关单列 · 旧成绩仅供诊断';
    n.method='实时分档';
   }else if(r.changed)n.note='RC2.2 已改判据 · 旧成绩保留，新版待实跑';
   if(n.rules)n.rules=r.rules['操作方式'];
  }
  if(seen.size!==243||Object.keys(items).length!==seen.size||Object.values(items).filter(x=>x.place==='主表候选').length!==235)
   throw Error('Review coverage mismatch');
  for(const r of Object.values(items)){
   r.missing=!r.reference&&(r.note.startsWith('本局保留')||r.measures.some(x=>x[3]===null||/无法核定|无法独立复算/.test(String(x[2]))));
  }
  Object.assign(d,{version:'V5.1 RC3',catalog:'review',reviewCode:code,total:seen.size,reviews:items});
 }
 function speedPanel(host,{edges,points,example:g,family}){
  const panel=add(host,'div',undefined,'speed-panel');
  add(panel,'strong','V5.1 RC3 · 真实耗时分档');
  add(panel,'p','游戏先启动，再交付任务卡和首帧。首次推理、编程和通信期间游戏持续运行，不能暂停或重新开始。');
  {
   const floor=family==='xr'?1835:0;
   const unit=family==='gcompris'?1000:1;
   const label=x=>(x/unit)+(unit===1000?' 秒':' ms');
   const output=add(panel,'output','','speed-value');
   const bands=add(panel,'div',undefined,'speed-bands');
   bands.setAttribute('aria-hidden','true');
   edges.forEach((edge,i)=>{
    const bar=add(bands,'span');
    bar.style.flexGrow=edge-(edges[i-1]||floor);
    bar.title=label(edges[i-1]||floor)+' – '+label(edge)+' · '+points[i]+' 分';
   });
   const slider=add(panel,'input');
   slider.type='range';slider.min=floor;slider.max=edges.at(-1);slider.step=1;slider.value=family==='xr'?2000:edges[3]*.75;
   slider.setAttribute('aria-label','试算单个有效响应的耗时（毫秒）');
   const update=()=>{
    const ms=Number(slider.value), index=edges.findIndex(x=>ms<=x);
    output.textContent=label(ms)+'  →  '+points[index]+' 分';
    slider.setAttribute('aria-valuetext',output.textContent);
    [...bands.children].forEach((b,i)=>b.classList.toggle('active',i===index));
   };
   slider.oninput=update;update();
   const labels=add(panel,'div',undefined,'speed-labels');
   for(const i of [0,2,3,6])add(labels,'span',label(edges[i])+' 内 · '+points[i]+' 分');
   add(panel,'p','拖动试算。超过 '+label(edges.at(-1))+' 或未完成的目标得 0 分。分档上限包含端点。');
   if(family==='gcompris')add(panel,'p','整局 90 秒。错答和刷新不重置计时。所有目标分数之和 ÷ 目标数 × 命中率。');
   if(family==='aim')add(panel,'p','整局 42 秒。首靶禁射，后续 11 靶取平均。命中率按命中数除以射击数与漏靶数之和计算。');
   if(family==='doom')add(panel,'p','须满足本题的单发击杀和方向或信号要求。游戏内能命中的时间可能更短。');
   if(family==='xr')add(panel,'p','先让过两勾拳，再依次左右手命中。计时从每个直拳目标生成到原生命中，包含飞行时间。空等时游戏继续，按正确顺序命中的两靶取平均，缺失补零。');
  }
  const calc=family==='gcompris'||family==='aim'?
   g.target_scores.reduce((sum,x)=>sum+x,0)+' ÷ '+g.slots+' × '+g.credited+'/'+g.attempts+' = ':family==='xr'?'('+g.target_scores.join(' + ')+') ÷ 2 = ':'';
  add(panel,'p','原分档参考程序 · '+calc+Number(g.score.toFixed(2))+' 分 · '+(g.completed?'已通关':'未通关'),'speed-proof');
  const pct=v=>v==null?'—':Number((v*100).toFixed(1))+'%';
  add(panel,'p','首档及时率 '+pct(g.timely_rate)+' · 准确率 '+pct(g.accuracy)+' · 完成度 '+pct(g.completion_rate));
  add(panel,'div','有效目标耗时　P50 '+Number(g.p50_ms.toFixed(2))+' ms · P90 '+Number(g.p90_ms.toFixed(2))+' ms','review-meta');
  add(panel,'div','模型待复跑。响应分取首次尝试，先在游戏内平均，再按四款游戏等权汇总。','review-meta');
 }
 function example(r,opened=false){
  if(r.rc4)return currentExample(r.rc4,opened);
  const box=document.createElement('details');
  box.className='task-review';box.open=opened;
  add(box,'summary',r.reference?'任务示例 · 未解锁 · 查看参考程序验收':'任务示例 · 目标与实际结果 · 历史'+r.status);
  const host=add(box,'div',undefined,'review-body');
  add(host,'div',r.place+' · '+(r.reference?'无模型验收':'AMP1 v4 × Qwen3.8 Flash · '+r.batch+' · 单次诊断'),'review-meta');
  if(!r.reference)add(host,'p','历史单局上限为 20 轮、160 个动作块。下方当前任务卡的预算仅用于新实验。','review-meta');
  if(r.measures.some(row=>row[0]==='拼图归位'))
   add(host,'p','归位比例表示完成进度。原生通关要求全部拼好，进度未计入历史分数。','review-meta');
  if(r.speed){
   speedPanel(host,r.speed);
   add(host,'h4','旧版 Qwen 记录 · 仅供诊断，须按 RC3 重跑');
  }else if(r.changed)add(host,'div','判据已更新。下表按 RC2.2 对照旧记录，原判保留。','review-alert');
  if(r.missing)add(host,'div','缺证表示该项无法复算，不等同于未达标。','review-alert');
  const table=add(host,'div',undefined,'check-grid');
  table.setAttribute('role','table');table.setAttribute('aria-label','逐项核对目标与结果');
  function row(a,b,c,z,head=false){
   const line=add(table,'div',undefined,head?'check-head':'check-row');
   line.setAttribute('role','row');
   const label=z===true?'达标':z===false?'未达标':z===null?'缺证':z;
   const color=z===true?'yes':z===false?'no':z===null?'unknown':'';
   [a,b,c,label].forEach((v,i)=>{
    const cell=add(line,'span',v,i===3?color:'');
    cell.setAttribute('role',head?'columnheader':'cell');
   });
  }
  row('检查项',r.speed?'当时目标':'当前目标',r.reference?'原生验收示例':'Qwen 实际结果','核对',true);
  if(r.reference){
   row('前置条件','先采集原木','Qwen 未解锁','未运行');
   row('参考程序',r.rules['胜利条件'],r.reference,'不计分');
  }else{
   for(const check of r.measures)row(...check);
   if(r.note.startsWith('同一条存档计数'))row('新版复算','仅检查已留存计数','全部数值达标','离线通过');
   row('历史决策轮数','≤ 20',r.turns+' 轮',r.turns<=20);
   row('历史动作预算','≤ 160',r.actions+' 个动作块',r.actions<=160);
   const terminal={win:'环境判胜',loss:'环境判负',playing:'提交时尚未通关',action_limit:'动作耗尽'};
   row('历史结算','满足当时全部条件',terminal[r.terminal]||r.terminal,r.status);
  }
  if(r.note)add(host,'p',r.note,'review-note');
  if(r.changed)add(host,'p','旧判据 · '+r.old,'review-meta');
  add(host,'h4','当前任务卡 · 模型收到什么');
  const dl=add(host,'dl');
  for(const key of ['游戏介绍','观测与图例','操作方式','当前任务','胜利条件','失败与限制','资源预算']){
   add(dl,'dt',key);add(dl,'dd',r.rules[key]);
  }
  add(host,'p',r.place==='主表候选'?'以上为新版正式任务卡。模型还可读取本局公开观测、动作反馈和剩余预算。历史诊断按单次运行，未使用三试总成绩。':'本项不作为独立主表题。以上为环境任务卡。','review-meta');
  add(host,'h4','判分与证据');
  add(host,'p',r.rules['胜利条件']);
  if(r.changed&&r.rules['游戏介绍'].startsWith('Clicker Heroes'))
   add(host,'p','从空档开始，等游戏写入更新的存档，核验时间推进、英雄总等级、名册和金币。只读存档供判分器使用。攻击点击按存档计数。');
  if(!r.reference){
   add(host,'p','本局记录 · '+[r.frames+' 张画面',r.audio&&r.audio+' 帧声音',r.devices&&r.devices+' 帧设备反馈'].filter(Boolean).join(' · ')+
      '。计数来自环境，不能推断模型逐帧读取。','review-meta');
   add(host,'p',r.method+' · 终局事件 '+r.event+' · 帧号 '+r.frame+' · '+(r.same?'环境卡版本一致':'环境卡已调整'),'review-meta');
  }
  add(host,'p','任务卡 '+r.public.slice(0,12)+' · 判据版本 b970e68','review-meta');
  return box;
 }
 return {attach,example};
})();
