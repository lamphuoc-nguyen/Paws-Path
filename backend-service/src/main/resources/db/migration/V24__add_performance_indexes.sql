-- Indexes for hot lookups found in the performance audit (2026-10-02).
-- All statements are additive and idempotent.

-- Parent -> children and school -> teachers/students lookups
CREATE INDEX IF NOT EXISTS idx_users_managed_by ON users (managed_by_id, managed_by_type);

-- Parent attendance view filters by student only (unique index leads with attendance_id)
CREATE INDEX IF NOT EXISTS idx_att_records_student_id ON attendance_records (student_id);

-- Activity feeds: filter by class/session/student, newest first
CREATE INDEX IF NOT EXISTS idx_activities_class_time   ON student_earth_activities (class_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_session_time ON student_earth_activities (session_id, occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_activities_student_time ON student_earth_activities (student_id, occurred_at DESC);

-- Foreign keys used by geography queries
CREATE INDEX IF NOT EXISTS idx_provinces_country_id ON provinces (country_id);
CREATE INDEX IF NOT EXISTS idx_countries_continent_id ON countries (continent_id);
