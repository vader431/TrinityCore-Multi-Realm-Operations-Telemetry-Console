import React, { useState } from 'react';
import { Realm, RealmConfigSettings } from '../types/cluster';
import {
  X,
  Plus,
  AlertCircle,
  Layers,
  FolderArchive,
  Cpu,
  Database,
  Shuffle,
  CheckCircle2,
  Sliders,
  FileCode,
  Sparkles,
  RotateCcw
} from 'lucide-react';

export type SupportedEngineTemplateId = 'wotlk_classic_343' | 'tww_master_1110';

export interface TemplatePresetSpec {
  key: string;
  label: string;
  badge: string;
  name: string;
  tag: string;
  type: 'PvE' | 'PvP' | 'RP' | 'Instant';
  maxPlayers: number;
  maxPlayerLevel: number;
  rateXpKill: number;
  rateXpQuest: number;
  rateXpExplore: number;
  rateDropItems: number;
  vmapEnableLOS: boolean;
  vmapEnableHeight: boolean;
  mmapEnablePathFinding: boolean;
  motd: string;
  description: string;
}

export interface EngineTemplateSpec {
  id: SupportedEngineTemplateId;
  shortLabel: string;
  version: string;
  gamebuild: number;
  branch: string;
  expansionTitle: string;
  tdbRelease: string;
  dataDir: string;
  assetPipeline: string;
  cmakeBuildDir: string;
  clientSubdir: string;
  authProtocol: string;
  classesSupported: string;
  defaultBindIp: string;
  defaultMaxLevel: number;
  realmNamePool: string[];
  presets: TemplatePresetSpec[];
}

