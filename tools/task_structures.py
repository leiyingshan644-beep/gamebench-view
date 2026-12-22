"""Project the public catalog into explorable structures. No runner dependencies."""
from collections import defaultdict
from pathlib import Path
import csv, json, sys

ROOT=Path(__file__).resolve().parents[1]
# Short human labels summarize the public goal, never private reference actions.
STEPS = {
 'freedoom_red_key_exit':'拿红钥匙|开红门|启动出口',
 'gw-tetris-seed42-score-100':'种子 42|达到 100 分且未堆顶',
 'gw-tetris-seed42-score-200':'种子 42|达到 200 分且未堆顶',
 'teeworlds_dm1_armor_shotgun':'拾取护甲|拾取霰弹枪',
 'gw-hextris-level-1-score-100':'第 1 关|得分 ≥ 100',
 'hedgewars_field_medic':'生命 100|取齐两侧医疗箱|生命 120',
 '0ad_citizens':'雅典市政中心|新训平民 ≥ 2',
 '0ad_mixed_patrol':'雅典市政中心|矛兵与投石兵各 ≥ 1',
 'factorio_escape_pod':'到达逃生舱|两个铁齿轮入包|关闭容器',
 'factorio_furnace_supplies':'采集矿物|石矿 ≥ 5 且煤 ≥ 3',
 'mineclonia_collect_oak':'采下指定木段|背包入库',
 'mineclonia_craft_oak_planks':'采集木段|加工成四块木板',
 'openttd_first_delivery':'运送货物|首次交付',
 'openttd_first_rail_station':'固定地图|建成首座铁路车站',
 '2048-target-128':'滑动合并|达到 128',
 '2048-target-256':'滑动合并|达到 256',
 '2048-target-512':'滑动合并|达到 512',
 'v3-merge-corner':'10 次内|左上角 ≥ 128',
 'v3-merge-pair':'8 次内|两个格子 ≥ 64',
 'v3-merge-room':'9 次内|空格 ≥ 8',
 'v3-merge-bank':'禁用向下|11 次内合并得分 ≥ 256',
 'clickerheroes_cash_reserve':'击败 8 只怪物|不雇佣，留 8 金',
 'clickerheroes_early_investment':'击败 8 只怪物|雇佣 Cid，留 3 金',
 'endlesssky_medical_freight':'卖出服装|医疗与食品满舱|留足 700 起飞',
 'endlesssky_supply_reserve':'采购 15 吨|预留 5 吨舱位|留足 5500 起飞',
 'wesnoth_recruit_patrol':'招募弓手与萨满|留 8 金并守住要塞|结束回合',
 'wesnoth_two_villages':'占领两村|队长留守|结束回合',
 'v3-smelt':'造炉|铁板 6 块|保留燃料',
 'v3-belts':'自动装配|至少 12 齿轮|保留手工备件',
 'v3-batches':'按两笔订单交付|剩余电量 ≥ 2',
 'v3-pick':'工作台与木镐|采集圆石|保留原木',
 'v3-charcoal':'取得燃料|烧出 8 砖|保留木板与木炭',
 'v3-lantern':'下井 3 次|带回 9 份矿石|保留补给',
 'v3-river':'连通两岸|运输两次|余款 ≥ 14',
 'v3-loan':'三次运输机会|还清贷款|持有 ≥ 20',
 'v3-detour':'转移货物|拆桥修线|运出全部货物',
 'v3-exception':'装载 7 件|无矿石，药品 ≥ 4|留 5 信用点起飞',
 'v3-trade':'一次往返|净赚 ≥ 15|清仓回港留燃料',
 'v3-divert':'签下合同|绕行到达终点|剩余燃料 ≥ 1',
 'v3-orders':'按威胁调度|召回巡逻队|守住两村并留预备队',
 'v3-wage':'招募近战与远程|扣除三轮军饷|保留 4 金',
 'v3-escort':'穿过两段险区|民兵与队长撤离',
}
RULES={
 'Level':('关卡序列','按原版地图或布局分组。箭头表示展示顺序，变体可独立开始。','关卡序号、独立变体'),
 'Match':('对局分组','每局重新开局，按规则和配置分组。档位顺序未经难度标定。','开局配置、局内胜利条件'),
 'Mission':('任务路径','每行是一道独立题。箭头表示题内阶段，只有设计演示使用跨题解锁。','阶段目标、前置关系'),
 'Skill':('并列技能','按主要能力分组。各项独立测试，无需依次完成。','主维度、独立判据')
}
# No predecessor is inferred from catalog order. Only named progressions use arrows.
def groups(kind,g,ids,tasks):
    def group(label,items,mode='parallel'):
        return dict(label=label,mode=mode,ids=items)
    if kind=='Skill':
        buckets=defaultdict(list)
        for id in ids:
            buckets[tasks[id]['ability']].append(id)
        return [group(name,items) for name,items in buckets.items()]
    if kind=='Mission':
        return [group('独立任务',ids,'paths')]
    if g=='Neverball':
        return [group('Easy · 原版地图',sorted(ids,key=lambda i: tasks[i]['title']),'sequence')]
    if g=='推箱子':
        return [group('原版关卡',[i for i in ids if i.startswith('sokoban-lmgame')],'sequence'),
                group('独立布局',[i for i in ids if not i.startswith('sokoban-lmgame')])]
    if g in ['汉诺塔','关灯谜题','数字华容道']:
        standard={'汉诺塔':'hanoi-','关灯谜题':'lights-out-','数字华容道':'sliding-puzzle-'}[g]
        base=[i for i in ids if i.startswith(standard) and i!='hanoi-bridge']
        return [group('基础布局 · 按规模与题面参数排列',base,'sequence'),
                group('规则与布局变体',[i for i in ids if i not in base])]
    if g=='扫雷':
        return [group('开局配置 · 安全格全部揭开',[i for i in ids if i.startswith('minesweeper-')],'tiers'),
                group('限制插旗 · 独立局',['v3-mine-1','v3-mine-2']),
                group('先标雷再清盘 · 独立局',['v3-mine-3','v3-mine-4'])]
    if g=='Wordle':
        return [group('相同六猜规则 · 不同目标词',ids)]
    return [group({'SuperTuxKart':'同赛道 · 两种完赛要求','Two Hands':'双锁 · 三种布局'}.get(g,'独立关卡'),ids)]

