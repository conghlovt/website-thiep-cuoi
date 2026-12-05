-- V1__init_schema.sql
-- Quy chuẩn Database: PostgreSQL, snake_case, UUID, UTC timestamps, NUMERIC cho tiền tệ

CREATE TABLE users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone_number VARCHAR(30),
    role VARCHAR(30) NOT NULL DEFAULT 'USER',
    plan_tier VARCHAR(30) NOT NULL DEFAULT 'FREE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE wedding_templates (
    id UUID PRIMARY KEY,
    slug VARCHAR(120) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    style_category VARCHAR(50) NOT NULL,
    color_code VARCHAR(30) NOT NULL,
    color_label VARCHAR(60) NOT NULL,
    tier VARCHAR(30) NOT NULL DEFAULT 'FREE',
    thumbnail_url VARCHAR(500) NOT NULL,
    preview_url VARCHAR(500) NOT NULL,
    is_new BOOLEAN NOT NULL DEFAULT FALSE,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    is_bilingual BOOLEAN NOT NULL DEFAULT TRUE,
    usage_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wedding_templates_style ON wedding_templates(style_category);
CREATE INDEX idx_wedding_templates_tier ON wedding_templates(tier);

CREATE TABLE wedding_invitations (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    template_id UUID NOT NULL REFERENCES wedding_templates(id),
    slug VARCHAR(150) NOT NULL UNIQUE,
    groom_name VARCHAR(120) NOT NULL,
    bride_name VARCHAR(120) NOT NULL,
    groom_parents VARCHAR(255),
    bride_parents VARCHAR(255),
    wedding_date TIMESTAMPTZ NOT NULL,
    lunar_date_label VARCHAR(120),
    venue_name VARCHAR(255) NOT NULL,
    venue_address TEXT NOT NULL,
    map_url VARCHAR(500),
    story_content TEXT,
    invitation_message TEXT NOT NULL,
    music_url VARCHAR(500),
    primary_color VARCHAR(20) NOT NULL DEFAULT '#8b5e5e',
    secondary_color VARCHAR(20) NOT NULL DEFAULT '#d8b7a6',
    bank_qr_info JSONB,
    album_photos JSONB NOT NULL DEFAULT '[]'::jsonb,
    schedule_items JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_published BOOLEAN NOT NULL DEFAULT FALSE,
    allow_search_index BOOLEAN NOT NULL DEFAULT FALSE,
    view_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wedding_invitations_user_id ON wedding_invitations(user_id);
CREATE INDEX idx_wedding_invitations_slug ON wedding_invitations(slug);

CREATE TABLE guests (
    id UUID PRIMARY KEY,
    invitation_id UUID NOT NULL REFERENCES wedding_invitations(id) ON DELETE CASCADE,
    guest_name VARCHAR(150) NOT NULL,
    salutation VARCHAR(80) NOT NULL DEFAULT 'Bạn',
    group_name VARCHAR(100),
    invite_token VARCHAR(80) NOT NULL UNIQUE,
    is_sent BOOLEAN NOT NULL DEFAULT FALSE,
    open_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_guests_invitation_id ON guests(invitation_id);

CREATE TABLE guest_responses (
    id UUID PRIMARY KEY,
    invitation_id UUID NOT NULL REFERENCES wedding_invitations(id) ON DELETE CASCADE,
    guest_id UUID REFERENCES guests(id) ON DELETE SET NULL,
    respondent_name VARCHAR(150) NOT NULL,
    attendance_status VARCHAR(30) NOT NULL,
    attendee_count INTEGER NOT NULL DEFAULT 1,
    needs_shuttle BOOLEAN NOT NULL DEFAULT FALSE,
    dietary_note VARCHAR(255),
    wish_message TEXT,
    song_request VARCHAR(200),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_guest_responses_invitation_id ON guest_responses(invitation_id);

CREATE TABLE pricing_orders (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    invitation_id UUID REFERENCES wedding_invitations(id) ON DELETE SET NULL,
    plan_code VARCHAR(30) NOT NULL,
    amount_vnd NUMERIC(12, 0) NOT NULL,
    payment_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    transaction_ref VARCHAR(120) UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_pricing_orders_user_id ON pricing_orders(user_id);

