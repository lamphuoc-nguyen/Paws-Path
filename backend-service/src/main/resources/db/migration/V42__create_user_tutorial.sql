-- V42__create_user_tutorial.sql
-- Whether a player has finished (or skipped) Mai's first-run tutorial. Kept on the server so a
-- student who logs in on another device, or a shared classroom computer, isn't shown it again.

CREATE TABLE IF NOT EXISTS user_tutorial (
    user_id  UUID        NOT NULL,
    outcome  VARCHAR(10) NOT NULL,
    seen_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_tutorial PRIMARY KEY (user_id),
    CONSTRAINT fk_user_tutorial_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_user_tutorial_outcome CHECK (outcome IN ('DONE', 'SKIPPED'))
);

COMMENT ON TABLE user_tutorial IS 'Người chơi đã xem xong (DONE) hoặc bỏ qua (SKIPPED) phần hướng dẫn của Mai';
