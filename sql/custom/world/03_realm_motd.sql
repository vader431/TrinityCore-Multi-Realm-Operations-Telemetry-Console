-- ==============================================================================
-- sql/custom/world/03_realm_motd.sql
-- Tailored Message of the Day (MOTD) Strings
-- Targets Database: world_<realm> (world_dalaran or world_icecrown)
-- ==============================================================================

-- TrinityCore localization string 104 is the default login Welcome MOTD
-- When applied to world_dalaran:
-- REPLACE INTO `trinity_string` (`entry`, `content_default`)
-- VALUES (104, 'Welcome to Dalaran! A pure progressive Blizzlike 1x PvE experience. Type .server info for cluster stats.');

-- When applied to world_icecrown:
-- REPLACE INTO `trinity_string` (`entry`, `content_default`)
-- VALUES (104, 'Welcome to Icecrown! High-Rate 7x XP PvP Realm. Battlegrounds and cross-faction arena enabled.');

-- Universal fallback template string insertion:
INSERT INTO `trinity_string` (`entry`, `content_default`)
VALUES (104, 'Welcome to the TrinityCore Multi-Realm Cluster. Visit our web dashboard at port 3000 for server telemetry!')
ON DUPLICATE KEY UPDATE `content_default` = VALUES(`content_default`);
