export interface RealmConfigSettings {
  bindIp: string;
  worldServerPort: number;
  dataDir: string;
  maxPlayerLevel: number;
  rateXpKill: number;
  rateXpQuest: number;
  rateXpExplore: number;
  rateDropItems: number;
  vmapEnableLOS: boolean;
  vmapEnableHeight: boolean;
  mmapEnablePathFinding: boolean;
  motd: string;
  rawWorldConf?: string;
  rawBnetConf?: string;
}

export interface Realm {
  id: number;
  name: string;
  tag: string;
  type: 'PvE' | 'PvP' | 'RP' | 'Instant';
  rates: string;
  port: number;
  status: 'online' | 'offline' | 'starting';
  uptimeSeconds: number;
  onlinePlayers: number;
  peakPlayers: number;
  maxPlayers: number;
  latencyMs: number;
  allianceCount: number;
  hordeCount: number;
  dbWorld: string;
  dbCharacters: string;
  version: string;
  description: string;
  socketProbed?: boolean;
  latencyHistory?: number[];
  coreRevision?: string;
  coreBranch?: 'wotlk_classic' | 'master';
  tdbVersion?: string;
  binaryLastPatched?: string;
  dataAssetsLastSynced?: string;
  config?: RealmConfigSettings;
}

export interface ItemSetBonus {
  pieces: number;
  description: string;
  active: boolean;
}

export interface EquippedItem {
  slotId: number;
  slotName: string;
  itemId: number;
  name: string;
  itemLevel: number;
  quality: 'Legendary' | 'Epic' | 'Rare' | 'Uncommon' | 'Heirloom';
  enchant?: string;
  gems?: string[];
  stats: string;
  bindType?: string;
  subclass?: string;
  armorOrDps?: string;
  socketBonus?: string;
  durability?: string;
  procEffect?: string;
  setName?: string;
  setBonuses?: ItemSetBonus[];
}

export interface WotlkCatalogItem {
  itemId: number;
  slotId: number;
  slotName: string;
  name: string;
  itemLevel: number;
  quality: 'Legendary' | 'Epic' | 'Rare' | 'Uncommon' | 'Heirloom';
  subclass: string;
  armorOrDps: string;
  stats: string;
  defaultEnchant?: string;
  defaultGems?: string[];
  socketBonus?: string;
  procEffect?: string;
  setName?: string;
  source: string;
}

export type WotlkClassName =
  | 'Death Knight'
  | 'Demon Hunter'
  | 'Druid'
  | 'Evoker'
  | 'Hunter'
  | 'Mage'
  | 'Monk'
  | 'Paladin'
  | 'Priest'
  | 'Rogue'
  | 'Shaman'
  | 'Warlock'
  | 'Warrior';

export interface TalentNode {
  id: string;
  tier: number; // 1 to 11
  col: number; // 1 to 4
  name: string;
  rank: number;
  maxRank: number;
  spellId: number;
  description: string;
  prereqId?: string;
  isAbility?: boolean;
  castInfo?: string;
}

export interface TalentTreeData {
  name: string;
  role: 'Tank' | 'Healer' | 'Melee DPS' | 'Ranged DPS';
  pointsSpent: number;
  backgroundTone: 'amber' | 'cyan' | 'purple' | 'emerald' | 'crimson';
  nodes: TalentNode[];
}

export interface TalentSpec {
  name: string;
  treeDistribution: string; // e.g. "7 / 5 / 59"
  role: 'Tank' | 'Healer' | 'Melee DPS' | 'Ranged DPS';
  active: boolean;
  majorGlyphs: string[];
  minorGlyphs?: string[];
  trees?: TalentTreeData[];
}

export interface RaidBossKill {
  name: string;
  heroicCleared: boolean;
  kills: number;
}

export interface RaidLockoutEntry {
  id: string;
  raidName: string;
  zoneLevel: number;
  tierLabel: string;
  modes: {
    mode: '10 Normal' | '10 Heroic' | '25 Normal' | '25 Heroic';
    cleared: number;
    total: number;
  }[];
  bosses: RaidBossKill[];
}

export interface ArenaTeamStanding {
  bracket: '2v2' | '3v3' | '5v5';
  teamName: string;
  teamRating: number;
  personalRating: number;
  seasonWins: number;
  seasonGames: number;
  weeklyGames: number;
  rank: number;
  compSummary: string;
}

