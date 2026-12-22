"""Import only public QA statuses and the audit CSV from a verified dev bundle."""
from collections import Counter
import csv
from hashlib import sha256
import json
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parents[1]


def export(folder):
    plan=json.loads((folder/'manifest.json').read_text())
    suite=plan.pop('suite_sha256')
    raw=(json.dumps(plan,ensure_ascii=False,sort_keys=True,indent=2)+'\n').encode()
    if sha256(raw).hexdigest()!=suite or plan['eligible_for_score']:
        raise ValueError('Expected a verified development manifest')
    structures=json.loads((ROOT/'v5-structures.json').read_text())
    nodes={t:(kind,g['game'],n['ability'],n['requires'],n['evidence'])
           for kind,c in structures['classes'].items() for g in c['games'] for t,n in g['nodes'].items()}
    tasks=plan['tasks']
    if len(tasks)!=len(nodes) or {j['id']:(j['kind'],j['game'],j['ability'],j['requires'],j['evidence'])
                                 for j in tasks}!=nodes:
        raise ValueError('Review and manifest disagree')
    status={j['id']:j['stage'] for j in tasks}
    if Counter(status.values())!=plan['stages']:
        raise ValueError('Bad totals')
    table=folder/'acceptance.csv'
    with table.open(encoding='utf-8-sig') as f:
        rows=list(csv.DictReader(f))
    if [r['任务ID'] for r in rows]!=list(status):
        raise ValueError('Audit mismatch')
    public=dict(version=plan['version'],commit=plan['commit'],suite_sha256=suite,
                stages=plan['stages'],status=status)
    (ROOT/'v5-checks.json').write_text(json.dumps(public,ensure_ascii=False,indent=2)+'\n')
    (ROOT/'v5-acceptance.csv').write_bytes(table.read_bytes())


if __name__=='__main__':
    export(Path(sys.argv[1]))
