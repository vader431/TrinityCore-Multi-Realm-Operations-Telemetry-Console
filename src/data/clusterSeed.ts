import {
  Realm,
  PlayerCharacter,
  ClusterStatus,
  SqlMigration,
  TaskItem,
  GuildInfo,
  AccountRecord,
  BanEntry,
  GmCommandEntry,
  LogEntry,
  BackupArchive,
  EquippedItem,
  PatchHistoryEntry,
  DownloadCatalog
} from '../types/cluster';

const paladinEquipment: EquippedItem[] = [
  { slotId: 1, slotName: 'Head', itemId: 51277, name: 'Sanctified Lightsworn Helmet', itemLevel: 277, quality: 'Epic', enchant: '+50 Attack Power / +20 Crit', gems: ['Chaotic Skyflare Diamond', 'Bold Cardinal Ruby'], stats: '+118 Str · +149 Sta · +92 Crit' },
  { slotId: 2, slotName: 'Neck', itemId: 50633, name: 'Sindragosa\'s Cruel Claw', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby'], stats: '+98 Agi · +115 Sta · +102 Attack Power' },
  { slotId: 3, slotName: 'Shoulders', itemId: 51279, name: 'Sanctified Lightsworn Shoulderplates', itemLevel: 277, quality: 'Epic', enchant: '+40 Attack Power / +15 Crit', gems: ['Inscribed Ametrine'], stats: '+105 Str · +122 Sta · +80 Haste' },
  { slotId: 4, slotName: 'Back', itemId: 50677, name: 'Winding Sheet', itemLevel: 277, quality: 'Epic', enchant: '+22 Agility', gems: ['Bold Cardinal Ruby'], stats: '+90 Str · +112 Sta · +68 ArP' },
  { slotId: 5, slotName: 'Chest', itemId: 51275, name: 'Sanctified Lightsworn Battleplate', itemLevel: 277, quality: 'Epic', enchant: '+10 All Stats', gems: ['Bold Cardinal Ruby', 'Sovereign Dreadstone'], stats: '+138 Str · +162 Sta · +94 Crit' },
  { slotId: 6, slotName: 'Wrist', itemId: 50659, name: 'Polar Bear Claw Bracers', itemLevel: 277, quality: 'Epic', enchant: '+50 Attack Power', gems: ['Bold Cardinal Ruby'], stats: '+88 Str · +104 Sta · +60 Hit' },
  { slotId: 7, slotName: 'Hands', itemId: 51276, name: 'Sanctified Lightsworn Gauntlets', itemLevel: 277, quality: 'Epic', enchant: '+44 Attack Power', gems: ['Bold Cardinal Ruby'], stats: '+102 Str · +120 Sta · +76 Crit' },
  { slotId: 8, slotName: 'Waist', itemId: 50707, name: 'Astrylian\'s Sutured Cinch', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby'], stats: '+96 Str · +118 Sta · +84 Crit' },
  { slotId: 9, slotName: 'Legs', itemId: 51278, name: 'Sanctified Lightsworn Legplates', itemLevel: 277, quality: 'Epic', enchant: '+75 Attack Power / +22 Crit', gems: ['Bold Cardinal Ruby', 'Inscribed Ametrine'], stats: '+128 Str · +154 Sta · +88 Haste' },
  { slotId: 10, slotName: 'Feet', itemId: 50607, name: 'Frostbitten Fur Boots', itemLevel: 277, quality: 'Epic', enchant: 'Nitro Boosts', gems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby'], stats: '+98 Str · +116 Sta · +78 ArP' },
  { slotId: 11, slotName: 'Finger 1', itemId: 50402, name: 'Ashen Band of Endless Vengeance', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby'], stats: '+86 Agi · +104 Sta · +115 AP Proc' },
  { slotId: 12, slotName: 'Finger 2', itemId: 50618, name: 'Frostbrood Sapphire Ring', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby'], stats: '+88 Str · +102 Sta · +64 Crit' },
  { slotId: 13, slotName: 'Trinket 1', itemId: 50706, name: 'Tiny Abomination in a Jar', itemLevel: 277, quality: 'Epic', stats: '+85 Hit · Manifest Anger Proc' },
  { slotId: 14, slotName: 'Trinket 2', itemId: 54590, name: 'Sharpened Twilight Scale', itemLevel: 284, quality: 'Epic', stats: '+184 Armor Pen · +1472 AP Proc' },
  { slotId: 15, slotName: 'Main Hand', itemId: 49623, name: 'Shadowmourne', itemLevel: 284, quality: 'Legendary', enchant: 'Rune of Berserking', gems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby', 'Bold Cardinal Ruby'], stats: '345.5 DPS · +151 Str · +198 Sta · Chaos Bane' },
  { slotId: 16, slotName: 'Off Hand', itemId: 0, name: 'Empty (Two-Hand Equipped)', itemLevel: 0, quality: 'Uncommon', stats: '—' },
  { slotId: 17, slotName: 'Ranged / Libram', itemId: 50455, name: 'Libram of Three Truths', itemLevel: 264, quality: 'Epic', stats: 'Stacks +44 Strength on Crusader Strike' },
  { slotId: 18, slotName: 'Tabard', itemId: 52252, name: 'Tabard of the Lightbringer', itemLevel: 80, quality: 'Epic', stats: 'Use: Infuses you with Holy Light' },
  { slotId: 19, slotName: 'Shirt', itemId: 45, name: 'Squire\'s Shirt', itemLevel: 1, quality: 'Uncommon', stats: 'Cosmetic' }
];

const dkEquipment: EquippedItem[] = [
  { slotId: 1, slotName: 'Head', itemId: 51312, name: 'Sanctified Scourgelord Helmet', itemLevel: 277, quality: 'Epic', enchant: '+50 Attack Power / +20 Crit', gems: ['Chaotic Skyflare Diamond', 'Bold Cardinal Ruby'], stats: '+120 Str · +152 Sta · +90 Crit' },
  { slotId: 2, slotName: 'Neck', itemId: 50647, name: 'Ahn\'kahar Onyx Neckguard', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby'], stats: '+98 Str · +116 Sta · +64 Hit' },
  { slotId: 3, slotName: 'Shoulders', itemId: 51314, name: 'Sanctified Scourgelord Shoulderplates', itemLevel: 277, quality: 'Epic', enchant: '+40 Attack Power / +15 Crit', gems: ['Bold Cardinal Ruby'], stats: '+104 Str · +126 Sta · +82 ArP' },
  { slotId: 4, slotName: 'Back', itemId: 50653, name: 'Shadowvault Slayer\'s Cloak', itemLevel: 277, quality: 'Epic', enchant: '+23 Haste', gems: ['Bold Cardinal Ruby'], stats: '+88 Str · +112 Sta · +74 Crit' },
  { slotId: 5, slotName: 'Chest', itemId: 51310, name: 'Sanctified Scourgelord Battleplate', itemLevel: 277, quality: 'Epic', enchant: '+10 All Stats', gems: ['Bold Cardinal Ruby', 'Sovereign Dreadstone'], stats: '+140 Str · +164 Sta · +96 ArP' },
  { slotId: 6, slotName: 'Wrist', itemId: 54580, name: 'Umbrage Armbands', itemLevel: 284, quality: 'Epic', enchant: '+50 Attack Power', gems: ['Bold Cardinal Ruby'], stats: '+96 Str · +118 Sta · +72 Crit' },
  { slotId: 7, slotName: 'Hands', itemId: 51311, name: 'Sanctified Scourgelord Gauntlets', itemLevel: 277, quality: 'Epic', enchant: 'Hyperspeed Accelerators', gems: ['Bold Cardinal Ruby'], stats: '+102 Str · +122 Sta · +78 Hit' },
  { slotId: 8, slotName: 'Waist', itemId: 50620, name: 'Coldwraith Links', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby'], stats: '+98 Str · +118 Sta · +84 ArP' },
  { slotId: 9, slotName: 'Legs', itemId: 51313, name: 'Sanctified Scourgelord Legplates', itemLevel: 277, quality: 'Epic', enchant: '+75 Attack Power / +22 Crit', gems: ['Bold Cardinal Ruby', 'Inscribed Ametrine'], stats: '+130 Str · +156 Sta · +88 Crit' },
  { slotId: 10, slotName: 'Feet', itemId: 54578, name: 'Apocalypse\'s Advance', itemLevel: 284, quality: 'Epic', enchant: '+12 Hit / +12 Crit', gems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby'], stats: '+108 Str · +128 Sta · +82 ArP' },
  { slotId: 11, slotName: 'Finger 1', itemId: 50401, name: 'Ashen Band of Endless Might', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby'], stats: '+88 Str · +106 Sta · +480 AP Proc' },
  { slotId: 12, slotName: 'Finger 2', itemId: 50693, name: 'Might of Blight', itemLevel: 277, quality: 'Epic', gems: ['Bold Cardinal Ruby'], stats: '+90 Str · +108 Sta · +66 ArP' },
  { slotId: 13, slotName: 'Trinket 1', itemId: 50363, name: 'Deathbringer\'s Will', itemLevel: 277, quality: 'Epic', stats: '+167 Armor Pen · +700 Str/Agi/Haste Proc' },
  { slotId: 14, slotName: 'Trinket 2', itemId: 54590, name: 'Sharpened Twilight Scale', itemLevel: 284, quality: 'Epic', stats: '+184 Armor Pen · +1472 AP Proc' },
  { slotId: 15, slotName: 'Main Hand', itemId: 50730, name: 'Glorenzelg, High-Blade of the Silver Hand', itemLevel: 284, quality: 'Epic', enchant: 'Rune of the Fallen Crusader', gems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby', 'Bold Cardinal Ruby'], stats: '341.0 DPS · +159 Str · +192 Sta · +114 Crit' },
  { slotId: 16, slotName: 'Off Hand', itemId: 0, name: 'Empty (Two-Hand Equipped)', itemLevel: 0, quality: 'Uncommon', stats: '—' },
  { slotId: 17, slotName: 'Ranged / Sigil', itemId: 50459, name: 'Sigil of the Hanged Man', itemLevel: 264, quality: 'Epic', stats: 'Stacks +73 Strength on Obliterate / Scourge Strike' },
  { slotId: 18, slotName: 'Tabard', itemId: 43155, name: 'Tabard of the Ebon Blade', itemLevel: 80, quality: 'Rare', stats: 'Champion of Knights of the Ebon Blade' },
  { slotId: 19, slotName: 'Shirt', itemId: 3427, name: 'Stylish Black Shirt', itemLevel: 1, quality: 'Uncommon', stats: 'Cosmetic' }
];

const casterEquipment: EquippedItem[] = [
  { slotId: 1, slotName: 'Head', itemId: 51281, name: 'Sanctified Bloodmage Hood', itemLevel: 277, quality: 'Epic', enchant: '+30 Spell Power / +20 Crit', gems: ['Chaotic Skyflare Diamond', 'Runed Cardinal Ruby'], stats: '+139 Int · +122 Sta · +185 Spell Power' },
  { slotId: 2, slotName: 'Neck', itemId: 50724, name: 'Blood Queen\'s Crimson Choker', itemLevel: 277, quality: 'Epic', gems: ['Runed Cardinal Ruby'], stats: '+88 Int · +110 Spell Power · +68 Haste' },
  { slotId: 3, slotName: 'Shoulders', itemId: 51284, name: 'Sanctified Bloodmage Shoulderpads', itemLevel: 277, quality: 'Epic', enchant: '+24 Spell Power / +15 Crit', gems: ['Reckless Ametrine'], stats: '+104 Int · +150 Spell Power · +80 Haste' },
  { slotId: 4, slotName: 'Back', itemId: 54583, name: 'Cloak of Burning Dusk', itemLevel: 284, quality: 'Epic', enchant: 'Lightweave Embroidery', gems: ['Runed Cardinal Ruby'], stats: '+96 Int · +130 Spell Power · +78 Haste' },
  { slotId: 5, slotName: 'Chest', itemId: 51283, name: 'Sanctified Bloodmage Robe', itemLevel: 277, quality: 'Epic', enchant: '+10 All Stats', gems: ['Runed Cardinal Ruby', 'Purified Dreadstone'], stats: '+142 Int · +192 Spell Power · +98 Crit' },
  { slotId: 6, slotName: 'Wrist', itemId: 54582, name: 'Bracers of Fiery Night', itemLevel: 284, quality: 'Epic', enchant: '+30 Spell Power', gems: ['Runed Cardinal Ruby'], stats: '+92 Int · +128 Spell Power · +72 Haste' },
  { slotId: 7, slotName: 'Hands', itemId: 51280, name: 'Sanctified Bloodmage Gloves', itemLevel: 277, quality: 'Epic', enchant: '+28 Spell Power', gems: ['Runed Cardinal Ruby'], stats: '+104 Int · +150 Spell Power · +74 Hit' },
  { slotId: 8, slotName: 'Waist', itemId: 50613, name: 'Crushing Coldwraith Belt', itemLevel: 277, quality: 'Epic', gems: ['Runed Cardinal Ruby', 'Runed Cardinal Ruby'], stats: '+102 Int · +148 Spell Power · +84 Haste' },
  { slotId: 9, slotName: 'Legs', itemId: 51282, name: 'Sanctified Bloodmage Leggings', itemLevel: 277, quality: 'Epic', enchant: '+50 Spell Power / +20 Spirit', gems: ['Runed Cardinal Ruby', 'Reckless Ametrine'], stats: '+136 Int · +184 Spell Power · +90 Crit' },
  { slotId: 10, slotName: 'Feet', itemId: 50699, name: 'Plague Scientist\'s Boots', itemLevel: 277, quality: 'Epic', enchant: '+12 Hit / +12 Crit', gems: ['Runed Cardinal Ruby', 'Runed Cardinal Ruby'], stats: '+100 Int · +148 Spell Power · +82 Haste' },
  { slotId: 11, slotName: 'Finger 1', itemId: 50398, name: 'Ashen Band of Endless Destruction', itemLevel: 277, quality: 'Epic', gems: ['Runed Cardinal Ruby'], stats: '+86 Int · +112 Spell Power · +285 SP Proc' },
  { slotId: 12, slotName: 'Finger 2', itemId: 50664, name: 'Ring of Rapid Ascent', itemLevel: 277, quality: 'Epic', gems: ['Runed Cardinal Ruby'], stats: '+88 Int · +112 Spell Power · +66 Haste' },
  { slotId: 13, slotName: 'Trinket 1', itemId: 50365, name: 'Phylactery of the Nameless Lich', itemLevel: 277, quality: 'Epic', stats: '+172 Crit · +1207 Spell Power Proc' },
  { slotId: 14, slotName: 'Trinket 2', itemId: 54588, name: 'Charred Twilight Scale', itemLevel: 284, quality: 'Epic', stats: '+184 Haste · +861 Spell Power Proc' },
  { slotId: 15, slotName: 'Main Hand', itemId: 50732, name: 'Bloodsurge, Kel\'Thuzad\'s Blade of Agony', itemLevel: 284, quality: 'Epic', enchant: '+63 Spell Power', gems: ['Runed Cardinal Ruby'], stats: '+98 Int · +892 Spell Power · +68 Haste' },
  { slotId: 16, slotName: 'Off Hand', itemId: 50719, name: 'Shadow Silk Spindle', itemLevel: 277, quality: 'Epic', stats: '+88 Int · +112 Spell Power · +64 Haste' },
  { slotId: 17, slotName: 'Ranged / Wand', itemId: 50684, name: 'Corpse-Impaling Spike', itemLevel: 277, quality: 'Epic', gems: ['Runed Cardinal Ruby'], stats: '+52 Int · +68 Spell Power · +40 Haste' },
  { slotId: 18, slotName: 'Tabard', itemId: 43157, name: 'Tabard of the Kirin Tor', itemLevel: 80, quality: 'Rare', stats: 'Champion of the Kirin Tor' },
  { slotId: 19, slotName: 'Shirt', itemId: 42368, name: 'embroidered Purple Silk Shirt', itemLevel: 1, quality: 'Uncommon', stats: 'Cosmetic' }
];

export const initialRealms: Realm[] = [
  {
    id: 1,
    name: 'Dalaran',
    tag: 'Blizzlike PvE',
    type: 'PvE',
    rates: '1x XP (Blizzlike)',
    port: 8085,
    status: 'online',
    uptimeSeconds: 86400 * 3 + 14250,
    onlinePlayers: 482,
    peakPlayers: 650,
    maxPlayers: 2000,
    latencyMs: 18,
    allianceCount: 265,
    hordeCount: 217,
    dbWorld: 'world_dalaran',
    dbCharacters: 'characters_dalaran',
    version: '3.4.3 (54261)',
    coreRevision: 'a4c8f19e2b4d',
    coreBranch: 'wotlk_classic',
    tdbVersion: 'TDB 343.24111',
    binaryLastPatched: '2026-11-10 04:15:00',
    dataAssetsLastSynced: '2026-11-10 04:20:12',
    description: 'WotLK Classic (3.4.3 Build 54261 · wotlk_classic branch) Blizzlike 1x PvE realm. Modern 64-bit client with Northrend raid progression and 3-tree talents.',
    config: {
      bindIp: '0.0.0.0',
      worldServerPort: 8085,
      dataDir: '~/WoW-Server/data/3.4.3_54261',
      maxPlayerLevel: 80,
      rateXpKill: 1,
      rateXpQuest: 1,
      rateXpExplore: 1,
      rateDropItems: 1,
      vmapEnableLOS: true,
      vmapEnableHeight: true,
      mmapEnablePathFinding: true,
      motd: 'Welcome to Dalaran (WotLK Classic 3.4.3 Build 54261)! Pure progressive Blizzlike 1x PvE.'
    }
  },
  {
    id: 2,
    name: 'Icecrown',
    tag: 'High-Rate PvP',
    type: 'PvP',
    rates: '7x XP (Accelerated)',
    port: 8086,
    status: 'online',
    uptimeSeconds: 86400 * 2 + 38900,
    onlinePlayers: 794,
    peakPlayers: 1120,
    maxPlayers: 3000,
    latencyMs: 24,
    allianceCount: 382,
    hordeCount: 412,
    dbWorld: 'world_icecrown',
    dbCharacters: 'characters_icecrown',
    version: '11.1.0 (60257)',
    coreRevision: '7f92d04c81e5',
    coreBranch: 'master',
    tdbVersion: 'TDB 1110.25021',
    binaryLastPatched: '2026-11-10 04:30:00',
    dataAssetsLastSynced: '2026-11-10 04:38:45',
    description: 'The War Within (11.1.0 Build 60257 · master branch) 7x High-Rate PvP realm supporting all 13 classes (Evoker, Demon Hunter, Monk) and Khaz Algar raids.',
    config: {
      bindIp: '0.0.0.0',
      worldServerPort: 8086,
      dataDir: '~/WoW-Server/data/11.1.0_60257',
      maxPlayerLevel: 80,
      rateXpKill: 7,
      rateXpQuest: 7,
      rateXpExplore: 7,
      rateDropItems: 3,
      vmapEnableLOS: true,
      vmapEnableHeight: true,
      mmapEnablePathFinding: true,
      motd: 'Welcome to Icecrown! High-Rate 7x XP PvP Realm & Cross-Faction Arena.'
    }
  }
];

export const initialClusterStatus: ClusterStatus = {
  bnetPort: 1119,
  bnetOnline: true,
  bnetSocketLive: false,
  dbHost: '127.0.0.1',
  dbPort: 3306,
  dbOnline: true,
  dbSocketLive: false,
  webPort: 3000,
  sharedDataPath: '~/WoW-Server/data',
  sharedAssetsFound: {
    dbc: true,
    maps: true,
    vmaps: true,
    mmaps: true
  },
  totalOnline: 1276,
  lastHealthCheck: 'Just now'
};

export const samplePlayers: PlayerCharacter[] = [
  {
    guid: 101,
    accountId: 3,
    name: 'Aethelgard',
    realmId: 1,
    realmName: 'Dalaran',
    race: 'Human',
    raceId: 1,
    class: 'Paladin',
    classId: 2,
    gender: 'Male',
    level: 80,
    zone: 'Icecrown Citadel',
    guild: 'Knights of the Silver Hand',
    guildRank: 'Highlord (Guild Master)',
    faction: 'Alliance',
    online: true,
    securityLevel: 0,
    latencyMs: 15,
    avgItemLevel: 277,
    gearScore: 6842,
    achievementPoints: 9420,
    honorableKills: 42850,
    arenaPoints: 2610,
    gold: 48500,
    professions: [
      { name: 'Jewelcrafting', skill: 450, maxSkill: 450 },
      { name: 'Blacksmithing', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 36480,
      manaOrResource: 8420,
      resourceName: 'Mana',
      primaryStatLabel: 'Strength',
      primaryStatValue: 2684,
      stamina: 2510,
      critPct: 48.6,
      hastePct: 21.4,
      hitPct: 8.1
    },
    talents: [
      { name: 'Retribution', treeDistribution: '7 / 5 / 59', role: 'Melee DPS', active: true, majorGlyphs: ['Glyph of Judgement', 'Glyph of Seal of Vengeance', 'Glyph of Consecration'] },
      { name: 'Protection', treeDistribution: '0 / 54 / 17', role: 'Tank', active: false, majorGlyphs: ['Glyph of Divine Plea', 'Glyph of Righteous Defense', 'Glyph of Hammer of the Righteous'] }
    ],
    equipment: paladinEquipment
  },
  {
    guid: 102,
    accountId: 4,
    name: 'Morgash',
    realmId: 1,
    realmName: 'Dalaran',
    race: 'Orc',
    raceId: 2,
    class: 'Warrior',
    classId: 1,
    gender: 'Male',
    level: 80,
    zone: 'Ulduar',
    guild: 'Warsong Vanguard',
    guildRank: 'Warmaster',
    faction: 'Horde',
    online: true,
    securityLevel: 0,
    latencyMs: 22,
    avgItemLevel: 274,
    gearScore: 6510,
    achievementPoints: 7810,
    honorableKills: 68120,
    arenaPoints: 1980,
    gold: 21900,
    professions: [
      { name: 'Engineering', skill: 450, maxSkill: 450 },
      { name: 'Mining', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 39200,
      manaOrResource: 100,
      resourceName: 'Rage',
      primaryStatLabel: 'Strength',
      primaryStatValue: 2590,
      stamina: 2740,
      critPct: 54.2,
      hastePct: 16.8,
      hitPct: 8.0
    },
    talents: [
      { name: 'Fury', treeDistribution: '18 / 53 / 0', role: 'Melee DPS', active: true, majorGlyphs: ['Glyph of Whirlwind', 'Glyph of Heroic Strike', 'Glyph of Cleaving'] },
      { name: 'Protection', treeDistribution: '15 / 3 / 53', role: 'Tank', active: false, majorGlyphs: ['Glyph of Blocking', 'Glyph of Shield Wall', 'Glyph of Last Stand'] }
    ],
    equipment: dkEquipment
  },
  {
    guid: 103,
    accountId: 5,
    name: 'Sylvanstrider',
    realmId: 1,
    realmName: 'Dalaran',
    race: 'Night Elf',
    raceId: 4,
    class: 'Druid',
    classId: 11,
    gender: 'Female',
    level: 80,
    zone: 'Sholazar Basin',
    guild: 'Cenarion Wardens',
    guildRank: 'Archdruid',
    faction: 'Alliance',
    online: true,
    securityLevel: 0,
    latencyMs: 19,
    avgItemLevel: 270,
    gearScore: 6320,
    achievementPoints: 8940,
    honorableKills: 19400,
    arenaPoints: 1840,
    gold: 64200,
    professions: [
      { name: 'Alchemy', skill: 450, maxSkill: 450 },
      { name: 'Herbalism', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 29800,
      manaOrResource: 31400,
      resourceName: 'Mana',
      primaryStatLabel: 'Intellect',
      primaryStatValue: 2140,
      stamina: 2080,
      critPct: 39.4,
      hastePct: 32.8,
      hitPct: 17.0
    },
    talents: [
      { name: 'Balance', treeDistribution: '58 / 0 / 13', role: 'Ranged DPS', active: true, majorGlyphs: ['Glyph of Starfall', 'Glyph of Moonfire', 'Glyph of Starfire'] },
      { name: 'Restoration', treeDistribution: '11 / 0 / 60', role: 'Healer', active: false, majorGlyphs: ['Glyph of Wild Growth', 'Glyph of Swiftmend', 'Glyph of Rapid Rejuvenation'] }
    ],
    equipment: casterEquipment
  },
  {
    guid: 104,
    accountId: 1,
    name: 'ADMIN',
    realmId: 1,
    realmName: 'Dalaran',
    race: 'Human',
    raceId: 1,
    class: 'Mage',
    classId: 8,
    gender: 'Male',
    level: 80,
    zone: 'Dalaran [City]',
    guild: 'Server Administration',
    guildRank: 'Cluster Architect',
    faction: 'Alliance',
    online: true,
    securityLevel: 3,
    latencyMs: 1,
    avgItemLevel: 284,
    gearScore: 6995,
    achievementPoints: 11650,
    honorableKills: 99999,
    arenaPoints: 5000,
    gold: 214000,
    professions: [
      { name: 'Tailoring', skill: 450, maxSkill: 450 },
      { name: 'Enchanting', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 31200,
      manaOrResource: 36800,
      resourceName: 'Mana',
      primaryStatLabel: 'Intellect',
      primaryStatValue: 2490,
      stamina: 2190,
      critPct: 58.2,
      hastePct: 38.4,
      hitPct: 17.0
    },
    talents: [
      { name: 'Fire (TTW)', treeDistribution: '20 / 51 / 0', role: 'Ranged DPS', active: true, majorGlyphs: ['Glyph of Fireball', 'Glyph of Living Bomb', 'Glyph of Molten Armor'] },
      { name: 'Arcane', treeDistribution: '57 / 3 / 11', role: 'Ranged DPS', active: false, majorGlyphs: ['Glyph of Arcane Blast', 'Glyph of Arcane Missiles', 'Glyph of Mage Armor'] }
    ],
    equipment: casterEquipment
  },
  {
    guid: 105,
    accountId: 6,
    name: 'Frostfang',
    realmId: 2,
    realmName: 'Icecrown',
    race: 'Undead',
    raceId: 5,
    class: 'Death Knight',
    classId: 6,
    gender: 'Male',
    level: 80,
    zone: 'Wintergrasp',
    guild: 'Scourge Ascendant',
    guildRank: 'Dreadlord',
    faction: 'Horde',
    online: true,
    securityLevel: 0,
    latencyMs: 25,
    avgItemLevel: 279,
    gearScore: 6780,
    achievementPoints: 6420,
    honorableKills: 88400,
    arenaPoints: 3120,
    gold: 39100,
    professions: [
      { name: 'Engineering', skill: 450, maxSkill: 450 },
      { name: 'Jewelcrafting', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 38900,
      manaOrResource: 130,
      resourceName: 'Runic Power',
      primaryStatLabel: 'Strength',
      primaryStatValue: 2640,
      stamina: 2690,
      critPct: 44.8,
      hastePct: 24.1,
      hitPct: 8.0
    },
    talents: [
      { name: 'Unholy', treeDistribution: '0 / 17 / 54', role: 'Melee DPS', active: true, majorGlyphs: ['Glyph of the Ghoul', 'Glyph of Dark Death', 'Glyph of Icy Touch'] },
      { name: 'Blood Tank', treeDistribution: '53 / 8 / 10', role: 'Tank', active: false, majorGlyphs: ['Glyph of Vampiric Blood', 'Glyph of Disease', 'Glyph of Rune Tap'] }
    ],
    equipment: dkEquipment
  },
  {
    guid: 106,
    accountId: 7,
    name: 'Shadowstep',
    realmId: 2,
    realmName: 'Icecrown',
    race: 'Blood Elf',
    raceId: 10,
    class: 'Rogue',
    classId: 4,
    gender: 'Female',
    level: 80,
    zone: 'Dalaran Sewers [Arena]',
    guild: 'Vicious Glads',
    guildRank: 'Gladiator',
    faction: 'Horde',
    online: true,
    securityLevel: 0,
    latencyMs: 16,
    avgItemLevel: 277,
    gearScore: 6620,
    achievementPoints: 5890,
    honorableKills: 112500,
    arenaPoints: 4250,
    gold: 51200,
    professions: [
      { name: 'Engineering', skill: 450, maxSkill: 450 },
      { name: 'Leatherworking', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 31400,
      manaOrResource: 120,
      resourceName: 'Energy',
      primaryStatLabel: 'Agility',
      primaryStatValue: 2480,
      stamina: 2210,
      critPct: 56.4,
      hastePct: 28.2,
      hitPct: 9.8
    },
    talents: [
      { name: 'Subtlety PvP', treeDistribution: '20 / 3 / 48', role: 'Melee DPS', active: true, majorGlyphs: ['Glyph of Shadow Dance', 'Glyph of Preparation', 'Glyph of Gouge'] },
      { name: 'Combat PvE', treeDistribution: '20 / 51 / 0', role: 'Melee DPS', active: false, majorGlyphs: ['Glyph of Killing Spree', 'Glyph of Sinister Strike', 'Glyph of Tricks of the Trade'] }
    ],
    equipment: dkEquipment
  },
  {
    guid: 107,
    accountId: 8,
    name: 'Lightbringer',
    realmId: 2,
    realmName: 'Icecrown',
    race: 'Draenei',
    raceId: 11,
    class: 'Priest',
    classId: 5,
    gender: 'Female',
    level: 80,
    zone: 'Nagrand Arena',
    guild: 'Holy Crusade',
    guildRank: 'High Priestess',
    faction: 'Alliance',
    online: true,
    securityLevel: 0,
    latencyMs: 28,
    avgItemLevel: 275,
    gearScore: 6490,
    achievementPoints: 7120,
    honorableKills: 34200,
    arenaPoints: 2890,
    gold: 33400,
    professions: [
      { name: 'Tailoring', skill: 450, maxSkill: 450 },
      { name: 'Jewelcrafting', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 28900,
      manaOrResource: 34900,
      resourceName: 'Mana',
      primaryStatLabel: 'Intellect',
      primaryStatValue: 2310,
      stamina: 2010,
      critPct: 36.2,
      hastePct: 34.5,
      hitPct: 14.2
    },
    talents: [
      { name: 'Discipline', treeDistribution: '57 / 14 / 0', role: 'Healer', active: true, majorGlyphs: ['Glyph of Penance', 'Glyph of Power Word: Shield', 'Glyph of Pain Suppression'] },
      { name: 'Shadow', treeDistribution: '13 / 0 / 58', role: 'Ranged DPS', active: false, majorGlyphs: ['Glyph of Shadow', 'Glyph of Mind Flay', 'Glyph of Dispersion'] }
    ],
    equipment: casterEquipment
  },
  {
    guid: 108,
    accountId: 2,
    name: 'GAMEMASTER',
    realmId: 2,
    realmName: 'Icecrown',
    race: 'Blood Elf',
    raceId: 10,
    class: 'Warlock',
    classId: 9,
    gender: 'Male',
    level: 80,
    zone: 'GM Island',
    guild: 'Server Administration',
    guildRank: 'Senior Game Master',
    faction: 'Horde',
    online: true,
    securityLevel: 2,
    latencyMs: 2,
    avgItemLevel: 277,
    gearScore: 6710,
    achievementPoints: 8200,
    honorableKills: 15000,
    arenaPoints: 2000,
    gold: 100000,
    professions: [
      { name: 'Enchanting', skill: 450, maxSkill: 450 },
      { name: 'Tailoring', skill: 450, maxSkill: 450 }
    ],
    stats: {
      health: 30400,
      manaOrResource: 33200,
      resourceName: 'Mana',
      primaryStatLabel: 'Intellect',
      primaryStatValue: 2380,
      stamina: 2150,
      critPct: 41.2,
      hastePct: 35.8,
      hitPct: 17.0
    },
    talents: [
      { name: 'Affliction', treeDistribution: '56 / 0 / 15', role: 'Ranged DPS', active: true, majorGlyphs: ['Glyph of Haunt', 'Glyph of Quick Decay', 'Glyph of Life Tap'] },
      { name: 'Demonology', treeDistribution: '0 / 56 / 15', role: 'Ranged DPS', active: false, majorGlyphs: ['Glyph of Metamorphosis', 'Glyph of Felguard', 'Glyph of Incinerate'] }
    ],
    equipment: casterEquipment
  }
];

export const initialGuilds: GuildInfo[] = [
  {
    id: 1,
    name: 'Knights of the Silver Hand',
    realmId: 1,
    realmName: 'Dalaran',
    faction: 'Alliance',
    leaderName: 'Aethelgard',
    createdDate: '2024-03-14',
    motd: 'ICC 25 Heroic Farm tonight at 19:30 Server Time! Flasks and potions ready in Tab 1.',
    info: 'Premier Alliance PvE progression guild on Dalaran. Clearing Icecrown Citadel 25H (12/12) and Ruby Sanctum 25H.',
    memberCount: 148,
    onlineCount: 38,
    bankGold: 184500,
    raidProgression: '12/12 ICC 25H · 1/1 RS 25H',
    bankTabs: [
      {
        tabId: 1,
        tabName: 'Raid Consumables',
        items: [
          { itemId: 46377, name: 'Flask of Endless Rage', count: 140, quality: 'Common' as 'Uncommon', itemLevel: 80 },
          { itemId: 46376, name: 'Flask of the Frost Wyrm', count: 120, quality: 'Common' as 'Uncommon', itemLevel: 80 },
          { itemId: 40211, name: 'Potion of Speed', count: 200, quality: 'Uncommon', itemLevel: 80 },
          { itemId: 43015, name: 'Fish Feast', count: 80, quality: 'Rare', itemLevel: 80 }
        ]
      },
      {
        tabId: 2,
        tabName: 'Primordial & Gems',
        items: [
          { itemId: 49908, name: 'Primordial Saronite', count: 42, quality: 'Rare', itemLevel: 80 },
          { itemId: 36919, name: 'Cardinal Ruby', count: 64, quality: 'Epic', itemLevel: 80 },
          { itemId: 36931, name: 'Ametrine', count: 55, quality: 'Epic', itemLevel: 80 },
          { itemId: 50274, name: 'Shadowfrost Shard', count: 31, quality: 'Legendary', itemLevel: 80 }
        ]
      }
    ]
  },
  {
    id: 2,
    name: 'Warsong Vanguard',
    realmId: 1,
    realmName: 'Dalaran',
    faction: 'Horde',
    leaderName: 'Morgash',
    createdDate: '2024-04-02',
    motd: 'Ulduar 25 Herald of the Titans + Yogg+0 run on Friday! Sign up on guild calendar.',
    info: 'Hardcore Horde raiding & achievement vanguard. For the Warchief!',
    memberCount: 132,
    onlineCount: 31,
    bankGold: 142900,
    raidProgression: '12/12 ICC 25H · 14/14 Ulduar',
    bankTabs: [
      {
        tabId: 1,
        tabName: 'Enchanting & Mats',
        items: [
          { itemId: 34057, name: 'Abyss Crystal', count: 185, quality: 'Epic', itemLevel: 80 },
          { itemId: 34055, name: 'Greater Cosmic Essence', count: 240, quality: 'Rare', itemLevel: 80 },
          { itemId: 37663, name: 'Titansteel Bar', count: 38, quality: 'Epic', itemLevel: 80 }
        ]
      }
    ]
  },
  {
    id: 3,
    name: 'Scourge Ascendant',
    realmId: 2,
    realmName: 'Icecrown',
    faction: 'Horde',
    leaderName: 'Frostfang',
    createdDate: '2024-06-19',
    motd: 'Wintergrasp Fortress defense in 20 minutes! Premade WSG/AB groups forming.',
    info: 'Dominant World PvP, Wintergrasp, and 25H raid syndicate on Icecrown.',
    memberCount: 215,
    onlineCount: 64,
    bankGold: 310400,
    raidProgression: '12/12 ICC 25H · Gladiator PvP',
    bankTabs: [
      {
        tabId: 1,
        tabName: 'BoE Epics & Trophies',
        items: [
          { itemId: 50450, name: 'Leggings of Dubious Charms', count: 2, quality: 'Epic', itemLevel: 264 },
          { itemId: 50444, name: 'Rowan\'s Rifle of Silver Bullets', count: 3, quality: 'Epic', itemLevel: 264 },
          { itemId: 47242, name: 'Trophy of the Crusade', count: 19, quality: 'Epic', itemLevel: 80 }
        ]
      }
    ]
  },
  {
    id: 4,
    name: 'Vicious Glads',
    realmId: 2,
    realmName: 'Icecrown',
    faction: 'Horde',
    leaderName: 'Shadowstep',
    createdDate: '2024-08-11',
    motd: '2400+ 3v3 Arena queues active all evening. Whisper officers for scrimmages.',
    info: 'Top-ranked Wrathful Gladiator 2v2 and 3v3 Arena roster on Icecrown.',
    memberCount: 84,
    onlineCount: 29,
    bankGold: 95000,
    raidProgression: '2850+ 3v3 Arena Rating',
    bankTabs: [
      {
        tabId: 1,
        tabName: 'PvP Engineering',
        items: [
          { itemId: 41119, name: 'Saronite Bomb', count: 400, quality: 'Uncommon', itemLevel: 80 },
          { itemId: 40771, name: 'Cobalt Frag Bomb', count: 160, quality: 'Uncommon', itemLevel: 80 },
          { itemId: 5634, name: 'Free Action Potion', count: 120, quality: 'Uncommon', itemLevel: 40 }
        ]
      }
    ]
  }
];

export const initialAccounts: AccountRecord[] = [
  {
    id: 1,
    username: 'ADMIN',
    email: 'admin@trinitycore.local',
    lastIp: '127.0.0.1',
    lastLogin: '2026-11-08 15:12:04',
    joinDate: '2024-01-01',
    expansion: 2,
    securityLevel: 3,
    realmIdAccess: -1,
    rbacPermissions: [192, 193, 194, 195],
    locked: false,
    banned: false
  },
  {
    id: 2,
    username: 'GAMEMASTER',
    email: 'gm@trinitycore.local',
    lastIp: '127.0.0.1',
    lastLogin: '2026-11-08 14:48:20',
    joinDate: '2024-01-15',
    expansion: 2,
    securityLevel: 2,
    realmIdAccess: -1,
    rbacPermissions: [193, 194, 195],
    locked: false,
    banned: false
  },
  {
    id: 3,
    username: 'AETHELGARD_PAL',
    email: 'aethelgard@dalaran.org',
    lastIp: '192.168.1.44',
    lastLogin: '2026-11-08 15:25:11',
    joinDate: '2024-03-14',
    expansion: 2,
    securityLevel: 0,
    realmIdAccess: 1,
    rbacPermissions: [195],
    locked: false,
    banned: false
  },
  {
    id: 4,
    username: 'MORGASH_ORC',
    email: 'morgash@horde.net',
    lastIp: '10.24.88.12',
    lastLogin: '2026-11-08 15:04:55',
    joinDate: '2024-04-02',
    expansion: 2,
    securityLevel: 0,
    realmIdAccess: 1,
    rbacPermissions: [195],
    locked: false,
    banned: false
  },
  {
    id: 6,
    username: 'FROSTFANG_DK',
    email: 'frostfang@icecrown.gg',
    lastIp: '172.16.40.91',
    lastLogin: '2026-11-08 15:29:00',
    joinDate: '2024-06-19',
    expansion: 2,
    securityLevel: 1,
    realmIdAccess: 2,
    rbacPermissions: [194, 195],
    locked: false,
    banned: false
  },
  {
    id: 9,
    username: 'SPEEDHACKER_99',
    email: 'exploit@suspicious.io',
    lastIp: '203.0.113.88',
    lastLogin: '2026-11-07 23:14:09',
    joinDate: '2026-11-01',
    expansion: 2,
    securityLevel: 0,
    realmIdAccess: 2,
    rbacPermissions: [],
    locked: true,
    banned: true,
    banReason: 'Warden Anticheat Violation: Fly/Speedhack packet spoof detected in Wintergrasp',
    banExpires: '2026-12-08 23:14:09'
  }
];

export const initialBans: BanEntry[] = [
  {
    id: 'ban-101',
    type: 'account',
    target: 'SPEEDHACKER_99',
    accountId: 9,
    banDate: '2026-11-07 23:15:00',
    unbanDate: '2026-12-08 23:15:00',
    bannedBy: 'GAMEMASTER',
    banReason: 'Warden Anticheat Violation: Fly/Speedhack packet spoof detected in Wintergrasp',
    active: true
  },
  {
    id: 'ban-102',
    type: 'ip',
    target: '203.0.113.88',
    banDate: '2026-11-07 23:16:00',
    unbanDate: 'Permanent',
    bannedBy: 'ADMIN',
    banReason: 'Automated gold-selling botnet brute-force attempt on port 1119',
    active: true
  }
];

export const initialGmHistory: GmCommandEntry[] = [
  {
    id: 'gm-1',
    timestamp: '15:20:04',
    operator: 'ADMIN',
    realmName: 'Dalaran',
    command: '.server info',
    status: 'success',
    output: `TrinityCore rev. 2026-11-08 (Linux, Release, Static)
Connected players: 482 (max: 650) | Active connections: 485
Server uptime: 3 Days 3 Hours 57 Minutes
Update time diff: 9ms (average: 11ms).`
  },
  {
    id: 'gm-2',
    timestamp: '15:24:18',
    operator: 'ADMIN',
    realmName: 'Icecrown',
    command: '.announce Wintergrasp Battle begins in 15 minutes! Queue at Dalaran or speak to a Battlemaster.',
    status: 'success',
    output: '[System Message Broadcasted to 794 online players on Icecrown]'
  },
  {
    id: 'gm-3',
    timestamp: '15:28:42',
    operator: 'GAMEMASTER',
    realmName: 'Dalaran',
    command: '.ticket list',
    status: 'success',
    output: `Open GM Tickets (1):
#4082 | Player: Sylvanstrider | Zone: Sholazar Basin | "Freya Avatar quest NPC stuck in combat, please reset"`
  }
];

export const initialLogs: LogEntry[] = [
  {
    id: 'log-1',
    timestamp: '2026-11-08 15:29:45',
    daemon: 'bnetserver',
    realmName: 'Cluster Auth',
    severity: 'INFO',
    subsystem: 'server.authserver',
    message: 'Updated RealmList cache: [1: Dalaran (8085), 2: Icecrown (8086)] - 2 active realms registered.'
  },
  {
    id: 'log-2',
    timestamp: '2026-11-08 15:29:12',
    daemon: 'worldserver',
    realmName: 'Dalaran',
    severity: 'INFO',
    subsystem: 'maps.script',
    message: 'InstanceMap [Icecrown Citadel, ID 631, Heroic 25] instantiated for Guild [Knights of the Silver Hand].'
  },
  {
    id: 'log-3',
    timestamp: '2026-11-08 15:27:03',
    daemon: 'worldserver',
    realmName: 'Icecrown',
    severity: 'WARN',
    subsystem: 'warden.anticheat',
    message: 'Latency spike or movement delta violation on guid 892 (Zone 4197 Wintergrasp). Issuing position resync.'
  },
  {
    id: 'log-4',
    timestamp: '2026-11-08 15:18:22',
    daemon: 'dberrors',
    realmName: 'Dalaran',
    severity: 'ERROR',
    subsystem: 'sql.sql',
    message: 'Creature (Entry: 99990, Guid: 140992) has SmartAI event referencing missing gossip_menu_option id 50400.',
    remediationHint: 'Re-apply sql/custom/world/06_custom_utility_npcs.sql or run .reload smart_scripts in the GM Console.'
  },
  {
    id: 'log-5',
    timestamp: '2026-11-06 04:12:59',
    daemon: 'worldserver',
    realmName: 'Icecrown',
    severity: 'CRASH',
    subsystem: 'core.signal',
    message: 'SIGSEGV (Segmentation Fault) caught in WorldSocket::HandleMovementOpcodes during grid unload.',
    stackTrace: `Thread 4 "worldserver" received signal SIGSEGV, Segmentation fault.
#0  0x000055a8c41289e4 in Unit::UpdateSplinePosition (this=0x7f8b14092800, diff=100) at /src/TrinityCore/src/server/game/Entities/Unit/Unit.cpp:4128
#1  0x000055a8c43910a2 in Player::Update (this=0x7f8b14092800, p_time=100) at /src/TrinityCore/src/server/game/Entities/Player/Player.cpp:1642
#2  0x000055a8c46109b8 in Map::Update (this=0x7f8b28004400, t_diff=100) at /src/TrinityCore/src/server/game/Maps/Map.cpp:814
#3  0x000055a8c4632110 in MapUpdater::WorkerThread (this=0x55a8c6001240) at /src/TrinityCore/src/server/game/Maps/MapUpdater.cpp:118`,
    remediationHint: 'Enable GridUnload = 0 in worldserver.conf on high-concurrency PvP realms or ensure mmap.enablePathFinding = 1 has valid .mmtile assets.'
  }
];

export const initialBackups: BackupArchive[] = [
  {
    id: 'bkp-20261108-0600',
    timestamp: '2026-11-08 06:00:00',
    filename: 'cluster_snapshot_20261108_060000.sql.gz',
    databases: ['auth', 'characters_dalaran', 'characters_icecrown'],
    sizeMb: 142.8,
    compression: 'gzip',
    checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'.slice(0, 16),
    retentionDaysLeft: 7,
    status: 'verified'
  },
  {
    id: 'bkp-20261107-0600',
    timestamp: '2026-11-07 06:00:00',
    filename: 'cluster_snapshot_20261107_060000.sql.gz',
    databases: ['auth', 'characters_dalaran', 'characters_icecrown'],
    sizeMb: 139.4,
    compression: 'gzip',
    checksumSha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4'.slice(0, 16),
    retentionDaysLeft: 6,
    status: 'verified'
  },
  {
    id: 'bkp-20261106-0600',
    timestamp: '2026-11-06 06:00:00',
    filename: 'cluster_snapshot_20261106_060000.sql.zst',
    databases: ['auth', 'characters_dalaran', 'characters_icecrown', 'configs_etc'],
    sizeMb: 118.2,
    compression: 'zstd',
    checksumSha256: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae'.slice(0, 16),
    retentionDaysLeft: 5,
    status: 'verified'
  }
];

export const sqlMigrations: SqlMigration[] = [
  {
    id: '01_create_admin_accounts',
    name: '01. Pre-seeded Admin & GM Accounts',
    category: 'auth',
    targetDb: 'auth',
    description: 'Provisions elevated security accounts (ADMIN SecLevel 3, GAMEMASTER SecLevel 2) and assigns RBAC account permissions across all realms.',
    sqlContent: `-- Targets Database: auth
USE \`auth\`;

INSERT IGNORE INTO \`account\` (\`id\`, \`username\`, \`salt\`, \`verifier\`, \`email\`, \`joindate\`, \`last_ip\`, \`expansion\`)
VALUES 
(1, 'ADMIN', UNHEX('247AEB309A4D3B8961D868BFB8F8931C083F411C6F8246E136006BC87D564019'), UNHEX('BFB7A38BE3827FBEFFCCEB29F4C179DAF40DA1279DF4A2FEBD6552B6F9A27D26'), 'admin@trinitycore.local', NOW(), '127.0.0.1', 2),
(2, 'GAMEMASTER', UNHEX('36F8311B9B5A245C4D517457F8938260D49402AA198FE60472491B33B0CA7799'), UNHEX('A49733F424AE00D8A563468E711A3BF9E491A75798F8125C992BF62DC2DFD168'), 'gm@trinitycore.local', NOW(), '127.0.0.1', 2);

REPLACE INTO \`account_access\` (\`AccountID\`, \`SecurityLevel\`, \`RealmID\`)
VALUES (1, 3, -1), (2, 2, -1);

REPLACE INTO \`rbac_account_permissions\` (\`accountId\`, \`permissionId\`, \`granted\`, \`realmId\`)
VALUES (1, 192, 1, -1), (2, 193, 1, -1);`
  },
  {
    id: '02_realmlist_networking',
    name: '02. Multi-Realm Realmlist Routing',
    category: 'auth',
    targetDb: 'auth',
    description: 'Registers Dalaran on Port 8085 (ID 1) and Icecrown on Port 8086 (ID 2) with dual internal and external WAN IP binding configuration.',
    sqlContent: `-- Targets Database: auth
USE \`auth\`;

REPLACE INTO \`realmlist\` (\`id\`, \`name\`, \`address\`, \`localAddress\`, \`localSubnetMask\`, \`port\`, \`icon\`, \`flag\`, \`timezone\`, \`allowedSecurityLevel\`, \`population\`, \`gamebuild\`)
VALUES
(1, 'Dalaran', '127.0.0.1', '127.0.0.1', '255.255.255.0', 8085, 0, 0, 1, 0, 0.0, 54261),
(2, 'Icecrown', '127.0.0.1', '127.0.0.1', '255.255.255.0', 8086, 1, 0, 1, 0, 0.0, 60257);`
  },
  {
    id: '03_realm_motd',
    name: '03. Realm-Specific MOTD Strings',
    category: 'world',
    targetDb: 'world_dalaran / world_icecrown',
    description: 'Configures welcome messages in trinity_string string 104 tailored to each realm archetype.',
    sqlContent: `-- Targets Database: world_<realm>
INSERT INTO \`trinity_string\` (\`entry\`, \`content_default\`)
VALUES (104, 'Welcome to TrinityCore Multi-Realm Cluster. Visit our web dashboard at port 3000 for telemetry!')
ON DUPLICATE KEY UPDATE \`content_default\` = VALUES(\`content_default\`);`
  },
  {
    id: '04_game_teleports',
    name: '04. Expanded Game Teleports',
    category: 'world',
    targetDb: 'world_dalaran / world_icecrown',
    description: 'Seeds fast GM and player teleport waypoints (.tele dalaran_center, icecrown_citadel, ulduar_entrance, etc.).',
    sqlContent: `-- Targets Database: world_<realm>
INSERT INTO \`game_tele\` (\`position_x\`, \`position_y\`, \`position_z\`, \`orientation\`, \`map\`, \`name\`) VALUES
(5804.14, 624.77, 647.76, 1.64, 571, 'dalaran_center'),
(5873.82, 2110.98, 636.01, 3.56, 571, 'icecrown_citadel'),
(7289.44, -637.28, 431.33, 3.14, 571, 'ulduar_entrance'),
(3668.71, -1262.46, 243.60, 4.79, 571, 'naxxramas'),
(-8913.23, 554.63, 22.61, 0.65, 0, 'stormwind_bank'),
(1632.74, -4439.19, 15.75, 0.17, 1, 'orgrimmar_bank');`
  },
  {
    id: '05_qol_world_features',
    name: '05. Quality-of-Life World Tweaks',
    category: 'world',
    targetDb: 'world_dalaran / world_icecrown',
    description: 'Adjusts spirit corpse-running movement speed and verifies flight master taxi node index consistency.',
    sqlContent: `-- Targets Database: world_<realm>
UPDATE \`spell_group\` SET \`spell_id\` = 8326 WHERE \`id\` = 1 AND \`spell_id\` = 8326;
ANALYZE TABLE \`taxi_nodes\`;
ANALYZE TABLE \`taxi_path\`;`
  },
  {
    id: '06_custom_utility_npcs',
    name: '06. Custom Utility NPC Templates',
    category: 'world',
    targetDb: 'world_dalaran / world_icecrown',
    description: 'Registers standard convenience NPCs: Archmage Antonidas (Portal Master 99990), Grommash (Pet Master 99991), Althea (Tradesperson 99992).',
    sqlContent: `-- Targets Database: world_<realm>
DELETE FROM \`creature_template\` WHERE \`entry\` IN (99990, 99991, 99992, 99993);

INSERT INTO \`creature_template\` (\`entry\`, \`modelid1\`, \`name\`, \`subname\`, \`minlevel\`, \`maxlevel\`, \`faction\`, \`npcflag\`)
VALUES
(99990, 24978, 'Archmage Antonidas Astral Echo', 'Portal Master', 80, 80, 35, 1),
(99991, 26789, 'Grommash Beastkeeper', 'Exotic Pet Master', 80, 80, 35, 1),
(99992, 26033, 'Grand Artisan Althea', 'Master Tradesperson', 80, 80, 35, 17);`
  },
  {
    id: '07_starter_packages',
    name: '07. Starter Inventory Package',
    category: 'world',
    targetDb: 'world_icecrown',
    description: 'Grants newly created characters 4x 16-slot Netherweave Bags (Item 21841) via playercreateinfo_item across all races and classes.',
    sqlContent: `-- Targets Database: world_icecrown
DELETE FROM \`playercreateinfo_item\` WHERE \`itemid\` = 21841;

INSERT INTO \`playercreateinfo_item\` (\`race\`, \`class\`, \`itemid\`, \`amount\`)
SELECT DISTINCT r.race, c.class, 21841, 4
FROM (SELECT 1 AS race UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 10 UNION SELECT 11) r
CROSS JOIN (SELECT 1 AS class UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9 UNION SELECT 11) c;`
  },
  {
    id: '08_welcome_mail',
    name: '08. Automated Level 1 Welcome Mail',
    category: 'world',
    targetDb: 'world_dalaran / world_icecrown',
    description: 'Configures mail_level_reward to deliver a welcome guidebook and token upon character creation.',
    sqlContent: `-- Targets Database: world_<realm>
DELETE FROM \`mail_level_reward\` WHERE \`level\` = 1;
INSERT INTO \`mail_level_reward\` (\`level\`, \`raceMask\`, \`mailTemplateId\`, \`senderEntry\`)
VALUES (1, 0, 100, 0);`
  },
  {
    id: '09_optimize_tables',
    name: '09. InnoDB Table Optimization Routine',
    category: 'maintenance',
    targetDb: 'characters_*',
    description: 'Executes OPTIMIZE and ANALYZE TABLE routines across characters, inventory, guilds, and items to defragment indexes.',
    sqlContent: `-- Targets Database: characters_<realm>
OPTIMIZE TABLE \`characters\`;
OPTIMIZE TABLE \`character_inventory\`;
OPTIMIZE TABLE \`character_skills\`;
OPTIMIZE TABLE \`character_spell\`;
OPTIMIZE TABLE \`item_instance\`;
ANALYZE TABLE \`characters\`;`
  },
  {
    id: '10_unstuck_character',
    name: '10. Emergency Unstuck Character Query',
    category: 'maintenance',
    targetDb: 'characters_<realm>',
    description: 'Emergency query that teleports stuck or crash-looping characters back to their registered homebind location and clears taxi flights.',
    sqlContent: `-- Targets Database: characters_<realm>
SET @CHARACTER_NAME = 'StuckPlayerName';

UPDATE \`characters\` c
INNER JOIN \`character_homebind\` h ON c.\`guid\` = h.\`guid\`
SET 
    c.\`position_x\` = h.\`posX\`,
    c.\`position_y\` = h.\`posY\`,
    c.\`position_z\` = h.\`posZ\`,
    c.\`map\` = h.\`mapId\`,
    c.\`zone\` = h.\`zoneId\`,
    c.\`online\` = 0
WHERE c.\`name\` = @CHARACTER_NAME;`
  }
];

export const deploymentTasks: TaskItem[] = [
  {
    id: 't-1',
    phase: 'Phase 1: Environment & Toolchain',
    title: 'Linux Host Dependencies',
    description: 'Install toolchain and development libraries across Fedora 43+, RHEL 9+, Debian 12+, Ubuntu.',
    completed: true,
    category: 'linux'
  },
  {
    id: 't-2',
    phase: 'Phase 1: Environment & Toolchain',
    title: 'OpenSSL Conflict Check',
    description: 'Enforce prohibition of compat-openssl10-devel / libssl1.0-dev alongside openssl-devel.',
    completed: true,
    category: 'linux'
  },
  {
    id: 't-3',
    phase: 'Phase 2: Directory Layout',
    title: 'Version-Scoped Directory Hierarchy',
    description: 'Create ~/WoW-Server/data/{3.4.3_54261,11.1.0_60257}/{dbc,gt,maps,vmaps,mmaps} and ~/WoW-Server/Realms/{Dalaran,Icecrown}/{bin,etc,logs}.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-4',
    phase: 'Phase 3: Compilation',
    title: 'WotLK Classic 3.4.3 Build (Dalaran - wotlk_classic)',
    description: 'Compile Dalaran (3.4.3 Build 54261) with -DTOOLS=1 into ~/WoW-Server/Realms/Dalaran/bin.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-5',
    phase: 'Phase 3: Compilation',
    title: 'The War Within 11.1.0 Build (Icecrown - master)',
    description: 'Compile Icecrown (11.1.0 Build 60257) with -DTOOLS=1 into ~/WoW-Server/Realms/Icecrown/bin.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-6',
    phase: 'Phase 4: Client Assets',
    title: 'Version-Scoped Client Asset Extraction',
    description: 'Run branch-matched mapextractor, vmap4extractor, vmap4assembler, and mmaps_generator into ~/WoW-Server/data/3.4.3_54261 and ~/WoW-Server/data/11.1.0_60257.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-7',
    phase: 'Phase 5: Database',
    title: 'Multi-Version Database & Hotfixes Registry',
    description: 'Initialize auth (gamebuild 54261 & 60257), world_*, characters_*, and hotfixes_* schemas via setup-db.sql.',
    completed: true,
    category: 'database'
  },
  {
    id: 't-8',
    phase: 'Phase 5: Database',
    title: 'Custom SQL Enhancements (sql/custom/)',
    description: 'Deploy 10 custom migrations for admin accounts, realmlist networking, MOTD, teleports, and unstuck routines.',
    completed: true,
    category: 'database'
  },
  {
    id: 't-9',
    phase: 'Phase 6: Configuration',
    title: 'Configuration Deployment & chmod 600',
    description: 'Deploy bnetserver.conf and worldserver.conf with isolated DB strings and strict file permissions.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-10',
    phase: 'Phase 7: Orchestration',
    title: 'Systemd User Units (tc-bnet & tc-world@)',
    description: 'Deploy user services to ~/.config/systemd/user/ with lingering enabled for persistence.',
    completed: true,
    category: 'linux'
  },
  {
    id: 't-11',
    phase: 'Phase 10: Linux Automation Suite',
    title: 'Linux Master CLI (tc-cluster.sh)',
    description: 'Central orchestrator supporting host-setup, init-dirs, build, extract, db-init, config-deploy, start/stop.',
    completed: true,
    category: 'linux'
  },
  {
    id: 't-12',
    phase: 'Phase 12: Multi-Distribution',
    title: 'RHEL 9+ (CRB & EPEL) and Debian 12+ APT Support',
    description: 'Cross-distribution detection and package management abstraction in common.sh.',
    completed: true,
    category: 'linux'
  },
  {
    id: 't-13',
    phase: 'Phase 13: Windows PowerShell Suite',
    title: 'Windows PowerShell Automation Suite (tc-cluster.ps1)',
    description: 'MSVC v143 build pipeline, forward-slash DataDir conversion, DLL staging, Windows Terminal wt.exe session.',
    completed: true,
    category: 'windows'
  },
  {
    id: 't-14',
    phase: 'Phase 14: Docker Stack',
    title: 'Docker Compose Stack & Entrypoints',
    description: 'Multi-stage Debian 12 slim images, anti-rollback protection (stop_grace_period 60s), and interactive console.',
    completed: true,
    category: 'docker'
  },
  {
    id: 't-15',
    phase: 'Phase 15: Dual-Version Provisioning',
    title: '2-Step Template Selection Wizard (3.4.3 Classic vs. 11.1.0 TWW)',
    description: 'Auto-populates 14 worldserver.conf & auth.realmlist fields, isolated hotfixes_* schemas, and 3-tab live config/SQL preview.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-16',
    phase: 'Phase 16: Deduplication & Lore Pool',
    title: '46-Name Lore Randomizer & Real-Time Duplicate Guard',
    description: 'Zero-overlap expansion lore pools with live collision checks across realm name, TCP port, and DB schema slugs.',
    completed: true,
    category: 'database'
  },
  {
    id: 't-17',
    phase: 'Phase 17: Security & TLS 1.3',
    title: 'Automated BnetServer TLS Certificate Rotation (10-rotate-bnet-certs)',
    description: 'Post-renewal rotation scripts for Linux and Windows to validate keypair/expiry, enforce chmod 600 / restricted ACLs, and reload tc-bnet.service.',
    completed: true,
    category: 'linux'
  },
  {
    id: 't-18',
    phase: 'Phase 18: Database Automation',
    title: 'Automated TDB Release Downloader & Sync (TDB 343.24111 & 1110.25021)',
    description: 'CLI subcommands (tc-cluster.sh tdb-sync and tc-cluster.ps1) with SHA-256 verification and version-matched schema imports.',
    completed: true,
    category: 'database'
  },
  {
    id: 't-19',
    phase: 'Phase 19: Storage & InnoDB Optimization',
    title: 'MariaDB Buffer Pool & InnoDB Tuning Profile (resources/mariadb-trinity.cnf)',
    description: 'Production-hardened InnoDB configuration (innodb_buffer_pool_size 2G, flush_log_at_trx_commit 2, max_allowed_packet 128M) and runtime audit.',
    completed: true,
    category: 'database'
  },
  {
    id: 't-20',
    phase: 'Phase 20: Observability & Metrics',
    title: 'Prometheus / OpenMetrics Telemetry Endpoint (/api/metrics)',
    description: 'Expose per-realm online counts, faction balance, socket RTT latency, world loop update diff, and backup age in OpenMetrics format.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-21',
    phase: 'Phase 21: High Availability & Off-Site Replication',
    title: 'Off-Site Backup Replication (rclone / S3 Target)',
    description: 'SHA-256 archive manifest generation and optional off-site replication via rclone (09-backup-realms.sh / .ps1 and POST /api/backups/:id/replicate).',
    completed: true,
    category: 'database'
  },
  {
    id: 't-22',
    phase: 'Phase 22: Diagnostics & Core Symbolizer',
    title: 'Automated Crash Dump Symbolizer & GDB Backtrace Harvester',
    description: 'Automatic core dump discovery, GDB/CDB stack trace decoding, and actionable remediation indexing (12-harvest-crash-dumps.sh / .ps1).',
    completed: true,
    category: 'linux'
  },
  {
    id: 't-23',
    phase: 'Phase 23: Dynamic Realm Cloning & PTR Forking',
    title: 'Dynamic Realm Cloning / Snapshot Forking',
    description: 'Clone an existing realm world and characters schema into a new Public Test Realm (PTR) directly from the Provisioning Wizard.',
    completed: true,
    category: 'core'
  },
  {
    id: 't-24',
    phase: 'Phase 24: Maintenance Coordination & Rolling Restarts',
    title: 'Scheduled Realm Maintenance & Rolling Restart Countdown',
    description: 'Broadcast in-game maintenance warnings, verify clean PID shutdown, and execute automated InnoDB table optimization (09_optimize_tables.sql).',
    completed: true,
    category: 'core'
  }
];

export const initialPatchHistory: PatchHistoryEntry[] = [
  {
    id: 'patch-init-2',
    timestamp: '2026-11-10 04:38:45',
    operation: 'full_rollout',
    targetRealms: ['Icecrown'],
    targetBranch: 'master',
    fromRevision: '6e11b82a40c1',
    toRevision: '7f92d04c81e5',
    buildNumber: 60257,
    sha256Digest: '9f8e7d6c5b4a3210',
    elapsedMs: 142.8,
    status: 'verified',
    summary: 'Deployed 11.1.0 (Build 60257) worldserver binary and verified dbc/gt/Cameras/maps/vmaps/mmaps pool.'
  },
  {
    id: 'patch-init-1',
    timestamp: '2026-11-10 04:20:12',
    operation: 'full_rollout',
    targetRealms: ['Dalaran'],
    targetBranch: 'wotlk_classic',
    fromRevision: '8c33d01f75a2',
    toRevision: 'a4c8f19e2b4d',
    buildNumber: 54261,
    sha256Digest: '4b5c6d7e8f9a0123',
    elapsedMs: 118.4,
    status: 'verified',
    summary: 'Deployed 3.4.3 (Build 54261) worldserver & bnetserver binaries and verified Northrend data pool.'
  }
];

export const initialDownloadCatalog: DownloadCatalog = {
  portal: {
    portalAddress: 'logon.trinity-cluster.net',
    bnetPort: 1119,
    defaultLocale: 'enUS',
    enforceTls: true,
    updatedAt: '2026-11-28 08:00:00'
  },
  releases: [
    {
      id: 'rel-launcher-win-240',
      name: 'TrinityCore Multi-Realm Launcher',
      category: 'launcher',
      version: '2.4.0',
      channel: 'stable',
      buildTarget: 'multi',
      os: 'windows',
      fileSizeMb: 48.6,
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      publishedAt: '2026-11-24',
      changelog: 'Added side-by-side 3.4.3 (54261) and 11.1.0 (60257) client profile switching, automatic Config.wtf synchronization, and background delta manifest checks.',
      setupNotes: 'Extract into a dedicated folder, select your 3.4.3 or 11.1.0 installation directory, and launch directly into Dalaran or Icecrown.',
      downloadCount: 418
    },
    {
      id: 'rel-launcher-linux-240',
      name: 'TrinityCore Multi-Realm Launcher (AppImage + Proton)',
      category: 'launcher',
      version: '2.4.0',
      channel: 'stable',
      buildTarget: 'multi',
      os: 'linux',
      fileSizeMb: 52.1,
      sha256: '9b74c9897bac770ffc029102a200c5de3f49a12b7c8d9e0f1a2b3c4d5e6f7a8b',
      publishedAt: '2026-11-24',
      changelog: 'Native Wayland/X11 wrapper with automatic Wine/Proton prefix detection for Steam Deck, Fedora 43, and Ubuntu 24.04 LTS.',
      setupNotes: 'Mark the downloaded script/bundle executable with chmod +x and point it to your Wine/Lutris WoW prefix.',
      downloadCount: 164
    },
    {
      id: 'rel-launcher-mac-240',
      name: 'TrinityCore Multi-Realm Launcher (Universal)',
      category: 'launcher',
      version: '2.4.0',
      channel: 'stable',
      buildTarget: 'multi',
      os: 'macos',
      fileSizeMb: 54.8,
      sha256: '4f8b92a1c3d5e7f90123456789abcdef0123456789abcdef1234567890fedcba',
      publishedAt: '2026-11-24',
      changelog: 'Supports Apple Silicon (M1–M4) and Intel macOS builds with automatic portal certificate configuration.',
      setupNotes: 'Run the included .command bootstrapper or authorize via System Settings -> Privacy & Security on first launch.',
      downloadCount: 79
    },
    {
      id: 'rel-arctium-1110-win',
      name: 'Arctium WoW Client Patcher (11.1.0 Build 60257)',
      category: 'arctium_patcher',
      version: '3.2.1-tww',
      channel: 'stable',
      buildTarget: '11.1.0_60257',
      os: 'windows',
      fileSizeMb: 11.4,
      sha256: '7c211433f02071597741e6ff5a8ea34789abbf43c2a7d0c4a8d9e3b1f4c6a8e2',
      publishedAt: '2026-11-22',
      changelog: 'Pre-configured Arctium patcher manifest for TrinityCore master branch Build 60257 with custom portal TLS bypass and Icecrown preset.',
      setupNotes: 'Place the Arctium bundle in your _retail_ directory and run the generated launch wrapper with --version Retail.',
      downloadCount: 512
    },
    {
      id: 'rel-arctium-343-win',
      name: 'Arctium WoW Client Patcher (3.4.3 Build 54261)',
      category: 'arctium_patcher',
      version: '3.1.8-wotlk',
      channel: 'stable',
      buildTarget: '3.4.3_54261',
      os: 'windows',
      fileSizeMb: 10.8,
      sha256: '2d711642b726b04401627ca9fbac32f5c8530fb1903cc4db02258717921a4881',
      publishedAt: '2026-11-18',
      changelog: 'Pre-configured Arctium patcher profile for TrinityCore wotlk_classic Build 54261 targeting Dalaran (1x PvE).',
      setupNotes: 'Place inside _classic_ and launch with --version Classic to connect directly to BnetServer on port 1119.',
      downloadCount: 389
    },
    {
      id: 'rel-arctium-1110-linux',
      name: 'Arctium Client Patcher Wrapper (Linux / Wine)',
      category: 'arctium_patcher',
      version: '3.2.1-wine',
      channel: 'beta',
      buildTarget: '11.1.0_60257',
      os: 'linux',
      fileSizeMb: 11.9,
      sha256: '6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b',
      publishedAt: '2026-11-25',
      changelog: 'Automated Wine/DXVK launcher shell script invoking Arctium WoW Launcher for 11.1.0 Build 60257.',
      setupNotes: 'Requires Wine 9.0+ or Proton Experimental and DXVK 2.4+. Export WINEPREFIX before executing.',
      downloadCount: 97
    }
  ],
  mirrors: [
    {
      id: 'mir-1110-eu-https',
      label: 'EU-Central CDN · Full Client 11.1.0 (60257)',
      buildTarget: '11.1.0_60257',
      os: 'windows',
      deliveryType: 'https',
      url: 'https://cdn-eu.trinity-cluster.net/clients/WoW_11.1.0_60257_enUS.7z',
      region: 'Frankfurt, DE',
      sizeGb: 94.8,
      sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
      probeStatus: 'unchecked'
    },
    {
      id: 'mir-1110-us-https',
      label: 'US-East Mirror · Full Client 11.1.0 (60257)',
      buildTarget: '11.1.0_60257',
      os: 'windows',
      deliveryType: 'https',
      url: 'https://cdn-us.trinity-cluster.net/clients/WoW_11.1.0_60257_enUS.7z',
      region: 'Ashburn, US',
      sizeGb: 94.8,
      sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
      probeStatus: 'unchecked'
    },
    {
      id: 'mir-1110-magnet',
      label: 'Community BitTorrent · 11.1.0 Build 60257 (Full)',
      buildTarget: '11.1.0_60257',
      os: 'windows',
      deliveryType: 'magnet',
      url: 'magnet:?xt=urn:btih:60257111099aabbccddeeff00112233445566778&dn=WoW_11.1.0_60257_TrinityCore_Full',
      region: 'Global P2P Swarm',
      sizeGb: 94.8,
      sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90123456789abcdef0123456789abcdef0',
      probeStatus: 'online',
      probeMessage: 'Magnet URI verified (BTIH v1 hash valid)'
    },
    {
      id: 'mir-343-eu-https',
      label: 'EU-Central CDN · Full Client 3.4.3 (54261)',
      buildTarget: '3.4.3_54261',
      os: 'windows',
      deliveryType: 'https',
      url: 'https://cdn-eu.trinity-cluster.net/clients/WoW_Classic_3.4.3_54261_enUS.7z',
      region: 'Frankfurt, DE',
      sizeGb: 18.4,
      sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      probeStatus: 'unchecked'
    },
    {
      id: 'mir-343-linux-https',
      label: 'EU-Central CDN · 3.4.3 Linux/Wine Archive',
      buildTarget: '3.4.3_54261',
      os: 'linux',
      deliveryType: 'https',
      url: 'https://cdn-eu.trinity-cluster.net/clients/WoW_Classic_3.4.3_54261_WineReady.tar.zst',
      region: 'Frankfurt, DE',
      sizeGb: 18.6,
      sha256: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
      probeStatus: 'unchecked'
    },
    {
      id: 'mir-343-magnet',
      label: 'Community BitTorrent · 3.4.3 Build 54261 (WotLK Classic)',
      buildTarget: '3.4.3_54261',
      os: 'windows',
      deliveryType: 'magnet',
      url: 'magnet:?xt=urn:btih:5426134300aabbccddeeff998877665544332211&dn=WoW_Classic_3.4.3_54261_TrinityCore',
      region: 'Global P2P Swarm',
      sizeGb: 18.4,
      sha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      probeStatus: 'online',
      probeMessage: 'Magnet URI verified (BTIH v1 hash valid)'
    },
    {
      id: 'mir-1110-mac-https',
      label: 'US-West Mirror · macOS Universal Client 11.1.0 (60257)',
      buildTarget: '11.1.0_60257',
      os: 'macos',
      deliveryType: 'https',
      url: 'https://cdn-usw.trinity-cluster.net/clients/WoW_11.1.0_60257_macOS.dmg',
      region: 'San Jose, US',
      sizeGb: 95.2,
      sha256: 'f2ca1bb6c7e907d06dafe4687e579fce76b37e4e93b7605022da52e6ccc26fd2',
      probeStatus: 'unchecked'
    }
  ]
};



