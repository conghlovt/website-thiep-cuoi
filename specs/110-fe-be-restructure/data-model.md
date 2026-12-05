# Data model

No application entity, API payload, persistence schema, template data or pricing changes.
Migration identity maps old roots to new roots. Snapshot stores relative file identity, byte length and SHA-256. Dependencies/build outputs are excluded; runtime public assets/uploads and source are included. Secrets are hashed locally without copying their contents.
