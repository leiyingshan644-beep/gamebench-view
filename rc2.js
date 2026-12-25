'use strict';
const rc2 = (() => {
  const batch=new URLSearchParams(location.search).get('batch');
  const latest=!['v4','p0','v5'].includes(batch);
  const query=new URLSearchParams(location.search);
  const scope=latest ? fetch('review-scope.json?v=single1').then(r=>{
    if(!r.ok)throw Error('Missing review assignment');
    return r.json();
  }) : Promise.resolve(null);

  function select(d,rows,split){
    const owners=new Map(Object.entries(split.axes).flatMap(([k,list])=>list.map(a=>[a,k])));
    if(owners.size!==8||split.axes.A.length!==4||split.axes.B.length!==4)throw Error('Review dimensions');
    const current=rows.filter(t=>t.place==='主表候选'&&split.ability[t.game]===t.ability);
    const ids=new Set(current.map(t=>t.id));
    const excluded=rows.filter(t=>t.place==='主表候选'&&!ids.has(t.id));
    if(ids.size!==170||excluded.length!==65||new Set(current.map(t=>t.game)).size!==36||
      current.some(t=>!owners.has(t.ability)||t.requires.some(id=>!ids.has(id)))||
      rows.some(t=>d.reviews[t.id].speed&&!ids.has(t.id)))throw Error('Review coverage mismatch');
    for(const t of current)t.owner=owners.get(t.ability);
    // Old deep links keep their evidence, even after the task leaves review.
    const archivedTask=rows.find(t=>t.id===query.get('task')&&(!ids.has(t.id)||current.some(r=>r.id===t.id&&r.owner==='A')));
    const historyPage=!location.pathname.endsWith('dimensions.html');
    if(historyPage&&(batch==='archive'||archivedTask)){
      return {...d,rows,archive:true,archivedTask,split};
    }
    for(const c of Object.values(d.classes)){
      for(const g of c.games){
        g.nodes=Object.fromEntries(Object.entries(g.nodes).filter(([id])=>ids.has(id)));
        g.groups=g.groups.map(b=>({...b,ids:b.ids.filter(id=>ids.has(id))})).filter(b=>b.ids.length);
      }
      c.games=c.games.filter(g=>g.groups.length);
      if(!c.games.some(g=>g.game===c.default))c.default=c.games[0].game;
    }
    return {...d,rows:current,total:current.length,candidates:current.length,simulations:0,
      version:'RC3 · 单维审查',catalog:'single-review',split,excluded,archivedTask};
  }
  const catalog=latest ? fetch('rc2-catalog.json?v=e7bf388').then(async response=>{
    if(!response.ok)throw Error('Missing RC2 catalog');
    const d=await response.json();
    if(!d.commit.startsWith('e7bf388')||d.total!==240)throw Error('Unknown historical cohort');
    await taskReview.attach(d);
    const rows=Object.values(d.classes).flatMap(c=>c.games.flatMap(g=>
      Object.entries(g.nodes).map(([id,n])=>({...n,id,game:g.game,source:g.source,kind:g.kind}))));
    if(!d.commit.startsWith('e7bf388')||d.eligible_for_score!==false||new Set(rows.map(t=>t.id)).size!==d.total||
       rows.length!==d.total||rows.filter(t=>t.source!=='游戏').length!==d.simulations)throw Error('RC2 mismatch');
    const selected=select(d,rows,await scope);
    return selected.archive?selected:groupA(selected);
  }) : Promise.resolve(null);

  function banner(el,d,legacy){
    el.hidden=false;
    el.classList.add('version-note');
    const line=document.createElement('b');
    line.textContent=d?(d.archive?'RC3 原始存档 · 243 项':d.version+' · '+d.total+' 题'):'V4 · 历史目录';
    el.append(line);
    function link(title,href){
      const a=document.createElement('a');
      a.href=href;a.textContent=title;el.append(a);
    }
    if(d){
      const caption=document.createElement('span');
      caption.textContent=d.archive?(d.archivedTask?'此题不在本轮审查中，保留原判据与记录。':'235 主表候选 · 6 补充仿真 · 2 依赖分支'):
        d.games+' 款游戏 · A 组正例 '+d.plan.tasks.filter(t=>t.verified).length+' / 170，待盲测 · B 组 82 题沿用旧版';
      el.append(caption);
      if(d.archive){
        link('返回单维审查',legacy);
        for(const a of document.querySelectorAll('.task-views a')){
          const url=new URL(a.href);
          if(!url.search&&!url.pathname.endsWith('dimensions.html'))a.href+='?batch=archive';
        }
      }else{
        link('计分说明 ↗','design.html#score');
        link('A / B 审查表 ↗','dimensions.html');
        link('原始存档',legacy+'?batch=archive');
      }
      link('查看 V4',legacy+'?batch=v4');
    }else link('返回 V5 RC2 →',legacy);
  }

  function library(d,archive){
    const games={},byName=new Map(Object.entries(archive.games).map(([id,g])=>[g.name,{...g,id}]));
    const eight=archive.eight.map(a=>({...a,games:0,sims:0}));
    for(const t of d.rows){
      const axis=eight.find(a=>a.name===t.ability);
      if(t.source!=='游戏'){axis.sims++;continue}
      axis.games++;
      const old=byName.get(t.game);
      const [id,category]=old?[old.id,old.category]:d.platforms[t.game];
      const g=games[id]??={name:t.game,category,file:old?.file||id,total:0,levels:[]};
      g.levels.push({id:t.id,title:t.title,ability:t.ability,goal:t.goal,kind:t.kind});
      g.total++;
    }
    if(Object.keys(games).length!==d.games)throw Error('RC2 games mismatch');
    return {...d,games,eight,gameTasks:d.total-d.simulations};
  }
  function checks(t){
    const names={positive:'正例',wrong:'错误操作',near:'近失',reset:'复位',dependency:'前置或依赖',rule_equivalence:'规则一致'};
    return Object.entries(names).map(([key,label])=>label+(t.checks[key]===true?' ✓':' 不适用')).join('　');
  }
  function evidence(d,t){
    if(d.reviews[t.id]?.rc4)return d.codeURL;
    if(t.id.startsWith('neverball_v4_'))return 'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.reviewCode+'/scripts/v5/evidence/p3_ball.jsonl';
    if(d.reviews[t.id]?.speed)return 'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.reviewCode+'/docs/evaluations/v5-1-live-execution/README.md';
    if(d.reviews[t.id]?.changed)return 'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.reviewCode+'/docs/development-log/2026-12-24-mission-review.md';
    return t.record?'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.commit+'/scripts/v5/evidence/'+t.record:
      'design.html?batch=v5&task='+encodeURIComponent(t.id);
  }
  return {latest,catalog,banner,library,checks,evidence};
})();
