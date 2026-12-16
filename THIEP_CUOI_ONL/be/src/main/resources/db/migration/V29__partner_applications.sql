CREATE TABLE partner_applications (
    id uuid PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    program varchar(16) NOT NULL CHECK (program IN ('STUDIO','AFFILIATE')),
    contact varchar(160) NOT NULL,
    message varchar(1000) NOT NULL,
    status varchar(16) NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    reply varchar(500),
    created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reviewed_at timestamptz
);
CREATE UNIQUE INDEX partner_active_program ON partner_applications(user_id,program) WHERE status <> 'REJECTED';
CREATE INDEX partner_queue ON partner_applications(status,created_at);
