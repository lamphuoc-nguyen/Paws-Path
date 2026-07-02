-- V3__add_schools_and_school_students.sql

-- ── schools ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS schools (
                                       id            UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id      UUID         NOT NULL REFERENCES users(id),
    -- User có role = SCHOOL_ADMIN sở hữu record này
    name          VARCHAR(255) NOT NULL,
    domain        VARCHAR(255),
    -- Email domain của trường (vd: truongx.edu.vn)
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    address       TEXT,
    is_active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
    );

CREATE INDEX IF NOT EXISTS idx_schools_owner ON schools (owner_id);

        COMMENT ON TABLE  schools        IS 'Thông tin trường học / trung tâm';
        COMMENT ON COLUMN schools.domain IS 'Email domain, dùng để validate khi tạo account Student qua trường';

-- ── school_students — quan hệ School ↔ Student ────────────────────────────────
CREATE TABLE IF NOT EXISTS school_students (
                                               id                    UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
    school_id             UUID        NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
    student_id            UUID        NOT NULL REFERENCES users(id)   ON DELETE CASCADE,

    -- ── Thông tin lớp học ──────────────────────────────────────────────────────
    student_code          VARCHAR(50),
    -- Mã học sinh do trường tự đặt
    class_name            VARCHAR(100),
    grade                 VARCHAR(20),
    academic_year         VARCHAR(10) NOT NULL,
    -- "2025-2026" — bắt buộc, phân tách lịch sử theo năm học

    -- ── Trạng thái ─────────────────────────────────────────────────────────────
    status                VARCHAR(10) NOT NULL DEFAULT 'PENDING',
    -- PENDING | ACTIVE | INACTIVE
    account_origin        VARCHAR(20) NOT NULL,
    -- SELF_REGISTERED: Student tự đăng ký trước, trường invite vào
    -- SCHOOL_CREATED : Trường tạo account bằng email/SĐT học sinh/phụ huynh

    -- ── Workspace control ──────────────────────────────────────────────────────
    class_workspace_locked BOOLEAN    NOT NULL DEFAULT FALSE,
    -- TRUE khi school subscription EXPIRED → chỉ khóa Class Workspace
    -- KHÔNG ảnh hưởng đến users.is_active hay Personal Workspace

    enrolled_at           TIMESTAMP,
    -- Thời điểm chuyển sang ACTIVE

    CONSTRAINT uq_school_student_year UNIQUE (school_id, student_id, academic_year)
    -- Cho phép cùng student, cùng trường nhưng khác năm học (lịch sử chuyển trường)
    );

-- 1 Student chỉ ACTIVE ở 1 trường trong cùng 1 năm học
CREATE UNIQUE INDEX IF NOT EXISTS uq_student_active_school
    ON school_students (student_id, academic_year)
    WHERE status = 'ACTIVE';

CREATE INDEX IF NOT EXISTS idx_ss_school_id   ON school_students (school_id);
CREATE INDEX IF NOT EXISTS idx_ss_student_id  ON school_students (student_id);
CREATE INDEX IF NOT EXISTS idx_ss_academic_yr ON school_students (academic_year);

        COMMENT ON TABLE  school_students                        IS 'Quan hệ School quản lý Student theo lớp và năm học';
        COMMENT ON COLUMN school_students.account_origin         IS 'SELF_REGISTERED: invite flow | SCHOOL_CREATED: tạo mới bằng email/SĐT học sinh';
        COMMENT ON COLUMN school_students.class_workspace_locked IS 'TRUE khi school subscription hết hạn — chỉ ảnh hưởng Class Workspace, không khóa login';