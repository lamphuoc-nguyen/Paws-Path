-- Advancements: progress is derived from existing tables; this only records claimed rewards.
CREATE TABLE IF NOT EXISTS user_advancement_claims (
    id         UUID        NOT NULL DEFAULT uuid_generate_v4(),
    user_id    UUID        NOT NULL,
    code       VARCHAR(40) NOT NULL,
    claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_advancement_claims PRIMARY KEY (id),
    CONSTRAINT fk_user_advancement_claims_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uq_user_advancement_claims UNIQUE (user_id, code)
);

-- Discovery book: match discoveries back to their species link.
CREATE INDEX IF NOT EXISTS idx_geo_species_species_id ON geo_species (species_id);
