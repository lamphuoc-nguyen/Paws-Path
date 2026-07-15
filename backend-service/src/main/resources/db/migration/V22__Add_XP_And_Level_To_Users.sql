-- V22__Add_XP_And_Level_To_Users.sql
ALTER TABLE users
    ADD COLUMN current_level INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN total_xp INTEGER NOT NULL DEFAULT 0;
