-- V36__animal_icons_webp.sql
-- The animated animal icons are now animated WebP (much smaller than the GIFs: the chicken was
-- a 3 MB, 800x600 GIF shown as a small icon). Same artwork, new file names.
UPDATE lu_species SET icon_url = '/images/animals/chicken.webp' WHERE icon_url = '/images/animals/chicken.gif';
UPDATE lu_species SET icon_url = '/images/animals/duck.webp'    WHERE icon_url = '/images/animals/duck.gif';
UPDATE lu_species SET icon_url = '/images/animals/pig.webp'     WHERE icon_url = '/images/animals/pig.gif';
UPDATE lu_species SET icon_url = '/images/animals/goat.webp'    WHERE icon_url = '/images/animals/goat.gif';
