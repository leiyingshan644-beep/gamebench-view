'use strict';
const rc2 = (() => {
  const batch=new URLSearchParams(location.search).get('batch');
  const latest=!['v4','p0','v5'].includes(batch);
  const catalog=latest ? fetch('rc2-catalog.json?v=e7bf388').then(async response=>{
    if(!response.ok)throw Error('Missing RC2 catalog');
    const d=await response.json();
    if(!d.commit.startsWith('e7bf388')||d.total!==240)throw Error('Unknown historical cohort');
    await taskReview.attach(d);
    const rows=Object.values(d.classes).flatMap(c=>c.games.flatMap(g=>
      Object.entries(g.nodes).map(([id,n])=>({...n,id,game:g.game,source:g.source,kind:g.kind}))));
    if(!d.commit.startsWith('e7bf388')||d.eligible_for_score!==false||new Set(rows.map(t=>t.id)).size!==d.total||
       rows.length!==d.total||rows.filter(t=>t.source!=='游戏').length!==d.simulations)throw Error('RC2 mismatch');
    return {...d,rows};
  }) : Promise.resolve(null);

  function banner(el,d,legacy){
    el.hidden=false;
    el.classList.add('version-note');
    const line=document.createElement('b');
    line.textContent=d?'V5.1 RC1 · '+d.total+' 项审查':'V4 · 历史目录';
    el.append(line);
    function link(title,href){
      const a=document.createElement('a');
      a.href=href;a.textContent=title;el.append(a);
    }
    if(d){
      const caption=document.createElement('span');
      caption.textContent=d.games+' 款游戏 · 235 主表候选 · 6 补充仿真 · 2 依赖分支';
      el.append(caption);
      link('逐题对照 ↗','evaluation.html');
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
    if(t.id.startsWith('neverball_v4_'))return 'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.reviewCode+'/scripts/v5/evidence/p3_ball.jsonl';
    if(d.reviews[t.id]?.speed)return 'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.reviewCode+'/docs/evaluations/v5-1-response-execution/README.md';
    if(d.reviews[t.id]?.changed)return 'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.reviewCode+'/docs/development-log/2026-12-24-mission-review.md';
    return t.record?'https://github.com/leiyingshan644-beep/game-agent-benchmark/blob/'+d.commit+'/scripts/v5/evidence/'+t.record:
      'design.html?batch=v5&task='+encodeURIComponent(t.id);
  }
  return {latest,catalog,banner,library,checks,evidence};
})();
