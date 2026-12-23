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
