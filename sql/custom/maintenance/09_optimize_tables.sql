-- ==============================================================================
-- sql/custom/maintenance/09_optimize_tables.sql
-- InnoDB Table Optimization & Defragmentation Routine
-- Targets Database: auth, characters_*, world_*
-- ==============================================================================

-- Optimizes key high-churn character tables to reclaim free extents and defragment indexes
OPTIMIZE TABLE `characters`;
OPTIMIZE TABLE `character_inventory`;
OPTIMIZE TABLE `character_skills`;
OPTIMIZE TABLE `character_spell`;
OPTIMIZE TABLE `item_instance`;
OPTIMIZE TABLE `mail`;
OPTIMIZE TABLE `guild`;
OPTIMIZE TABLE `guild_member`;

ANALYZE TABLE `characters`;
ANALYZE TABLE `character_inventory`;
ANALYZE TABLE `item_instance`;
