"""The single-dimension review must preserve the complete speed cohort."""
import json
from collections import Counter
from unittest import TestCase

from tools.export_single_review import ROOT, build, read


class SingleReview(TestCase):
    def test_review_scope(self):
        split = json.loads((ROOT/'review-scope.json').read_text())
        original = {r[0]:r for r in read('review-tasks.csv')[1:] if r[4]=='主表候选'}
        self.assertEqual([len(split['axes'][team]) for team in 'AB'], [4,4])
        self.assertEqual(set(split['axes']['A']) | set(split['axes']['B']), {r[3] for r in original.values()})
        self.assertEqual(set(split['ability']),{r[1] for r in original.values()})
        exports = build()
        for filename, rows in exports.items():
            self.assertEqual(rows, read(filename))
        active = exports['single-tasks.csv'][1:]
        removed = exports['single-excluded.csv'][1:]
        self.assertEqual(Counter([r[2] for r in active]+[r[0] for r in removed]),Counter(original.keys()))
        self.assertEqual({r[1] for r in removed},set(split['reasons']))
        self.assertEqual({r[3] for r in active},set(split['ability']))
        self.assertEqual(Counter(r[0] for r in active),{'A':88,'B':82})
        for team, status, key, game, kind, axis, *_ in active:
            self.assertIn(axis, split['axes'][team])
            self.assertEqual(axis,split['ability'][game])
            self.assertEqual(status=='已审',axis=='响应速度')
        self.assertEqual({r[2] for r in active if r[1]=='已审'},
                         {t for t,r in original.items() if r[3]=='响应速度'})
        self.assertEqual(sum(r[1]=='已审' for r in active), 20)
        self.assertEqual({r[2] for r in active if r[1]=='已审'},set(split['speedFirstWins']))
        for page in ('design','games','index','dimensions','evaluation'):
            self.assertIn('rc2.js?v=clock640b3a5',(ROOT/(page+'.html')).read_text())
            self.assertIn('group-a.js?v=clock640b3a5',(ROOT/(page+'.html')).read_text())
