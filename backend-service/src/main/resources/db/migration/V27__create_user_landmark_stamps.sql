-- Passport stamps: one row per (player, landmark) the player has visited on the globe.
-- Explored countries (fog of war) are derived from these rows via landmarks.country_iso2.

CREATE TABLE IF NOT EXISTS user_landmark_stamps (
    id          UUID        NOT NULL DEFAULT uuid_generate_v4(),
    user_id     UUID        NOT NULL,
    landmark_id UUID        NOT NULL,
    stamped_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_landmark_stamps PRIMARY KEY (id),
    CONSTRAINT fk_user_landmark_stamps_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_user_landmark_stamps_landmark FOREIGN KEY (landmark_id) REFERENCES landmarks (id) ON DELETE CASCADE,
    CONSTRAINT uq_user_landmark_stamps UNIQUE (user_id, landmark_id)
);

-- The unique constraint's index (user_id, landmark_id) also serves "all stamps of a user".
