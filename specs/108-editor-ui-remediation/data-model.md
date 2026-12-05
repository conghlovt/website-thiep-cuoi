# Data model108

No new persisted domain entities. CineLovePageRecord retains page/settings/designState/revisions/backendId/published snapshots/history/backups. Correct draft syncedRevision initialization and sync result acknowledgement semantics only. Snapshot revision sent must not overwrite a newer local revision.

UI state: compact viewport, activePanel null/library/inspector, autoFit/manualZoom, measured workspace width, modal visibility. UI state does not enter persisted template design or change iframe identity.
