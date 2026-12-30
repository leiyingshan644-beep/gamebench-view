"""Historical RC4 export only. See tools/test_unified_catalog.py for current files.
Build docs/catalog in the benchmark repo with python3 -m scripts.benchmark_catalog --export docs/catalog.
python tools/export_group_a.py ../gb-group-a-review"""
import csv
import json
import subprocess
import sys
from pathlib import Path
from collections import Counter

base=Path(__file__).resolve().parents[1]
repo=Path(sys.argv[1]).resolve()
d=json.loads(subprocess.check_output([sys.executable,'-B','-m','scripts.group_a','catalog'],cwd=repo))
d['commit']=subprocess.check_output(['git','rev-parse','HEAD'],cwd=repo,text=True).strip()
proof=json.loads(subprocess.check_output([sys.executable,'-B','-c',
    "import json;from scripts.group_a.acceptance import references;print(json.dumps(references()))"],cwd=repo))
for t in d['tasks']:
    t['verified']=t['id'] in proof
    t['example']=proof.get(t['id'])
# sha256 is the original scoring manifest, independent of subsequent QA or publishing metadata.
assert d['scope']=='A' and len(d['tasks'])==170
with (base/'single-B.csv').open(encoding='utf-8-sig') as f:
    old=list(csv.DictReader(f))
assert len(old)==82
assert not ({t['game'] for t in d['tasks']}&{r['游戏或环境'] for r in old})
head=['组','版本','任务 ID','游戏','维度','类型','名称','初态','控制','目标','判据','前置','证据','反例','赋分','资源预算','状态','卡片 SHA256','工程参考正例（非模型）']
a=[['A',d['version'],*(t[k] for k in ['id','game','dimension','type','name','start','controls','goal','rule','parent','evidence','negative','formula','budget','status','card_sha256','example'])] for t in d['tasks']]
b=[['B','RC3',r['任务 ID'],r['游戏或环境'],r['能力'],r['类型'],'','','',r['目标'],r['当前判据'],'','','','沿用 RC3',r['当前资源预算'],r['审查状态'],r['公开卡 SHA256'],''] for r in old]
for name,rows in [('A',a),('tasks',a+b)]:
    with (base/f'rc4-{name}.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(head)
        w.writerows(rows)
(base/'rc4-A.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print(d['commit'],d['sha256'],Counter(t['dimension'] for t in d['tasks']))
