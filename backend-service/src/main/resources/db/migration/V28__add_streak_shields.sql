-- Forgiving streaks: shields (earned from the daily bonus chest, max 2) each cover one missed day.
ALTER TABLE user_daily_login
    ADD COLUMN IF NOT EXISTS shields            INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS shields_used_total INTEGER NOT NULL DEFAULT 0;
