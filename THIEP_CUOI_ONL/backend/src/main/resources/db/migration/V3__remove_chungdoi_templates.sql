-- V3__remove_chungdoi_templates.sql
-- Chuyển các thiệp đang tham chiếu mẫu CHUNGDOI sang mẫu CINELOVE mặc định để bảo toàn dữ liệu,
-- sau đó gỡ bỏ toàn bộ mẫu CHUNGDOI và đặt nguồn mặc định của wedding_templates thành CINELOVE.

UPDATE wedding_invitations
SET template_id = (
    SELECT id
    FROM wedding_templates
    WHERE source = 'CINELOVE'
    ORDER BY is_featured DESC, code ASC
    LIMIT 1
)
WHERE template_id IN (
    SELECT id
    FROM wedding_templates
    WHERE source = 'CHUNGDOI'
)
  AND EXISTS (
    SELECT 1
    FROM wedding_templates
    WHERE source = 'CINELOVE'
);

DELETE FROM wedding_templates
WHERE source = 'CHUNGDOI'
  AND NOT EXISTS (
    SELECT 1
    FROM wedding_invitations wi
    WHERE wi.template_id = wedding_templates.id
);

ALTER TABLE wedding_templates
    ALTER COLUMN source SET DEFAULT 'CINELOVE';
