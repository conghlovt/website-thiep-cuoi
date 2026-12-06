-- Canonical product branding only. Keep template identities, URLs and all invitation
-- drafts, published snapshots and revision evidence exactly as previously stored.
ALTER TABLE wedding_templates ALTER COLUMN source SET DEFAULT 'LOVEA';

UPDATE wedding_templates
SET source = 'LOVEA'
WHERE UPPER(BTRIM(source)) IN ('CINELOVE', 'CHUNGDOI');
