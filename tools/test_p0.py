import json
from pathlib import Path
from unittest import TestCase


class Pilot(TestCase):
    def test_isolation(self):
        def load(file):
            data=json.loads((Path(__file__).resolve().parents[1]/file).read_text())
            return [g for c in data['classes'].values() for g in c['games']]
        base={k for g in load('task-structures.json') for k in g['nodes']}
        games=load('p0-structures.json')
        self.assertEqual([len(g['nodes']) for g in games],[12,15,3,3])
        ids=[k for g in games for group in g['groups'] for k in group['ids']]
        self.assertEqual((len(base),len(ids),len(set(ids))),(179,33,33))
        self.assertFalse(base.intersection(ids))
        for g in games:
            self.assertCountEqual(list(g['nodes']),[k for group in g['groups'] for k in group['ids']])
            for k,n in g['nodes'].items():
                for parent in n['requires']:
                    self.assertEqual(g['nodes'][parent]['requires'],[])
