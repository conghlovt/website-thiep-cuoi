import os
import re
import json
from pathlib import Path

workspace_root = Path(__file__).resolve().parents[1]
base_dir = workspace_root / 'THIEP_CUOI_ONL/frontend/public/legacy/cinelove/cinelove.me/template'
output_json_path = workspace_root / 'THIEP_CUOI_ONL/frontend/src/features/invitation/animations/templateAnimationCatalog.json'
output_report_path = workspace_root / 'specs/002-per-template-animations/audit_report.md'

os.makedirs(os.path.dirname(output_json_path), exist_ok=True)
os.makedirs(os.path.dirname(output_report_path), exist_ok=True)

templates = sorted([d for d in os.listdir(base_dir) if os.path.isdir(os.path.join(base_dir, d))])
print(f"Found {len(templates)} templates in directory.")

catalog = {}
audit_rows = []

def parse_key(key_str):
    match = re.fullmatch(
        r"(.+)-(slide-up|slide-down|slide-left|slide-right|fade-in|scale-in|scale-out|zoom-in|bounce-in|flip-in|rotate-in|none)"
        r"-(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?)-(.+)-(true|false)",
        key_str,
    )
    if not match:
        return None
    node_id, anim_type, duration, delay, easing, once = match.groups()
    return {
        "id": f"{node_id}-anim",
        "targetNodeId": node_id,
        "type": anim_type,
        "duration": float(duration),
        "delay": float(delay),
        "easing": easing,
        "once": once == "true",
    }

for t in templates:
    t_dir = os.path.join(base_dir, t)
    html_files = [f for f in os.listdir(t_dir) if f.endswith('.html')]
    if not html_files:
        continue
    
    # Read the main preview.html or first html
    target_html = 'preview.html' if 'preview.html' in html_files else html_files[0]
    filepath = os.path.join(t_dir, target_html)
    with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()

    transition_keys = re.findall(r'data-transition-key=["\']([^"\']+)["\']', content)
    keyframes = re.findall(r'@keyframes\s+([a-zA-Z0-9_-]+)', content)
    unique_keyframes = sorted(list(set(keyframes)))

    elements = {}
    type_counts = {}

    for k in transition_keys:
        parsed = parse_key(k)
        if parsed:
            elements[parsed["targetNodeId"]] = parsed
            t_type = parsed["type"]
            type_counts[t_type] = type_counts.get(t_type, 0) + 1

    catalog[t] = {
        "templateId": t,
        "totalAnimations": len(elements),
        "typesDistribution": type_counts,
        "elements": elements,
        "continuousKeyframes": unique_keyframes
    }

    types_summary = ", ".join([f"{k}: {v}" for k, v in type_counts.items()])
    tested = "Extracted; browser verification reported separately"
    audit_rows.append(f"| {t} | {len(elements)} | {types_summary or 'Chưa có key (dùng fallback)'} | {tested} |")

# Write catalog JSON
with open(output_json_path, 'w', encoding='utf-8') as f:
    json.dump(catalog, f, ensure_ascii=False, indent=2)

print(f"Saved catalog to {output_json_path} with {len(catalog)} templates.")

# Generate the report from extracted values without claiming browser verification.
report_lines = [
    "# CineLove animation extraction audit",
    "",
    f"Templates: {len(catalog)}",
    "",
    "| Template | Animation nodes | Effects | Verification |",
    "|---|---|---|---|",
    *audit_rows,
    "",
]
with open(output_report_path, 'w', encoding='utf-8') as f:
    f.write("\n".join(report_lines))
print(f"Saved audit report to {output_report_path}.")
