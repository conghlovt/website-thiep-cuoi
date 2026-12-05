import json
import re
from pathlib import Path

base = Path(__file__).resolve().parent
renders = json.loads((base / 'evidence/renders.json').read_text(encoding='utf-8'))
assert len(renders['rows']) == 18
assert not renders['errors']
for row in renders['rows']:
    assert row['innerWidth'] == row['width'], row
    assert abs(row['headerWidth'] - row['visualWidth']) < 1, row  # Desktop scrollbar is outside the visual viewport.
    assert not row['overflow'] and not row['broken'] and row['fonts'], row
    if row['width'] < 600:
        assert row['menuRight'] <= row['width'], row
    assert all(item['text'] != 'Trang chủ' for item in row['nav'])
interactions = json.loads((base / 'evidence/interactions.json').read_text(encoding='utf-8'))
assert len(interactions['checks']) == 12 and not interactions['errors']
tasks = (base / 'tasks.md').read_text(encoding='utf-8')
assert len(re.findall(r'^- \[x\] T', tasks, re.M)) == 10
for doc in base.rglob('*.md'):
    for target in re.findall(r'\]\(([^)]+)\)', doc.read_text(encoding='utf-8')):
        if '://' not in target and not target.startswith('#'):
            assert (doc.parent / target.split('#')[0]).exists(), (doc, target)
print('PASS 18 viewports/header bounds, 12 browser checks, 10 tasks and document links; auth success remains simulated.')
