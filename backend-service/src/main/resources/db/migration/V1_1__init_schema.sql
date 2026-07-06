-- V1__init_schema.sql
-- Khởi tạo extensions và bảng users

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "postgis"; 

CREATE TABLE IF NOT EXISTS users (
                                     id                  UUID         NOT NULL DEFAULT uuid_generate_v4(),
    email               VARCHAR(255),                          -- NULL cho STUDENT
    username            VARCHAR(50)  UNIQUE,                   -- chỉ dùng cho STUDENT
    password            VARCHAR(255) NOT NULL,
    role                VARCHAR(50)  NOT NULL DEFAULT 'STUDENT',
    -- STUDENT | PARENT | SCHOOL_ADMIN | TEACHER | ADMIN
    is_active           BOOLEAN      NOT NULL DEFAULT TRUE,
    must_change_password BOOLEAN     NOT NULL DEFAULT FALSE,
    mfa_enabled         BOOLEAN      NOT NULL DEFAULT FALSE,
    managed_by_type     VARCHAR(10),                           -- PARENT | SCHOOL (chỉ STUDENT)
    managed_by_id       UUID,                                  -- FK tới parent user.id hoặc school.id
    consent_given_by    UUID,                                  -- user_id của người tạo account Student
    consent_given_at    TIMESTAMP,
    refresh_token           VARCHAR(512),                      -- lưu hashed refresh token hiện tại
    refresh_token_expiry    TIMESTAMP,                         -- thời điểm hết hạn
    is_refresh_token_revoked BOOLEAN     NOT NULL DEFAULT FALSE, -- đã bị thu hồi chưa
    created_at          TIMESTAMP    NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMP    NOT NULL DEFAULT NOW(),

    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uq_users_email     UNIQUE (email),
    CONSTRAINT uq_users_username  UNIQUE (username),

    -- email bắt buộc với PARENT/SCHOOL_ADMIN/TEACHER/ADMIN
    -- username bắt buộc với STUDENT
    -- enforce ở application layer vì SQL CHECK không đủ linh hoạt với role-based logic
    CONSTRAINT chk_identity CHECK (
(email IS NOT NULL AND username IS NULL)    -- non-student
    OR
(username IS NOT NULL AND email IS NULL)    -- student
    )
    );

CREATE INDEX IF NOT EXISTS idx_users_email    ON users (email)    WHERE email IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_username ON users (username) WHERE username IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_role     ON users (role);

        COMMENT ON TABLE  users                    IS 'Bảng người dùng hệ thống — tất cả roles';
        COMMENT ON COLUMN users.email              IS 'Bắt buộc với PARENT/SCHOOL_ADMIN/TEACHER/ADMIN. NULL với STUDENT';
        COMMENT ON COLUMN users.username           IS 'Bắt buộc với STUDENT (format: ten.ho.XXXX). NULL với non-student';
        COMMENT ON COLUMN users.managed_by_type    IS 'PARENT hoặc SCHOOL — chỉ áp dụng với STUDENT';
        COMMENT ON COLUMN users.managed_by_id      IS 'FK tới users.id (parent) hoặc schools.id — chỉ áp dụng với STUDENT';
        COMMENT ON COLUMN users.consent_given_by   IS 'user_id của Guardian/School Admin đã tạo account này';