"""Run after refreshing coverage and both replays. Rebuild the offline score index."""
from html import escape
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MONITOR = ROOT / 'monitor.html'
STATUS = {'通过': 'success', '未通过': 'failure', '异常': 'error',
          '待复核': 'review', '调试': 'debug'}


def read(file, element='data'):
    page = (ROOT / file).read_text(encoding='utf8')
    return json.loads(re.search(f'id="{element}"[^>]*>([^<]+)', page)[1])


def attempt(run):
    record = dict(started_at_utc=run['start'], success=run['win'],
                  frame_id=run['steps'][-1][2] if run['steps'] else None,
                  action_count=sum(step[3] == 'ok' for step in run['steps']))
    if run.get('alias') or run.get('status') in ('environment_error', 'harness_error'):
        record['outcome'] = '异常'
    elif run.get('review'):
        record['outcome'] = '待复核'
    return record


def build():
    catalog = read('coverage.html', 'index')
    data = read('monitor.html')
    base = next(l for l in data['lanes'] if l['lane'] == 'amp1')
    old = {t['task_id']: t for t in base['tasks']}
    sources = {}
    for file in ['replay.html', 'v3-replay.html']:
        for task in read(file):
            key = task['id']
            if key in sources:
                raise ValueError(f'Duplicate replay {key}')
            sources[key] = (file, task)
    items = []
    for row in catalog['rows']:
        key = row['id']
        file, task = sources.pop(key)
        status = STATUS[task['result']]
        runs = task['runs']
        if not runs or data['classification']['primary'][key] != row['domain']:
            raise ValueError(f'Missing replay or stale classification for {key}')
        item = dict(task_id=key, game_id=row['game'], title=row['title'], status=status,
                    attempts=len(runs), replay=file)
        if row['status'] == 'paired':
            expected = dict(status=status, attempts=len(runs))
            if (expected != row['runs']['amp1'] or old[key]['status'] != status
                    or len(old[key]['records']) != len(runs)):
                raise ValueError(f'Different paired results for {key}')
            item['batch'] = catalog['pair']
        else:
            if row['status'] == 'debug' and task['source'] == 'debug':
                item['batch'] = 'webxr-amp1'
            elif row['delta'] == dict(result=task['result'], attempts=len(runs)):
                item['batch'] = row.get('batch', 'q99-increment-1221')
            else:
                raise ValueError(f'Different incremental results for {key}')
            item['records'] = [attempt(r) for r in runs]
            if status == 'success':
                item['first_success_attempt'] = next(i for i, r in enumerate(runs, 1) if r['win'])
        items.append(item)
    if sources or len(items) != data['classification']['total']:
        raise ValueError('Catalog and replay IDs differ')
    groups = []
    for batch, name in [('q152-amp1-v3-1221', 'V3 新增'), ('q99-increment-1221', 'Q99 增量')]:
        version = next(v for v in catalog['versions'] if v['id'] == batch)
        rows = [t for t in items if t['batch'] == batch]
        if (sum(t['attempts'] for t in rows) != version['attempts']
                or (version['model'], version['harness']) != (base['model'], base['harness'])):
            raise ValueError(f'Unexpected configuration for {batch}')
        groups.append(dict(id=batch, name=name))
    # Keep raw historical outcomes and labels. Apply the reviewed evidence
    # policy separately, so an excluded result can still be replayed.
    policy = json.loads((ROOT / 'native-v4.json').read_text())
    exclusions = {r['id']: r for r in policy['tasks'] if r.get('exclusion')}
    primary = data['classification']['primary']
    sensory = {k for k, v in primary.items() if v in ('Ga', 'Gh', 'Gk', 'Go')}
    if set(exclusions) != sensory or any(
            r['legacy_domain'] != primary[k] or r['domain'] or r['ability']
            for k, r in exclusions.items()):
        raise ValueError('Review nonvisual evidence before publishing new scores')
    return dict(groups=groups, items=items, policy=policy['version'],
                exclusions={k: r['exclusion'] for k, r in exclusions.items()})


def vr_summary(items):
    def summarize(title, rows):
        valid = [t for t in rows if t['status'] in ('success','failure')]
        passed = sum(t['status']=='success' for t in valid)
        missing = len(rows)-len(valid)
        caption = f"未通过 {len(valid)-passed} 项"
        if missing:
            caption += f" · 无有效结果 {missing} 项"
        return (f'<div>{title}<strong>{passed} / {len(valid)} 通过</strong>'
                f'<small>{caption}</small></div>')

    items = {t['task_id']:t for t in items}
    original = [items['xr-'+g+'-pilot-v1'] for g in ('wanxiang','escape','wordloom','ape')]
    quest = items['xr-questbox-pilot-v1']
    drills = [t for k,t in items.items() if k.startswith('v3-xr-')]
    plans = [items[k] for k in ('two-hands-easy-locks-v1','locks-far','locks-high')]
    outcome = {v:k for k,v in STATUS.items()}
    cards, links = [], []
    for title, rows in [('WebXR 原生通关', original), ('V3 局部操作', drills),
                        ('Two Hands 操作计划', plans), ('QuestBox 命中目标', [quest])]:
        if rows != [quest]:
            cards.append(summarize(title,rows))
        for t in rows:
            href = t['replay']+'?task='+t['task_id']
            links.append(f'<li>{title} · <a href="{escape(href)}">{escape(t["game_id"])} · '
                         f'{escape(t["title"])}</a>　{outcome[t["status"]]} · {t["attempts"]} 试</li>')
    return ('<div class="outcomes">'+''.join(cards)+'</div>'
            '<p>万象归形的早期尝试遇到 XR 接口异常。另列 QuestBox 有氧训练，'
            f'目标为命中三次，结果为{outcome[quest["status"]]}。</p>'
            '<details><summary><b>逐题结果与模型回放</b></summary><ul>'+''.join(links)+'</ul></details>')


if __name__ == '__main__':
    result = build()
    payload = json.dumps(result, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    text = MONITOR.read_text(encoding='utf8')
    output, count = re.subn(r'(<script type="application/json" id="current-scores">)[^<]*(</script>)',
                            lambda m: m[1] + payload + m[2], text)
    if count != 1:
        raise ValueError('Expected one current score index')
    page = ROOT/'vr.html'
    vr, count = re.subn('<!--vr-start-->.*?<!--vr-end-->',
                       lambda _: '<!--vr-start-->'+vr_summary(result['items'])+'<!--vr-end-->',
                       page.read_text(),flags=re.S)
    if count!=1:
        raise ValueError('Missing VR result panel')
    MONITOR.write_text(output, encoding='utf8')
    page.write_text(vr)
