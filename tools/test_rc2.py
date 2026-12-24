"""Public RC2 navigation must use the same accepted IDs as the engineering manifest."""
import csv
import json
from collections import Counter
from unittest import TestCase

from tools.build_rc2 import ROOT, build


class Catalog(TestCase):
    def test_shared_index(self):
        data = build()
        self.assertEqual(data, json.loads((ROOT / 'rc2-catalog.json').read_text()))
        self.assertFalse(data['eligible_for_score'])
        self.assertEqual((data['games'],data['simulations'],data['total'],data['candidates']), (36,6,240,245))
        nodes = {k:n for c in data['classes'].values() for g in c['games'] for k,n in g['nodes'].items()}
        with (ROOT / 'rc2-tasks.csv').open(encoding='utf-8-sig') as handle:
            rows = list(csv.DictReader(handle))
        self.assertEqual(Counter(r['任务 ID'] for r in rows), Counter(nodes.keys()))
        self.assertEqual(Counter(r['类型'] for r in rows),dict(Level=98,Match=35,Mission=30,Skill=77))
        self.assertEqual(sum(r['游戏或环境']=='GCompris' for r in rows),39)
        self.assertNotIn('gcompris-sound-1',nodes)
        for r in rows:
            n = nodes[r['任务 ID']]
            self.assertEqual((r['判据'],r['任务卡 SHA256'],r['目录版本']),
                             (n['evidence'], n['card_sha256'], data['commit']))

    def test_entry_points(self):
        self.assertEqual((ROOT/'games.html').read_bytes(),(ROOT/'index.html').read_bytes())
        for name in ('games.html','design.html','evaluation.html'):
            self.assertIn('src="rc2.js?',(ROOT/name).read_text())
        self.assertIn(build()['commit'][:7],(ROOT/'rc2.js').read_text())

    def test_gallery_observations_and_example(self):
        cases = json.loads((ROOT/'review-cases.json').read_text())['items']
        nodes = {k:n for c in build()['classes'].values() for g in c['games'] for k,n in g['nodes'].items()}
        self.assertEqual(set(cases),set(nodes)|{'neverball_v4_easyhalfpipe','neverball_v4_roundlaby','neverball_v4_slalom'})
        self.assertEqual(Counter(c['place'] for c in cases.values()),{'主表候选':235,'补充仿真':6,'任务链':2})
        self.assertEqual(sum(c['changed'] for c in cases.values()),26)
        speed=[r['speed'] for r in cases.values() if 'speed' in r]
        self.assertEqual(Counter(r['family'] for r in speed),{'gcompris':15,'aim':1,'doom':3,'xr':1})
        self.assertEqual(cases['reactnow-fish-1']['speed']['example']['score'],80.8333)
        self.assertEqual(cases['reactnow-fish-1']['status'],'未通过')
        for r in speed:
            self.assertEqual(r['example']['clock'],'real')
            self.assertEqual(r['points'],[100,85,70,50,30,15,5])
            self.assertEqual(len(set(r['edges'])),7)
        for t,c in cases.items():
            self.assertEqual(len(c['rules']),7)
            if 'speed' in c:
                self.assertIn('无准备或暂停阶段',c['rules']['资源预算'])
            self.assertEqual(c['status']=='未解锁','reference' in c)
            if 'reference' in c:
                self.assertFalse(c['measures'])
            else:
                self.assertTrue(c['measures'])
                self.assertTrue(all(len(m)==4 for m in c['measures']))
                self.assertLessEqual(c['actions'],160)
                self.assertLessEqual(c['turns'],20)
            if c['changed']:
                self.assertNotEqual(nodes[t]['card_sha256'],c['card'])
                self.assertNotEqual(c['old'],c['rules']['胜利条件'])
        self.assertEqual(cases['clickerheroes_early_investment']['status'],'未通过')
        from tools.review_csv import render
        self.assertEqual((ROOT/'review-tasks.csv').read_text(encoding='utf-8-sig'),render())
        for game in ['clickerheroes', 'mindustry', 'aim-trainer', 'gw-tetris',
                     'shapez', 'gcompris', 'emoji-match', 'vizdoom', 'sonic', 'pysolfc']:
            ext = 'svg' if game in ('sonic', 'pysolfc') else 'png'
            cover = ROOT / 'game-library' / f'rc2-{game}.{ext}'
            if ext == 'svg':
                self.assertIn('示意', cover.read_text())
            else:
                self.assertTrue(cover.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'))
