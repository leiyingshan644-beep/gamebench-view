"""Keep the architecture reference reachable on all current GameBench pages."""
from html.parser import HTMLParser
from pathlib import Path
from unittest import TestCase

ROOT = Path(__file__).resolve().parents[1]


class SiteNav(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.selected = []
        self.inside = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == 'nav':
            self.inside = attrs.get('class') == 'site-nav'
        if self.inside and tag == 'a' and attrs.get('class') != 'brand':
            self.links.append(attrs['href'])
            if attrs.get('aria-current') == 'page':
                self.selected.append(attrs['href'])

    def handle_endtag(self, tag):
        if tag == 'nav':
            self.inside = False


class HarnessNavigation(TestCase):
    def test_shared_navigation(self):
        for page in ('index','games','design','evaluation','harness','monitor','paper'):
            with self.subTest(page=page):
                nav = SiteNav()
                nav.feed((ROOT / (page+'.html')).read_text().split('</header>')[0])
                self.assertEqual(nav.links, [
                    'games.html','design.html','harness.html','monitor.html','paper.html'
                ])
                current = {'index':'games','evaluation':'design'}.get(page, page)
                self.assertEqual(nav.selected, [current+'.html'])
