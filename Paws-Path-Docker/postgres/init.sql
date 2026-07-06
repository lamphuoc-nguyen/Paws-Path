-- =============================================================================
-- init.sql — Chạy tự động khi volume Postgres trống (lần đầu tiên)
-- Vị trí: docker/postgres/init.sql
-- =============================================================================

-- ── Extensions ───────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";   -- Hỗ trợ uuid_generate_v4()
CREATE EXTENSION IF NOT EXISTS "pg_trgm";     -- Hỗ trợ full-text search
CREATE EXTENSION IF NOT EXISTS postgis;       -- <-- THÊM DÒNG NÀY CHO MAP DATA

-- ── Bảng users ───────────────────────────────────────────────────────────────
-- Lưu ý: Flyway sẽ tạo bảng này khi Spring Boot khởi động
-- File này chỉ tạo extensions và dữ liệu seed ban đầu

-- ── Seed data (tùy chọn — dữ liệu mẫu cho dev) ──────────────────────────────
-- Chạy sau khi Flyway đã tạo bảng xong
-- Dùng DO block để tránh lỗi nếu chạy lại
        DO $$
BEGIN
    -- Chỉ insert nếu bảng users đã tồn tại và chưa có data
    IF EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
          AND table_name = 'users'
    ) THEN
        INSERT INTO users (id, email, full_name, password, role, enabled, created_at, updated_at)
        VALUES (
                   uuid_generate_v4(),
                   'admin@pawspath.com',
                   'Admin Paws-Path',
                   -- BCrypt của 'Admin@123' (strength 10)
                   '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
                   'ADMIN',
                   true,
                   NOW(),
                   NOW()
               )
            ON CONFLICT (email) DO NOTHING;
END IF;
END $$;