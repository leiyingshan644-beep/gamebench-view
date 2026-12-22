"""Run with python -B -m unittest tools.test_sensory after a site refresh."""
from unittest import TestCase
from tools.build_scores import build, read, vr_summary


class Evidence(TestCase):
    def test_published_index_and_vr(self):
        result=build()
        self.assertEqual(read('monitor.html','current-scores'),result)
        from tools.build_scores import ROOT
        self.assertIn(vr_summary(result['items']),(ROOT/'vr.html').read_text())
        self.assertEqual(len(result['exclusions']),7)
        excluded=[r for r in result['items'] if r['task_id'] in result['exclusions']]
        self.assertEqual(sorted(r['status'] for r in excluded),['debug']*2+['success']*5)
        self.assertIn('嗅觉未测',result['exclusions']['chc-go'])
        self.assertEqual(sum(r['status']=='success' for r in result['items']
                             if r['task_id'].startswith('v3-xr-')),4)
