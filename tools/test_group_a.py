import csv
import json
from collections import Counter
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
class GroupA(unittest.TestCase):
    def test_current_scope(self):
        a=json.loads((ROOT/'rc4-A.json').read_text())
        index={t['id']:t for t in a['tasks']}
        self.assertEqual(len(index),170)
        self.assertEqual(len({(t['game'],t['dimension'],t['type']) for t in index.values()}),23)
        self.assertEqual(Counter(t['game'] for t in index.values())['Factorio Demo'],5)
        self.assertEqual(Counter(t['dimension'] for t in index.values()),
                         {'推理与规划':38,'动作控制':42,'响应速度':36,'知识应用':54})
        with (ROOT/'rc4-tasks.csv').open(encoding='utf-8-sig') as f:
            rows=list(csv.DictReader(f))
        self.assertEqual(len({r['任务 ID'] for r in rows}),252)
        self.assertEqual(len({r['游戏'] for r in rows}),35)
        self.assertEqual({r['任务 ID'] for r in rows if r['组']=='A'},set(index))
        self.assertEqual(len([r for r in rows if r['组']=='B']),82)
        for k,t in index.items():
            if t['parent']:
                self.assertEqual(index[t['parent']]['game'],t['game'])
            self.assertEqual(t['verified'],bool(t['example']))
        self.assertFalse(a['release'])
        self.assertEqual(len(a['commit']),40)
