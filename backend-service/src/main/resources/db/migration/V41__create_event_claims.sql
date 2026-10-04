-- V41__create_event_claims.sql
-- Limited-time events (the first is the Grand Opening, 4-17 Oct 2026). Events and their missions are
-- defined in EventService; mission progress is counted from what the player did during the event
-- (discoveries, stamps, wonders, review games), so only the claims are stored. The primary key makes
-- every claim pay once.

CREATE TABLE IF NOT EXISTS user_event_claims (
    user_id    UUID        NOT NULL,
    event_code VARCHAR(40) NOT NULL,
    claim_code VARCHAR(40) NOT NULL,
    claimed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT pk_user_event_claims PRIMARY KEY (user_id, event_code, claim_code),
    CONSTRAINT fk_user_event_claims_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

COMMENT ON TABLE user_event_claims IS 'Phần thưởng sự kiện đã nhận: mỗi nhiệm vụ (và phần thưởng lớn PRIZE) chỉ nhận một lần';
