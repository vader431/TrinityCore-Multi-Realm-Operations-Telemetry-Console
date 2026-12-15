-- ==============================================================================
-- scripts/setup-db.sql - TrinityCore Multi-Version Database Initialization
-- ==============================================================================
-- Provisions the centralized auth database and isolated multi-version realm schemas:
-- 1. Central Auth DB: `auth` (Unified bnetserver login & realmlist routing)
-- 2. Realm 1 (Dalaran - WotLK Classic 3.4.3 Build 54261):
--      `world_dalaran`, `characters_dalaran`, `hotfixes_dalaran`
-- 3. Realm 2 (Icecrown - The War Within 11.1.0 Build 60257):
--      `world_icecrown`, `characters_icecrown`, `hotfixes_icecrown`
-- Also sets up application users `trinity` and read-only `tc_web_ro`.
-- ==============================================================================

-- Create Databases with utf8mb4 collation
CREATE DATABASE IF NOT EXISTS `auth` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `world_dalaran` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `characters_dalaran` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `hotfixes_dalaran` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `world_icecrown` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `characters_icecrown` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS `hotfixes_icecrown` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create Application Database User `trinity`
CREATE USER IF NOT EXISTS 'trinity'@'127.0.0.1' IDENTIFIED BY 'trinity';
CREATE USER IF NOT EXISTS 'trinity'@'localhost' IDENTIFIED BY 'trinity';

-- Grant Privileges for Server Daemons
GRANT ALL PRIVILEGES ON `auth`.* TO 'trinity'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `auth`.* TO 'trinity'@'localhost';

GRANT ALL PRIVILEGES ON `world_dalaran`.* TO 'trinity'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `world_dalaran`.* TO 'trinity'@'localhost';

GRANT ALL PRIVILEGES ON `characters_dalaran`.* TO 'trinity'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `characters_dalaran`.* TO 'trinity'@'localhost';

GRANT ALL PRIVILEGES ON `hotfixes_dalaran`.* TO 'trinity'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `hotfixes_dalaran`.* TO 'trinity'@'localhost';

GRANT ALL PRIVILEGES ON `world_icecrown`.* TO 'trinity'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `world_icecrown`.* TO 'trinity'@'localhost';

GRANT ALL PRIVILEGES ON `characters_icecrown`.* TO 'trinity'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `characters_icecrown`.* TO 'trinity'@'localhost';

GRANT ALL PRIVILEGES ON `hotfixes_icecrown`.* TO 'trinity'@'127.0.0.1';
GRANT ALL PRIVILEGES ON `hotfixes_icecrown`.* TO 'trinity'@'localhost';

-- Create Telemetry & Web Dashboard Read-Only User `tc_web_ro`
CREATE USER IF NOT EXISTS 'tc_web_ro'@'127.0.0.1' IDENTIFIED BY 'tc_web_secure_ro';
CREATE USER IF NOT EXISTS 'tc_web_ro'@'localhost' IDENTIFIED BY 'tc_web_secure_ro';

GRANT SELECT ON `auth`.* TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `auth`.* TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `characters_dalaran`.* TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_dalaran`.* TO 'tc_web_ro'@'localhost';

GRANT SELECT ON `characters_icecrown`.* TO 'tc_web_ro'@'127.0.0.1';
GRANT SELECT ON `characters_icecrown`.* TO 'tc_web_ro'@'localhost';

FLUSH PRIVILEGES;

-- Register Multi-Version Realms in `auth.realmlist`
USE `auth`;

CREATE TABLE IF NOT EXISTS `realmlist` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(32) NOT NULL DEFAULT '',
  `address` varchar(255) NOT NULL DEFAULT '127.0.0.1',
  `localAddress` varchar(255) NOT NULL DEFAULT '127.0.0.1',
  `localSubnetMask` varchar(255) NOT NULL DEFAULT '255.255.255.0',
  `port` smallint(5) unsigned NOT NULL DEFAULT 8085,
  `icon` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `flag` tinyint(3) unsigned NOT NULL DEFAULT 2,
  `timezone` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `allowedSecurityLevel` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `population` float unsigned NOT NULL DEFAULT 0,
  `gamebuild` int(10) unsigned NOT NULL DEFAULT 60257,
  PRIMARY KEY (`id`),
  UNIQUE KEY `idx_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

REPLACE INTO `realmlist` (`id`, `name`, `address`, `localAddress`, `localSubnetMask`, `port`, `icon`, `flag`, `timezone`, `allowedSecurityLevel`, `population`, `gamebuild`)
VALUES
(1, 'Dalaran', '127.0.0.1', '127.0.0.1', '255.255.255.0', 8085, 0, 0, 1, 0, 0.0, 54261),
(2, 'Icecrown', '127.0.0.1', '127.0.0.1', '255.255.255.0', 8086, 1, 0, 1, 0, 0.0, 60257);
