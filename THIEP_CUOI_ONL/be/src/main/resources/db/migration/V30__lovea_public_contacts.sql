WITH contacts AS (
    SELECT jsonb_build_object(
        'supportPhone', '0378143932',
        'zaloOaUrl', 'https://zalo.me/0865348601',
        'supportEmail', 'conghlovt2k5@gmail.com'
    ) AS fields
)
UPDATE platform_settings
SET general = general || contacts.fields,
    version = version + 1,
    updated_at = CURRENT_TIMESTAMP
FROM contacts
WHERE id = 1 AND NOT (general @> contacts.fields);
