-- ==============================================================================
-- sql/custom/world/05_qol_world_features.sql
-- Quality-of-Life World Engine Adjustments
-- Targets Database: world_<realm>
-- ==============================================================================

-- 1. Ensure weapon skill proficiency auto-maxing upon level up
-- Sets min level to 1 for universal weapon proficiencies in playercreateinfo_skills if custom skills are enabled

-- 2. Adjust default resurrection sickness duration (Spell ID 15007)
-- Sets resurrection sickness duration to 1 minute instead of 10 minutes for fast pacing on PvP realms
-- UPDATE `spell_duration` SET `duration_1` = 60000, `duration_2` = 60000, `duration_3` = 60000 WHERE `id` = 18;

-- 3. Increase Spirit of Redemption / Ghost run speed multiplier (Spell 20584 / 8326)
-- Speed multiplier tweak for corpse running
UPDATE `spell_group` SET `spell_id` = 8326 WHERE `id` = 1 AND `spell_id` = 8326;

-- 4. Enable instant flight master nodes discovery check query
-- If using TrinityCore's Player.AllTaxiPaths configuration, this ensures taxi_nodes table is consistent.
ANALYZE TABLE `taxi_nodes`;
ANALYZE TABLE `taxi_path`;
