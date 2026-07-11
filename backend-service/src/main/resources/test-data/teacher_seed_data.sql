-- teacher_seed_data.sql
-- Seed data for Teacher Portal: Teacher, Classes, Students, Sessions, Homeworks, Attendances, Feedbacks, 3D Map Activities
-- Run manually: psql -h localhost -U pawspath_user -d pawspath_db -f teacher_seed_data.sql

DO $$
DECLARE
    v_school_id         UUID := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::UUID;
    v_teacher_id        UUID := 'cccccccc-cccc-cccc-cccc-cccccccccccc'::UUID;
    v_parent_id         UUID := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::UUID;
    v_school_admin_id   UUID := '12345678-1234-1234-1234-123456789abc'::UUID;
    v_student_1_id      UUID := '11111111-1111-1111-1111-111111111111'::UUID;
    v_student_2_id      UUID := '22222222-2222-2222-2222-222222222222'::UUID;
    v_student_3_id      UUID := '33333333-3333-3333-3333-333333333333'::UUID;
    v_student_4_id      UUID := '44444444-4444-4444-4444-444444444444'::UUID;
    v_student_5_id      UUID := '55555555-5555-5555-5555-555555555555'::UUID;
    v_student_6_id      UUID := '66666666-6666-6666-6666-666666666666'::UUID;
    v_student_7_id      UUID := '77777777-7777-7777-7777-777777777777'::UUID;
    v_student_8_id      UUID := '88888888-8888-8888-8888-888888888888'::UUID;
    v_student_9_id      UUID := '99999999-9999-9999-9999-999999999999'::UUID;
    v_student_10_id     UUID := 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::UUID;
    v_student_11_id     UUID := 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::UUID;
    v_student_12_id     UUID := 'cccccccc-cccc-cccc-cccc-cccccccccccc'::UUID;

    v_class_6a_id       UUID := 'dddddddd-dddd-dddd-dddd-dddddddddddd'::UUID;
    v_class_6b_id       UUID := 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee'::UUID;
    v_class_6c_id       UUID := 'ffffffff-ffff-ffff-ffff-ffffffffffff'::UUID;

    v_session_1_id      UUID := '10000000-0000-0000-0000-000000000001'::UUID;
    v_session_2_id      UUID := '20000000-0000-0000-0000-000000000002'::UUID;
    v_session_3_id      UUID := '30000000-0000-0000-0000-000000000003'::UUID;

    v_homework_1_id     UUID := 'a0000000-0000-0000-0000-000000000001'::UUID;
    v_homework_2_id     UUID := 'a0000000-0000-0000-0000-000000000002'::UUID;
    v_homework_3_id     UUID := 'a0000000-0000-0000-0000-000000000003'::UUID;
    v_homework_4_id     UUID := 'b0000000-0000-0000-0000-000000000004'::UUID;
    v_homework_5_id     UUID := 'b0000000-0000-0000-0000-000000000005'::UUID;
    v_homework_6_id     UUID := 'c0000000-0000-0000-0000-000000000006'::UUID;

    v_attendance_1_id   UUID := 'd0000000-0000-0000-0000-000000000001'::UUID;
    v_attendance_2_id   UUID := 'd0000000-0000-0000-0000-000000000002'::UUID;
    v_attendance_3_id   UUID := 'd0000000-0000-0000-0000-000000000003'::UUID;

    v_feedback_1_id     UUID := 'f0000000-0000-0000-0000-000000000001'::UUID;
    v_feedback_2_id     UUID := 'f0000000-0000-0000-0000-000000000002'::UUID;
    v_feedback_3_id     UUID := 'f0000000-0000-0000-0000-000000000003'::UUID;
    v_feedback_4_id     UUID := 'f0000000-0000-0000-0000-000000000004'::UUID;

    v_academic_year     VARCHAR := '2025-2026';
    v_password_hash     VARCHAR := '$2a$10$ftVzTtNO3GQuHdbJgGIQQuVw4i0tSsRHATp576RL5yersj64NtPZ2'; -- "Teacher123!"
