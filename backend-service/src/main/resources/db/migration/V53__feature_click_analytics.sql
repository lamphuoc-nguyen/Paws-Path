-- V53__feature_click_analytics.sql
-- Click counts per feature, for the admin "which feature is used most" page.
-- A daily rollup, not one row per click: one row per (day, feature, user), its clicks added up.
-- That keeps the table small while still giving totals, unique users, role split and daily trends.

CREATE TABLE IF NOT EXISTS feature_clicks_daily (
    day        DATE        NOT NULL,
    feature    VARCHAR(64) NOT NULL,
    user_id    UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    role       VARCHAR(16) NOT NULL,
    clicks     INTEGER     NOT NULL DEFAULT 0,
    PRIMARY KEY (day, feature, user_id)
);

CREATE INDEX IF NOT EXISTS idx_fcd_day_role ON feature_clicks_daily (day, role);

COMMENT ON TABLE  feature_clicks_daily         IS 'Số lần bấm vào từng tính năng, gộp theo ngày và người dùng';
COMMENT ON COLUMN feature_clicks_daily.feature IS 'Khoá tính năng, ví dụ lobby.nav.learn, hud.book.discovery';
COMMENT ON COLUMN feature_clicks_daily.role    IS 'Vai trò của người dùng lúc bấm (STUDENT, PARENT, ...)';
