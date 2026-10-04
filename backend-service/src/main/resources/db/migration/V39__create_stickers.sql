-- V39__create_stickers.sql
-- Sticker album: a player earns a sticker for each thing they master in Memory Quiz (memory level 3).
-- Stickers are kept for good, even if the memory level later drops, so nothing a kid earned is taken away.

CREATE TABLE IF NOT EXISTS user_stickers (
    user_id   UUID        NOT NULL,
    kind      VARCHAR(20) NOT NULL,
    ref       VARCHAR(60) NOT NULL,
    earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_stickers PRIMARY KEY (user_id, kind, ref),
    CONSTRAINT fk_user_stickers_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_user_stickers_kind CHECK (kind IN ('LANDMARK', 'WONDER', 'SPECIES'))
);

COMMENT ON TABLE user_stickers IS 'Album sticker: nhận khi thuộc một điều đã học (cấp nhớ 3 trong Memory Quiz), giữ mãi';
