# Brand compatibility contract

- Public/API template source is LOVEA. Requests with former source labels are accepted as aliases during rollout; template ID and node identity remain stable.
- New document engine LOVEA_CANVAS_V1; old CINELOVE_CANVAS_V1 follows the same validation. Unknown engine in a schema-V2 document cannot bypass publication validation.
- New demo URL /templates/lovea/<slug>/preview.html resolves to verified native resources. Old URL stays valid. Path traversal/credential files remain forbidden.
- No old migration checksum or stored snapshot/revision bytes are rewritten by V17. Public/template ownership and revision guards remain intact.
- Lovea admin storage is canonical. Old store/theme is fallback only and left intact; custom contact/domain/account/ledger values are retained. Exact obsolete seeded endpoints are cleared rather than changed into invented Lovea services.
