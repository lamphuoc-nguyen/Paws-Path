-- V9__add_unaccent_and_clean_province_slugs.sql

-- 1. Enable the unaccent extension (Flyway runs as postgres user so it has permission)
CREATE EXTENSION IF NOT EXISTS unaccent;

-- 2. Create the function that cleans the text
CREATE OR REPLACE FUNCTION generate_clean_slug()
RETURNS TRIGGER AS $$
BEGIN
    -- Convert to lowercase, strip accents, fix the 'đ', and replace spaces/symbols with hyphens
    NEW.slug := REGEXP_REPLACE(
        LOWER(REPLACE(REPLACE(unaccent(NEW.name), 'đ', 'd'), 'Đ', 'd')), 
        '[^a-z0-9]+', '-', 'g'
    );
    -- Trim any trailing hyphens
    NEW.slug := TRIM(BOTH '-' FROM NEW.slug);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 3. Attach the function to your provinces table
DROP TRIGGER IF EXISTS trigger_auto_slug ON provinces;

CREATE TRIGGER trigger_auto_slug
BEFORE INSERT OR UPDATE OF name ON provinces
FOR EACH ROW
EXECUTE FUNCTION generate_clean_slug();

-- 4. FORCE UPDATE EXISTING DATA
-- By updating the name to itself, we force the trigger to fire on all 33 existing rows,
-- instantly converting 'hồ-chí-minh' to 'ho-chi-minh' across the entire database!
UPDATE provinces SET name = name;