export const ENGINE_TEMPLATES: Record<SupportedEngineTemplateId, EngineTemplateSpec> = {
  wotlk_classic_343: {
    id: 'wotlk_classic_343',
    shortLabel: 'Classic WotLK 3.4.3',
    version: '3.4.3 (54261)',
    gamebuild: 54261,
    branch: 'wotlk_classic',
    expansionTitle: 'Wrath of the Lich King Classic (3.4.3)',
    tdbRelease: 'TDB 343.24111',
    dataDir: '~/WoW-Server/data/3.4.3_54261',
    assetPipeline: 'dbc · gt · maps · vmaps · mmaps',
    cmakeBuildDir: '~/TrinityCore/build-343',
    clientSubdir: '_classic_',
    authProtocol: 'BnetServer TLS 1.3 (Port 1119 / REST 8081)',
    classesSupported: '10 Classes (DK, Pal, War, Hun, Rog, Pri, Sha, Mag, Wlk, Dru)',
    defaultBindIp: '0.0.0.0',
    defaultMaxLevel: 80,
    realmNamePool: [
      'Frostmourne',
      'Angrathar',
      'Yogg-Saron',
      'Malygos',
      'Mimiron',
      'Invincible',
      'Grizzly Hills',
      'Ulduar',
      'Wintergrasp',
      'Silvermoon',
      'Stormscale',
      'Tichondrius',
      'Blackrock',
      'Arthas',
      'KelThuzad',
      'Anubarak',
      'Tirion',
      'Naxxramas',
      'Borean Tundra',
      'Dragonblight'
    ],
    presets: [
      {
        key: 'algalon',
        label: 'Algalon (Titan Rune 1x PvE)',
        badge: 'Blizzlike 1x',
        name: 'Algalon',
        tag: 'Classic 1x PvE',
        type: 'PvE',
        maxPlayers: 2500,
        maxPlayerLevel: 80,
        rateXpKill: 1,
        rateXpQuest: 1,
        rateXpExplore: 1,
        rateDropItems: 1,
        vmapEnableLOS: true,
        vmapEnableHeight: true,
        mmapEnablePathFinding: true,
        motd: 'Welcome to Algalon! WotLK Classic 3.4.3 (Build 54261) · 1x Titan Rune PvE.',
        description:
          'WotLK Classic (3.4.3 Build 54261 · wotlk_classic branch) progressive 1x PvE realm with Titan Rune dungeons, Ulduar hardmodes, and Icecrown Citadel.'
      },
      {
        key: 'sindragosa',
        label: 'Sindragosa (Arena/ICC 5x PvP)',
        badge: 'High-Rate 5x',
        name: 'Sindragosa',
        tag: 'Classic 5x PvP',
        type: 'PvP',
        maxPlayers: 3000,
        maxPlayerLevel: 80,
        rateXpKill: 5,
        rateXpQuest: 5,
        rateXpExplore: 5,
        rateDropItems: 3,
        vmapEnableLOS: true,
        vmapEnableHeight: true,
        mmapEnablePathFinding: true,
        motd: 'Welcome to Sindragosa! WotLK Classic 3.4.3 (Build 54261) · 5x XP & 3x Drop PvP.',
        description:
          'High-tempo WotLK Classic (3.4.3 Build 54261) PvP realm featuring 5x XP rates, 3x loot drops, Wrathful Arena ladder, and Wintergrasp battles.'
      },
      {
        key: 'lordaeron',
        label: 'Lordaeron (Hardcore 1x PvE)',
        badge: 'Hardcore 1x',
        name: 'Lordaeron',
        tag: 'Hardcore 1x PvE',
        type: 'PvE',
        maxPlayers: 2000,
        maxPlayerLevel: 80,
        rateXpKill: 1,
        rateXpQuest: 1,
        rateXpExplore: 1,
        rateDropItems: 1,
        vmapEnableLOS: true,
        vmapEnableHeight: true,
        mmapEnablePathFinding: true,
        motd: 'Welcome to Lordaeron! Hardcore Northrend 3.4.3 (Build 54261) · Strict 1x Progression.',
        description:
          'Hardcore Northrend progression on client 3.4.3 (Build 54261) with buffed raid boss health pools, zero dungeon finder, and strict 1x rates.'
      }
    ]
  },
  tww_master_1110: {
    id: 'tww_master_1110',
    shortLabel: 'The War Within 11.1.0',
    version: '11.1.0 (60257)',
    gamebuild: 60257,
    branch: 'master',
    expansionTitle: 'The War Within — Undermine(d) (11.1.0)',
    tdbRelease: 'TDB 1110.25021',
    dataDir: '~/WoW-Server/data/11.1.0_60257',
    assetPipeline: 'dbc · gt · Cameras · maps · vmaps · mmaps',
    cmakeBuildDir: '~/TrinityCore/build-1110',
    clientSubdir: '_retail_',
    authProtocol: 'BnetServer TLS 1.3 (Port 1119 / REST 8081)',
    classesSupported: 'All 13 Classes (Adds Evoker, Demon Hunter, Monk)',
    defaultBindIp: '0.0.0.0',
    defaultMaxLevel: 80,
    realmNamePool: [
      'Khaz Algar',
      'Hallowfall',
      'Beledar',
      'Ansurek',
      'Gallywix',
      'Azj-Kahet',
      'Ringing Deeps',
      'Alleria',
      'Locus-Walker',
      'Nerub-ar',
      'Siren Isle',
      'Gallagio',
      'Kezan',
      'Galakrond',
      'Tyrhold',
      'Telogrus',
      'Priory',
      'Isle of Dorn',
      'Mereldar',
      'City of Threads'
    ],
    presets: [
      {
        key: 'dornogal',
        label: 'Dornogal (Khaz Algar 1x PvE)',
        badge: 'Retail 1x',
        name: 'Dornogal',
        tag: 'TWW 1x PvE',
        type: 'PvE',
        maxPlayers: 2500,
        maxPlayerLevel: 80,
        rateXpKill: 1,
        rateXpQuest: 1,
        rateXpExplore: 1,
        rateDropItems: 1,
        vmapEnableLOS: true,
        vmapEnableHeight: true,
        mmapEnablePathFinding: true,
        motd: 'Welcome to Dornogal! The War Within 11.1.0 (Build 60257) · Khaz Algar 1x PvE.',
        description:
          'The War Within (11.1.0 Build 60257 · master branch) PvE realm featuring Khaz Algar zones, Bountiful Delves, Warbands, and all 13 playable classes.'
      },
      {
        key: 'undermine',
        label: 'Undermine (Instant 80 Arena)',
        badge: 'Instant 80',
        name: 'Undermine',
        tag: 'Instant 80 Arena',
        type: 'Instant',
        maxPlayers: 2000,
        maxPlayerLevel: 80,
        rateXpKill: 1,
        rateXpQuest: 1,
        rateXpExplore: 1,
        rateDropItems: 2,
        vmapEnableLOS: true,
        vmapEnableHeight: true,
        mmapEnablePathFinding: true,
        motd: 'Welcome to Undermine! Instant 80 Tournament Realm (11.1.0 Build 60257) · Solo Shuffle & 3v3.',
        description:
          'Competitive The War Within (11.1.0 Build 60257) tournament realm with Dornogal starter gear vendors, Solo Shuffle queue, and Prized Gladiator mounts.'
      },
      {
        key: 'xalatath',
        label: "Xal'atath (Seasonal 3x PvP)",
        badge: 'Seasonal 3x',
        name: 'Xalatath',
        tag: 'Seasonal 3x PvP',
        type: 'PvP',
        maxPlayers: 3000,
        maxPlayerLevel: 80,
        rateXpKill: 3,
        rateXpQuest: 3,
        rateXpExplore: 3,
        rateDropItems: 2,
        vmapEnableLOS: true,
        vmapEnableHeight: true,
        mmapEnablePathFinding: true,
        motd: "Welcome to Xal'atath! The War Within 11.1.0 (Build 60257) · 3x XP & Liberation of Undermine.",
        description:
          'Accelerated 11.1.0 (Build 60257) Mythic+ and Liberation of Undermine raid realm with 3x XP rates, 2x loot drops, and WarMode world PvP.'
      }
    ]
  }
};

