-- Mastery tracks: progress is derived from existing tables; this only records claimed tier rewards.
CREATE TABLE IF NOT EXISTS user_mastery_claims (
    id         UUID        NOT NULL DEFAULT uuid_generate_v4(),
    user_id    UUID        NOT NULL,
    track      VARCHAR(30) NOT NULL,
    tier       SMALLINT    NOT NULL,
    claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_mastery_claims PRIMARY KEY (id),
    CONSTRAINT fk_user_mastery_claims_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uq_user_mastery_claims UNIQUE (user_id, track, tier),
    CONSTRAINT ck_user_mastery_claims_tier CHECK (tier BETWEEN 1 AND 3)
);
