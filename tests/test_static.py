"""Dependency-free checks: python3 -m unittest discover -s tests"""
import re
import unittest
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent


class Document(HTMLParser):
    def __init__(self, content):
        super().__init__()
        self.links = []
        self.ids = []
        self.headings = 0
        self.scripts = []
        self.feed(content)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if tag == 'h1':
            self.headings += 1
        if tag == 'script' and attrs.get('src'):
            self.scripts.append(attrs['src'])
        if tag in ['a', 'link', 'script', 'img', 'source']:
            for name in ['href', 'src', 'srcset']:
                if attrs.get(name):
                    self.links.append(attrs[name])


class StaticWebsiteChecks(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pages = {path: Document(path.read_text()) for path in ROOT.glob('*.html')}

    def test_complete_pages_and_unique_ids(self):
        self.assertGreaterEqual(len(self.pages), 18)
        for path, document in self.pages.items():
            with self.subTest(page=path.name):
                self.assertEqual(document.headings, 1)
                self.assertFalse([value for value, count in Counter(document.ids).items() if count > 1], 'Duplicate IDs')

    def test_local_links_assets_and_anchors_resolve(self):
        for path, document in self.pages.items():
            for link in document.links:
                target = urlsplit(link)
                if target.scheme or target.netloc:
                    continue
                with self.subTest(page=path.name, link=link):
                    self.assertFalse(target.path.startswith('/'), 'Use relative links for file and subdirectory support')
                    linked_path = (path.parent / unquote(target.path)).resolve() if target.path else path
                    self.assertTrue(linked_path.is_file(), str(linked_path))
                    if target.fragment and linked_path.suffix == '.html':
                        linked = self.pages.get(linked_path) or Document(linked_path.read_text())
                        self.assertIn(unquote(target.fragment), linked.ids)

    def test_css_font_and_image_urls_resolve(self):
        for path in [ROOT/'assets/site.css', ROOT/'assets/site-fonts.css']:
            for value in re.findall(r'url\([\'"]?([^\)\'\"]+)', path.read_text()):
                if value.startswith(('data:', 'http:', 'https:', '#')):
                    continue
                self.assertTrue((path.parent/value).is_file(), str(path.parent/value))

    def test_application_has_no_node_or_remote_framework_dependency(self):
        for name in ['package.json', 'package-lock.json', 'node_modules', 'server.js', 'scripts/build.js', 'public']:
            self.assertFalse((ROOT/name).exists(), name)
        for path, document in self.pages.items():
            for script in document.scripts:
                self.assertFalse(urlsplit(script).scheme, f'{path.name} uses an external script')
        source = (ROOT/'assets/site.js').read_text()
        self.assertNotIn('require(', source)
        self.assertNotIn('/api/collaborate', source)
        self.assertNotIn('fetch(', source)
        self.assertIn('mailto:', source)
        self.assertIn('window.AANLABS_SEARCH', (ROOT/'assets/site-data.js').read_text())

    def test_contact_and_privacy_describe_the_actual_static_workflow(self):
        contact = (ROOT/'collaborate.html').read_text()
        self.assertIn('Nothing has been sent', contact)
        self.assertIn('Prepare my introduction', contact)
        self.assertNotIn('request has been saved', contact)
        privacy = (ROOT/'privacy.html').read_text()
        self.assertIn('does not transmit these details', privacy)


if __name__ == '__main__':
    unittest.main()