export interface RealmProvisionPayload {
  name: string;
  tag: string;
  type: 'PvE' | 'PvP' | 'RP' | 'Instant';
  port: number;
  rateXp: number;
  maxPlayers: number;
  description: string;
  version: string;
  config: RealmConfigSettings;
  sourceRealmCloneId?: number;
  isPtr?: boolean;
}

interface RealmProvisionModalProps {
  existingRealms: Realm[];
  onClose: () => void;
  onProvision: (payload: RealmProvisionPayload) => Promise<void>;
}

export const RealmProvisionModal: React.FC<RealmProvisionModalProps> = ({
  existingRealms,
  onClose,
  onProvision
}) => {
  const nextSuggestedPort =
    existingRealms.reduce((max, r) => Math.max(max, r.port), 8085) + 1;

  const [selectedTemplateId, setSelectedTemplateId] =
    useState<SupportedEngineTemplateId>('wotlk_classic_343');
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>(
    ENGINE_TEMPLATES.wotlk_classic_343.presets[0].key
  );

  const activeTemplate = ENGINE_TEMPLATES[selectedTemplateId];
  const initialPreset = activeTemplate.presets[0];

  // Pre-filled Core Realm Identity & Realmlist Fields
  const [name, setName] = useState<string>(initialPreset.name);
  const [tag, setTag] = useState<string>(initialPreset.tag);
  const [type, setType] = useState<'PvE' | 'PvP' | 'RP' | 'Instant'>(initialPreset.type);
  const [port, setPort] = useState<number>(nextSuggestedPort);
  const [maxPlayers, setMaxPlayers] = useState<number>(initialPreset.maxPlayers);
  const [description, setDescription] = useState<string>(initialPreset.description);

  // Pre-filled worldserver.conf Configuration Fields (automatically updated on template switch)
  const [bindIp, setBindIp] = useState<string>(activeTemplate.defaultBindIp);
  const [dataDir, setDataDir] = useState<string>(activeTemplate.dataDir);
  const [maxPlayerLevel, setMaxPlayerLevel] = useState<number>(initialPreset.maxPlayerLevel);
  const [rateXpKill, setRateXpKill] = useState<number>(initialPreset.rateXpKill);
  const [rateXpQuest, setRateXpQuest] = useState<number>(initialPreset.rateXpQuest);
  const [rateXpExplore, setRateXpExplore] = useState<number>(initialPreset.rateXpExplore);
  const [rateDropItems, setRateDropItems] = useState<number>(initialPreset.rateDropItems);
  const [vmapEnableLOS, setVmapEnableLOS] = useState<boolean>(initialPreset.vmapEnableLOS);
  const [vmapEnableHeight, setVmapEnableHeight] = useState<boolean>(initialPreset.vmapEnableHeight);
  const [mmapEnablePathFinding, setMmapEnablePathFinding] = useState<boolean>(
    initialPreset.mmapEnablePathFinding
  );
  const [motd, setMotd] = useState<string>(initialPreset.motd);

  // Dynamic Realm Cloning / Snapshot Forking State
  const [sourceCloneId, setSourceCloneId] = useState<number | null>(null);
  const [isPtr, setIsPtr] = useState<boolean>(false);

  // Preview Mode for Bottom Inspector
  const [previewTab, setPreviewTab] = useState<'bindings' | 'conf' | 'sql'>('bindings');
  const [autoFillBanner, setAutoFillBanner] = useState<string>(
    `Pre-filled configuration from ${activeTemplate.shortLabel} · ${initialPreset.label}`
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Apply an entire Engine Version Template + Preset in one atomic update
  const applyTemplateAndPreset = (
    templateId: SupportedEngineTemplateId,
    preset: TemplatePresetSpec
  ) => {
    setError(null);
    const tpl = ENGINE_TEMPLATES[templateId];
    setSelectedTemplateId(templateId);
    setSelectedPresetKey(preset.key);

    // Pick a conflict-free name if the default preset name is already taken
    const isPresetNameTaken = existingRealms.some(
      (r) => r.name.toLowerCase() === preset.name.toLowerCase()
    );
    let nextName = preset.name;
    if (isPresetNameTaken) {
      const unused = tpl.realmNamePool.find(
        (candidate) =>
          !existingRealms.some((r) => r.name.toLowerCase() === candidate.toLowerCase())
      );
      if (unused) nextName = unused;
    }

    setName(nextName);
    setTag(preset.tag);
    setType(preset.type);
    setMaxPlayers(preset.maxPlayers);
    setDescription(preset.description);

    // Update all version-scoped worldserver.conf fields
    setBindIp(tpl.defaultBindIp);
    setDataDir(tpl.dataDir);
    setMaxPlayerLevel(preset.maxPlayerLevel);
    setRateXpKill(preset.rateXpKill);
    setRateXpQuest(preset.rateXpQuest);
    setRateXpExplore(preset.rateXpExplore);
    setRateDropItems(preset.rateDropItems);
    setVmapEnableLOS(preset.vmapEnableLOS);
    setVmapEnableHeight(preset.vmapEnableHeight);
    setMmapEnablePathFinding(preset.mmapEnablePathFinding);
    setMotd(
      nextName !== preset.name
        ? preset.motd.replace(preset.name, nextName)
        : preset.motd
    );

    setAutoFillBanner(
      `Auto-filled 14 worldserver.conf & realmlist fields for ${tpl.shortLabel} (${preset.label})`
    );
  };

  const handleSelectEngineTemplate = (templateId: SupportedEngineTemplateId) => {
    const tpl = ENGINE_TEMPLATES[templateId];
    applyTemplateAndPreset(templateId, tpl.presets[0]);
  };

  const handleSelectPreset = (presetKey: string) => {
    const found = activeTemplate.presets.find((p) => p.key === presetKey);
    if (!found) return;
    applyTemplateAndPreset(selectedTemplateId, found);
  };

  const handleResetToTemplateDefaults = () => {
    const currentPreset =
      activeTemplate.presets.find((p) => p.key === selectedPresetKey) ||
      activeTemplate.presets[0];
    setPort(nextSuggestedPort);
    applyTemplateAndPreset(selectedTemplateId, currentPreset);
  };

  const availablePoolNames = activeTemplate.realmNamePool.filter(
    (candidate) =>
      !existingRealms.some((r) => r.name.toLowerCase() === candidate.toLowerCase())
  );

  const handleRandomizeRealmName = () => {
    setError(null);
    const candidates = availablePoolNames.filter(
      (candidate) => candidate.toLowerCase() !== name.trim().toLowerCase()
    );
    const pool = candidates.length > 0 ? candidates : activeTemplate.realmNamePool;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    const prevName = name.trim();
    setName(picked);
    if (prevName && motd.includes(prevName)) {
      setMotd(motd.replace(prevName, picked));
    } else {
      setMotd(
        `Welcome to ${picked}! (${rateXpKill}x XP ${type} Realm · ${activeTemplate.version})`
      );
    }
  };

  const handlePickLoreName = (picked: string) => {
    setError(null);
    const prevName = name.trim();
    setName(picked);
    if (prevName && motd.includes(prevName)) {
      setMotd(motd.replace(prevName, picked));
    } else {
      setMotd(
        `Welcome to ${picked}! (${rateXpKill}x XP ${type} Realm · ${activeTemplate.version})`
      );
    }
  };

  const handleUnifiedXpRateChange = (newRate: number) => {
    const clamped = Math.max(1, Math.min(100, newRate));
    setRateXpKill(clamped);
    setRateXpQuest(clamped);
    setRateXpExplore(clamped);
  };

  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'new_realm';
  const nextRealmId = existingRealms.reduce((max, r) => Math.max(max, r.id), 0) + 1;

  // Real-time Duplicate & Collision Checks across Name, TCP Port, and Isolated DB Schemas
  const RESERVED_SYSTEM_PORTS: Record<number, string> = {
    1119: 'BnetServer Auth',
    8081: 'BnetServer REST',
    3306: 'MariaDB Server',
    3000: 'Telemetry Web UI'
  };
  const duplicateRealmByName = existingRealms.find(
    (r) => r.name.toLowerCase() === name.trim().toLowerCase()
  );
  const duplicateRealmBySchema = existingRealms.find(
    (r) =>
      r.dbWorld.toLowerCase() === `world_${slug}` ||
      r.dbCharacters.toLowerCase() === `characters_${slug}`
  );
  const duplicateRealmByPort = existingRealms.find((r) => r.port === Number(port));
  const reservedPortService = RESERVED_SYSTEM_PORTS[Number(port)];

  const liveDuplicateIssue = duplicateRealmByName
    ? `Duplicate Realm Name: '${name.trim()}' is already registered in auth.realmlist (RealmID #${duplicateRealmByName.id}).`
    : duplicateRealmBySchema
    ? `Duplicate DB Schema: 'world_${slug}' collides with existing realm '${duplicateRealmBySchema.name}'.`
    : duplicateRealmByPort
    ? `Duplicate TCP Port: ${port} is already bound to realm '${duplicateRealmByPort.name}'.`
    : reservedPortService
    ? `Reserved System Port: ${port} is reserved by ${reservedPortService}.`
    : null;

  const liveConfPreview = `[worldserver]
RealmID = ${nextRealmId}
BindIP = "${bindIp}"
WorldServerPort = ${port}
DataDir = "${dataDir}"
MaxPlayerLevel = ${maxPlayerLevel}

LoginDatabaseInfo     = "127.0.0.1;3306;trinity;trinity;auth"
WorldDatabaseInfo     = "127.0.0.1;3306;trinity;trinity;world_${slug}"
CharacterDatabaseInfo = "127.0.0.1;3306;trinity;trinity;characters_${slug}"
HotfixDatabaseInfo    = "127.0.0.1;3306;trinity;trinity;hotfixes_${slug}"

vmap.enableLOS = ${vmapEnableLOS ? 1 : 0}
vmap.enableHeight = ${vmapEnableHeight ? 1 : 0}
mmap.enablePathFinding = ${mmapEnablePathFinding ? 1 : 0}

Rate.XP.Kill    = ${rateXpKill}
Rate.XP.Quest   = ${rateXpQuest}
Rate.XP.Explore = ${rateXpExplore}
Rate.Drop.Item.Referenced = ${rateDropItems}
Motd = "${motd}"`;

  const liveSqlPreview = `-- Central Auth Realmlist Registration (${activeTemplate.version})
USE \`auth\`;
REPLACE INTO \`realmlist\` (\`id\`, \`name\`, \`address\`, \`port\`, \`icon\`, \`population\`, \`gamebuild\`)
VALUES (${nextRealmId}, '${name.trim().replace(/'/g, "''")}', '127.0.0.1', ${port}, ${
    type === 'PvP' || type === 'Instant' ? 1 : type === 'RP' ? 6 : 0
  }, 0.0, ${activeTemplate.gamebuild});

-- Isolated Version-Scoped Realm Schemas (${activeTemplate.tdbRelease})
CREATE DATABASE IF NOT EXISTS \`world_${slug}\` DEFAULT CHARACTER SET utf8mb4;
CREATE DATABASE IF NOT EXISTS \`characters_${slug}\` DEFAULT CHARACTER SET utf8mb4;
CREATE DATABASE IF NOT EXISTS \`hotfixes_${slug}\` DEFAULT CHARACTER SET utf8mb4;`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Realm name is required.');
      return;
    }
    if (!dataDir.trim()) {
      setError('Version-scoped DataDir path is required.');
      return;
    }
    if (liveDuplicateIssue) {
      setError(liveDuplicateIssue);
      return;
    }

    setSubmitting(true);
    try {
      await onProvision({
        name: name.trim(),
        tag: tag.trim(),
        type,
        port: Number(port),
        rateXp: Number(rateXpKill),
        maxPlayers: Number(maxPlayers),
        description: description.trim(),
        version: activeTemplate.version,
        sourceRealmCloneId: sourceCloneId || undefined,
        isPtr,
        config: {
          bindIp: bindIp.trim() || '0.0.0.0',
          worldServerPort: Number(port),
          dataDir: dataDir.trim(),
          maxPlayerLevel: Number(maxPlayerLevel) || 80,
          rateXpKill: Number(rateXpKill) || 1,
          rateXpQuest: Number(rateXpQuest) || 1,
          rateXpExplore: Number(rateXpExplore) || 1,
          rateDropItems: Number(rateDropItems) || 1,
          vmapEnableLOS,
          vmapEnableHeight,
          mmapEnablePathFinding,
          motd: motd.trim()
        }
      });
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to provision realm.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-tight">
                Provision New Isolated Realm Instance
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-amber-400/15 text-amber-300 border border-amber-400/30 rounded whitespace-nowrap">
                RealmID #{nextRealmId}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Choose a Game Version Template (<span className="font-mono text-amber-300">Classic 3.4.3</span> vs. <span className="font-mono text-amber-300">11.1.0 TWW</span>) to auto-populate version-scoped <span className="font-mono text-emerald-400">worldserver.conf</span> and database fields.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto flex-1 divide-y divide-slate-800">
          {/* STEP 1: TEMPLATE SELECTION STEP */}
          <div className="p-5 bg-slate-950/75 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-amber-400 text-slate-950 rounded">
                  Step 1
                </span>
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  <span>Template Selection — Game Version & Archetype</span>
                </span>
              </div>
              <button
                type="button"
                onClick={handleResetToTemplateDefaults}
                className="px-2.5 py-1 text-[11px] font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-md transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
                title="Reset all configuration fields below to the active template defaults"
              >
                <RotateCcw className="w-3 h-3 text-amber-400" />
                <span>Reset Fields to Template</span>
              </button>
            </div>

            {/* Game Version Selection Cards (Classic 3.4.3 vs 11.1.0 TWW) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(Object.values(ENGINE_TEMPLATES) as EngineTemplateSpec[]).map((tpl) => {
                const isSelected = tpl.id === selectedTemplateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectEngineTemplate(tpl.id)}
                    className={`text-left p-3.5 rounded-xl border transition-all relative ${
                      isSelected
                        ? 'bg-amber-400/10 border-amber-400/60 shadow-md ring-1 ring-amber-400/30'
                        : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white flex items-center gap-1.5">
                        {isSelected && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                        <span>{tpl.expansionTitle}</span>
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded border whitespace-nowrap shrink-0 tabular-nums ${
                          isSelected
                            ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        {tpl.version}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1 text-[11px] font-mono">
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Branch / TDB:</span>
                        <span className="text-slate-200">
                          {tpl.branch} ({tpl.tdbRelease})
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Scoped DataDir:</span>
                        <span className="text-emerald-400 font-semibold">{tpl.dataDir}</span>
                      </div>
                      <div className="flex items-center justify-between text-slate-400">
                        <span>Asset Pipeline:</span>
                        <span className="text-slate-300">{tpl.assetPipeline}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Sub-Template Archetype Cards for Selected Game Version */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-300">
                  Select {activeTemplate.shortLabel} Configuration Preset:
                </span>
                <span className="text-[11px] font-mono text-amber-300/90 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>{autoFillBanner}</span>
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeTemplate.presets.map((preset) => {
                  const isPresetActive = selectedPresetKey === preset.key;
                  return (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => handleSelectPreset(preset.key)}
                      className={`p-2.5 rounded-lg border text-left transition-all ${
                        isPresetActive
                          ? 'bg-slate-800/90 border-amber-400/50 text-white'
                          : 'bg-slate-900/60 border-slate-800/90 text-slate-300 hover:bg-slate-800/50 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-bold text-white truncate">
                          {preset.name}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-mono rounded whitespace-nowrap shrink-0 ${
                            isPresetActive
                              ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {preset.badge}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-slate-400 flex items-center justify-between font-mono tabular-nums">
                        <span>{preset.type}</span>
                        <span>
                          {preset.rateXpKill}x XP · {preset.rateDropItems}x Drop
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* STEP 2: PRE-FILLED CONFIGURATION FIELDS */}
          <form id="provision-realm-form" onSubmit={handleSubmit} className="p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider bg-emerald-400 text-slate-950 rounded">
                  Step 2
                </span>
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-emerald-400" />
                  <span>
                    Pre-Filled Configuration Fields ({activeTemplate.version} · Build{' '}
                    {activeTemplate.gamebuild})
                  </span>
                </span>
              </div>
              <span
                className={`px-2.5 py-0.5 text-[11px] font-mono rounded border flex items-center gap-1.5 ${
                  liveDuplicateIssue
                    ? 'bg-red-500/10 text-red-400 border-red-500/30'
                    : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                }`}
              >
                {liveDuplicateIssue ? (
                  <>
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{liveDuplicateIssue}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3 h-3 shrink-0" />
                    <span>0 Duplicates (Name, Port :{port} & 3 DB Schemas Unique)</span>
                  </>
                )}
              </span>
            </div>

            {/* Realm Snapshot Cloning & PTR Forking Control */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-semibold text-white">Dynamic Snapshot Cloning / PTR Forking</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 rounded">Optional</span>
                </div>
                {sourceCloneId && (
                  <button
                    type="button"
                    onClick={() => {
                      setSourceCloneId(null);
                      setIsPtr(false);
                    }}
                    className="text-[11px] text-slate-400 hover:text-white underline"
                  >
                    Clear Clone Source (Fresh Realm)
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">
                    Fork from Existing Realm Database:
                  </label>
                  <select
                    value={sourceCloneId || ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null;
                      setSourceCloneId(val);
                      if (val) {
                        const src = existingRealms.find((r) => r.id === val);
                        if (src) {
                          setName(`${src.name} PTR`);
                          setTag(`PTR Testbed (${src.rates})`);
                          setDescription(`Public Test Realm (PTR) snapshot forked from ${src.name} (${src.version}).`);
                          setIsPtr(true);
                          if (src.version.includes('3.4.3')) {
                            setSelectedTemplateId('wotlk_classic_343');
                          } else {
                            setSelectedTemplateId('tww_master_1110');
                          }
                        }
                      }
                    }}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-medium focus:outline-none focus:border-cyan-400"
                  >
                    <option value="">None (Provision Blank World & Schemas)</option>
                    {existingRealms.map((r) => (
                      <option key={r.id} value={r.id}>
                        Clone from {r.name} ({r.version} · {r.dbWorld})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300 select-none">
                    <input
                      type="checkbox"
                      checked={isPtr}
                      onChange={(e) => setIsPtr(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-0"
                    />
                    <span>Designate as Public Test Realm (PTR) with GM sandbox MOTD</span>
                  </label>
                </div>
              </div>
              {sourceCloneId && (
                <div className="text-[11px] text-cyan-300 bg-cyan-950/40 border border-cyan-800/40 p-2 rounded-lg">
                  Snapshot fork enabled: Player characters, guild structures, and custom creature/quest definitions from the source realm will be initialized into the new database schemas.
                </div>
              )}
            </div>

            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Section A: Realm Identity & Lore Name Randomizer */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-300">
                    Realm Name (auth.realmlist.name)
                  </label>
                  <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                    {availablePoolNames.length} {activeTemplate.shortLabel} names
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                    placeholder="e.g. Algalon or Dornogal"
                  />
                  <button
                    type="button"
                    onClick={handleRandomizeRealmName}
                    className="px-3 py-2 text-xs font-semibold text-amber-300 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    title="Pick a random unused lore realm name from the active expansion pool"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                    <span>Randomize</span>
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
                  {availablePoolNames.slice(0, 6).map((poolName) => {
                    const isCurrent = name.trim().toLowerCase() === poolName.toLowerCase();
                    return (
                      <button
                        key={poolName}
                        type="button"
                        onClick={() => handlePickLoreName(poolName)}
                        className={`px-2 py-0.5 text-[11px] font-mono rounded border transition-colors whitespace-nowrap shrink-0 ${
                          isCurrent
                            ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                            : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:border-slate-700'
                        }`}
                      >
                        {poolName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-300">
                    Classification Tag & Realm Ruleset
                  </label>
                  <span className="text-[11px] font-mono text-amber-300/80">
                    Auto-filled by template
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                    placeholder="e.g. Classic 1x PvE"
                  />
                  <select
                    value={type}
                    onChange={(e) =>
                      setType(e.target.value as 'PvE' | 'PvP' | 'RP' | 'Instant')
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value="PvE">PvE (Normal)</option>
                    <option value="PvP">PvP (Contested)</option>
                    <option value="RP">RP-PvE</option>
                    <option value="Instant">Instant 80 Tournament</option>
                  </select>
                </div>
                <div className="mt-2 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                  <span>Playable Classes:</span>
                  <span className="text-slate-300 truncate ml-2">
                    {activeTemplate.classesSupported}
                  </span>
                </div>
              </div>
            </div>

            {/* Section B: Pre-Filled Network & Version-Scoped DataDir Fields */}
            <div className="p-3.5 bg-slate-950/80 border border-slate-800/90 rounded-xl space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <FolderArchive className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Version-Scoped Asset Path & Network Bindings (worldserver.conf)</span>
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  {activeTemplate.clientSubdir} client ({activeTemplate.gamebuild})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-6">
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    DataDir (Version-Scoped Map/DBC Pool)
                  </label>
                  <input
                    type="text"
                    value={dataDir}
                    onChange={(e) => setDataDir(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs bg-slate-900 border border-emerald-500/30 rounded-lg text-emerald-300 font-mono focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    BindIP
                  </label>
                  <input
                    type="text"
                    value={bindIp}
                    onChange={(e) => setBindIp(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    WorldPort
                  </label>
                  <input
                    type="number"
                    value={port}
                    onChange={(e) => setPort(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    MaxLevel
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={maxPlayerLevel}
                    onChange={(e) => setMaxPlayerLevel(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            </div>

            {/* Section C: Pre-Filled Experience, Drop Rates & Player Cap */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Rate.XP.Kill
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={rateXpKill}
                  onChange={(e) => handleUnifiedXpRateChange(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Rate.XP.Quest
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={rateXpQuest}
                  onChange={(e) => setRateXpQuest(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Rate.XP.Explore
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={rateXpExplore}
                  onChange={(e) => setRateXpExplore(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Rate.Drop.Item
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={rateDropItems}
                  onChange={(e) => setRateDropItems(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] font-medium text-slate-300 mb-1">
                  Player Cap
                </label>
                <input
                  type="number"
                  min={100}
                  max={10000}
                  step={100}
                  value={maxPlayers}
                  onChange={(e) => setMaxPlayers(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            {/* Section D: Collision Flags (VMap / MMap) & MOTD */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Server Welcome Banner (Motd)
                </label>
                <input
                  type="text"
                  value={motd}
                  onChange={(e) => setMotd(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Collision & Pathfinding Engine Flags
                </label>
                <div className="grid grid-cols-3 gap-2 pt-0.5">
                  <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={vmapEnableLOS}
                      onChange={(e) => setVmapEnableLOS(e.target.checked)}
                      className="rounded border-slate-700 text-amber-400 focus:ring-0"
                    />
                    <span>vmap.LOS</span>
                  </label>
                  <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={vmapEnableHeight}
                      onChange={(e) => setVmapEnableHeight(e.target.checked)}
                      className="rounded border-slate-700 text-amber-400 focus:ring-0"
                    />
                    <span>vmap.Height</span>
                  </label>
                  <label className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={mmapEnablePathFinding}
                      onChange={(e) => setMmapEnablePathFinding(e.target.checked)}
                      className="rounded border-slate-700 text-amber-400 focus:ring-0"
                    />
                    <span>mmap.Path</span>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Realm Description & Ruleset Summary
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Live Multi-Tab Architecture & Config Inspector */}
            <div className="bg-slate-950 rounded-xl border border-slate-800 overflow-hidden">
              <div className="px-3.5 py-2 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('bindings')}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap ${
                      previewTab === 'bindings'
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Version-Scoped Bindings
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('conf')}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors flex items-center gap-1 whitespace-nowrap ${
                      previewTab === 'conf'
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <FileCode className="w-3 h-3" />
                    <span>worldserver.conf Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('sql')}
                    className={`px-2.5 py-1 text-[11px] font-medium rounded-md transition-colors flex items-center gap-1 whitespace-nowrap ${
                      previewTab === 'sql'
                        ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Database className="w-3 h-3" />
                    <span>auth.realmlist SQL</span>
                  </button>
                </div>
                <span className="font-mono text-[11px] text-amber-300 tabular-nums">
                  gamebuild = {activeTemplate.gamebuild}
                </span>
              </div>

              {previewTab === 'bindings' && (
                <div className="p-3.5 space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-slate-500" />
                      <span>CMake Build & Prefix:</span>
                    </span>
                    <span className="text-slate-300 truncate">
                      {activeTemplate.cmakeBuildDir} → ~/WoW-Server/Realms/{name.trim() || 'Realm'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <FolderArchive className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Version-Scoped DataDir:</span>
                    </span>
                    <span className="text-emerald-400 font-semibold">
                      {dataDir} ({activeTemplate.assetPipeline})
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-amber-300" />
                      <span>Isolated Realm Schemas:</span>
                    </span>
                    <span className="text-amber-300">
                      world_{slug} · characters_{slug} · hotfixes_{slug}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">Shared Auth Daemon:</span>
                    <span className="text-slate-300">{activeTemplate.authProtocol}</span>
                  </div>
                </div>
              )}

              {previewTab === 'conf' && (
                <pre className="p-3.5 text-[11px] font-mono text-emerald-300 overflow-x-auto leading-relaxed max-h-44">
                  {liveConfPreview}
                </pre>
              )}

              {previewTab === 'sql' && (
                <pre className="p-3.5 text-[11px] font-mono text-amber-300 overflow-x-auto leading-relaxed max-h-44">
                  {liveSqlPreview}
                </pre>
              )}
            </div>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] font-mono text-slate-400 truncate">
            Template: <span className="text-amber-300">{activeTemplate.shortLabel}</span> · DataDir:{' '}
            <span className="text-emerald-400">{dataDir}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="provision-realm-form"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-75 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? 'Provisioning...'
                  : `Provision ${activeTemplate.version} Realm`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
