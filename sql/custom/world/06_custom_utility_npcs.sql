-- ==============================================================================
-- sql/custom/world/06_custom_utility_npcs.sql
-- Standard Utility NPC Templates & Gossip Bindings
-- Targets Database: world_<realm>
-- ==============================================================================

-- Template 99990: Master Teleporter / Portal Master
-- Template 99991: Beastmaster / Hunter Pet Trainer
-- Template 99992: Universal Profession Instructor
-- Template 99993: Starter Adventurer Supplies Vendor

DELETE FROM `creature_template` WHERE `entry` IN (99990, 99991, 99992, 99993);

INSERT INTO `creature_template` (
    `entry`, `difficulty_entry_1`, `difficulty_entry_2`, `difficulty_entry_3`,
    `KillCredit1`, `KillCredit2`, `modelid1`, `modelid2`, `modelid3`, `modelid4`,
    `name`, `subname`, `IconName`, `gossip_menu_id`, `minlevel`, `maxlevel`,
    `exp`, `faction`, `npcflag`, `speed_walk`, `speed_run`, `scale`, `rank`,
    `dmgschool`, `BaseAttackTime`, `RangeAttackTime`, `unit_class`, `unit_flags`,
    `unit_flags2`, `dynamicflags`, `family`, `trainer_type`, `trainer_spell`,
    `trainer_class`, `trainer_race`, `type`, `type_flags`, `lootid`, `pickpocketloot`,
    `skinloot`, `PetSpellDataId`, `VehicleId`, `mingold`, `maxgold`, `AIName`,
    `MovementType`, `HoverHeight`, `HealthModifier`, `ManaModifier`, `ArmorModifier`,
    `DamageModifier`, `ExperienceModifier`, `RacialLeader`, `movementId`, `RegenHealth`,
    `mechanic_immune_mask`, `spell_school_immune_mask`, `flags_extra`, `ScriptName`,
    `VerifiedBuild`
) VALUES
(99990, 0, 0, 0, 0, 0, 24978, 0, 0, 0, 'Archmage Antonidas Astral Echo', 'Portal Master', '', 0, 80, 80, 2, 35, 1, 1.0, 1.14286, 1.0, 0, 0, 2000, 2000, 1, 0, 2048, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0, '', 0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0, 0, 1, 0, 0, 0, 'SmartAI', 12340),
(99991, 0, 0, 0, 0, 0, 26789, 0, 0, 0, 'Grommash Beastkeeper', 'Exotic Pet Master', '', 0, 80, 80, 2, 35, 1, 1.0, 1.14286, 1.0, 0, 0, 2000, 2000, 1, 0, 2048, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0, '', 0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0, 0, 1, 0, 0, 0, 'SmartAI', 12340),
(99992, 0, 0, 0, 0, 0, 26033, 0, 0, 0, 'Grand Artisan Althea', 'Master Tradesperson', '', 0, 80, 80, 2, 35, 17, 1.0, 1.14286, 1.0, 0, 0, 2000, 2000, 1, 0, 2048, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0, '', 0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0, 0, 1, 0, 0, 0, 'SmartAI', 12340),
(99993, 0, 0, 0, 0, 0, 25338, 0, 0, 0, 'Quartermaster Kaelin', 'Adventurer Supplies', '', 0, 80, 80, 2, 35, 129, 1.0, 1.14286, 1.0, 0, 0, 2000, 2000, 1, 0, 2048, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 0, 0, '', 0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0, 0, 1, 0, 0, 0, 'SmartAI', 12340);
