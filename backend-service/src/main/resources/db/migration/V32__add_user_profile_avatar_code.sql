-- V32__add_user_profile_avatar_code.sql
-- Adults get the same preset avatar code students already have (student_profiles.avatar_code, V2).
-- Value is a DiceBear "style:seed" code drawn in the browser; never an uploaded photo.

ALTER TABLE user_profiles ADD COLUMN IF NOT EXISTS avatar_code VARCHAR(30);

COMMENT ON COLUMN user_profiles.avatar_code IS 'DiceBear preset "style:seed" (vd: adventurer:Ab12Cd34) — không lưu ảnh thật';
COMMENT ON COLUMN student_profiles.avatar_code IS 'DiceBear preset "style:seed" (vd: adventurer:Ab12Cd34) — không cho upload ảnh thật';