export interface FactionReputation {
  factionId: number;
  factionName: string;
  expansion:
    | 'The War Within (11.1)'
    | 'Dragonflight (10.2)'
    | 'Wrath of the Lich King'
    | 'Classic / Crusade';
  standing: 'Exalted' | 'Revered' | 'Honored' | 'Friendly' | 'Neutral';
  currentValue: number;
  maxValue: number;
  quartermasterZone: string;
}

export interface AchievementEntry {
  id: number;
  title: string;
  category: 'Dungeons & Raids' | 'Player vs. Player' | 'Feats of Strength' | 'Quests' | 'World Events';
  points: number;
  dateEarned: string;
  description: string;
  rewardTitle?: string;
  featOfStrength?: boolean;
}

export interface PlayerCharacter {
  guid: number;
  accountId: number;
  name: string;
  title?: string;
  realmId: number;
  realmName: string;
  race: string;
  raceId: number;
  class: string;
  classId: number;
  gender: 'Male' | 'Female';
  level: number;
  zone: string;
  guild: string | null;
  guildRank?: string;
  faction: 'Alliance' | 'Horde';
  online: boolean;
  securityLevel: number; // 0 = Player, 1 = Moderator, 2 = GM, 3 = Admin
  latencyMs: number;
  avgItemLevel: number;
  gearScore: number;
  achievementPoints: number;
  honorableKills: number;
  arenaPoints: number;
  gold: number;
  professions: { name: string; skill: number; maxSkill: number }[];
  stats: {
    health: number;
    manaOrResource: number;
    resourceName: 'Mana' | 'Rage' | 'Energy' | 'Runic Power' | 'Fury' | 'Essence';
    primaryStatLabel: string;
    primaryStatValue: number;
    stamina: number;
    critPct: number;
    hastePct: number;
    hitPct: number;
  };
  talents: TalentSpec[];
  equipment: EquippedItem[];
  raidProgression?: RaidLockoutEntry[];
  arenaTeams?: ArenaTeamStanding[];
  reputations?: FactionReputation[];
  recentAchievements?: AchievementEntry[];
}

export interface GuildBankItem {
  itemId: number;
  name: string;
  count: number;
  quality: 'Legendary' | 'Epic' | 'Rare' | 'Uncommon';
  itemLevel: number;
}

export interface GuildInfo {
  id: number;
  name: string;
  realmId: number;
  realmName: string;
  faction: 'Alliance' | 'Horde';
  leaderName: string;
  createdDate: string;
  motd: string;
  info: string;
  memberCount: number;
  onlineCount: number;
  bankGold: number;
  raidProgression: string;
  bankTabs: {
    tabId: number;
    tabName: string;
    items: GuildBankItem[];
  }[];
}

export interface AccountRecord {
  id: number;
  username: string;
  email: string;
  lastIp: string;
  lastLogin: string;
  joinDate: string;
  expansion: number; // 10 = The War Within (11.1.0), 2 = WotLK
  securityLevel: number; // 0 = Player, 1 = Moderator, 2 = GM, 3 = Admin
  realmIdAccess: number; // -1 = All Realms
  rbacPermissions: number[]; // e.g., [192, 193, 195]
  locked: boolean;
  banned: boolean;
  banReason?: string;
  banExpires?: string;
}

export interface BanEntry {
  id: string;
  type: 'account' | 'ip';
  target: string; // Account username or IP address
  accountId?: number;
  banDate: string;
  unbanDate: string;
  bannedBy: string;
  banReason: string;
  active: boolean;
}

export interface GmCommandEntry {
  id: string;
  timestamp: string;
  operator: string;
  realmName: string;
  command: string;
  status: 'success' | 'warning' | 'error';
  output: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  daemon: 'bnetserver' | 'worldserver' | 'dberrors';
  realmName: string;
  severity: 'INFO' | 'WARN' | 'ERROR' | 'CRASH';
  subsystem: string;
  message: string;
  stackTrace?: string;
  remediationHint?: string;
}

