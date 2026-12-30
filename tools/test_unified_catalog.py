import csv
import json
import unittest
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

def rows(name):
    with (ROOT/name).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))

class UnifiedCatalog(unittest.TestCase):
    def setUp(self):
        self.data=json.loads((ROOT/'catalog.json').read_text())
        self.tasks=self.data['tasks']

    def test_identity(self):
        ids={t['id'] for t in self.tasks}
        self.assertEqual(len(ids),len(self.tasks))
        self.assertEqual(len(ids),289)
        self.assertEqual(len({(t['game'],t['type'],t['dimension']) for t in self.tasks}),40)
        self.assertEqual(len({t['game'] for t in self.tasks}),40)
        self.assertEqual({r['目录ID'] for r in rows('catalog.csv')},ids)
        self.assertEqual(Counter(t['dimension'] for t in self.tasks),self.data['dimensions'])
        self.assertEqual(Counter(t['type'] for t in self.tasks),dict(Level=121,Match=28,Mission=56,Skill=84))

    def test_coverage(self):
        ids={t['id'] for t in self.tasks if t['bound']}
        pending={t['id'] for t in self.tasks if not t['bound']}
        self.assertEqual({i for route in self.data['paths'].values() for i in route},ids)
        self.assertEqual({r['目录ID'] for r in rows('audit-A.csv')},ids)
        self.assertEqual({r['目录ID'] for r in rows('audit-B.csv')},pending)
        html=(ROOT/'review-details.html').read_text()
        for key in pending:
            self.assertEqual(html.count('id="'+key+'"'),1)
        self.assertFalse(self.data['release'])

    def test_matrix(self):
        self.assertEqual((ROOT/'vlm-plan.html').read_bytes(),(ROOT/'external-matrix.html').read_bytes())
        for file,count in [('external-matrix.csv',108),('skydive.csv',2)]:
            data=rows(file)
            self.assertEqual(len(data),count*8)
            grid=defaultdict(dict)
            for row in data:
                self.assertNotIn('分组',row)
                self.assertEqual(row['版本'],self.data['version'])
                self.assertFalse(row['首试分（0–100）'] or row['共同有效题数'])
                grid[row['实验组']][row['维度']]=int(row['设计条目'])
            self.assertEqual(len(grid),count)
            for dims in grid.values():
                self.assertEqual(dims,self.data['dimensions'])
