"""Exercise real integrity rules with isolated, small files; never mutate the checkout."""
import hashlib
import importlib.util
import json
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / 'scripts'))
module_spec = importlib.util.spec_from_file_location('verify_workspace', ROOT / 'scripts/verify-workspace.py')
verifier = importlib.util.module_from_spec(module_spec)
module_spec.loader.exec_module(verifier)


class WorkspaceIntegrityTest(unittest.TestCase):
    def setUp(self):
        self.temporary = tempfile.TemporaryDirectory(prefix='lovea-integrity-')
        self.addCleanup(self.temporary.cleanup)
        self.root = Path(self.temporary.name).resolve()
        self.app = self.root / 'THIEP_CUOI_ONL'
        self.operations = []
        self.archives = []
        names = ['1cinelove.me.zip'] + ['cinelove.me-1794389573457.' + part for part in ('zip', 'z01', 'z02', 'z03')]
        for name in names:
            data = ('fixture-' + name).encode()
            destination = 'reference-assets/archives/' + name
            self.write(destination, data)
            checksum = hashlib.sha256(data).hexdigest()
            self.archives.append({'name': name, 'bytes': len(data), 'sha256': checksum})
            self.operations.append({'action': 'move', 'source': 'old-' + name, 'destination': destination,
                                    'bytes': len(data), 'sha256': checksum})
        self.policy = json.loads((ROOT / 'reference-assets/retention-policy.json').read_text(encoding='utf-8'))
        originals = json.loads((ROOT / 'specs/004-repository-cleanup/operations.json').read_text(encoding='utf-8-sig'))
        destinations = {entry['destination'] for entry in self.policy['historicalArtifacts']}
        self.operations.extend(op for op in originals if op['destination'] in destinations)
        self.catalog = [{'id': f'cl-{index}', 'originalSlug': f'thiep-cuoi-{index}', 'demoUrl': f'/demos/{index}.html'}
                        for index in range(157)]
        for item in self.catalog:
            self.write('THIEP_CUOI_ONL/fe/web/public' + item['demoUrl'], b'<!doctype html><title>Fixture</title>')
        self.json('reference-assets/archives/manifest.json', {'files': self.archives})
        self.json('THIEP_CUOI_ONL/fe/web/src/services/fullTemplateCatalog.json', self.catalog)
        self.json('THIEP_CUOI_ONL/be/src/main/resources/data/fullTemplateCatalog.json', self.catalog)
        self.json('THIEP_CUOI_ONL/fe/web/src/services/retiredTemplateSlugs.json', [f'retired-{i}' for i in range(31)])
        for directory in ('fe/web/src/app/router', 'fe/web/src/features', 'be/src/main/java/vn/thiepcuoi',
                          'be/src/main/resources/db/migration', 'tests/layout-qa', 'docs'):
            (self.app / directory).mkdir(parents=True, exist_ok=True)

    def write(self, relative, data):
        path = self.root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)

    def json(self, relative, value):
        self.write(relative, json.dumps(value).encode())

    def verify(self, strict=False):
        self.json('specs/004-repository-cleanup/operations.json', self.operations)
        self.json('reference-assets/retention-policy.json', self.policy)
        return verifier.verify_workspace(self.root, strict_history=strict,
                                         path_resolver=lambda destination: self.root / destination)

    def assert_failure(self, expected):
        result = self.verify()
        self.assertTrue(any(expected in failure for failure in result['failures']), result)

    def test_current_assets_pass_with_history_reported(self):
        result = self.verify()
        self.assertEqual(result['failures'], [])
        self.assertEqual(len(result['warnings']), 4)
        self.assertEqual(len(result['historicalArtifacts']), 4)
        self.assertTrue(all(not item['available'] for item in result['historicalArtifacts']))

    def test_strict_history_still_requires_all_four_originals(self):
        result = self.verify(True)
        self.assertEqual(len(result['failures']), 4)
        self.assertTrue(all(failure.startswith('Moved path missing:') for failure in result['failures']))

    def test_catalog_drift_fails(self):
        self.json('THIEP_CUOI_ONL/be/src/main/resources/data/fullTemplateCatalog.json', self.catalog[:-1])
        self.assert_failure('Frontend and backend catalogs differ')

    def test_missing_canonical_archive_fails(self):
        (self.root / 'reference-assets/archives/1cinelove.me.zip').unlink()
        self.assert_failure('Missing original archive')

    def test_corrupt_canonical_archive_fails(self):
        self.write('reference-assets/archives/1cinelove.me.zip', b'bad')
        self.assert_failure('Archive checksum/size differs')

    def test_canonical_archive_cannot_be_optional(self):
        op = self.operations[0]
        self.policy['historicalArtifacts'].append({**op, 'reason': 'Fixture', 'evidence': 'Fixture'})
        self.assert_failure('Canonical archive cannot be optional history')

    def test_unknown_policy_entry_fails_closed(self):
        self.policy['historicalArtifacts'][0]['destination'] = 'invented/missing.zip'
        self.assert_failure('does not match an exact historical move')

    def test_policy_checksum_cannot_change_historical_record(self):
        self.policy['historicalArtifacts'][0]['sha256'] = '0' * 64
        self.assert_failure('does not match an exact historical move')

    def test_duplicate_policy_fails_closed(self):
        self.policy['historicalArtifacts'].append(dict(self.policy['historicalArtifacts'][0]))
        self.assert_failure('does not match an exact historical move')

    def test_policy_requires_provenance(self):
        self.policy['historicalArtifacts'][0]['evidence'] = ''
        self.assert_failure('needs reason and evidence')

    def test_missing_new_moved_path_is_not_exempted(self):
        self.operations.append({'action': 'move', 'source': 'old-application',
                                'destination': 'THIEP_CUOI_ONL/required-file.txt', 'bytes': 1, 'sha256': None})
        self.assert_failure('Moved path missing: THIEP_CUOI_ONL/required-file.txt')

    def test_missing_demo_fails(self):
        (self.app / 'fe/web/public/demos/0.html').unlink()
        self.assert_failure('Missing/invalid catalog demo')

    def test_recreated_old_source_still_fails(self):
        self.write('old-1cinelove.me.zip', b'old')
        self.assert_failure('Old cleanup path remains')

    def test_missing_current_directory_fails(self):
        (self.app / 'docs').rmdir()
        self.assert_failure('Missing documented application directory')

    def test_historical_file_is_validated_when_present(self):
        self.write('tools/investigation/reference/mehappy_rules.css', b'wrong source')
        self.assert_failure('Historical artifact checksum/size differs')

    def test_historical_directory_cannot_be_placeholder_file(self):
        self.write('tools/investigation', b'not a directory')
        self.assert_failure('Historical directory is not a directory')

    def test_source_backup_still_fails(self):
        self.write('THIEP_CUOI_ONL/fe/web/src/orphan.bak', b'source backup')
        self.assert_failure('Source backup remains')

    def test_path_escape_fails(self):
        self.operations.append({'action': 'move', 'source': 'old-outside',
                                'destination': '../outside.txt', 'sha256': None})
        self.assert_failure('Moved path escapes the workspace')


if __name__ == '__main__':
    unittest.main(testRunner=unittest.TextTestRunner(stream=sys.stdout, verbosity=2))
