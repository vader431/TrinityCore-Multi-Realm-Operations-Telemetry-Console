-- ==============================================================================
-- sql/custom/auth/01_create_admin_accounts.sql
-- Pre-seeded Administrator and Gamemaster Accounts with RBAC Privileges
-- Targets Database: auth
-- ==============================================================================

USE `auth`;

-- Create GM / Admin account (Username: ADMIN / Password: ADMIN_CHANGE_ME)
-- In TrinityCore, passwords use SRP6 authentication: (username, salt, verifier)
-- Account ID 1: ADMIN (Security Level 3 - Administrator)
-- Account ID 2: GAMEMASTER (Security Level 2 - Moderator/GM)

INSERT IGNORE INTO `account` (`id`, `username`, `salt`, `verifier`, `email`, `joindate`, `last_ip`, `expansion`)
VALUES 
(1, 'ADMIN', UNHEX('247AEB309A4D3B8961D868BFB8F8931C083F411C6F8246E136006BC87D564019'), UNHEX('BFB7A38BE3827FBEFFCCEB29F4C179DAF40DA1279DF4A2FEBD6552B6F9A27D26'), 'admin@trinitycore.local', NOW(), '127.0.0.1', 2),
(2, 'GAMEMASTER', UNHEX('36F8311B9B5A245C4D517457F8938260D49402AA198FE60472491B33B0CA7799'), UNHEX('A49733F424AE00D8A563468E711A3BF9E491A75798F8125C992BF62DC2DFD168'), 'gm@trinitycore.local', NOW(), '127.0.0.1', 2);

-- Assign GM Security Levels in `account_access`
-- SecurityLevel: 1 = Moderator, 2 = Gamemaster, 3 = Administrator
-- RealmID: -1 applies across ALL realms in the cluster!
REPLACE INTO `account_access` (`AccountID`, `SecurityLevel`, `RealmID`)
VALUES 
(1, 3, -1),
(2, 2, -1);

-- Grant Admin full RBAC permissions in `rbac_account_permissions`
-- Role 192 = Sec Level 3 Administrator role preset
-- Role 193 = Sec Level 2 Gamemaster role preset
REPLACE INTO `rbac_account_permissions` (`accountId`, `permissionId`, `granted`, `realmId`)
VALUES 
(1, 192, 1, -1),
(2, 193, 1, -1);
