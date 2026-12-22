"""Run python3 tools/build_library.py after updating the public catalog and guide."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def embedded(page, key):
    return re.search(rf'<script type="application/json" id="{key}">(.+?)</script>', page)[1]


def build():
    policy = json.loads((ROOT / 'native-v4.json').read_text())
    guide = json.loads(embedded((ROOT / 'evaluation.html').read_text(), 'guide'))
    page = (ROOT / 'games.html').read_text()
    raw = embedded(page, 'snapshot')
    snapshot = json.loads(raw)
    catalog = snapshot['benchmark']
    games = catalog['games']
    by_name = {g['name']: g for g in games.values()}
    by_id = {level['id']: (g, level['group']) for g in games.values() for level in g['levels']}
    tasks = {t['id']: t for t in policy['tasks']}
    if len(guide) != len(tasks) or {t['id'] for t in guide} != tasks.keys():
        raise ValueError('Update the evaluation guide before rebuilding the library')
    for game in games.values():
        game['levels'] = []
    axes = {row['name']: row for row in catalog['eight']}
    domains = {row['code']: row for row in catalog['domains']}
    for row in [*axes.values(), *domains.values()]:
        row.update(games=0, sims=0)
    for card in guide:
        task = tasks[card['id']]
        key = task['source'] or ''
        if card['source'] != key:
            raise ValueError(card['id'])
        # Preserve links to playable levels even if their public task ID changed.
        game, group = by_id.get(card['id'], by_id.get(key, (None, 'native')))
        if not game and card['method'] != '独立仿真规则':
            game = by_name[task['game']]
        if game and card['method'] == '独立仿真规则':
            raise ValueError('Check game or simulation mapping: ' + key)
        field = 'games' if game else 'sims'
        # Distribution counts include unscored tasks under their descriptive tags.
        domains[task['domain'] or task['legacy_domain']][field] += 1
        axes[task['ability'] or task['legacy_ability']][field] += 1
        if game:
            game['levels'].append(dict(id=card['id'], source=key, title=card['title'],
                                       goal=card['goal'], ability=card['ability'], group=group))
    for game in games.values():
        game['total'] = len(game['levels'])
    levels = sum(g['total'] for g in games.values())
    catalog.update(version=policy['version'], total=len(tasks), gameTasks=levels,
                   simulations=len(tasks)-levels)
    payload = json.dumps(snapshot, ensure_ascii=False, separators=(',', ':')).replace('<', r'\u003c')
    return page.replace(raw, payload, 1)


if __name__ == '__main__':
    html = build()
    for filename in ('games.html', 'index.html'):
        (ROOT / filename).write_text(html)