export interface BackupArchive {
  id: string;
  timestamp: string;
  filename: string;
  databases: string[];
  sizeMb: number;
  compression: 'gzip' | 'zstd';
  checksumSha256: string;
  retentionDaysLeft: number;
  status: 'verified' | 'restoring';
  offSiteReplicated?: boolean;
  offSiteTarget?: string;
  replicatedAt?: string;
}

export interface SqlQueryResult {
  database: string;
  query: string;
  executionTimeMs: number;
  rowCount: number;
  columns: string[];
  rows: Record<string, string | number | boolean | null>[];
  notice?: string;
}

export interface ClusterStatus {
  bnetPort: number;
  bnetOnline: boolean;
  bnetSocketLive?: boolean;
  dbHost: string;
  dbPort: number;
  dbOnline: boolean;
  dbSocketLive?: boolean;
  webPort: number;
  sharedDataPath: string;
  sharedAssetsFound: {
    dbc: boolean;
    maps: boolean;
    vmaps: boolean;
    mmaps: boolean;
  };
  totalOnline: number;
  lastHealthCheck: string;
  bnetRttMs?: number;
  dbRttMs?: number;
  worldTickDiffMs?: number;
  worldTickHistory?: number[];
  censusHistory?: number[];
}

export interface SqlMigration {
  id: string;
  name: string;
  category: 'auth' | 'world' | 'maintenance';
  targetDb: string;
  description: string;
  sqlContent: string;
}

export interface TaskItem {
  id: string;
  phase: string;
  title: string;
  description: string;
  completed: boolean;
  category: 'linux' | 'windows' | 'docker' | 'database' | 'core';
}

export interface PatchRealmSnapshot {
  previousRevision: string;
  newRevision: string;
  previousTdbVersion: string;
  newTdbVersion: string;
}

export interface PatchHistoryEntry {
  id: string;
  timestamp: string;
  operation: 'binary_patch' | 'data_sync' | 'full_rollout' | 'rollback';
  targetRealms: string[];
  targetBranch: string;
  fromRevision: string;
  toRevision: string;
  buildNumber: number;
  sha256Digest: string;
  elapsedMs: number;
  status: 'verified' | 'failed' | 'rolled_back';
  summary: string;
  rolledBackFromEntryId?: string;
  rollbackScope?: 'binary_patch' | 'data_sync' | 'full_rollout';
  realmSnapshots?: Record<string, PatchRealmSnapshot>;
}

export interface PatchPoolStatus {
  poolId: '3.4.3_54261' | '11.1.0_60257';
  versionLabel: string;
  branch: 'wotlk_classic' | 'master';
  buildNumber: number;
  tdbRelease: string;
  dataDirPath: string;
  installedRevision: string;
  latestUpstreamRevision: string;
  subdirectories: {
    name: string;
    present: boolean;
    manifestTimestamp?: string;
    checksumShort?: string;
  }[];
}

export type ClientBuildTarget = '3.4.3_54261' | '11.1.0_60257' | 'multi';
export type ClientOsTarget = 'windows' | 'linux' | 'macos';

export interface DownloadPortalConfig {
  portalAddress: string;
  bnetPort: number;
  defaultLocale: 'enUS' | 'enGB' | 'deDE' | 'frFR' | 'esES' | 'ruRU';
  enforceTls: boolean;
  updatedAt: string;
}

export interface LauncherRelease {
  id: string;
  name: string;
  category: 'launcher' | 'arctium_patcher';
  version: string;
  channel: 'stable' | 'beta';
  buildTarget: ClientBuildTarget;
  os: ClientOsTarget;
  fileSizeMb: number;
  sha256: string;
  publishedAt: string;
  externalUrl?: string;
  changelog: string;
  setupNotes: string;
  downloadCount: number;
}

export interface ClientMirror {
  id: string;
  label: string;
  buildTarget: '3.4.3_54261' | '11.1.0_60257';
  os: ClientOsTarget;
  deliveryType: 'https' | 'torrent' | 'magnet';
  url: string;
  region: string;
  sizeGb: number;
  sha256: string;
  probeStatus: 'online' | 'degraded' | 'offline' | 'unchecked';
  rttMs?: number;
  httpStatus?: number;
  lastCheckedAt?: string;
  probeMessage?: string;
}

export interface DownloadCatalog {
  portal: DownloadPortalConfig;
  releases: LauncherRelease[];
  mirrors: ClientMirror[];
}


