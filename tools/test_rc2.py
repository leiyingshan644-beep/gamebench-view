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
        from tools.build_library import embedded
        page = (ROOT / 'games.html').read_text()
        data = json.loads((ROOT / 'rc2-catalog.json').read_text())
        example = json.loads(embedded(page, 'taskExample'))
        task = next(g['nodes'][example['task_id']] for c in data['classes'].values()
                    for g in c['games'] if example['task_id'] in g['nodes'])
        self.assertEqual(task['card_sha256'], example['card_sha256'])
        self.assertEqual(task['evidence'], example['rules']['胜利条件'])
        self.assertEqual(len(example['rules']), 7)
        for game in ['clickerheroes', 'mindustry', 'aim-trainer', 'gw-tetris',
                     'shapez', 'gcompris', 'emoji-match', 'vizdoom', 'sonic', 'pysolfc']:
            ext = 'svg' if game in ('sonic', 'pysolfc') else 'png'
            cover = ROOT / 'game-library' / f'rc2-{game}.{ext}'
            if ext == 'svg':
                self.assertIn('示意', cover.read_text())
            else:
                self.assertTrue(cover.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'))
