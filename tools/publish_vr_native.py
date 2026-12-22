"""Refresh only the supplemental VR checks. Keep dev1 and the scores untouched."""
from collections import Counter, defaultdict
from pathlib import Path
import csv
import json
import subprocess
import sys

ROOT=Path(__file__).resolve().parents[1]
APE='xr-ape-pilot-v1'


def load(source,name):
    return list(map(json.loads,(source/name).read_text().splitlines()))


def save(name,fields,rows):
    with (ROOT/name).open('w',encoding='utf-8-sig',newline='') as out:
        w=csv.DictWriter(out,fieldnames=fields,lineterminator='\n')
        w.writeheader()
        w.writerows(rows)


def export(repo):
    src=repo/'scripts'/'vr_feedback'
    version=subprocess.check_output(['git','rev-parse','HEAD'],cwd=repo,text=True).strip()
    if subprocess.check_output(['git','status','--porcelain','--','scripts/vr_feedback'],cwd=repo):
        raise ValueError('Commit feedback evidence first')
    with (ROOT/'v5-acceptance.csv').open(encoding='utf-8-sig') as f:
        ledger=list(csv.DictReader(f))
    index={r['任务ID']:r for r in ledger}
    items=defaultdict(list)
    rows=[]
    for name in ['levels.jsonl','remaining.jsonl']:
        for x in load(src,name):
            t=x['id']
            if not all(x[k] is True for k in ['native_win','wrong_drop_rejected','idle_rejected','pre_release_rejected']):
                raise ValueError(t)
            items[t].append(x)
            hits=' / '.join(str(e['action']) for e in x['pulses'] if e['duration_ms']==90)
            rows.append(dict(任务ID=t,复验局次=len(items[t]),关卡=index[t]['题名'],参考程序动作步数=x['actions'],
                             试验='参考操作',原生通关='是',错放或错误路线未通过='是',终局前一步未通过='是',
                             吸附脉冲所在操作步=hits,原生计时秒='',布局或路线摘要=x['layout'],
                             测试版本='f3b9f3e' if name=='levels.jsonl' else version[:10],
                             说明='WebXR 同布局重开，参考程序读取内部几何。步数含负例，未验证感知依赖。'))
    details={}
    for t,pair in items.items():
        if len(pair)!=2 or pair[0]['layout']!=pair[1]['layout']:
            raise ValueError('Missing matching reset '+t)
        steps=[r['actions'] for r in pair]
        details[t]=dict(steps=steps,game='万象归形')
    runs=load(src,'ape.jsonl')
    if [(r['condition'],r['native_win']) for r in runs]!=[('reference',True),('straight',False),('idle',False),('reference',True)]:
        raise ValueError('Invalid controls')
    for i,x in enumerate(runs,1):
        label=dict(reference='固定手柄路线',straight='走错路线',idle='原地等待')[x['condition']]
        rows.append(dict(任务ID=APE,复验局次=i,关卡='Ape Climb VR · 攀登终点',参考程序动作步数=x['actions'],
                         试验=label,原生通关='是' if x['native_win'] else '否',错放或错误路线未通过='是' if label=='走错路线' else '',
                         终局前一步未通过='是' if x['native_win'] else '',吸附脉冲所在操作步='',原生计时秒=x['time_s'],
                         布局或路线摘要=x['route_sha256'] if x['native_win'] else '',测试版本=version[:10],
                         说明='WebXR。完赛由原作计时器判定。两条负例应不通关，固定动作不依赖反馈。'))
    details[APE]=dict(steps=[x['actions'] for x in runs if x['native_win']],game='Ape Climb VR',
                      seconds=[x['time_s'] for x in runs if x['native_win']])
    stats=Counter()
    for t,row in index.items():
        row['dev1状态']=row['状态']
        if t in details:
            if row['状态']=='本地四项通过':
                raise ValueError('Duplicate check '+t)
            row['状态']='原生 VR 独立复验'
            row['执行入口']='scripts.vr_feedback'
            for k in ('正例','错误操作','近失','复位'):
                row[k]='通过'
            row['参考动作块数']=' / '.join(map(str,details[t]['steps']))
        stats[row['状态']]+=1
    save('v5-vr-checks.csv',rows[0].keys(),rows)
    save('v5-current-acceptance.csv',ledger[0].keys(),ledger)
    out=dict(commit=version,tasks=details,counts=stats,modes=load(src,'modes.jsonl'))
    (ROOT/'v5-vr-native.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')


if __name__=='__main__':
    export(Path(sys.argv[1]).resolve())
