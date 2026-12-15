-- ==============================================================================
-- sql/custom/maintenance/10_unstuck_character.sql
-- Emergency Rescue Procedure for Stuck / Crash-Looping Characters
-- Targets Database: characters_<realm> (characters_dalaran, characters_icecrown)
-- ==============================================================================

-- Resets player position to their registered homebind location in `character_homebind`
-- Usage: Replace @CHARACTER_NAME with the name of the affected character:
SET @CHARACTER_NAME = 'StuckPlayerName';

UPDATE `characters` c
INNER JOIN `character_homebind` h ON c.`guid` = h.`guid`
SET 
    c.`position_x` = h.`posX`,
    c.`position_y` = h.`posY`,
    c.`position_z` = h.`posZ`,
    c.`map` = h.`mapId`,
    c.`zone` = h.`zoneId`,
    c.`online` = 0
WHERE c.`name` = @CHARACTER_NAME;

-- Clear any active flight / taxi path state
DELETE cp FROM `character_aura` cp
INNER JOIN `characters` c ON cp.`guid` = c.`guid`
WHERE c.`name` = @CHARACTER_NAME AND cp.`spell` IN (347, 433, 444);
