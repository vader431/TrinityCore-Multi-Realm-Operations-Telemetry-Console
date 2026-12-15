-- ==============================================================================
-- sql/custom/world/08_welcome_mail.sql
-- Automated Welcome Mailbox Template at Level 1
-- Targets Database: world_<realm>
-- ==============================================================================

-- TrinityCore supports `mail_level_reward` which sends a system mail when a character reaches a level
-- Level 1: Welcome letter with starting guidelines and an Emblem of Triumph (Item 47241) or Tabard of the Explorer (Item 43300)

DELETE FROM `mail_level_reward` WHERE `level` = 1;

INSERT INTO `mail_level_reward` (`level`, `raceMask`, `mailTemplateId`, `senderEntry`)
VALUES 
(1, 0, 100, 0);

-- Ensure mail template text exists or create custom template in `mail_loot_template`
REPLACE INTO `mail_loot_template` (`entry`, `item`, `chance`, `questreq`, `lootmode`, `groupid`, `mincountOrRef`, `maxcount`)
VALUES
(100, 43300, 100, 0, 1, 0, 1, 1);
