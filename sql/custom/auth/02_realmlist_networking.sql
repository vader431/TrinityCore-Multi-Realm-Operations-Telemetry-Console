-- ==============================================================================
-- sql/custom/auth/02_realmlist_networking.sql
-- Multi-Version Realm Networking & Routing Table Configuration
-- Targets Database: auth
-- ==============================================================================

USE `auth`;

-- Configure Realm 1: Dalaran (WotLK Classic 3.4.3 Build 54261 - Blizzlike 1x PvE)
-- Configure Realm 2: Icecrown (The War Within 11.1.0 Build 60257 - High-Rate 7x PvP)
REPLACE INTO `realmlist` (`id`, `name`, `address`, `localAddress`, `localSubnetMask`, `port`, `icon`, `flag`, `timezone`, `allowedSecurityLevel`, `population`, `gamebuild`)
VALUES
(1, 'Dalaran', '127.0.0.1', '127.0.0.1', '255.255.255.0', 8085, 0, 0, 1, 0, 0.0, 54261),
(2, 'Icecrown', '127.0.0.1', '127.0.0.1', '255.255.255.0', 8086, 1, 0, 1, 0, 0.0, 60257);

-- Helpful note:
-- To expose to external WAN clients, update the `address` field with your public IP or DDNS hostname:
-- UPDATE `realmlist` SET `address` = 'play.yourserver.net' WHERE `id` IN (1, 2);
