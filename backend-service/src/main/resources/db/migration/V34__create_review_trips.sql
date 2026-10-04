-- V34__create_review_trips.sql
-- Memory Trip: a "where was it?" map game that only asks about places the player has already
-- found (stamped landmarks, found wonders, explored provinces), so it reviews what they learned.

-- How well the player remembers each place they have reviewed. Places they miss come back sooner.
CREATE TABLE IF NOT EXISTS user_review_cards (
    user_id        UUID        NOT NULL,
    kind           VARCHAR(20) NOT NULL,
    ref            VARCHAR(60) NOT NULL,
    plays          INTEGER     NOT NULL DEFAULT 0,
    best_stars     SMALLINT    NOT NULL DEFAULT 0,
    last_stars     SMALLINT    NOT NULL DEFAULT 0,
    last_played_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_review_cards PRIMARY KEY (user_id, kind, ref),
    CONSTRAINT fk_user_review_cards_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_user_review_cards_kind CHECK (kind IN ('LANDMARK', 'WONDER', 'PROVINCE')),
    CONSTRAINT ck_user_review_cards_stars CHECK (best_stars BETWEEN 0 AND 3 AND last_stars BETWEEN 0 AND 3)
);

-- Finished trips. The first few each day pay XP and Paw Coins (the coin ledger ref is the trip id).
CREATE TABLE IF NOT EXISTS user_review_trips (
    id          UUID        NOT NULL DEFAULT uuid_generate_v4(),
    user_id     UUID        NOT NULL,
    rounds      SMALLINT    NOT NULL,
    stars       SMALLINT    NOT NULL,
    xp_awarded  INTEGER     NOT NULL DEFAULT 0,
    finished_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_review_trips PRIMARY KEY (id),
    CONSTRAINT fk_user_review_trips_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_user_review_trips_user_time ON user_review_trips (user_id, finished_at DESC);
