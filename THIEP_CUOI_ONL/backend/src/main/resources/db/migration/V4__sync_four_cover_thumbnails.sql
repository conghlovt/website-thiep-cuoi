-- Keep populated catalogs aligned with the four replacement covers.
-- On a fresh database, TemplateDataInitializer seeds the same URLs from JSON.
UPDATE wedding_templates
SET thumbnail_url = CASE original_slug
    WHEN 'thiep-cuoi-122' THEN '/images/covers/v5/CL122/preview.jpg'
    WHEN 'thiep-cuoi-129' THEN '/images/covers/v5/CL129/preview.jpg'
    WHEN 'thiep-cuoi-135' THEN '/images/covers/v5/CL135/preview.jpg'
    WHEN 'thiep-cuoi-153' THEN '/images/covers/v5/CL153/preview.jpg'
END
WHERE source = 'CINELOVE'
  AND original_slug IN ('thiep-cuoi-122', 'thiep-cuoi-129', 'thiep-cuoi-135', 'thiep-cuoi-153');
