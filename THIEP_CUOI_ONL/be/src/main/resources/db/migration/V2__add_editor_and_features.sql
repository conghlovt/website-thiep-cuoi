-- V2__add_editor_and_features.sql
-- Bổ sung các trường phục vụ toàn diện cho Trình chỉnh sửa Chung Đôi, Khách mời và Thanh toán

ALTER TABLE wedding_invitations
    ADD COLUMN IF NOT EXISTS editor_data JSONB,
    ADD COLUMN IF NOT EXISTS groom_short_name VARCHAR(60),
    ADD COLUMN IF NOT EXISTS bride_short_name VARCHAR(60),
    ADD COLUMN IF NOT EXISTS groom_birth_order VARCHAR(60),
    ADD COLUMN IF NOT EXISTS bride_birth_order VARCHAR(60),
    ADD COLUMN IF NOT EXISTS bride_first BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS music_track_id VARCHAR(100) DEFAULT 'romantic-011',
    ADD COLUMN IF NOT EXISTS envelope_greeting VARCHAR(100) DEFAULT 'Kính Mời',
    ADD COLUMN IF NOT EXISTS thank_you_note TEXT,
    ADD COLUMN IF NOT EXISTS active_locales JSONB NOT NULL DEFAULT '["vi"]'::jsonb;

-- Bổ sung trường cho wedding_templates để lưu nguồn gốc (CHUNGDOI hoặc CINELOVE)
ALTER TABLE wedding_templates
    ADD COLUMN IF NOT EXISTS source VARCHAR(30) NOT NULL DEFAULT 'CHUNGDOI',
    ADD COLUMN IF NOT EXISTS event_type VARCHAR(30) NOT NULL DEFAULT 'WEDDING',
    ADD COLUMN IF NOT EXISTS original_slug VARCHAR(150),
    ADD COLUMN IF NOT EXISTS code VARCHAR(30);

CREATE INDEX IF NOT EXISTS idx_wedding_templates_source ON wedding_templates(source);
CREATE INDEX IF NOT EXISTS idx_wedding_templates_event_type ON wedding_templates(event_type);

