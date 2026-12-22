"""Rebuild the public engineering index from the published evaluation snapshot."""
from collections import Counter
from pathlib import Path
import csv, io, json, re, sys

ROOT = Path(__file__).resolve().parents[1]
TYPES = dict(Level='关卡', Match='对局', Mission='任务链', Skill='专项技能')
DIMS = '视觉空间 非视觉感知 语言与情境 学习与记忆 推理与规划 知识应用 动作控制 响应速度'.split()

# Game roadmap and the current tasks are intentionally separate.
# A game can have e.g. a Level roadmap but only a local Skill in the snapshot.
GAMES = """汉诺塔|Level|Level|三盘归位 → 四盘归位 → 加入移盘方向约束
关灯谜题|Level|Level|小棋盘 → 大棋盘 → 改变开关联动规则
扫雷|Match|Match|固定开局方式，逐档提高布雷密度，每局揭开所有安全格
Wordle|Match|Match|每局六猜，按词频与重复字母控制难度，分类列词另归 Skill
Freedoom|Level|Level|从指定地图入口到出口，需红钥匙时核对拾取与开门事件
Astray|Level|Level|抵达迷宫出口后换图，逐步增加岔路和惯性控制要求
俄罗斯方块|Match|Mission|固定局长与胜负条件再提升落速，当前只截取得分里程碑
Helltaker|Level|Skill|从第一章解谜到后续章节，指定格停步仅练习定位
数字华容道|Level|Level|从短解到长解，按布局复原，键位迁移单列技能
推箱子|Level|Level|按原版地图逐关入库，另用最短解与死锁数量检验难度
Teeworlds|Match|Skill|短局对战逐档换对手，长局可拆成补给与交战分支
Xonotic|Match|Skill|固定地图和胜利条件，逐档提高对手难度
DDNet|Level|Skill|从教学图完赛到后续地图，以完整计时为准
Hextris|Match|Mission|先定单局胜负规则，再逐档提高节奏，当前只有得分目标
Hedgewars|Match|Skill|以固定队伍完成对局，长局可拆为救援与清场
HoloCure|Level|Skill|以关卡结算为终点，长局另设升级与首领里程碑
Neverball|Level|Level|从 Easy 01 到 25，按每张图的金币门槛和时限进入终点
Slime Rancher Demo|Mission|Skill|核实试玩范围后，从捕获分支到养殖或交易
SuperTux|Level|Skill|改从原关起点出发，核验终点与下一关解锁
SuperTuxKart|Level|Level|逐条赛道完赛，限时挑战保留为同赛道变体
TrackMania Nations Forever|Level|Skill|从 A01 完赛到后续赛道，用奖牌做同图挑战
0 A.D.|Mission|Mission|建立经济后分选资源供给或混合编队，长对局拆分验收
Factorio Demo|Mission|Mission|取得材料后分别走冶炼和供能路线
Mineclonia|Mission|Mission|采集橡木后分为制作与定向交付，按父节点快照复位
OpenTTD|Mission|Mission|建站后分为首次交付和预算控制，核对同一线路
2048|Match|Mission|完整局以目标方块为胜利，当前以低阶合成和局面约束为里程碑
Clicker Heroes|Mission|Mission|积累现金后分为投资和保留流动性两条路线
Endless Sky|Mission|Mission|采购补给后按载重和现金约束选择货运分支
韦诺之战|Mission|Mission|招募后在同一战局中分为驻防与护送
Emoji Match|Match|Skill|完整轮组结算后提高干扰强度，现有题仅覆盖首轮
Two Hands|Level|Level|从基础双锁到距离与高度变化，提交计划仅证明游戏结果
万象归形|Level|Level|完成整幅拼图后换布局，悬停与绕障归入技能
密室逃脱|Level|Level|从房间入口到脱出，独立移动路线归入技能
拾径|Level|Level|在限步内到达终点，单独瞄准与复腕归入技能
Ape Climb VR|Level|Level|从起点攀至终点，起撑与控高独立练习
QuestBox|Skill|Skill|并列检查命中、双手协调和选择性反应，不要求按顺序完成"""

def classify(tid, default):
    if tid.startswith(('v3-xr-', 'word-', 'v3-clue-')) or tid in {
        'lights-memory','slide-remap','wordle-category-v1'}:
        return 'Skill'
    if tid in {'teeworlds_dm1_armor_shotgun','freedoom_red_key_exit','hedgewars_field_medic'}:
        return 'Mission'
    return default

