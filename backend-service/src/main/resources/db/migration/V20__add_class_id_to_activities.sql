ALTER TABLE student_earth_activities ADD COLUMN IF NOT EXISTS class_id UUID REFERENCES classes(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_activities_class_id ON student_earth_activities (class_id);
