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
  const response=await fetch('review-cases.json?v=b097b7c-1');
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
   if(r.changed)n.note='RC2.2 已改判据 · 旧成绩保留，新版待实跑';
   if(n.rules)n.rules=r.rules['操作方式'];
  }
  if(seen.size!==243||Object.keys(items).length!==seen.size||Object.values(items).filter(x=>x.place==='主表候选').length!==235)
   throw Error('Review coverage mismatch');
  for(const r of Object.values(items)){
   r.missing=!r.reference&&(r.note.startsWith('本局保留')||r.measures.some(x=>x[3]===null||/无法核定|无法独立复算/.test(String(x[2]))));
  }
  Object.assign(d,{version:'V5 RC2.2',catalog:'review',reviewCode:code,total:seen.size,reviews:items});
 }
 function example(r,opened=false){
  const box=document.createElement('details');
  box.className='task-review';box.open=opened;
  add(box,'summary',r.reference?'任务示例 · 未解锁 · 查看参考程序验收':'任务示例 · 目标与实际结果 · 历史'+r.status);
  const host=add(box,'div',undefined,'review-body');
  add(host,'div',r.place+' · '+(r.reference?'无模型验收':'AMP1 v4 × Qwen3.8 Flash · '+r.batch+' · 单次诊断'),'review-meta');
  if(r.changed)add(host,'div','判据已更新。下表按 RC2.2 对照旧记录，原判保留。','review-alert');
  if(r.missing)add(host,'div','证据不全 · 不能从历史记录逐项复算','review-alert');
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
  row('检查项','当前目标',r.reference?'原生验收示例':'Qwen 实际结果','核对',true);
  if(r.reference){
   row('前置条件','先采集原木','Qwen 未解锁','未运行');
   row('参考程序',r.rules['胜利条件'],r.reference,'不计分');
  }else{
   for(const check of r.measures)row(...check);
   if(r.note.startsWith('同一条存档计数'))row('新版复算','仅检查已留存计数','全部数值达标','离线通过');
   row('决策轮数','≤ 20',r.turns+' 轮',r.turns<=20);
   row('动作预算','≤ 160',r.actions+' 个动作块',r.actions<=160);
   const terminal={win:'环境判胜',loss:'环境判负',playing:'提交时尚未通关',action_limit:'动作耗尽'};
   row('历史结算','满足当时全部条件',terminal[r.terminal]||r.terminal,r.status);
  }
  if(r.note)add(host,'p',r.note,'review-note');
  if(r.changed)add(host,'p','旧判据 · '+r.old,'review-meta');
  add(host,'h4','模型收到什么');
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
  add(host,'p','任务卡 '+r.public.slice(0,12)+' · 判据版本 b097b7c','review-meta');
  return box;
 }
 return {attach,example};
})();
