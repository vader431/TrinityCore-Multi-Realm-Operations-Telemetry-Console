-- ==============================================================================
-- sql/custom/world/07_starter_packages.sql
-- Starter Inventory Packages via `playercreateinfo_item`
-- Targets Database: world_<realm> (especially Icecrown High-Rate)
-- ==============================================================================

-- Grants 4x Netherweave Bags (Item 21841) to newly created characters of all races and classes
-- Race 0 and Class 0 acts as a wildcard in TrinityCore playercreateinfo_item

DELETE FROM `playercreateinfo_item` WHERE `itemid` = 21841;

-- Seed across all races (1..11) and classes (1..11)
INSERT INTO `playercreateinfo_item` (`race`, `class`, `itemid`, `amount`)
SELECT DISTINCT r.race, c.class, 21841, 4
FROM (
    SELECT 1 AS race UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
    UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 10 UNION SELECT 11
) r
CROSS JOIN (
    SELECT 1 AS class UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
    UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 11
) c;
