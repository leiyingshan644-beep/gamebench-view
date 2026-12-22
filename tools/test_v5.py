import json, csv
from pathlib import Path
from collections import Counter
import unittest


class Review(unittest.TestCase):
    def test_counts(self):
        root=Path(__file__).resolve().parents[1]
        index=json.loads((root/'v5-structures.json').read_text())
        with (root/'v5-review.csv').open(encoding='utf-8-sig') as f:
            rows=list(csv.DictReader(f))
        self.assertEqual(len(rows),233)
        self.assertEqual(Counter(r['处置'] for r in rows),index['counts'])
        ids=[]
        for c in index['classes'].values():
            self.assertIn(c['default'],[g['game'] for g in c['games']])
            for g in c['games']:
                self.assertCountEqual([k for gr in g['groups'] for k in gr['ids']],g['nodes'].keys())
                for k,n in g['nodes'].items():
                    self.assertTrue(set(n['requires'])<=g['nodes'].keys())
                    ids.append(k)
        self.assertCountEqual(ids,[r['任务ID'] for r in rows if r['处置']=='保留'])
        self.assertFalse(index['launch_ready'])
