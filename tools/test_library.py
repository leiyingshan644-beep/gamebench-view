"""Regression checks for the catalog and the separate published results."""
from unittest import TestCase

from tools.build_library import ROOT, build
from tools.build_scores import read


class Library(TestCase):
    def test_published_pages_match_catalog(self):
        page = build()
        for name in ['index.html', 'games.html']:
            self.assertTrue(page == (ROOT / name).read_text(), 'Run python3 tools/build_library.py')
        library = read('games.html', 'snapshot')['benchmark']
        guide = read('evaluation.html', 'guide')
        levels = [level for game in library['games'].values() for level in game['levels']]
        self.assertEqual(len(guide), library['total'])
        self.assertEqual({level['id'] for level in levels},
                         {t['id'] for t in guide if t['method'] != '独立仿真规则'})
        for view in ['domains', 'eight']:
            self.assertEqual(sum(r['games'] for r in library[view]), len(levels))
            self.assertEqual(sum(r['sims'] for r in library[view]), len(guide) - len(levels))

    def test_task_links_use_published_ids(self):
        scored = read('monitor.html', 'current-scores')['items']
        guide = read('evaluation.html', 'guide')
        self.assertEqual({t['source'] for t in guide if t['source']},
                         {row['task_id'] for row in scored})
        for task in guide:
            if task['replay']:
                self.assertTrue((ROOT / task['replay'].split('?')[0]).is_file(), task['id'])
