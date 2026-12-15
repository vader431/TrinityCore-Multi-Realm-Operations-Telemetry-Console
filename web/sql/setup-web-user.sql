-- ==============================================================================
-- web/sql/setup-web-user.sql - Restricted Least-Privilege Web Telemetry User
-- ==============================================================================
-- Creates a dedicated read-only database user restricted to localhost (127.0.0.1)
-- with SELECT grants strictly on cluster monitoring and player census tables.
-- ==============================================================================

CREATE USER IF NOT EXISTS 'tc_web_ro'@'127.0.0.1' IDENTIFIED BY 'tc_web_secure_ro';
CREATE USER IF NOT EXISTS 'tc_web_ro'@'localhost' IDENTIFIED BY 'tc_web_secure_ro';

-- Auth DB Grants (Realmlist, Uptime, Account GM level)
GRANT SELECT ON `auth`.`realmlist` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `auth`.`realmlist` TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `auth`.`uptime` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `auth`.`uptime` TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `auth`.`account_access` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `auth`.`account_access` TO 'tc_web_ro'@'localhost';

-- Dalaran Character DB Grants (Read-Only)
GRANT SELECT ON `characters_dalaran`.`characters` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_dalaran`.`characters` TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `characters_dalaran`.`guild` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_dalaran`.`guild` TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `characters_dalaran`.`guild_member` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_dalaran`.`guild_member` TO 'tc_web_ro'@'localhost';

-- Icecrown Character DB Grants (Read-Only)
GRANT SELECT ON `characters_icecrown`.`characters` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_icecrown`.`characters` TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `characters_icecrown`.`guild` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_icecrown`.`guild` TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `characters_icecrown`.`guild_member` TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_icecrown`.`guild_member` TO 'tc_web_ro'@'localhost';

FLUSH PRIVILEGES;
