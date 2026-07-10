-- V7__teacher_flow_and_school_sync.sql
-- Squash of V7 (teacher flow tables), V8 (teacher feedbacks), and V9 (school schema sync)

-- ── classes ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS classes (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    school_id     UUID         NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    teacher_id    UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    name          VARCHAR(100) NOT NULL,
    grade         VARCHAR(20),
    academic_year VARCHAR(10)  NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_classes_school_id  ON classes (school_id);
CREATE INDEX IF NOT EXISTS idx_classes_teacher_id ON classes (teacher_id);
CREATE INDEX IF NOT EXISTS idx_classes_year       ON classes (academic_year);

-- ── Cập nhật school_students ───────────────────────────────────────────────────
-- Thêm class_id vào school_students để liên kết học sinh vào lớp cụ thể
ALTER TABLE school_students ADD COLUMN IF NOT EXISTS class_id UUID REFERENCES classes(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_ss_class_id ON school_students (class_id);

-- ── class_sessions (Phiên học trực tiếp) ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS class_sessions (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id      UUID         NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'PAUSED', 'ENDED')),
    is_presentation_mode BOOLEAN NOT NULL DEFAULT FALSE,
    started_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
    ended_at      TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_session_time CHECK (ended_at IS NULL OR ended_at > started_at)
);

CREATE INDEX IF NOT EXISTS idx_sessions_class_id ON class_sessions (class_id);
CREATE INDEX IF NOT EXISTS idx_sessions_active   ON class_sessions (status) WHERE status = 'ACTIVE';

-- ── student_earth_activities (Nhật ký tương tác) ─────────────────────────────
CREATE TABLE IF NOT EXISTS student_earth_activities (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id    UUID         REFERENCES class_sessions(id) ON DELETE SET NULL,
    student_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action_type   VARCHAR(50)  NOT NULL,
    -- vd: VIEW_CLIMATE, CLICK_MINERAL
    target_slug   VARCHAR(255),
    -- vd: 'viet-nam', 'gold'
    occurred_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activities_session_id ON student_earth_activities (session_id);
CREATE INDEX IF NOT EXISTS idx_activities_student_id ON student_earth_activities (student_id);
CREATE INDEX IF NOT EXISTS idx_activities_time       ON student_earth_activities (occurred_at);

-- ── homeworks (Bài tập) ────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS homeworks (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id      UUID         NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    teacher_id    UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    title         VARCHAR(255) NOT NULL,
    description   TEXT,
    type          VARCHAR(50)  NOT NULL
        CHECK (type IN ('QUIZ', 'EXPLORE')),
    due_date      TIMESTAMP    NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_homeworks_class_id ON homeworks (class_id);

-- ── homework_submissions (Kết quả bài tập) ────────────────────────────────────
CREATE TABLE IF NOT EXISTS homework_submissions (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    homework_id   UUID         NOT NULL REFERENCES homeworks(id) ON DELETE CASCADE,
    student_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status        VARCHAR(20)  NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'SUBMITTED', 'GRADED')),
    score         DOUBLE PRECISION,
    submitted_at  TIMESTAMP,
    updated_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_hw_student UNIQUE (homework_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_hw_sub_student_id ON homework_submissions (student_id);

-- ── attendances (Điểm danh ngày) ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendances (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    class_id      UUID         NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    teacher_id    UUID         NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    date          DATE         NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_attendance_class_date UNIQUE (class_id, date)
);

-- ── attendance_records (Chi tiết điểm danh học sinh) ───────────────────────────
CREATE TABLE IF NOT EXISTS attendance_records (
    id            UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
    attendance_id UUID         NOT NULL REFERENCES attendances(id) ON DELETE CASCADE,
    student_id    UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status        VARCHAR(20)  NOT NULL
        CHECK (status IN ('PRESENT', 'ABSENT_EXCUSED', 'ABSENT_UNEXCUSED')),
    CONSTRAINT uq_att_record_student UNIQUE (attendance_id, student_id)
);

-- ── teacher_feedbacks ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS teacher_feedbacks (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    teacher_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_id   UUID NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    type       VARCHAR(20) NOT NULL CHECK (type IN ('KUDOS', 'REMINDER')),
    message    TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feedbacks_student_id ON teacher_feedbacks (student_id);
CREATE INDEX IF NOT EXISTS idx_feedbacks_class_id   ON teacher_feedbacks (class_id);

-- ── schools sync schema ───────────────────────────────────────────────────────
-- Add missing columns to 'schools' table to match JPA entity School.java
ALTER TABLE schools ADD COLUMN IF NOT EXISTS type VARCHAR(50) NOT NULL DEFAULT 'STANDARD';
ALTER TABLE schools ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW();
