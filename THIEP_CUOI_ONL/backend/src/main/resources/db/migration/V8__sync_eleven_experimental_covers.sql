-- Refresh only the eleven cover thumbnails and versioned preview URLs.
UPDATE wedding_templates AS template
SET thumbnail_url = covers.url, preview_url = covers.preview
FROM (VALUES
    ('thiep-cuoi-157', '/images/covers/v5/CL157/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-157/preview.html?cover=avant-1'),
    ('thiep-cuoi-40', '/images/covers/v5/CL40/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-40/preview.html?cover=avant-1'),
    ('thiep-cuoi-8', '/images/covers/v5/CL08/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-8/preview.html?cover=avant-1'),
    ('thiep-cuoi-22', '/images/covers/v5/CL22/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-22/preview.html?cover=avant-1'),
    ('thiep-cuoi-29', '/images/covers/v5/CL29/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-29/preview.html?cover=avant-1'),
    ('thiep-cuoi-70', '/images/covers/v5/CL70/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-70/preview.html?cover=avant-1'),
    ('thiep-cuoi-107', '/images/covers/v5/CL107/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-107/preview.html?cover=avant-1'),
    ('thiep-cuoi-78', '/images/covers/v5/CL78/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-78/preview.html?cover=avant-1'),
    ('thiep-cuoi-148', '/images/covers/v5/CL148/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-148/preview.html?cover=avant-1'),
    ('thiep-cuoi-133', '/images/covers/v5/CL133/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-133/preview.html?cover=avant-1'),
    ('thiep-cuoi-162', '/images/covers/v5/CL162/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-162/preview.html?cover=avant-1')
) AS covers(slug, url, preview)
WHERE template.source = 'CINELOVE' AND template.original_slug = covers.slug;
