-- Daily login streak + daily quests (progress for discovery quests is derived from user_discoveries).

CREATE TABLE IF NOT EXISTS user_daily_login (
    user_id         UUID    NOT NULL,
    current_streak  INTEGER NOT NULL DEFAULT 0,
    best_streak     INTEGER NOT NULL DEFAULT 0,
    last_claim_date DATE,
    total_claims    INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT pk_user_daily_login PRIMARY KEY (user_id),
    CONSTRAINT fk_user_daily_login_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_daily_quests (
    id         UUID        NOT NULL DEFAULT uuid_generate_v4(),
    user_id    UUID        NOT NULL,
    quest_date DATE        NOT NULL,
    quest_code VARCHAR(40) NOT NULL,
    target     INTEGER     NOT NULL,
    reward_xp  INTEGER     NOT NULL,
    claimed    BOOLEAN     NOT NULL DEFAULT FALSE,
    claimed_at TIMESTAMP,
    CONSTRAINT pk_user_daily_quests PRIMARY KEY (id),
    CONSTRAINT fk_user_daily_quests_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT uq_user_daily_quests UNIQUE (user_id, quest_date, quest_code)
);

-- Discovery quests count today's rows per user
CREATE INDEX IF NOT EXISTS idx_user_discoveries_user_time ON user_discoveries (user_id, discovered_at);
