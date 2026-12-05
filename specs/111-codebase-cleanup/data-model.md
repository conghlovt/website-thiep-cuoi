# Data model

No API/entity/schema data change. Cleanup record = relative path, kind, bytes/files, SHA-256 for source, rationale, retention/active status. Cache entry = slug, version, HTML, byte cost; LRU bounded by 16 entries and 16 MiB. Alias index = lower-case catalog alias → catalog-ordered candidates, preserving source constraints and collision ordering.
