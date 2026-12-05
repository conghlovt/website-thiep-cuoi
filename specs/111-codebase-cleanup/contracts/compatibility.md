# Compatibility / cleanup contract

- Preserve all active routes, public URLs, pricing, guest names, template contents, original motions, ports, OAuth/save/RSVP APIs and database data.
- Prepared HTML bytes match baseline. Cached HTML invalidates on HTML/config signature or filtered media changes; failed/oversized results do not stay cached.
- Security guards execute before any cache lookup; no secret/outside-path serving.
- Alias matching preserves trim/case/code normalization and catalog-first precedence across alias collisions and source restrictions.
- No wildcard directory deletion: resolved absolute target must be below workspace, explicitly inventoried, not protected/reparse/active.
- Source removal is exact-list, hash checked and archived; generated profiles/bytecode may be recreated, evidence stays.
- Existing integrity errors remain reported with real failure exit codes.