def build():
    games = {g:dict(primary=p, default=d, plan=plan, source='游戏')
             for g,p,d,plan in (line.split('|') for line in GAMES.splitlines())}
    with (ROOT/'evaluation.csv').open(encoding='utf-8-sig') as f:
        rows=list(csv.DictReader(f))
    tasks={}
    for r in rows:
        g,t=r['游戏'],r['任务ID']
        if g not in games:
            if g.endswith(' 规则练习') and g.removesuffix(' 规则练习') in {'Mineclonia','OpenTTD','Factorio','Endless Sky','韦诺之战'}:
                games[g]=dict(primary='Mission', default='Mission', source='规则练习', plan='按配方、预算或路径建立分支。独立仿真不继承原游戏进度')
            elif t.startswith('chc-') or t in {'xr-gh','xr-gk'}:
                games[g]=dict(primary='Skill', default='Skill', source='专项环境',plan='固定其他条件，分别改变信号、干扰或精度，按实际可验证的能力归类')
            else:
                raise ValueError('Review new game '+g)
        kind=classify(t,games[g]['default'])
        assert t not in tasks and kind in TYPES and r['能力'] in DIMS+['不计能力分']
        tasks[t]=dict(game=g,title=r['关卡'],kind=kind,ability=r['能力'],track=r['V4去向'],
                      legacy=r['历史ID'],note=r['局限'])
    assert len(tasks)==179 and set(games)=={v['game'] for v in tasks.values()}
    assert Counter(v['kind'] for v in tasks.values())==dict(Level=74,Match=12,Mission=42,Skill=51)
    assert Counter(v['source'] for v in games.values())=={'游戏':36,'规则练习':5,'专项环境':16}
    assert all(g['primary'] in TYPES for g in games.values())
    for g in games.values():
        del g['default']
    # Cross-check exact game IDs and old task aliases from the game gallery.
    page=(ROOT/'games.html').read_text()
    gallery=json.loads(re.search('id="snapshot">(.*?)</script>',page,re.S)[1])['benchmark']['games']
    aliases={v['legacy']:k for k,v in tasks.items() if v['legacy']}
    for gid,info in gallery.items():
        names={tasks[aliases.get(t['id'],t['id'])]['game'] for t in info['levels']}
        assert len(names)==1
        game=games[names.pop()]
        assert game['source']=='游戏' and 'gid' not in game
        game['gid']=gid
    assert all(('gid' in g)==(g['source']=='游戏') for g in games.values())
    examples=json.loads((ROOT/'design-examples.json').read_text())
    assert set(examples)==set(TYPES)
    for kind,example in examples.items():
        seen=set()
        for node in example['nodes']:
            key=node['key']
            assert key not in seen and node['ability'] in DIMS
            if kind=='Mission':
                assert (not seen and not node['parent']) or node['parent'] in seen
            else:
                assert not node['parent']
            if node['id']:
                t=tasks[node['id']]
                assert (t['kind'],t['game'],t['ability'])==(kind,example['game'],node['ability'])
            else:
                assert node['state']=='拟新增'
            seen.add(key)
    return dict(version='structure-1',catalog='gamebench-native-v4.0.1',types=TYPES,dimensions=DIMS,
                games=games,tasks=tasks,examples=examples)

def export(data):
    buf=io.StringIO()
    w=csv.writer(buf,lineterminator="\n")
    w.writerow('任务ID 游戏或环境 来源 游戏主类型 单题类型 八维归属 V4去向 题名 局限 后续方向'.split())
    for t,v in data['tasks'].items():
        g=data['games'][v['game']]
        w.writerow([t,v['game'],g['source'],g['primary'],v['kind'],v['ability'],v['track'],v['title'],v['note'],g['plan']])
    js='window.taskDesign = '+json.dumps(data,ensure_ascii=False,indent=1)+';\n'
    for name,raw in [('task-design.js',js.encode()),('task-design.csv',buf.getvalue().encode('utf-8-sig'))]:
        if '--check' in sys.argv:
            assert (ROOT/name).read_bytes()==raw, name
        else:
            (ROOT/name).write_bytes(raw)
    print(Counter(g['source'] for g in data['games'].values()))
    print(Counter(g['primary'] for g in data['games'].values() if 'gid' in g))
    print(Counter(t['kind'] for t in data['tasks'].values()))

if __name__=='__main__':
    export(build())
