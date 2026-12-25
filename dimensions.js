'use strict';
(async () => {
  const $ = id => document.getElementById(id);
  const axes = ['视觉空间','非视觉感知','语言与情境','学习与记忆','推理与规划','知识应用','动作控制','响应速度'];
  const params = new URLSearchParams(location.search);
  const el = (host, tag, text, css = '') => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (css) node.className = css;
    host.append(node);
    return node;
  };
  const catalog = await rc2.catalog;
  const split = catalog.split;
  const byAxis = new Map(Object.entries(split.axes).flatMap(([team,list]) => list.map(a => [a,team])));
  const owners = new Map(Object.entries(split.ability).map(([g,a]) => [g,byAxis.get(a)]));
  axes.splice(0,axes.length,...split.axes.A,...split.axes.B);
  for (const [name, reason] of Object.entries(split.reasons)) {
    const removed = catalog.excluded.filter(t => t.game === name);
    const kept = catalog.rows.filter(t => t.game === name);
    const line = el($('decisions'),'details');
    el(line,'summary',name+' · '+split.ability[name]+' · 保留 '+kept.length+' / 移出 '+removed.length);
    el(line,'p',reason);
    for (const t of removed) {
      const ref = el(line,'a',t.ability+' · '+t.title+' · '+t.id+' ↗');
      ref.href='evaluation.html?batch=archive&task='+encodeURIComponent(t.id);
    }
  }
  if (catalog.archivedTask) {
    const previous=catalog.archivedTask;
    $('archived').hidden=false;
    el($('archived'),'span',previous.game+' · '+previous.title+' 已移出当前审查。');
    el($('archived'),'a','查看原题与记录 ↗').href='evaluation.html?batch=archive&task='+encodeURIComponent(previous.id);
  }
  // Several games reuse the same local level number in different series.
  const series = new Map();
  for (const type of Object.values(catalog.classes)) {
    for (const g of type.games) {
      if (g.groups.length < 2) continue;
      for (const section of g.groups) {
        for (const id of section.ids) series.set(id, section.label);
      }
    }
  }
  const rows = catalog.rows.filter(t => t.place === '主表候选').map(t => {
    const owner = owners.get(t.game);
    const review = catalog.reviews[t.id];
    const speed = t.ability === '响应速度';
    const wins = split.speedFirstWins[t.id];
    if (!owner || !axes.includes(t.ability) || speed !== Boolean(review.speed) ||
        (speed && (owner !== 'A' || !Number.isInteger(wins) || wins < 0 || wins > 4))) {
      throw Error('Invalid assignment for ' + t.id);
    }
    const priority = !speed && review.status === '未通过';
    const label = series.get(t.id);
    const title = label && !axes.includes(label) && !t.title.includes(label) && label.length <= 8
      ? label+' · '+t.title : t.title;
    return {...t, title, owner, review, priority, wins, speed};
  });
  const games = list => new Set(list.map(t => t.game));
  if (rows.length !== 170 || games(rows).size !== 36 || rows.filter(t => t.owner === 'A').length !== 88 ||
      rows.filter(t => t.speed).length !== 20 || Object.keys(split.speedFirstWins).length !== 20) {
    throw Error('Unexpected RC3 candidate set');
  }

  let team = ['A','B'].includes(params.get('group')) ? params.get('group') : '';
  let axis = params.get('axis');
  let game = params.get('game');
  let task = params.get('task');
  if (task && rows.some(t => t.id === task) && team) team = rows.find(t => t.id === task).owner;
  const focus = rows.find(t => t.id === task && (!team || t.owner === team));
  if (focus) { axis = focus.ability; game = focus.game; }
  $('priority').checked = params.get('priority') === '1';
  $('query').value = params.get('q') || '';

  function sync() {
    const url = new URL(location.href);
    url.search = '';
    for (const [key, value] of Object.entries({group:team, priority:$('priority').checked?'1':'',
        q:$('query').value.trim(), axis, game, task})) {
      if (value) url.searchParams.set(key, value);
    }
    history.replaceState(null, '', url);
    for (const [a, path] of [[document.querySelector('.task-views a'),'design.html'],[$('table-link'),'evaluation.html']]) {
      a.href = path + (task ? '?task=' + encodeURIComponent(task) : '');
    }
  }

  function showTask(t) {
    const block = el($('tasks'),'details',null,'entry');
    block.dataset.task = t.id;
    block.name = 'review-task';
    const summary = el(block,'summary');
    el(summary,'span',t.kind,t.kind+' kind');
    el(summary,'b',t.title);
    const flags = el(summary,'span',null,'flags');
    if (t.review.changed && !t.speed) el(flags,'span','规则已改','changed');
    el(flags,'span',t.speed ? '首试 '+t.wins+'/4' : t.priority?'单次未过':'单次通过',
       t.priority?'flag':'history');
    if (t.speed) el(flags,'span','已审','reviewed');
    const info = el(block,'div',null,'info');
    el(info,'code',t.id);
    const rules = t.review.rules;
    const field = (host, label, value) => {
      const p = el(host,'p');
      el(p,'strong',label);
      el(p,'span',value);
    };
    if (rules['当前任务'] === rules['胜利条件']) {
      field(info,'目标与胜利条件',rules['当前任务']);
    } else {
      field(info,'任务目标',rules['当前任务']);
      field(info,'胜利条件',rules['胜利条件']);
    }
    const desc = el(info,'details',null,'card');
    el(desc,'summary','玩法、操作与预算');
    for (const key of ['游戏介绍','观测与图例','操作方式','失败与限制','资源预算']) field(desc,key,rules[key]);
    if (t.speed) {
      el(info,'p','四种 AMP1 配置各取首试，通关次数与时间分分别统计。逐题表中的旧版单局仅供对照。','context');
    } else {
      info.append(taskReview.example(t.review));
    }
    const links = el(info,'div',null,'links');
    const id = encodeURIComponent(t.id);
    el(links,'a','查看逐题判据 ↗').href = 'evaluation.html?task='+id;
    el(links,'a','定位结构图 ↗').href = 'design.html?task='+id;
    const share = el(links,'button','复制本题链接');
    share.onclick = async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        share.textContent = '已复制';
      } catch {
        share.textContent = '请复制地址栏链接';
      }
      setTimeout(() => {share.textContent='复制本题链接';},1800);
    };
    block.open = t.id === task;
    block.ontoggle = () => {
      if (!block.isConnected) return;
      if (block.open) {
        task = t.id;
        for (const other of $('tasks').children) if (other !== block) other.open = false;
      } else if (task === t.id) task = '';
      sync();
    };
  }

  function render() {
    $('export').href='single-'+(team||'tasks')+'.csv';
    $('export').textContent=team?'下载 '+team+' 组审查表 ↓':'下载全部审查表 ↓';
    const pool = rows.filter(t => !team || team === t.owner);
    for (const button of $('teams').children) button.setAttribute('aria-pressed',button.dataset.team === team);
    $('count').textContent = '仅优先待审 · '+pool.filter(t => t.priority).length;
    const query = $('query').value.trim().toLowerCase();
    const matches = pool.filter(t => (!$('priority').checked || t.priority) &&
      [t.game,t.title,t.id,t.goal].some(s => s.toLowerCase().includes(query)));
    $('total').textContent = games(matches).size+' 款游戏 · '+matches.length+' 题';
    const lists = axes.map(a => matches.filter(t => t.ability === a));
    const max = Math.max(1,...lists.map(list => list.length));
    if (!matches.some(t => t.ability === axis)) axis = axes.find((_,i) => lists[i].length);
    for (const [i,button] of [...$('axes').children].entries()) {
      const list = lists[i];
      button.hidden = Boolean(team && byAxis.get(axes[i]) !== team);
      button.disabled = !list.length;
      const label = byAxis.get(axes[i])+' 组 · ';
      button.setAttribute('aria-pressed',axes[i] === axis);
      button.querySelector('strong').textContent = list.length+' 题';
      button.querySelector('small').textContent = label+(list.length ? games(list).size+' 款游戏'+(axes[i]==='响应速度'?' · 已审':'') :
        pool.some(t => t.ability === axes[i]) ? '无匹配任务' : '待补独立游戏');
      button.querySelector('i').style.width = 100*list.length/max+'%';
    }
    $('empty').hidden = Boolean(matches.length);
    document.querySelector('.workspace').hidden = !matches.length;
    for (const id of ['items','mobile','tasks']) $(id).replaceChildren();
    if (!matches.length) { game = task = ''; sync(); return; }
    const active = lists[axes.indexOf(axis)];
    const grouped = [...games(active)].map(name => ({name, entries:active.filter(t => t.game === name)}))
      .sort((a,b) => b.entries.length-a.entries.length || a.name.localeCompare(b.name,'zh'));
    const current = grouped.find(g => g.name === game) || grouped[0];
    game = current.name;
    $('axis').textContent = axis+' · '+grouped.length+' 款';
    for (const {name,entries} of grouped) {
      const button = el($('items'),'button');
      button.setAttribute('aria-pressed',game === name);
      el(button,'span',name);
      el(button,'small',team ? entries.length : owners.get(name)+' · '+entries.length);
      button.onclick = () => { game = name; task = ''; render(); };
      el($('mobile'),'option',name+' · '+entries.length+' 题').value = name;
    }
    $('mobile').value = game;
    $('name').textContent = game;
    $('meta').textContent = owners.get(game)+' 组 · '+axis+' · '+current.entries.length+' 题';
    if (!current.entries.some(t => t.id === task)) task = current.entries[0].id;
    for (const t of current.entries) showTask(t);
    sync();
  }

  for (const key of ['','A','B']) {
    const n = rows.filter(t => !key || key === t.owner).length;
    const button = el($('teams'),'button',(key ? key+' 组' : '全部')+' '+n);
    button.dataset.team = key;
    button.onclick = () => {
      team = key;
      $('archived').hidden = true;
      render();
    };
  }
  for (const name of axes) {
    const button = el($('axes'),'button');
    el(button,'b',name);
    el(button,'strong');
    el(button,'small');
    el(el(button,'span',null,'bar'),'i');
    button.onclick = () => { axis = name; game = task = ''; render(); };
  }
  $('mobile').onchange = () => { game = $('mobile').value; task = ''; render(); };
  $('query').oninput = $('priority').onchange = render;
  $('clear').onclick = () => { $('priority').checked = false; $('query').value=''; render(); };
  render();
  $('loading').hidden = true;
  $('browser').hidden = false;
})().catch(error => {
  console.error(error);
  document.getElementById('loading').textContent = '未能核对 RC3 分组与题库，请刷新重试或打开结构图。';
});
