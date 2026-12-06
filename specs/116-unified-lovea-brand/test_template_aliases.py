"""Lovea virtual catalog paths retain the existing real-file integrity boundary."""
import importlib.util
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('old_integrity_cases', ROOT / 'specs/115-code-cleanup/integrity-fix/test_workspace_integrity.py')
baseline = importlib.util.module_from_spec(spec)
spec.loader.exec_module(baseline)


class LoveaTemplateAliasTest(unittest.TestCase):
    def setUp(self):
        self.fixture = baseline.WorkspaceIntegrityTest(methodName='runTest')
        self.fixture.setUp()
        self.addCleanup(self.fixture.doCleanups)
        self.public = self.fixture.app / 'fe/web/public'
        self.native = '/legacy/cinelove/cinelove.me/template/thiep-cuoi-0/preview.html'
        self.fixture.write('THIEP_CUOI_ONL/fe/web/public' + self.native, b'<!doctype html><title>Original source</title>')

    def verify_url(self, url):
        self.fixture.catalog[0]['demoUrl'] = url
        self.fixture.json('THIEP_CUOI_ONL/fe/web/src/services/fullTemplateCatalog.json', self.fixture.catalog)
        self.fixture.json('THIEP_CUOI_ONL/be/src/main/resources/data/fullTemplateCatalog.json', self.fixture.catalog)
        return self.fixture.verify()

    def test_canonical_and_saved_legacy_demo_both_resolve_to_the_same_file(self):
        canonical = '/templates/lovea/thiep-cuoi-0/preview.html?cover=reviewed'
        self.assertEqual(self.verify_url(canonical)['failures'], [])
        self.assertEqual(self.verify_url(self.native)['failures'], [])
        self.assertEqual(baseline.verifier.catalog_demo_path(self.public, canonical.split('?')[0]),
                         baseline.verifier.catalog_demo_path(self.public, self.native))

    def test_canonical_missing_source_is_a_real_failure(self):
        (self.public / self.native.lstrip('/')).unlink()
        result = self.verify_url('/templates/lovea/thiep-cuoi-0/preview.html')
        self.assertIn('Missing/invalid catalog demo: cl-0', result['failures'])

    def test_canonical_detail_uses_prepared_preview_and_not_the_outer_vendor_page(self):
        self.fixture.write('THIEP_CUOI_ONL/fe/web/public/legacy/cinelove/cinelove.me/template/thiep-cuoi-0.html', b'Archived vendor wrapper')
        self.assertEqual(self.verify_url('/templates/lovea/thiep-cuoi-0.html?cover=reviewed')['failures'], [])
        self.assertEqual(baseline.verifier.catalog_demo_path(self.public, '/templates/lovea/thiep-cuoi-0.html'),
                         baseline.verifier.catalog_demo_path(self.public, self.native))

    def test_encoded_plain_and_windows_traversal_are_rejected(self):
        for suffix in ['../outside.html', '%2e%2e%2foutside.html', 'x/../../outside.html',
                       '%2e%2e%5coutside.html', 'x%00/preview.html', '..html', '...html']:
            with self.subTest(suffix=suffix):
                self.assertIsNone(baseline.verifier.catalog_demo_path(self.public, '/templates/lovea/' + suffix))

    def test_lookalike_namespace_is_not_an_archive_alias(self):
        result = self.verify_url('/templates/lovea-other/thiep-cuoi-0/preview.html')
        self.assertIn('Missing/invalid catalog demo: cl-0', result['failures'])

    def test_external_url_remains_forbidden(self):
        result = self.verify_url('https://outside.example/templates/lovea/thiep-cuoi-0/preview.html')
        self.assertIn('Unexpected external demo URL: cl-0', result['failures'])

    def test_alias_cannot_follow_a_link_outside_public(self):
        outside = self.fixture.root / 'outside-source'
        outside.mkdir()
        (outside / 'preview.html').write_text('Outside fixture', encoding='utf-8')
        link = self.public / 'legacy/cinelove/cinelove.me/template/escape'
        subprocess.run(['node', '-e', "require('node:fs').symlinkSync(process.argv[1],process.argv[2],'junction')", str(outside), str(link)], check=True)
        self.assertIsNone(baseline.verifier.catalog_demo_path(self.public, '/templates/lovea/escape/preview.html'))


if __name__ == '__main__':
    unittest.main(testRunner=unittest.TextTestRunner(stream=sys.stdout, verbosity=2))
