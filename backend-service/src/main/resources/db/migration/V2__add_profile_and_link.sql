-- V2__add_profiles_and_links.sql
-- student_profiles, user_profiles, parent_student_links

-- ── student_profiles — chỉ cho STUDENT ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS student_profiles (
                                                user_id     UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name   VARCHAR(100) NOT NULL,
    birth_year  INTEGER      NOT NULL,
    -- Chỉ lưu năm sinh, không lưu ngày tháng đầy đủ (data minimization)
    age_bracket VARCHAR(10),
    -- Computed/cached: '11-12' hoặc '13-14' — dùng để filter nội dung
    avatar_code VARCHAR(30),
    -- Mã avatar preset — không cho upload ảnh thật
    updated_at  TIMESTAMP    NOT NULL DEFAULT NOW()
    );

        COMMENT ON TABLE  student_profiles            IS 'Profile của STUDENT — không chứa email hay SĐT';
        COMMENT ON COLUMN student_profiles.birth_year IS 'Chỉ lưu năm sinh, không lưu ngày tháng đầy đủ';
        COMMENT ON COLUMN student_profiles.age_bracket IS 'Cached: 11-12 hoặc 13-14, dùng cho age-gated content';

-- ── user_profiles — cho PARENT, SCHOOL_ADMIN, TEACHER, ADMIN ──────────────────
CREATE TABLE IF NOT EXISTS user_profiles (
                                             user_id           UUID         PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name         VARCHAR(100) NOT NULL,
    phone_number      VARCHAR(15),
    relationship_type VARCHAR(20),
    -- Chỉ áp dụng với PARENT: PARENT | GRANDPARENT | LEGAL_GUARDIAN | OTHER
    updated_at        TIMESTAMP    NOT NULL DEFAULT NOW()
    );

        COMMENT ON TABLE  user_profiles                   IS 'Profile của PARENT/SCHOOL_ADMIN/TEACHER/ADMIN';
        COMMENT ON COLUMN user_profiles.relationship_type IS 'PARENT only: PARENT | GRANDPARENT | LEGAL_GUARDIAN | OTHER';

-- ── parent_student_links — quan hệ Parent ↔ Student ──────────────────────────
-- Tên bảng dùng "parent" theo quy ước internal của dự án
CREATE TABLE IF NOT EXISTS parent_student_links (
                                                    id                BIGSERIAL    PRIMARY KEY,
                                                    parent_id         UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_id        UUID         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verification_code VARCHAR(32),
    -- Student chia sẻ code này cho Parent để link
    status            VARCHAR(20)  NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | REJECTED | INACTIVE
    created_at        TIMESTAMP    NOT NULL DEFAULT NOW(),

    -- 1 cặp parent-student chỉ có 1 record
    CONSTRAINT uq_parent_student UNIQUE (parent_id, student_id)
    );

-- 1 Student chỉ có 1 Parent ACTIVE tại 1 thời điểm
CREATE UNIQUE INDEX IF NOT EXISTS uq_student_one_parent
    ON parent_student_links (student_id)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_psl_parent_id  ON parent_student_links (parent_id);
CREATE INDEX IF NOT EXISTS idx_psl_student_id ON parent_student_links (student_id);

        COMMENT ON TABLE  parent_student_links                   IS 'Quan hệ Parent theo dõi Student — tối đa 2 Student mỗi Parent';
        COMMENT ON COLUMN parent_student_links.verification_code IS 'Student tạo code để chia sẻ cho Parent link vào';
        COMMENT ON COLUMN parent_student_links.status            IS 'PENDING: chờ Student confirm | ACTIVE: đang theo dõi | REJECTED/INACTIVE: không hoạt động';