-- V37__create_play_limits.sql
-- Healthy play: a daily play-time limit a parent can set for a linked child. The game shows a
-- gentle "that's today's play time" reminder when it is reached (no row = no limit).
CREATE TABLE IF NOT EXISTS user_play_limits (
    user_id       UUID        NOT NULL,
    daily_minutes SMALLINT    NOT NULL,
    set_by        UUID,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_play_limits PRIMARY KEY (user_id),
    CONSTRAINT fk_user_play_limits_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_user_play_limits_minutes CHECK (daily_minutes BETWEEN 10 AND 240)
);
