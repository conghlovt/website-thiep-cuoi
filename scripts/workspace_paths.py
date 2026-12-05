"""Resolve paths recorded before application relocation; never rewrite evidence."""
from pathlib import Path
import json

WORKSPACE_ROOT = Path(__file__).resolve().parents[1]
APP_ROOT = WORKSPACE_ROOT / 'THIEP_CUOI_ONL'
PATHS = json.loads((APP_ROOT / 'workspace-paths.json').read_text(encoding='utf-8'))


def resolve_recorded_path(recorded):
    relative = str(recorded).replace('\\', '/')
    for old, new in PATHS['legacyRoots'].items():
        prefix = f'THIEP_CUOI_ONL/{old}'
        if relative == prefix or relative.startswith(prefix + '/'):
            relative = f'THIEP_CUOI_ONL/{new}' + relative[len(prefix):]
            break
    target = (WORKSPACE_ROOT / relative).resolve()
    if not target.is_relative_to(WORKSPACE_ROOT):
        raise ValueError('Recorded path escapes the workspace')
    return target
