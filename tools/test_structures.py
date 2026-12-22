"""The engineering view must be a lossless index of the published task IDs."""
import json
from unittest import TestCase
from tools.task_design import build as design
from tools.task_structures import build, ROOT
from tools.build_scores import read

class Structures(TestCase):
    def test_rendered_structure(self):
        catalog=build(design())
        self.assertEqual(json.loads((ROOT/'task-structures.json').read_text()),catalog)
        guide={r['id']:r for r in read('evaluation.html','guide')}
        seen=[]
        proposals=[]
        for k,c in catalog['classes'].items():
            self.assertIn(c['default'],[g['game'] for g in c['games']])
            for g in c['games']:
                self.assertEqual(k,g['kind'])
                ids=[i for group in g['groups'] for i in group['ids']]
                self.assertCountEqual(ids,list(g['nodes']))
                for i in ids:
                    n=g['nodes'][i]
                    self.assertEqual([n['title'],n['ability'],n['goal'],n['evidence'],g['game']],
                                     [guide[i][key] for key in ['title','ability','goal','check','game']])
                    self.assertEqual([],n['requires'])
                    self.assertEqual(k=='Mission',bool(n.get('steps')))
                seen.extend(ids)
                if 'proposal' in g:
                    self.assertEqual('demo_only',g['proposal']['status'])
                    proposals.append(g['game'])
        self.assertEqual(proposals,['Mineclonia'])
        self.assertCountEqual(seen,list(guide))

    def test_single_task_hub(self):
        for page in ['index','games','monitor','paper','design','evaluation']:
            html=(ROOT/(page+'.html')).read_text()
            nav=html.split('class="site-nav"',1)[1].split('</nav>',1)[0]
            self.assertEqual(1,nav.count('href="design.html"'))
            self.assertNotIn('href="evaluation.html"',nav)
