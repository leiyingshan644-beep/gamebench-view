"""Build review downloads from the public RC3 archive, without changing its scores."""
import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(name):
    with (ROOT/name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.reader(f))


def build():
    scope = json.loads((ROOT/'review-scope.json').read_text())
    owners = {a: team for team, axes in scope['axes'].items() for a in axes}
    header, *records = read('review-tasks.csv')
    head = ['审查组','审查状态'] + header
    exports = {f'single-{key}.csv':[head] for key in ('tasks','A','B')}
    excluded = [['任务 ID','游戏','原维度','保留维度','类型','移出理由','旧版记录']]
    ids = set()
    for row in records:
        task, game, kind, ability, place = row[:5]
        if place != '主表候选':
            continue
        kept = scope['ability'][game]
        if ability != kept:
            excluded.append([task,game,ability,kept,kind,scope['reasons'][game],
                'https://leiyingshan644-beep.github.io/gamebench-view/evaluation.html?batch=archive&task='+task])
            continue
        ids.add(task)
        team = owners[ability]
        line = [team,'已审' if ability == '响应速度' else '待审'] + row
        exports['single-tasks.csv'].append(line)
        exports[f'single-{team}.csv'].append(line)
    h, *budgets = read('review-budget.csv')
    exports['single-budget.csv'] = [h] + [b for b in budgets if b[0] in ids]
    exports['single-excluded.csv'] = excluded
    assert len(ids) == 170 and len(excluded) == 66
    assert {r[0] for r in exports['single-budget.csv'][1:]} == ids
    return exports


if __name__ == '__main__':
    for filename, rows in build().items():
        with (ROOT/filename).open('w',encoding='utf-8-sig', newline='') as f:
            csv.writer(f, lineterminator='\n').writerows(rows)
