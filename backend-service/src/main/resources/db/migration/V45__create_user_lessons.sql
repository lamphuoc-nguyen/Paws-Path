-- V45__create_user_lessons.sql
-- Learn-panel lessons (geology, weather and climate) the player has finished (frontend
-- config/lessons.ts; the codes and XP are listed in LessonService). Finishing a lesson pays its XP
-- once; doing it again only keeps the best quick-check score, so a teacher or parent can see how it went.

CREATE TABLE IF NOT EXISTS user_lessons (
    user_id      UUID        NOT NULL,
    lesson_code  VARCHAR(40) NOT NULL,
    best_score   SMALLINT    NOT NULL DEFAULT 0,
    questions    SMALLINT    NOT NULL DEFAULT 0,
    completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_lessons PRIMARY KEY (user_id, lesson_code),
    CONSTRAINT fk_user_lessons_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

COMMENT ON TABLE user_lessons IS 'Các bài học (địa chất, thời tiết, khí hậu) người chơi đã hoàn thành, kèm điểm cao nhất của phần kiểm tra nhanh';
