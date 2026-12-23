"""Make the public subset reconcile with its evidence and sibling export."""
import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class FreePreview(unittest.TestCase):
    def test_progress(self):
        data = json.loads((ROOT / 'v5-free.json').read_text())
        factory = json.loads((ROOT / 'v5-mindustry.json').read_text())
        self.assertFalse(data['approved'])
        self.assertFalse(factory['approved'])
        self.assertRegex(data['commit'], r'^[a-f0-9]{40}$')
        self.assertNotEqual(data['commit'], '0' * 40)
        self.assertEqual(data['commit'], factory['commit'])
        self.assertEqual(data['evidence']['mindustry-v2.jsonl'], factory['evidence_sha256'])
        groups = data['games']
        self.assertEqual(len({g['game'] for g in groups}), 8)
        ids = [t['id'] for g in groups for t in g['tasks']]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(len(ids), data['tasks'])
        self.assertEqual(data['verified'], sum(g['verified'] for g in groups))
        self.assertEqual(data['met'], sum(g['met'] for g in groups))
        self.assertEqual(data['minimum'], sum(g['quota'] + 1 for g in groups))
        self.assertEqual(data['shortfall'], sum(max(0, g['quota'] + 1 - g['verified']) for g in groups))
        for g in groups:
            self.assertEqual(g['met'], g['verified'] > g['quota'])
            self.assertEqual(g['verified'], sum(t['state']=='重复通过' for t in g['tasks']))
            for t in g['tasks']:
                self.assertTrue(t['goal'] and t['win'])
        mi = next(g for g in groups if g['game']=='Mindustry')
        self.assertEqual([t['card_sha256'] for t in mi['tasks']],
                         [t['card']['card_sha256'] for t in factory['tasks']])

    def test_dimension_gaps(self):
        from collections import Counter
        base=json.loads((ROOT/'v5-p1b.json').read_text())['tasks']
        data=json.loads((ROOT/'v5-free.json').read_text())
        current=Counter(t['ability'] for t in base.values() if t['accepted'])
        extra=Counter()
        ids=set(base)
        for g in data['games']:
            for t in g['tasks']:
                self.assertNotIn(t['id'],ids)
                ids.add(t['id'])
                self.assertFalse(t['in_rc1'] or t['score_eligible'])
                if t['ability_status']=='已归类':
                    self.assertEqual(t['state'],'重复通过')
                    extra[g['ability']]+=1
        for t in data['pilots']:
            self.assertNotIn(t['id'],ids)
            ids.add(t['id'])
            self.assertFalse(t['in_rc1'] or t['score_eligible'])
        self.assertEqual(extra,{'语言与情境':10,'知识应用':9})
        self.assertEqual(sum(extra.values()),data['classified'])
        self.assertEqual(sum(current.values()),162)
        self.assertEqual(sum(min(20,n) for n in (current+extra).values()),109)

    def test_engineering(self):
        from collections import Counter
        eng=json.loads((ROOT/'v5-engineering.json').read_text())
        old=json.loads((ROOT/'v5-p1b.json').read_text())
        data=json.loads((ROOT/'v5-free.json').read_text())
        self.assertEqual(eng['commit'],data['commit'])
        self.assertFalse(eng['eligible_for_score'])
        self.assertEqual(eng['base_cards'],{k:t['card_sha256'] for k,t in old['tasks'].items()})
        self.assertFalse(eng['tasks'].keys() & old['tasks'].keys())
        self.assertEqual(set(eng['tasks']),set(eng['previous_increment'])|set(eng['increment'])|{t['id'] for t in data['pilots']}|
                         {t['id'] for g in data['games'] for t in g['tasks'] if t['ability_status']=='已归类'})
        for key,t in eng['tasks'].items():
            self.assertFalse(t['score_eligible'])
            self.assertEqual(len(t['checks']),6)
            self.assertEqual(t['accepted'],all(v is True or k=='dependency' and v=='n/a' for k,v in t['checks'].items()))
            self.assertEqual(t['accepted'],key!='gcompris-sound-1')
        self.assertEqual(len(eng['previous_increment']),20)
        self.assertFalse(set(eng['previous_increment']) & set(eng['increment']))
        counts=Counter(t['ability'] for t in (old['tasks']|eng['tasks']).values() if t['accepted'])
        self.assertEqual(eng['counts'],counts)
        self.assertEqual([counts[k] for k in ['非视觉感知','响应速度','学习与记忆']],[20,23,25])
        self.assertEqual((sum(counts.values()),sum(max(0,20-n) for n in counts.values())),(240,0))

        self.assertEqual(len(eng['increment']),33)
        self.assertEqual(eng['total'],245)
        actual=Counter(r['ability'] for r in (old['tasks']|eng['tasks']).values()
                       if r['accepted'] and r.get('adapter')!='q99-simulation')
        self.assertEqual(eng['game_counts'],actual)
        self.assertEqual((sum(actual.values()),eng['game_remaining']),(234,0))
        self.assertEqual(sum(max(0,20-n) for n in actual.values()),eng['game_remaining'])
        self.assertEqual(Counter(eng['tasks'][k]['kind'] for k in eng['increment']),{'Level':13,'Skill':20})
        self.assertEqual(len(actual),8)
        self.assertGreaterEqual(min(actual.values()),20)
        self.assertEqual(Counter(eng['tasks'][k]['family'] for k in eng['increment']),
                         {'单骰点数':5,'骨牌求和':4,'游鱼点击':6,'旋律复奏':10,'乐器听辨':1,'隐形迷宫':7})