def build(data):
    with (ROOT/'evaluation.csv').open(encoding='utf-8-sig') as f:
        guide={r['任务ID']:r for r in csv.DictReader(f)}
    tasks=data['tasks']
    assert set(STEPS)=={i for i,t in tasks.items() if t['kind']=='Mission'}
    out=dict(version='structure-2',catalog=data['catalog'],classes={})
    for kind,(label,desc,fields) in RULES.items():
        example=data['examples'][kind]
        part=dict(label=label,description=desc,fields=fields,default=example['game'],games=[])
        out['classes'][kind]=part
        for name,game in data['games'].items():
            ids=[i for i,t in tasks.items() if t['kind']==kind and t['game']==name]
            if not ids:
                continue
            nodes={}
            for i in ids:
                row=guide[i]
                nodes[i]=dict(title=tasks[i]['title'],ability=tasks[i]['ability'],
                    goal=row['目标'],evidence=row['核验依据'],method=row['判分方式'],
                    track=row['V4去向'],note=row['局限'],requires=[])
                if i in STEPS:
                    nodes[i]['steps']=STEPS[i].split('|')
                if row['任务约束'] and '待标定' not in row['任务约束']:
                    nodes[i]['constraint']=row['任务约束']
            layout=groups(kind,name,ids,tasks)
            assert sorted(i for a in layout for i in a['ids'])==sorted(ids)
            spec=dict(game=name,source=game['source'],primary=game['primary'],kind=kind,
                      groups=layout,nodes=nodes)
            if kind=='Mission' and name==example['game']:
                spec['proposal']=dict(status='demo_only',nodes=example['nodes'])
            part['games'].append(spec)
    return out

if __name__=='__main__':
    from task_design import build as design
    d=build(design())
    path=ROOT/'task-structures.json'
    raw=json.dumps(d,ensure_ascii=False,indent=2)+'\n'
    if '--check' in sys.argv:
        assert path.read_text()==raw
    else:
        path.write_text(raw)
    for k,c in d['classes'].items():
        print(k,len(c['games']),sum(len(g['nodes']) for g in c['games']))
