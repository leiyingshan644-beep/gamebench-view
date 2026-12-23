"""Only accept the public engineering ledger and CSV, never experiment or profile data."""
import csv
import json
import io
import hashlib
from pathlib import Path
import sys

ROOT=Path(__file__).resolve().parents[1]


def publish(folder):
    raw=(folder/'p1b.json').read_bytes()
    data=json.loads(raw)
    expected=data.pop('sha256')
    if hashlib.sha256((json.dumps(data,sort_keys=True,ensure_ascii=False,indent=2)+'\n').encode()).hexdigest()!=expected:
        raise ValueError('Wrong P1b ledger digest')
    if data['eligible_for_score'] is not False or data['version']!='gamebench-v5-rc1.p1b':
        raise ValueError('Not an engineering table')
    ids=json.loads((ROOT/'v5-checks.json').read_text())['status']
    if data['tasks'].keys()!=ids.keys():
        raise ValueError('Task catalog mismatch')
    table=(folder/'acceptance.csv').read_bytes()
    rows=list(csv.DictReader(io.StringIO(table.decode('utf-8-sig'))))
    if len(rows)!=len(ids) or {r['任务ID'] for r in rows}!=set(ids):
        raise ValueError('Task CSV mismatch')
    for row in rows:
        rec=data['tasks'][row['任务ID']]
        if (row['代码版本']!=data['commit'] or row['状态']!=rec['status']
                or row['任务卡SHA256']!=rec['card_sha256']):
            raise ValueError('Stale row')
    (ROOT/'v5-p1b.json').write_bytes(raw)
    (ROOT/'v5-current-acceptance.csv').write_bytes(table)
    print(data['counts'])


if __name__=='__main__':
    publish(Path(sys.argv[1]))
