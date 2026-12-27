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

    def test_clock_routes(self):
        with (ROOT/'a-clock-paths.csv').open(encoding='utf-8-sig') as f:
            rows=list(csv.DictReader(f))
        tasks={t['id']:t for t in json.loads((ROOT/'rc4-A.json').read_text())['tasks']}
        self.assertEqual(len(rows),282)
        leaves=set(tasks)-{t['parent'] for t in tasks.values()}
        self.assertEqual(len(leaves),141)
        expected={(k,m) for k in leaves for m in ('paused','realtime')}
        self.assertEqual({(r['路径终点'],r['时钟模式']) for r in rows},expected)
        self.assertEqual(sum(int(r['测试次数'])>1 for r in rows),7)
        for r in rows:
            self.assertEqual(r['最终状态'],'收到终局')
            self.assertEqual(int(r['暂停进程数'])>0,r['时钟模式']=='paused')
            parent=None
            for k in r['该局任务ID（不代表已解锁）'].split(' / '):
                self.assertEqual(tasks[k]['parent'],parent)
                self.assertEqual(tasks[k]['game'],r['游戏'])
                parent=k
            self.assertEqual(parent,r['路径终点'])
        design=(ROOT/'design.html').read_text()
        for text in ['--clock realtime','--clock paused','a-clock-paths.csv','141 / 141','7 次']:
            self.assertIn(text,design)
        self.assertIn('design.html#score',(ROOT/'dimensions.html').read_text())

    def test_latency_review(self):
        design=(ROOT/'design.html').read_text()
        latency=design.split('<details id="latency">',1)[1].split('</details>',1)[0]
        self.assertEqual(latency.count('<th scope="row">'),11)
        self.assertEqual(latency.count('实验未采用'),2)
        for text in ['A-io-1','每版样本数','中位数','P95','139.823 → 69.832','不含模型推理','双目采集',
                     '157.05 → 160.64','366.26 → 437.13','131.00 → 48.67','30.69 → 6.41','维持原截图方式']:
            self.assertIn(text,latency)
