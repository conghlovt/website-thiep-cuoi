-- Refresh only the nineteen cover thumbnails and versioned preview URLs.
UPDATE wedding_templates AS template
SET thumbnail_url = covers.url, preview_url = covers.preview
FROM (VALUES
    ('thiep-cuoi-47', '/images/covers/v5/CL47/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-47/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-163', '/images/covers/v5/CL163/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-163/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-5', '/images/covers/v5/CL05/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-5/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-12', '/images/covers/v5/CL12/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-12/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-21', '/images/covers/v5/CL21/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-21/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-10', '/images/covers/v5/CL10/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-10/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-50', '/images/covers/v5/CL50/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-50/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-13', '/images/covers/v5/CL13/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-13/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-26', '/images/covers/v5/CL26/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-26/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-27', '/images/covers/v5/CL27/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-27/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-58', '/images/covers/v5/CL58/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-58/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-62', '/images/covers/v5/CL62/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-62/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-67', '/images/covers/v5/CL67/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-67/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-82', '/images/covers/v5/CL82/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-82/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-89', '/images/covers/v5/CL89/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-89/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-158', '/images/covers/v5/CL158/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-158/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-120', '/images/covers/v5/CL120/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-120/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-125', '/images/covers/v5/CL125/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-125/preview.html?cover=illustrated-1'),
    ('thiep-cuoi-126', '/images/covers/v5/CL126/preview.jpg', '/legacy/cinelove/cinelove.me/template/thiep-cuoi-126/preview.html?cover=illustrated-1')
) AS covers(slug, url, preview)
WHERE template.source = 'CINELOVE' AND template.original_slug = covers.slug;
