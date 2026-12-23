"""Build the public RC2 index from the two accepted ledgers. Keep old runs intact."""
import csv
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NEW = {
    'GCompris': ('gcompris', '桌面'), 'Mindustry': ('mindustry', '桌面'),
    'The Murder of Sonic the Hedgehog': ('sonic', '桌面'), 'PySolFC': ('pysolfc', '桌面'),
    'shapez Demo': ('shapez', '网页与内置'), 'ViZDoom': ('vizdoom', '桌面'),
    'Aim Trainer 3D': ('aim-trainer', '网页与内置'),
}
TITLES = {
    'mindustry-graphite-defense':'石墨供弹', 'mindustry-silicon-split':'分煤炼硅',
    'mindustry-graphite-reserve':'石墨储备', 'recall-order':'场景顺序',
    'recall-reverse':'场景逆序', 'recall-bind':'代号与位置', 'recall-update':'更新代号',
    'speed-doom-basic':'限时首击 · Basic', 'speed-doom-simpler':'限时首击 · Simpler',
    'hearing-doom-basic':'听声定位', 'pysol-families':'同花三张', 'retention-home':'路线保持',
    'echo-take-cover':'听声避弹', 'reflex-intercept':'绿线拦截',
    'listen-line-volley':'双耳火力统计', 'rapid-aim-switch':'实时换靶',
    'gcompris-instruments-3':'乐器听辨 · 第 3 关',
}
METHOD = {'GCompris':'原作脚本与受控条件','Mindustry':'波次与防守记录',
          'The Murder of Sonic the Hedgehog':'剧情选择核对','shapez Demo':'枢纽交付判定',
          'PySolFC':'原作牌局结算','ViZDoom':'场景事件与操作记录','Aim Trainer 3D':'实时换靶判定'}


def caption(key, r):
    goal = r['goal']
    if key in TITLES:
        return TITLES[key]
    if key.startswith('drops-'):
        return r['family']+' · 第 '+key.split('-')[-1]+' 组'
    if key.startswith(('reactnow-', 'gcompris-melody-', 'gcompris-mazehold-')):
        return r['family']+' · 第 '+key.split('-')[-1]+' 关'
    return goal.split('。')[0].split(' · ')[0][:26]


def build():
    def load(key):
        return json.loads((ROOT/(key+'.json')).read_text())
    eng, old, src = map(load, ('v5-engineering','v5-p1b','v5-structures'))
    base = old['tasks']
    if (eng['eligible_for_score'] or eng['base']!=old['version'] or set(base)&eng['tasks'].keys()
            or eng['base_cards']!={k:r['card_sha256'] for k,r in base.items()}):
        raise ValueError('Incompatible engineering ledgers')
    all_rows = base | eng['tasks']
    keep = {k:r for k,r in all_rows.items() if r['accepted']}
    if (len(all_rows)!=eng['total'] or len(keep)!=eng['accepted'] or
            any(r.get('score_eligible') or len(r['checks'])!=6 or
                not all(v is True or f=='dependency' and v=='n/a' for f,v in r['checks'].items())
                for r in keep.values())):
        raise ValueError('Acceptance mismatch')
    classes=src['classes']
    for c in classes.values():
        for g in c['games']:
            nodes=g['nodes']
            for key in list(nodes):
                r=base[key]
                if key not in keep:
                    del nodes[key]
                    continue
                n=nodes[key]
                if (g['kind'],g['game'],n['ability'])!=(r['kind'],r['game'],r['ability']):
                    raise ValueError(key)
                n.update(evidence=r['rule'],method=r['method'].split(' · ')[0],note=r['note'])
            for group in g['groups']:
                group['ids']=[k for k in group['ids'] if k in nodes]
            g['groups']=[group for group in g['groups'] if group['ids']]
        c['games']=[g for g in c['games'] if g['nodes']]
    factory={t['id']:t for t in load('v5-mindustry')['tasks']}
    classes['Mission']['description']='密室与 Mindustry 需要在同局完成前置阶段，Mineclonia 继承父存档。其余按题目条件独立启动。'
    for key,r in eng['tasks'].items():
        if key not in keep:
            continue
        kind,name=r['kind'],r['game']
        games=classes[kind]['games']
        g=next((g for g in games if g['game']==name),None)
        if not g:
            g=dict(game=name,kind=kind,primary=kind,source='游戏',nodes={},groups=[])
            games.append(g)
        family=factory.get(key,{}).get('family') or r.get('family') or ('声音配对' if key.startswith('gcompris-sound-') else r['ability'])
        group=next((a for a in g['groups'] if a['label']==family),None)
        if not group:
            group=dict(label=family,mode='sequence' if kind=='Level' else 'independent',ids=[])
            g['groups'].append(group)
        group['ids'].append(key)
        g['nodes'][key]=dict(title=caption(key,r),goal=r['goal'],evidence=r['win'],ability=r['ability'],
                             method=METHOD[name],track=family,requires=[],origin='RC2',note='',
                             record=r['evidence'],protocol=r.get('protocol','admission.md'))
        if key in factory:
            g['nodes'][key].update(title=factory[key]['title'],requires=factory[key]['requires'],
                                   note='从空线开始，在同一局完成所需前置阶段。')
    seen, games, axes, game_axes = set(),set(),Counter(),Counter()
    for kind,c in classes.items():
        for g in c['games']:
            ids=[i for a in g['groups'] for i in a['ids']]
            if Counter(ids)!=Counter(g['nodes'].keys()) or seen.intersection(ids):
                raise ValueError('Invalid group '+g['game'])
            seen.update(ids)
            for k,n in g['nodes'].items():
                r=keep[k]
                n.update(checks=r['checks'],card_sha256=r['card_sha256'])
                if not set(n['requires'])<=g['nodes'].keys():
                    raise ValueError(k)
                axes[n['ability']]+=1
                if g['source']=='游戏':
                    games.add(g['game'])
                    game_axes[n['ability']]+=1
                elif k not in eng['simulations']:
                    raise ValueError(k)
    if seen!=keep.keys() or axes!=eng['counts'] or game_axes!=eng['game_counts']:
        raise ValueError('Published coverage mismatch')
    return dict(version=eng['version'],catalog='engineering',commit=eng['commit'],baseCommit=old['commit'],
                eligible_for_score=False,total=len(keep),candidates=len(all_rows),games=len(games),
                simulations=len(eng['simulations']),classes=classes,platforms={k:list(v) for k,v in NEW.items()})


def write(data):
    (ROOT/'rc2-catalog.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    with (ROOT/'rc2-tasks.csv').open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.writer(f,lineterminator='\n')
        w.writerow(['任务 ID','游戏或环境','来源','类型','能力','任务族','题名','目标','判据','前置','验收','任务卡 SHA256','目录版本'])
        for kind,c in data['classes'].items():
            for g in c['games']:
                for a in g['groups']:
                    for k in a['ids']:
                        n=g['nodes'][k]
                        w.writerow([k,g['game'],g['source'],kind,n['ability'],a['label'],n['title'],n['goal'],
                                    n['evidence'],' '.join(n['requires']),'工程通过',n['card_sha256'],data['commit']])


if __name__=='__main__':
    write(build())
