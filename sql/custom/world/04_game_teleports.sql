-- ==============================================================================
-- sql/custom/world/04_game_teleports.sql
-- Expanded Teleport Waypoints in `game_tele`
-- Targets Database: world_<realm>
-- ==============================================================================

-- Waypoints accessible via GM command `.tele <name>` or custom teleport scripts

DELETE FROM `game_tele` WHERE `name` IN (
    'dalaran_center', 'icecrown_citadel', 'ulduar_entrance', 'naxxramas',
    'stormwind_bank', 'orgrimmar_bank', 'ironforge_center', 'undercity_center',
    'shattrath_terokkar', 'argent_tournament'
);

INSERT INTO `game_tele` (`position_x`, `position_y`, `position_z`, `orientation`, `map`, `name`) VALUES
(5804.14, 624.77, 647.76, 1.64, 571, 'dalaran_center'),
(5873.82, 2110.98, 636.01, 3.56, 571, 'icecrown_citadel'),
(7289.44, -637.28, 431.33, 3.14, 571, 'ulduar_entrance'),
(3668.71, -1262.46, 243.60, 4.79, 571, 'naxxramas'),
(-8913.23, 554.63, 22.61, 0.65, 0, 'stormwind_bank'),
(1632.74, -4439.19, 15.75, 0.17, 1, 'orgrimmar_bank'),
(-4918.88, -940.40, 501.54, 5.42, 0, 'ironforge_center'),
(1584.07, 241.98, -52.15, 0.05, 0, 'undercity_center'),
(-1838.16, 5301.95, -12.43, 2.05, 530, 'shattrath_terokkar'),
(8515.71, 706.76, 558.25, 3.25, 571, 'argent_tournament');
