"""Run after refreshing coverage and both replays. Rebuild the offline score index."""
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
    return dict(groups=groups, items=items)


if __name__ == '__main__':
    payload = json.dumps(build(), ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    text = MONITOR.read_text(encoding='utf8')
    output, count = re.subn(r'(<script type="application/json" id="current-scores">)[^<]*(</script>)',
                            lambda m: m[1] + payload + m[2], text)
    if count != 1:
        raise ValueError('Expected one current score index')
    MONITOR.write_text(output, encoding='utf8')
