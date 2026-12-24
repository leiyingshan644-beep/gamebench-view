"""The review groups partition the RC3 main tasks by whole games."""
import json
from collections import Counter
from pathlib import Path
from unittest import TestCase

ROOT = Path(__file__).resolve().parents[1]


class Dimensions(TestCase):
    def test_review_partition(self):
        split = json.loads((ROOT / 'rc3-groups.json').read_text())
        cases = json.loads((ROOT / 'review-cases.json').read_text())['items']
        catalog = json.loads((ROOT / 'rc2-catalog.json').read_text())
        games = {key: game['game'] for kind in catalog['classes'].values()
                 for game in kind['games'] for key in game['nodes']}
        # Three additional Neverball trials are attached by review.js.
        for name in ['easyhalfpipe', 'roundlaby', 'slalom']:
            games['neverball_v4_' + name] = 'Neverball'
        owners = {game: team for team, names in split['groups'].items() for game in names}
        self.assertEqual([len(split['groups'][key]) for key in 'AB'], [18, 18])
        main = {k: v for k, v in cases.items() if v['place'] == '主表候选'}
        self.assertEqual({games[k] for k in main}, set(owners))
        self.assertEqual(len(owners), 36)
        self.assertEqual(Counter(owners[games[k]] for k in main), {'A': 118, 'B': 117})
        speed = {k for k, v in main.items() if v.get('speed')}
        self.assertEqual(speed, set(split['speedFirstWins']))
        self.assertEqual(Counter(owners[games[k]] for k in speed), {'A': 20})
        priority = [k for k in main if (split['speedFirstWins'][k] <= 1
                    if k in speed else main[k]['status'] == '未通过')]
        self.assertEqual(Counter(owners[games[k]] for k in priority), {'A': 50, 'B': 50})
