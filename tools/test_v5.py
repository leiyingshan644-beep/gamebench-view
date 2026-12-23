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

    def test_preflight(self):
        root=Path(__file__).resolve().parents[1]
        data=json.loads((root/'v5-checks.json').read_text())
        classes=json.loads((root/'v5-structures.json').read_text())['classes']
        ids=[t for c in classes.values() for g in c['games'] for t in g['nodes']]
        self.assertCountEqual(ids,list(data['status']))
        self.assertEqual(data['stages'],dict(local=87,startup=30,pending=49))
        self.assertEqual(Counter(data['status'].values()),data['stages'])
        with (root/'v5-acceptance.csv').open(encoding='utf-8-sig') as f:
            rows=list(csv.DictReader(f))
        self.assertCountEqual(ids,[r['任务ID'] for r in rows])
        for r in rows:
            stage=data['status'][r['任务ID']]
            self.assertEqual(r['状态'],dict(local='本地四项通过',startup='启动复位',pending='待验收')[stage])
            self.assertEqual(r['规则等价'],'待验')
            self.assertEqual(bool(r['参考动作块数']),stage=='local')

    def test_vr_supplement(self):
        root=Path(__file__).resolve().parents[1]
        with (root/'v5-vr-checks.csv').open(encoding='utf-8-sig') as f:
            rows=list(csv.DictReader(f))
        stage=json.loads((root/'v5-checks.json').read_text())['status']
        checks=json.loads((root/'v5-vr-native.json').read_text())
        with (root/'v5-vr-archive.csv').open(encoding='utf-8-sig') as f:
            current={r['任务ID']:r for r in csv.DictReader(f)}
        self.assertEqual(stage.keys(),current.keys())
        self.assertEqual(Counter(r['状态'] for r in current.values()),checks['counts'])
        self.assertCountEqual([t for t,r in current.items() if r['状态']=='原生 VR 独立复验'],
                              list(checks['tasks']))
        self.assertEqual(len(checks['tasks']),28)
        self.assertEqual(checks['counts'],{'本地四项通过':87,'原生 VR 独立复验':28,'启动复位':3,'待验收':48})
        self.assertIn('480 秒',current['xr-questbox-pilot-v1']['复验备注'])
        self.assertEqual(current['xr-questbox-pilot-v1']['状态'],'待验收')
        self.assertEqual(sum('variation' in x for x in checks['tasks'].values()),3)
        self.assertEqual(len(rows),58)
        for key,r in current.items():
            self.assertEqual(r['规则等价'],'待验')
            if key not in checks['tasks']:
                self.assertEqual(r['状态'],r['dev1状态'])
        for key,result in checks['tasks'].items():
            self.assertIn(stage[key],('startup','pending'))
            pair=[r for r in rows if r['任务ID']==key and r['原生通关']=='是']
            self.assertEqual(len(pair),2)
            self.assertEqual(pair[0]['布局或路线摘要'],pair[1]['布局或路线摘要'])
            self.assertEqual([int(r['参考程序动作步数']) for r in pair],result['steps'])
            if key.startswith('p0-wanxiang-'):
                for r in pair:
                    self.assertEqual(len(r['吸附脉冲所在操作步'].split(' / ')),int(key.split('-')[-1]))
            elif key.startswith('p0-wordloom-'):
                self.assertLessEqual(result['moves'],result['limit'])
                self.assertTrue(all(r['试验']=='限步走到终点' for r in pair))
            else:
                self.assertEqual(key,'xr-ape-pilot-v1')
                self.assertEqual([float(r['原生计时秒']) for r in pair],result['seconds'])
        self.assertCountEqual([r['试验'] for r in rows if r['原生通关']=='否'],['原地等待','走错路线'])


    def test_p1b(self):
        root=Path(__file__).resolve().parents[1]
        data=json.loads((root/'v5-p1b.json').read_text())
        ids=json.loads((root/'v5-checks.json').read_text())['status']
        self.assertEqual(set(data['tasks']),set(ids))
        self.assertFalse(data['eligible_for_score'])
        with (root/'v5-current-acceptance.csv').open(encoding='utf-8-sig') as f:
            rows=list(csv.DictReader(f))
        self.assertCountEqual([r['任务ID'] for r in rows],ids.keys())
        self.assertEqual(Counter(r['状态'] for r in rows),data['counts'])
        for row in rows:
            rec=data['tasks'][row['任务ID']]
            self.assertEqual(row['状态'],rec['status'])
            self.assertEqual(row['代码版本'],data['commit'])
            self.assertEqual(row['任务卡SHA256'],rec['card_sha256'])
            self.assertEqual(rec['accepted'],all(row[k] in ('通过','不适用')
                             for k in ('正例','错误操作','近失','复位','前置防跳','规则等价')))
