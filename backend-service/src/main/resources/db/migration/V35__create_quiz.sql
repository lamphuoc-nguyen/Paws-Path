-- V35__create_quiz.sql
-- Memory Quiz: multiple-choice questions about what the player has already learned (stamped
-- landmarks, found wonders, species and minerals from their discovery book).

-- Memory level per item (a Leitner box, 0-5): a right answer moves it up and makes the next
-- question harder, a wrong one moves it down. Items at low levels come back more often.
CREATE TABLE IF NOT EXISTS user_quiz_cards (
    user_id        UUID        NOT NULL,
    kind           VARCHAR(20) NOT NULL,
    ref            VARCHAR(60) NOT NULL,
    box            SMALLINT    NOT NULL DEFAULT 0,
    plays          INTEGER     NOT NULL DEFAULT 0,
    correct        INTEGER     NOT NULL DEFAULT 0,
    last_played_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_quiz_cards PRIMARY KEY (user_id, kind, ref),
    CONSTRAINT fk_user_quiz_cards_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_user_quiz_cards_kind CHECK (kind IN ('LANDMARK', 'WONDER', 'SPECIES')),
    CONSTRAINT ck_user_quiz_cards_box CHECK (box BETWEEN 0 AND 5)
);

-- Finished quizzes share the trips table (and its daily reward limit, counted per mode).
ALTER TABLE user_review_trips ADD COLUMN IF NOT EXISTS mode VARCHAR(10) NOT NULL DEFAULT 'MAP';
ALTER TABLE user_review_trips ADD CONSTRAINT ck_user_review_trips_mode CHECK (mode IN ('MAP', 'QUIZ'));
