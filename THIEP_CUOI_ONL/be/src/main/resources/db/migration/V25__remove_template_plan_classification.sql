-- Service-plan entitlements and financial snapshots are intentionally untouched.
-- Preserve immutable historical template-version snapshots; readers omit their retired tier.
UPDATE wedding_templates SET admin_config = admin_config - 'tier';
ALTER TABLE wedding_templates DROP COLUMN tier;
