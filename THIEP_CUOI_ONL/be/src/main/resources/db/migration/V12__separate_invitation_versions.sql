-- Additive only. Keep all invitations, legacy editor_data and existing published content.
ALTER TABLE wedding_invitations ADD COLUMN draft_revision BIGINT NOT NULL DEFAULT 0;
ALTER TABLE wedding_invitations ADD COLUMN published_revision BIGINT;
ALTER TABLE wedding_invitations ADD COLUMN published_at TIMESTAMPTZ;
ALTER TABLE wedding_invitations ADD COLUMN published_snapshot JSONB;
ALTER TABLE wedding_invitations ADD COLUMN lock_version BIGINT NOT NULL DEFAULT 0;

UPDATE wedding_invitations SET draft_revision = CASE
    WHEN editor_data->>'revision' ~ '^[0-9]{1,16}$'
      THEN GREATEST(1, (editor_data->>'revision')::BIGINT)
    ELSE 1 END;

-- Freeze the last server-visible version, never a newer browser-only private draft.
UPDATE wedding_invitations SET published_revision = draft_revision, published_at = updated_at,
    published_snapshot = jsonb_build_object(
        'id', id, 'templateId', template_id, 'slug', slug,
        'groomName', groom_name, 'brideName', bride_name,
        'groomShortName', COALESCE(groom_short_name, ''),
        'brideShortName', COALESCE(bride_short_name, ''),
        'groomBirthOrder', COALESCE(groom_birth_order, ''),
        'brideBirthOrder', COALESCE(bride_birth_order, ''),
        'brideFirst', bride_first, 'groomParents', groom_parents, 'brideParents', bride_parents,
        'weddingDate', wedding_date, 'lunarDateLabel', lunar_date_label,
        'venueName', venue_name, 'venueAddress', venue_address, 'mapUrl', map_url,
        'storyContent', story_content, 'invitationMessage', invitation_message,
        'musicUrl', music_url, 'musicTrackId', COALESCE(music_track_id, 'romantic-011'),
        'envelopeGreeting', COALESCE(envelope_greeting, 'Kính Mời'),
        'thankYouNote', COALESCE(thank_you_note, ''),
        'primaryColor', primary_color, 'secondaryColor', secondary_color,
        'editorData', CASE WHEN jsonb_typeof(editor_data) = 'string' THEN editor_data #>> '{}' ELSE editor_data::text END,
        'isPublished', true, 'allowSearchIndex', allow_search_index, 'viewCount', view_count,
        'updatedAt', updated_at, 'draftRevision', draft_revision,
        'publishedRevision', draft_revision, 'publishedAt', updated_at
    ) WHERE is_published = true;
