"""Export the public task review without altering the 240-row RC2 archive."""
from pathlib import Path
import csv
import io
import json

ROOT = Path(__file__).resolve().parents[1]


def render():
    payload = json.loads((ROOT/'review-cases.json').read_text())
    with (ROOT/'rc2-tasks.csv').open(encoding='utf-8-sig') as f:
        rows = {r['任务 ID']:r for r in csv.DictReader(f)}
    out = io.StringIO()
    w = csv.writer(out, lineterminator='\n')
    w.writerow(['任务 ID','游戏或环境','类型','能力','收录','目标','当前判据','旧判据','诊断批次',
                '历史判定','动作块','决策轮数','检查项 / 目标 / 实际结果 / 核对','备注','公开卡 SHA256','判据版本','速度参考程序分（非模型）','分项对照口径','当前资源预算','参考及时率','参考准确率','参考完成度','参考P50毫秒','参考P90毫秒'])
    marks = {True:'达标',False:'未达标',None:'缺证'}
    for t,x in payload['items'].items():
        r = rows.get(t)
        if not r and not t.startswith('neverball_v4_'):
            raise ValueError(t)
        rules = x['rules']
        checks = ' ｜ '.join(f'{k} / {target} / {actual} / {marks.get(mark,mark)}'
                            for k,target,actual,mark in x['measures'])
        w.writerow([t,r['游戏或环境'] if r else 'Neverball',r['类型'] if r else 'Level',
                    r['能力'] if r else '动作控制',x['place'],rules['当前任务'],rules['胜利条件'],x.get('old',''),
                    x['batch'],x['status'],x.get('actions',''),x.get('turns',''),checks,
                    x['note']+x.get('reference',''),x['public'],payload['code'],
                    x['speed']['example']['score'] if 'speed' in x else '',
                    '历史规则' if 'speed' in x else '当前判据对照',rules['资源预算'],
                    *[x.get('speed',{}).get('example',{}).get(k,'') for k in ('timely_rate','accuracy','completion_rate','p50_ms','p90_ms')]])
    return out.getvalue()


if __name__ == '__main__':
    (ROOT/'review-tasks.csv').write_text(render(),encoding='utf-8-sig')
