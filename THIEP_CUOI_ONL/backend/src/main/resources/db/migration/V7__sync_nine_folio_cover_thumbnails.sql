-- Preserve template content and invitations; refresh only the nine cover thumbnails.
UPDATE wedding_templates AS template
SET thumbnail_url = covers.url
FROM (VALUES
    ('thiep-cuoi-7', '/images/covers/v5/CL07/preview.jpg'),
    ('thiep-bw-1', '/images/covers/v5/CL109/preview.jpg'),
    ('thiep-cuoi-6', '/images/covers/v5/CL06/preview.jpg'),
    ('thiep-cuoi-66', '/images/covers/v5/CL66/preview.jpg'),
    ('thiep-cuoi-72', '/images/covers/v5/CL72/preview.jpg'),
    ('thiep-cuoi-95', '/images/covers/v5/CL95/preview.jpg'),
    ('thiep-cuoi-64', '/images/covers/v5/CL64/preview.jpg'),
    ('thiep-cuoi-94', '/images/covers/v5/CL94/preview.jpg'),
    ('mau-den-trang', '/images/covers/v5/CL45/preview.jpg')
) AS covers(slug, url)
WHERE template.source = 'CINELOVE' AND template.original_slug = covers.slug;
