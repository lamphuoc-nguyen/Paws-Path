-- V21__seed_users_for_all_roles.sql
-- Password for all seeded accounts is 'password' (bcrypt hash: $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy)

-- 1. Create ADMIN
INSERT INTO users (id, email, password, role, is_active)
VALUES ('00000000-0000-0000-0000-000000000001', 'admin@pawspath.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', true);

INSERT INTO user_profiles (user_id, full_name)
VALUES ('00000000-0000-0000-0000-000000000001', 'System Administrator');

-- 2. Create SCHOOL_ADMIN
INSERT INTO users (id, email, password, role, is_active)
VALUES ('00000000-0000-0000-0000-000000000002', 'school@pawspath.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'SCHOOL_ADMIN', true);

INSERT INTO user_profiles (user_id, full_name)
VALUES ('00000000-0000-0000-0000-000000000002', 'School Administrator');

INSERT INTO schools (id, owner_id, name, domain, contact_email, type)
VALUES ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000002', 'Paws Path Academy', 'pawspath.com', 'school@pawspath.com', 'STANDARD');

-- 3. Create TEACHER
INSERT INTO users (id, email, password, role, is_active)
VALUES ('00000000-0000-0000-0000-000000000003', 'teacher@pawspath.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'TEACHER', true);

INSERT INTO user_profiles (user_id, full_name)
VALUES ('00000000-0000-0000-0000-000000000003', 'Demo Teacher');

-- 4. Create PARENT
INSERT INTO users (id, email, password, role, is_active)
VALUES ('00000000-0000-0000-0000-000000000004', 'parent@pawspath.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'PARENT', true);

INSERT INTO user_profiles (user_id, full_name, relationship_type)
VALUES ('00000000-0000-0000-0000-000000000004', 'Demo Parent', 'PARENT');

-- 5. Create STUDENT
INSERT INTO users (id, username, password, role, is_active, managed_by_type, managed_by_id)
VALUES ('00000000-0000-0000-0000-000000000005', 'student.demo', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'STUDENT', true, 'SCHOOL', '11111111-1111-1111-1111-111111111111');

INSERT INTO student_profiles (user_id, full_name, birth_year, age_bracket)
VALUES ('00000000-0000-0000-0000-000000000005', 'Demo Student', 2012, '13-14');

-- Link Parent & Student
INSERT INTO parent_student_links (parent_id, student_id, status)
VALUES ('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000005', 'ACTIVE');

-- Create Class
INSERT INTO classes (id, school_id, teacher_id, name, grade, academic_year)
VALUES ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000003', 'Class 8A', '8', '2025-2026');

-- Link Student to School & Class
INSERT INTO school_students (school_id, student_id, class_id, student_code, academic_year, status, account_origin)
VALUES ('11111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000005', '22222222-2222-2222-2222-222222222222', 'STU001', '2025-2026', 'ACTIVE', 'SCHOOL_CREATED');