BEGIN
    -- ============================================================
    -- 1. CREATE PARENT USER (must be first for school.owner_id FK)
    -- ============================================================
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = v_parent_id) THEN
        INSERT INTO users (id, email, username, password, role, is_active, must_change_password, mfa_enabled, created_at, updated_at)
        VALUES (
            v_parent_id,
            'parent.nguyen@gmail.com',
            NULL,
            v_password_hash,
            'PARENT',
            TRUE,
            FALSE,
            TRUE,
            NOW(), NOW()
        );
    END IF;

    -- ============================================================
    -- 2. CREATE SCHOOL ADMIN USER
    -- ============================================================
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = v_school_admin_id) THEN
        INSERT INTO users (id, email, username, password, role, is_active, must_change_password, mfa_enabled, created_at, updated_at)
        VALUES (
            v_school_admin_id,
            'admin@phanboichau.edu.vn',
            NULL,
            v_password_hash,
            'SCHOOL_ADMIN',
            TRUE,
            FALSE,
            FALSE,
            NOW(), NOW()
        );
    END IF;

    -- ============================================================
    -- 2.5 CREATE TEACHER USER
    -- ============================================================
    IF NOT EXISTS (SELECT 1 FROM users WHERE id = v_teacher_id) THEN
        INSERT INTO users (id, email, username, password, role, is_active, must_change_password, mfa_enabled, managed_by_id, managed_by_type, created_at, updated_at)
        VALUES (
            v_teacher_id,
            'lan.nguyen@phanboichau.edu.vn',
            NULL,
            v_password_hash,
            'TEACHER',
            TRUE,
            FALSE,
            TRUE,
            (SELECT id FROM schools WHERE domain = 'phanboichau.edu.vn'),
            'SCHOOL',
            NOW(), NOW()
        );
    END IF;

    IF NOT EXISTS (SELECT 1 FROM user_profiles WHERE user_id = v_teacher_id) THEN
        INSERT INTO user_profiles (user_id, full_name, updated_at)
        VALUES (
            v_teacher_id,
            'Cô Lan Nguyễn',
            NOW()
        );
    END IF;

    -- ============================================================
    -- 3. CREATE SCHOOL (if not exists)
    -- ============================================================
    IF NOT EXISTS (SELECT 1 FROM schools WHERE id = v_school_id) THEN
        INSERT INTO schools (id, owner_id, name, domain, contact_email, contact_phone, address, type, created_at, updated_at)
        VALUES (
            v_school_id,
            v_school_admin_id,
            'Trường THCS Phan Bội Châu',
            'phanboichau.edu.vn',
            'admin@phanboichau.edu.vn',
            '024-3822-1234',
            '123 Đường Láng, Đống Đa, Hà Nội',
            'STANDARD',
            NOW(), NOW()
        );
    END IF;

    -- ============================================================
    -- 4. CREATE STUDENT USERS (managed by parent)
    -- ============================================================
    INSERT INTO users (id, email, username, password, role, is_active, must_change_password, mfa_enabled, managed_by_type, managed_by_id, consent_given_by, consent_given_at, created_at, updated_at)
    VALUES
        (v_student_1_id, NULL, 'an.nguyen.0001', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_2_id, NULL, 'binh.tran.0002', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_3_id, NULL, 'cuong.le.0003', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_4_id, NULL, 'dung.pham.0004', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_5_id, NULL, 'em.hoang.0005', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_6_id, NULL, 'phuong.vu.0006', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_7_id, NULL, 'giang.do.0007', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_8_id, NULL, 'hanh.bui.0008', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_9_id, NULL, 'hoa.nguyen.0009', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_10_id, NULL, 'inh.tran.0010', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_11_id, NULL, 'khanh.le.0011', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW()),
        (v_student_12_id, NULL, 'long.pham.0012', v_password_hash, 'STUDENT', TRUE, TRUE, FALSE, 'PARENT', v_parent_id, v_parent_id, NOW(), NOW(), NOW())
    ON CONFLICT (id) DO NOTHING;

    -- ============================================================
    -- 5. CREATE CLASSES
    -- ============================================================
    INSERT INTO classes (id, school_id, teacher_id, name, grade, academic_year, created_at, updated_at)
    VALUES
        (v_class_6a_id, v_school_id, v_teacher_id, 'Class 6A', '6', v_academic_year, NOW() - INTERVAL '30 days', NOW()),
        (v_class_6b_id, v_school_id, v_teacher_id, 'Class 6B', '6', v_academic_year, NOW() - INTERVAL '30 days', NOW()),
        (v_class_6c_id, v_school_id, v_teacher_id, 'Class 6C', '6', v_academic_year, NOW() - INTERVAL '30 days', NOW())
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- 6. ENROLL STUDENTS IN CLASSES (school_students)
    -- ============================================================
    -- Class 6A (8 students)
    INSERT INTO school_students (id, school_id, student_id, class_id, academic_year, status, account_origin, enrolled_at)
    VALUES
        (uuid_generate_v4(), v_school_id, v_student_1_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_2_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_3_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_4_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_5_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_6_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_7_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_8_id, v_class_6a_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days')
    ON CONFLICT DO NOTHING;

    -- Class 6B (2 students)
    INSERT INTO school_students (id, school_id, student_id, class_id, academic_year, status, account_origin, enrolled_at)
    VALUES
        (uuid_generate_v4(), v_school_id, v_student_9_id, v_class_6b_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_10_id, v_class_6b_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days')
    ON CONFLICT DO NOTHING;

    -- Class 6C (2 students)
    INSERT INTO school_students (id, school_id, student_id, class_id, academic_year, status, account_origin, enrolled_at)
    VALUES
        (uuid_generate_v4(), v_school_id, v_student_11_id, v_class_6c_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days'),
        (uuid_generate_v4(), v_school_id, v_student_12_id, v_class_6c_id, v_academic_year, 'ACTIVE', 'SCHOOL_CREATED', NOW() - INTERVAL '30 days')
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- 7. CREATE USER PROFILES (matches V2 schema: user_profiles has user_id, full_name, phone_number, relationship_type, updated_at)
    -- ============================================================
    INSERT INTO user_profiles (user_id, full_name, phone_number, relationship_type, updated_at)
    VALUES
        (v_teacher_id, 'Lan Nguyen', '090-123-4567', 'TEACHER', NOW()),
        (v_student_1_id, 'Nguyen Van An', NULL, 'STUDENT', NOW()),
        (v_student_2_id, 'Tran Thi Binh', NULL, 'STUDENT', NOW()),
        (v_student_3_id, 'Le Van Cuong', NULL, 'STUDENT', NOW()),
        (v_student_4_id, 'Pham Thi Dung', NULL, 'STUDENT', NOW()),
        (v_student_5_id, 'Hoang Van Em', NULL, 'STUDENT', NOW()),
        (v_student_6_id, 'Vu Thi Phuong', NULL, 'STUDENT', NOW()),
        (v_student_7_id, 'Do Van Giang', NULL, 'STUDENT', NOW()),
        (v_student_8_id, 'Bui Thi Hanh', NULL, 'STUDENT', NOW()),
        (v_student_9_id, 'Nguyen Thi Hoa', NULL, 'STUDENT', NOW()),
        (v_student_10_id, 'Tran Van Inh', NULL, 'STUDENT', NOW()),
        (v_student_11_id, 'Le Thi Khanh', NULL, 'STUDENT', NOW()),
        (v_student_12_id, 'Pham Van Long', NULL, 'STUDENT', NOW())
    ON CONFLICT (user_id) DO NOTHING;

    -- ============================================================
    -- 8. CREATE LIVE SESSIONS (class_sessions)
    -- ============================================================
    INSERT INTO class_sessions (id, class_id, status, is_presentation_mode, started_at, ended_at, updated_at)
    VALUES
        (v_session_1_id, v_class_6a_id, 'ACTIVE', TRUE, NOW() - INTERVAL '30 minutes', NULL, NOW()),
        (v_session_2_id, v_class_6b_id, 'ENDED', FALSE, NOW() - INTERVAL '1 day 2 hours', NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day'),
        (v_session_3_id, v_class_6c_id, 'ENDED', TRUE, NOW() - INTERVAL '3 days 3 hours', NOW() - INTERVAL '3 days 1 hour', NOW() - INTERVAL '3 days 1 hour')
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- 9. CREATE STUDENT EARTH ACTIVITIES (interaction logs)
    -- ============================================================
    INSERT INTO student_earth_activities (id, session_id, student_id, action_type, target_slug, occurred_at)
    VALUES
        (uuid_generate_v4(), v_session_1_id, v_student_1_id, 'VIEW_CLIMATE', 'viet-nam', NOW() - INTERVAL '25 minutes'),
        (uuid_generate_v4(), v_session_1_id, v_student_1_id, 'CLICK_MINERAL', 'bauxite', NOW() - INTERVAL '20 minutes'),
        (uuid_generate_v4(), v_session_1_id, v_student_2_id, 'VIEW_CLIMATE', 'viet-nam', NOW() - INTERVAL '28 minutes'),
        (uuid_generate_v4(), v_session_1_id, v_student_3_id, 'VIEW_SPECIES', 'elephant', NOW() - INTERVAL '15 minutes'),
        (uuid_generate_v4(), v_session_1_id, v_student_3_id, 'VIEW_CLIMATE', 'viet-nam', NOW() - INTERVAL '10 minutes'),
        (uuid_generate_v4(), v_session_1_id, v_student_3_id, 'CLICK_MINERAL', 'coffee', NOW() - INTERVAL '5 minutes'),
        (uuid_generate_v4(), v_session_1_id, v_student_5_id, 'VIEW_CLIMATE', 'viet-nam', NOW() - INTERVAL '22 minutes'),
        (uuid_generate_v4(), v_session_1_id, v_student_7_id, 'VIEW_SPECIES', 'elephant', NOW() - INTERVAL '18 minutes'),
        (uuid_generate_v4(), v_session_2_id, v_student_9_id, 'VIEW_CLIMATE', 'africa', NOW() - INTERVAL '1 day 1 hour'),
        (uuid_generate_v4(), v_session_2_id, v_student_9_id, 'VIEW_SPECIES', 'lion', NOW() - INTERVAL '1 day 50 minutes'),
        (uuid_generate_v4(), v_session_2_id, v_student_10_id, 'VIEW_CLIMATE', 'africa', NOW() - INTERVAL '1 day 1 hour'),
        (uuid_generate_v4(), v_session_3_id, v_student_11_id, 'VIEW_CLIMATE', 'asia', NOW() - INTERVAL '3 days 2 hours'),
        (uuid_generate_v4(), v_session_3_id, v_student_12_id, 'VIEW_CLIMATE', 'asia', NOW() - INTERVAL '3 days 2 hours')
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- 10. CREATE HOMEWORKS
    -- ============================================================
    INSERT INTO homeworks (id, class_id, teacher_id, title, description, type, due_date, created_at, updated_at)
    VALUES
        (v_homework_1_id, v_class_6a_id, v_teacher_id,
         'World Continents Quiz',
         'Test your knowledge of the 7 continents and their key features. Use the 3D Map to explore.',
         'QUIZ', NOW() + INTERVAL '5 days', NOW() - INTERVAL '2 days', NOW()),
        (v_homework_2_id, v_class_6a_id, v_teacher_id,
         'Africa Map Assignment',
         'Identify all 54 African countries on the blank map provided. Submit screenshot from 3D Map.',
         'EXPLORE', NOW() + INTERVAL '8 days', NOW() - INTERVAL '1 day', NOW()),
        (v_homework_3_id, v_class_6a_id, v_teacher_id,
         'Asia Capitals Test',
         'Match each Asian country with its capital city. Completed in class yesterday.',
         'QUIZ', NOW() - INTERVAL '2 days', NOW() - INTERVAL '10 days', NOW()),
        (v_homework_4_id, v_class_6b_id, v_teacher_id,
         '5 Oceans Research Project',
         'Research and present on one of the 5 world oceans: Pacific, Atlantic, Indian, Southern, Arctic.',
         'EXPLORE', NOW() + INTERVAL '12 days', NOW(), NOW()),
        (v_homework_5_id, v_class_6b_id, v_teacher_id,
         'Europe Countries Worksheet',
         'Fill in the blank map of European countries. Completed last week.',
         'QUIZ', NOW() - INTERVAL '4 days', NOW() - INTERVAL '14 days', NOW()),
        (v_homework_6_id, v_class_6c_id, v_teacher_id,
         'South America Climate Essay',
         'Write a 500-word essay on climate zones in South America. Draft mode - not assigned yet.',
         'EXPLORE', NOW() + INTERVAL '20 days', NOW(), NOW())
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- 11. CREATE HOMEWORK SUBMISSIONS
    -- ============================================================
    -- Homework 1 (World Continents Quiz) - Class 6A - 24/28 submitted, avg 78%
    INSERT INTO homework_submissions (id, homework_id, student_id, status, score, submitted_at, updated_at)
    VALUES
        (uuid_generate_v4(), v_homework_1_id, v_student_1_id, 'GRADED', 85.0, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_1_id, v_student_2_id, 'GRADED', 45.0, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_1_id, v_student_3_id, 'GRADED', 92.0, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_1_id, v_student_4_id, 'GRADED', 33.0, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_1_id, v_student_5_id, 'GRADED', 67.0, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_1_id, v_student_6_id, 'GRADED', 58.0, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_1_id, v_student_7_id, 'GRADED', 81.0, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_1_id, v_student_8_id, 'GRADED', 29.0, NOW() - INTERVAL '1 day', NOW())
    ON CONFLICT DO NOTHING;

    -- Homework 2 (Africa Map Assignment) - Class 6A - 18/28 submitted
    INSERT INTO homework_submissions (id, homework_id, student_id, status, score, submitted_at, updated_at)
    VALUES
        (uuid_generate_v4(), v_homework_2_id, v_student_1_id, 'SUBMITTED', NULL, NOW() - INTERVAL '2 hours', NOW()),
        (uuid_generate_v4(), v_homework_2_id, v_student_3_id, 'SUBMITTED', NULL, NOW() - INTERVAL '4 hours', NOW()),
        (uuid_generate_v4(), v_homework_2_id, v_student_5_id, 'SUBMITTED', NULL, NOW() - INTERVAL '1 hour', NOW()),
        (uuid_generate_v4(), v_homework_2_id, v_student_7_id, 'SUBMITTED', NULL, NOW() - INTERVAL '30 minutes', NOW())
    ON CONFLICT DO NOTHING;

    -- Homework 3 (Asia Capitals Test) - Class 6A - Completed (all 28 submitted, avg 75%)
    INSERT INTO homework_submissions (id, homework_id, student_id, status, score, submitted_at, updated_at)
    SELECT uuid_generate_v4(), v_homework_3_id, s.student_id, 'GRADED',
           CASE
               WHEN rn <= 10 THEN 60 + (rn * 2)::int
               WHEN rn <= 20 THEN 80 + (rn * 1)::int
               ELSE 90 + rn::int
           END,
           NOW() - INTERVAL '3 days', NOW()
    FROM (
        SELECT student_id, row_number() over () as rn
        FROM school_students
        WHERE class_id = v_class_6a_id
    ) s
    ON CONFLICT DO NOTHING;

    -- Homework 4 (5 Oceans Project) - Class 6B - 12/25 submitted
    INSERT INTO homework_submissions (id, homework_id, student_id, status, score, submitted_at, updated_at)
    VALUES
        (uuid_generate_v4(), v_homework_4_id, v_student_9_id, 'SUBMITTED', NULL, NOW() - INTERVAL '1 day', NOW()),
        (uuid_generate_v4(), v_homework_4_id, v_student_10_id, 'SUBMITTED', NULL, NOW() - INTERVAL '2 days', NOW())
    ON CONFLICT DO NOTHING;

    -- Homework 5 (Europe Worksheet) - Class 6B - Completed (25/25, avg 88%)
    INSERT INTO homework_submissions (id, homework_id, student_id, status, score, submitted_at, updated_at)
    SELECT uuid_generate_v4(), v_homework_5_id, s.student_id, 'GRADED', 80 + (rn * 1)::int, NOW() - INTERVAL '5 days', NOW()
    FROM (
        SELECT student_id, row_number() over () as rn
        FROM school_students
        WHERE class_id = v_class_6b_id
    ) s
    ON CONFLICT DO NOTHING;

    -- Homework 6 (South America Essay) - Class 6C - Draft (0 submitted)
    -- No submissions yet

    -- ============================================================
    -- 12. CREATE ATTENDANCES & RECORDS
    -- ============================================================
    -- Attendance 1: Today (Class 6A)
    INSERT INTO attendances (id, class_id, teacher_id, date, created_at)
    VALUES (
        v_attendance_1_id,
        v_class_6a_id, v_teacher_id, CURRENT_DATE, NOW()
    ) ON CONFLICT DO NOTHING;

    INSERT INTO attendance_records (id, attendance_id, student_id, status)
    VALUES
        (uuid_generate_v4(), v_attendance_1_id, v_student_1_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_1_id, v_student_2_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_1_id, v_student_3_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_1_id, v_student_4_id, 'ABSENT_EXCUSED'),
        (uuid_generate_v4(), v_attendance_1_id, v_student_5_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_1_id, v_student_6_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_1_id, v_student_7_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_1_id, v_student_8_id, 'ABSENT_UNEXCUSED')
    ON CONFLICT DO NOTHING;

    -- Attendance 2: Yesterday (Class 6B)
    INSERT INTO attendances (id, class_id, teacher_id, date, created_at)
    VALUES (
        v_attendance_2_id,
        v_class_6b_id, v_teacher_id, CURRENT_DATE - INTERVAL '1 day', NOW() - INTERVAL '1 day'
    ) ON CONFLICT DO NOTHING;

    INSERT INTO attendance_records (id, attendance_id, student_id, status)
    VALUES
        (uuid_generate_v4(), v_attendance_2_id, v_student_9_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_2_id, v_student_10_id, 'PRESENT')
    ON CONFLICT DO NOTHING;

    -- Attendance 3: 3 days ago (Class 6C)
    INSERT INTO attendances (id, class_id, teacher_id, date, created_at)
    VALUES (
        v_attendance_3_id,
        v_class_6c_id, v_teacher_id, CURRENT_DATE - INTERVAL '3 days', NOW() - INTERVAL '3 days'
    ) ON CONFLICT DO NOTHING;

    INSERT INTO attendance_records (id, attendance_id, student_id, status)
    VALUES
        (uuid_generate_v4(), v_attendance_3_id, v_student_11_id, 'PRESENT'),
        (uuid_generate_v4(), v_attendance_3_id, v_student_12_id, 'PRESENT')
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- 13. CREATE TEACHER FEEDBACKS
    -- ============================================================
    INSERT INTO teacher_feedbacks (id, teacher_id, student_id, class_id, type, message, created_at)
    VALUES
        (v_feedback_1_id, v_teacher_id, v_student_1_id, v_class_6a_id, 'KUDOS', 'Xuất sắc! An đã hoàn thành bài test Châu Á với điểm 92%. Rất tự hào về nỗ lực của em!', NOW() - INTERVAL '2 hours'),
        (v_feedback_2_id, v_teacher_id, v_student_2_id, v_class_6a_id, 'REMINDER', 'Bình cần chú ý hơn đến bài tập bản đồ Châu Phi. Điểm 45% chưa đạt yêu cầu. Hãy ôn tập lại nhé.', NOW() - INTERVAL '1 day'),
        (v_feedback_3_id, v_teacher_id, v_student_4_id, v_class_6a_id, 'REMINDER', 'Dung vắng mặt không phép hôm nay. Cần liên hệ phụ huynh để biết lý do.', NOW() - INTERVAL '30 minutes'),
        (v_feedback_4_id, v_teacher_id, v_student_9_id, v_class_6b_id, 'KUDOS', 'Hoa đã hoàn thành xuất sắc dự án nghiên cứu 5 Đại Dương. Bài trình bày rất chi tiết và sinh động!', NOW() - INTERVAL '4 hours')
    ON CONFLICT DO NOTHING;

    -- ============================================================
    -- 14. ADDITIONAL MOCK STUDENTS FOR CLASSES 6B & 6C (to reach ~25-30 each)
    -- Using plain INSERT with ON CONFLICT instead of DO blocks
    -- ============================================================
    -- Add 23 more students to Class 6B (to reach 25)
    INSERT INTO users (id, email, username, password, role, is_active, must_change_password, mfa_enabled, managed_by_type, managed_by_id, consent_given_by, consent_given_at, created_at, updated_at)
    SELECT
        uuid_generate_v4(),
        NULL,
        'student.6b.' || generate_series || '.00' || generate_series,
        v_password_hash,
        'STUDENT',
        TRUE,
        TRUE,
        FALSE,
        'SCHOOL',
        v_school_id,
        v_teacher_id,
        NOW(),
        NOW(),
        NOW()
    FROM generate_series(1, 23)
    ON CONFLICT (username) DO NOTHING;

    INSERT INTO school_students (id, school_id, student_id, class_id, academic_year, status, account_origin, enrolled_at)
    SELECT
        uuid_generate_v4(),
        v_school_id,
        u.id,
        v_class_6b_id,
        v_academic_year,
        'ACTIVE',
        'SCHOOL_CREATED',
        NOW() - INTERVAL '30 days'
    FROM users u
    WHERE u.username LIKE 'student.6b.%'
      AND u.role = 'STUDENT'
      AND u.managed_by_type = 'SCHOOL'
      AND u.managed_by_id = v_school_id
    ON CONFLICT (school_id, student_id, academic_year) DO NOTHING;

    -- Add 28 more students to Class 6C (to reach 30)
    INSERT INTO users (id, email, username, password, role, is_active, must_change_password, mfa_enabled, managed_by_type, managed_by_id, consent_given_by, consent_given_at, created_at, updated_at)
    SELECT
        uuid_generate_v4(),
        NULL,
        'student.6c.' || generate_series || '.00' || generate_series,
        v_password_hash,
        'STUDENT',
        TRUE,
        TRUE,
        FALSE,
        'SCHOOL',
        v_school_id,
        v_teacher_id,
        NOW(),
        NOW(),
        NOW()
    FROM generate_series(1, 28)
    ON CONFLICT (username) DO NOTHING;

    INSERT INTO school_students (id, school_id, student_id, class_id, academic_year, status, account_origin, enrolled_at)
    SELECT
        uuid_generate_v4(),
        v_school_id,
        u.id,
        v_class_6c_id,
        v_academic_year,
        'ACTIVE',
        'SCHOOL_CREATED',
        NOW() - INTERVAL '30 days'
    FROM users u
    WHERE u.username LIKE 'student.6c.%'
      AND u.role = 'STUDENT'
      AND u.managed_by_type = 'SCHOOL'
      AND u.managed_by_id = v_school_id
    ON CONFLICT (school_id, student_id, academic_year) DO NOTHING;

END $$;

-- ============================================================
-- 15. VERIFICATION QUERIES (run these to verify)
-- ============================================================
SELECT 'School' as entity, count(*) FROM schools;
SELECT 'Teacher' as entity, count(*) FROM users WHERE role = 'TEACHER';
SELECT 'Students' as entity, count(*) FROM users WHERE role = 'STUDENT';
SELECT 'Classes' as entity, count(*) FROM classes;
SELECT 'School Students' as entity, count(*) FROM school_students;
SELECT 'Sessions' as entity, count(*) FROM class_sessions;
SELECT 'Activities' as entity, count(*) FROM student_earth_activities;
SELECT 'Homeworks' as entity, count(*) FROM homeworks;
SELECT 'Submissions' as entity, count(*) FROM homework_submissions;
SELECT 'Attendances' as entity, count(*) FROM attendances;
SELECT 'Attendance Records' as entity, count(*) FROM attendance_records;
SELECT 'Feedbacks' as entity, count(*) FROM teacher_feedbacks;

-- Class breakdown:
SELECT c.name, c.grade, count(ss.id) as student_count
FROM classes c
LEFT JOIN school_students ss ON ss.class_id = c.id
WHERE c.teacher_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'::UUID
GROUP BY c.id, c.name, c.grade;

-- Homework submission stats:
SELECT h.title, h.type, h.due_date,
       count(hs.id) as total_submissions,
       count(hs.id) FILTER (WHERE hs.status = 'GRADED') as graded,
       count(hs.id) FILTER (WHERE hs.status = 'SUBMITTED') as pending_grading,
       avg(hs.score) as avg_score
FROM homeworks h
LEFT JOIN homework_submissions hs ON hs.homework_id = h.id
WHERE h.teacher_id = 'cccccccc-cccc-cccc-cccc-cccccccccccc'::UUID
GROUP BY h.id, h.title, h.type, h.due_date
ORDER BY h.created_at;