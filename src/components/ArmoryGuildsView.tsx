import React, { useState, useMemo } from 'react';
import {
  PlayerCharacter,
  GuildInfo,
  Realm,
  EquippedItem,
  TalentTreeData
} from '../types/cluster';
import {
  enrichEquippedItem,
  getCharacterTitle,
  getCharacterRaidProgression,
  getCharacterArenaTeams,
  getCharacterReputations,
  getCharacterAchievements
} from '../data/armoryCatalog';
import { ArmoryItemEditorModal } from './ArmoryItemEditorModal';
import { WotlkTalentCalculator } from './WotlkTalentCalculator';
import {
  Shield,
  Sword,
  Search,
  Award,
  MapPin,
  Zap,
  Wrench,
  Trophy,
  Swords,
  GitBranch,
  Flame,
  CheckCircle2,
  Eye
} from 'lucide-react';

interface ArmoryGuildsViewProps {
  players: PlayerCharacter[];
  guilds: GuildInfo[];
  realms: Realm[];
  onUnstuckCharacter: (characterName: string) => Promise<void>;
  onEquipItem?: (
    guid: number,
    payload: {
      slotId: number;
      itemId: number;
      name: string;
      itemLevel: number;
      quality: EquippedItem['quality'];
      enchant?: string;
      gems?: string[];
      stats: string;
      subclass?: string;
      armorOrDps?: string;
      procEffect?: string;
    }
  ) => Promise<void>;
  onSwitchTalentSpec?: (guid: number, specIndex: number) => Promise<void>;
  onSaveTalents?: (
    guid: number,
    payload: {
      specIndex: number;
      specName: string;
      role: 'Tank' | 'Healer' | 'Melee DPS' | 'Ranged DPS';
      treeDistribution: string;
      trees: TalentTreeData[];
      majorGlyphs: string[];
      minorGlyphs: string[];
    }
  ) => Promise<void>;
}

type ArmoryProfileTab = 'paperdoll' | 'talents' | 'raids' | 'pvp' | 'achievements';

export const ArmoryGuildsView: React.FC<ArmoryGuildsViewProps> = ({
  players,
  guilds,
  realms,
  onUnstuckCharacter,
  onEquipItem,
  onSwitchTalentSpec,
  onSaveTalents
}) => {
  const [subView, setSubView] = useState<'armory' | 'guilds'>('armory');
  const [profileTab, setProfileTab] = useState<ArmoryProfileTab>('paperdoll');
  const [selectedGuid, setSelectedGuid] = useState<number>(players[0]?.guid || 101);
  const [selectedSpecIdx, setSelectedSpecIdx] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [realmFilter, setRealmFilter] = useState<number | 'all'>('all');
  const [factionFilter, setFactionFilter] = useState<'all' | 'Alliance' | 'Horde'>('all');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Paper-doll tooltip & GM Slot Editor states
  const [inspectedSlotId, setInspectedSlotId] = useState<number>(15); // Default inspect Main Hand weapon (e.g. Shadowmourne)
  const [editingSlotItem, setEditingSlotItem] = useState<EquippedItem | null>(null);

  // Guild state
  const [selectedGuildId, setSelectedGuildId] = useState<number>(guilds[0]?.id || 1);
  const [selectedBankTab, setSelectedBankTab] = useState<number>(1);

  const filteredPlayers = useMemo(() => {
    return [...players]
      .filter((p) => {
        if (realmFilter !== 'all' && p.realmId !== realmFilter) return false;
        if (factionFilter !== 'all' && p.faction !== factionFilter) return false;
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchName = p.name.toLowerCase().includes(q);
          const matchClass = p.class.toLowerCase().includes(q);
          const matchGuild = (p.guild || '').toLowerCase().includes(q);
          if (!matchName && !matchClass && !matchGuild) return false;
        }
        return true;
      })
      .sort((a, b) => b.gearScore - a.gearScore);
  }, [players, realmFilter, factionFilter, searchQuery]);

  const activePlayer =
    players.find((p) => p.guid === selectedGuid) || filteredPlayers[0] || players[0];

  const enrichedEquipment = useMemo(() => {
    if (!activePlayer) return [];
    return activePlayer.equipment.map((item) =>
      enrichEquippedItem(item, activePlayer.equipment)
    );
  }, [activePlayer]);

  // Split 19 slots into Official Battle.net Left Column (Slots 1-8 + Weapons 15,16,17) and Right Column (Slots 9-14 + Tabard/Shirt 18,19)
  const leftColumnSlots = useMemo(
    () =>
      enrichedEquipment.filter((e) =>
        [1, 2, 3, 4, 5, 6, 15, 16, 17].includes(e.slotId)
      ),
    [enrichedEquipment]
  );

  const rightColumnSlots = useMemo(
    () =>
      enrichedEquipment.filter((e) =>
        [7, 8, 9, 10, 11, 12, 13, 14, 18, 19].includes(e.slotId)
      ),
    [enrichedEquipment]
  );

  const inspectedItem = useMemo(
    () =>
      enrichedEquipment.find((e) => e.slotId === inspectedSlotId) ||
      enrichedEquipment.find((e) => e.slotId === 15) ||
      enrichedEquipment[0],
    [enrichedEquipment, inspectedSlotId]
  );

  const activeGuild = guilds.find((g) => g.id === selectedGuildId) || guilds[0];

  const guildMembers = useMemo(() => {
    if (!activeGuild) return [];
    return players.filter(
      (p) => (p.guild || '').toLowerCase() === activeGuild.name.toLowerCase()
    );
  }, [players, activeGuild]);

  const raidProgression = useMemo(
    () => (activePlayer ? getCharacterRaidProgression(activePlayer) : []),
    [activePlayer]
  );

  const arenaTeams = useMemo(
    () => (activePlayer ? getCharacterArenaTeams(activePlayer) : []),
    [activePlayer]
  );

  const reputations = useMemo(
    () => (activePlayer ? getCharacterReputations(activePlayer) : []),
    [activePlayer]
  );

  const achievements = useMemo(
    () => (activePlayer ? getCharacterAchievements(activePlayer) : []),
    [activePlayer]
  );

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'Legendary':
        return 'text-orange-400 font-bold';
      case 'Epic':
        return 'text-purple-400 font-semibold';
      case 'Rare':
        return 'text-blue-400 font-medium';
      case 'Heirloom':
        return 'text-amber-300 font-semibold';
      default:
        return 'text-emerald-400';
    }
  };

  const getQualityBorder = (quality: string) => {
    switch (quality) {
      case 'Legendary':
        return 'border-orange-500/60 bg-orange-950/15';
      case 'Epic':
        return 'border-purple-500/50 bg-purple-950/15';
      case 'Rare':
        return 'border-blue-500/50 bg-blue-950/15';
      case 'Heirloom':
        return 'border-amber-400/50 bg-amber-950/15';
      default:
        return 'border-slate-800 bg-slate-950/80';
    }
  };

  const getClassColor = (className: string) => {
    switch (className) {
      case 'Warrior':
        return 'text-amber-500';
      case 'Paladin':
        return 'text-pink-400';
      case 'Hunter':
        return 'text-lime-400';
      case 'Rogue':
        return 'text-yellow-300';
      case 'Priest':
        return 'text-slate-100';
      case 'Death Knight':
        return 'text-red-400';
      case 'Shaman':
        return 'text-blue-400';
      case 'Mage':
        return 'text-cyan-400';
      case 'Warlock':
        return 'text-purple-400';
      case 'Druid':
        return 'text-orange-400';
      case 'Demon Hunter':
        return 'text-fuchsia-400';
      case 'Evoker':
        return 'text-teal-400';
      case 'Monk':
        return 'text-emerald-300';
      default:
        return 'text-slate-200';
    }
  };

  const handleUnstuck = async (name: string) => {
    await onUnstuckCharacter(name);
    setActionNotice(
      `Character '${name}' teleported to faction homebind and cleared of combat/taxi states.`
    );
  };

  const handleSelectSpec = async (idx: number) => {
    setSelectedSpecIdx(idx);
    if (activePlayer && onSwitchTalentSpec) {
      await onSwitchTalentSpec(activePlayer.guid, idx);
      const specName = activePlayer.talents[idx]?.name || 'Secondary';
      setActionNotice(
        `Activated Dual-Talent Specialization '${specName}' for ${activePlayer.name}.`
      );
    }
  };

  const handleSaveSlot = async (
    guid: number,
    payload: {
      slotId: number;
      itemId: number;
      name: string;
      itemLevel: number;
      quality: EquippedItem['quality'];
      enchant?: string;
      gems?: string[];
      stats: string;
      subclass?: string;
      armorOrDps?: string;
      procEffect?: string;
    }
  ) => {
    if (!onEquipItem) return;
    await onEquipItem(guid, payload);
    setInspectedSlotId(payload.slotId);
    setActionNotice(
      `Equipped [${payload.name}] (iLvl ${payload.itemLevel}) into Slot #${payload.slotId} on ${activePlayer.name}. GearScore and attributes recalculated.`
    );
  };

  const renderSlotCard = (item: EquippedItem) => {
    const isInspected = inspectedItem?.slotId === item.slotId;
    return (
      <div
        key={item.slotId}
        onMouseEnter={() => setInspectedSlotId(item.slotId)}
        onClick={() => setInspectedSlotId(item.slotId)}
        className={`p-3 rounded-lg border transition-colors cursor-pointer ${
          isInspected
            ? 'bg-slate-800/95 border-amber-400/70'
            : 'bg-slate-950/75 border-slate-800/90 hover:bg-slate-800/50 hover:border-slate-700'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
              <span>{String(item.slotId).padStart(2, '0')}</span>
              <span>·</span>
              <span className="uppercase">{item.slotName}</span>
              {item.itemId > 0 && (
                <>
                  <span>·</span>
                  <span className="text-slate-500">#{item.itemId}</span>
                </>
              )}
            </div>
            <div className={`text-xs mt-0.5 truncate ${getQualityColor(item.quality)}`}>
              {item.name}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {item.itemLevel > 0 && (
              <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                {item.itemLevel}
              </span>
            )}
            {onEquipItem && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setEditingSlotItem(item);
                }}
                title={`GM Edit / Equip ${item.slotName}`}
                className="p-1 text-slate-400 hover:text-amber-300 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 rounded transition-colors"
              >
                <Wrench className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        <div className="text-[11px] font-mono text-slate-300 mt-1 truncate">
          {item.stats}
        </div>

        {(item.enchant || (item.gems && item.gems.length > 0)) && (
          <div className="mt-1.5 pt-1.5 border-t border-slate-800/70 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono">
            {item.enchant ? (
              <span className="text-emerald-400 truncate max-w-[190px]">
                {item.enchant}
              </span>
            ) : (
              <span className="text-slate-600">No Enchant</span>
            )}
            {item.gems && item.gems.length > 0 && (
              <span className="text-amber-200 shrink-0">
                {item.gems.length} {item.gems.length === 1 ? 'Gem' : 'Gems'}
              </span>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Armory Header & Mode Switcher */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Multi-Version Character Armory &amp; Guild Vault (3.4.3 Classic &amp; 11.1.0 The War Within)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Official Battle.net-inspired 19-slot Paper Doll, Hover Item Tooltips, 13-Class 3-Tree Talent Calculator, Raid Progression Matrix, PvP Arena Ladder, and Live GM Item Spawner.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
          <button
            onClick={() => setSubView('armory')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              subView === 'armory'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sword className="w-3.5 h-3.5" />
            <span>Character Armory ({players.length})</span>
          </button>
          <button
            onClick={() => setSubView('guilds')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              subView === 'guilds'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Guilds & Bank Vaults ({guilds.length})</span>
          </button>
        </div>
      </div>

      {actionNotice && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-xs text-emerald-400 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionNotice(null)}
            className="text-emerald-300 hover:text-white font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* SUBVIEW 1: OFFICIAL WOW CHARACTER ARMORY */}
      {subView === 'armory' && activePlayer && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 3 Columns: Character Directory & Leaderboard Roster */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
              <span>Realm Character Ladder</span>
              <span className="font-mono text-[11px] text-amber-400">Sorted by GS</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search character, class, guild..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs">
              <select
                value={realmFilter}
                onChange={(e) =>
                  setRealmFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="flex-1 px-2 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:border-amber-400"
              >
                <option value="all">All Realms</option>
                {realms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.version})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-0.5 p-0.5 bg-slate-950 rounded-lg border border-slate-800">
                {(['all', 'Alliance', 'Horde'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFactionFilter(f)}
                    className={`px-2 py-1 rounded text-[11px] font-medium capitalize ${
                      factionFilter === f
                        ? 'bg-slate-800 text-white font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {f === 'all' ? 'All' : f.slice(0, 4)}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-800/60 max-h-[680px] overflow-y-auto">
              {filteredPlayers.map((p, rankIdx) => {
                const isSelected = p.guid === activePlayer.guid;
                return (
                  <button
                    key={p.guid}
                    onClick={() => {
                      setSelectedGuid(p.guid);
                      const activeIdx = p.talents.findIndex((t) => t.active);
                      setSelectedSpecIdx(activeIdx >= 0 ? activeIdx : 0);
                    }}
                    className={`w-full text-left p-2.5 transition-colors flex items-center justify-between rounded-lg ${
                      isSelected ? 'bg-slate-800/95' : 'hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          #{rankIdx + 1}
                        </span>
                        <span className={`text-xs font-bold truncate ${getClassColor(p.class)}`}>
                          {p.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5">
                        Lv {p.level} {p.race} {p.class} · {p.realmName}
                      </div>
                    </div>

                    <div className="text-right font-mono text-xs shrink-0">
                      <div className="text-amber-300 font-bold tabular-nums">
                        {p.gearScore} GS
                      </div>
                      <div className="text-[10px] text-slate-400 tabular-nums">
                        iLvl {p.avgItemLevel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 9 Columns: Character Hero Header + 5 Official WoW Armory Inspection Sub-Tabs */}
          <div className="lg:col-span-9 space-y-6">
            {/* Official Battle.net Character Profile Banner */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-amber-300/90 tracking-wide">
                    {getCharacterTitle(activePlayer)}
                  </div>
                  <div className="flex flex-wrap items-baseline gap-3 mt-0.5">
                    <h3
                      className={`text-2xl sm:text-3xl font-bold tracking-tight ${getClassColor(
                        activePlayer.class
                      )}`}
                    >
                      {activePlayer.name}
                    </h3>
                    {activePlayer.guild && (
                      <span className="text-sm font-semibold text-slate-200">
                        &lt;{activePlayer.guild}&gt;
                      </span>
                    )}
                    <span className="text-xs text-slate-400 font-mono">
                      GUID #{activePlayer.guid} · {activePlayer.realmName} (
                      {realms.find((r) => r.id === activePlayer.realmId)?.version || '11.1.0 (60257)'}
                      )
                    </span>
                  </div>

                  <div className="text-xs text-slate-300 mt-1.5 flex flex-wrap items-center gap-2">
                    <span>
                      Level {activePlayer.level} {activePlayer.race} {activePlayer.class}
                    </span>
                    <span>·</span>
                    <span
                      className={
                        activePlayer.faction === 'Alliance'
                          ? 'text-blue-400 font-semibold'
                          : 'text-red-400 font-semibold'
                      }
                    >
                      {activePlayer.faction}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <MapPin className="w-3.5 h-3.5" />
                      {activePlayer.zone}
                    </span>
                    <span>·</span>
                    <span className="font-mono text-slate-400">
                      {activePlayer.professions
                        .map((pr) => `${pr.name} (${pr.skill}/${pr.maxSkill})`)
                        .join(' · ')}
                    </span>
                  </div>
                </div>

                {/* Right Quick Actions & High-Level Telemetry */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-3.5 py-2 bg-slate-950 rounded-lg border border-slate-800 text-right font-mono">
                    <div className="text-sm font-bold text-amber-300 tabular-nums">
                      {activePlayer.gearScore} GS · iLvl {activePlayer.avgItemLevel}
                    </div>
                    <div className="text-[11px] text-slate-400 tabular-nums">
                      {activePlayer.achievementPoints.toLocaleString()} Achv Pts ·{' '}
                      {activePlayer.honorableKills.toLocaleString()} HKs
                    </div>
                  </div>

                  <button
                    onClick={() => handleUnstuck(activePlayer.name)}
                    className="px-3 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Reset Homebind (Unstuck)
                  </button>
                </div>
              </div>

              {/* Official WoW Armory 5 Sub-Navigation Tabs */}
              <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800">
                  {(
                    [
                      { id: 'paperdoll', label: 'Character Sheet & Gear (19)', icon: Sword },
                      { id: 'talents', label: 'Talents & Glyphs (13 Classes)', icon: GitBranch },
                      { id: 'raids', label: 'Raid Progression (11.1.0)', icon: Flame },
                      { id: 'pvp', label: 'Arena & PvP Standings', icon: Swords },
                      { id: 'achievements', label: 'Achievements & Renown', icon: Trophy }
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    const isActive = profileTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setProfileTab(tab.id)}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-amber-400 text-slate-950 shadow-sm'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Dual-Talent Specialization Toggle */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-slate-400 font-medium">Spec:</span>
                  {activePlayer.talents.map((spec, idx) => (
                    <button
                      key={spec.name}
                      type="button"
                      onClick={() => handleSelectSpec(idx)}
                      className={`px-2.5 py-1 rounded-md font-mono text-xs border transition-colors whitespace-nowrap shrink-0 ${
                        selectedSpecIdx === idx
                          ? 'bg-slate-800 border-amber-400/60 text-amber-300 font-semibold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {spec.name} ({spec.treeDistribution})
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* ================================================================= */}
            {/* TAB 1: BATTLE.NET TWO-COLUMN PAPER DOLL & AUTHENTIC ITEM TOOLTIP  */}
            {/* ================================================================= */}
            {profileTab === 'paperdoll' && (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* Left Paper-Doll Column (9 Slots: Head -> Wrist + Weapons) */}
                <div className="xl:col-span-4 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
                    Upper Armor & Weapon Slots
                  </div>
                  {leftColumnSlots.map((slot) => renderSlotCard(slot))}
                </div>

                {/* Center Showcase Column: Authentic WoW Item Tooltip + Character Combat Stats */}
                <div className="xl:col-span-4 space-y-5">
                  {/* Authentic World of Warcraft Hover/Pinned Item Tooltip Box */}
                  {inspectedItem && (
                    <div
                      className={`p-4 rounded-xl border-2 shadow-xl space-y-2.5 ${getQualityBorder(
                        inspectedItem.quality
                      )}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className={`text-sm leading-snug ${getQualityColor(inspectedItem.quality)}`}>
                            {inspectedItem.name}
                          </div>
                          <div className="text-xs font-mono text-amber-300 mt-0.5 tabular-nums">
                            Item Level {inspectedItem.itemLevel}
                          </div>
                        </div>

                        {onEquipItem && (
                          <button
                            type="button"
                            onClick={() => setEditingSlotItem(inspectedItem)}
                            className="px-2.5 py-1 text-[11px] font-semibold bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-md transition-colors flex items-center gap-1 whitespace-nowrap shrink-0"
                          >
                            <Wrench className="w-3 h-3" />
                            <span>Edit / Equip (GM)</span>
                          </button>
                        )}
                      </div>

                      <div className="text-xs text-slate-300 space-y-0.5 font-sans">
                        <div>{inspectedItem.bindType || 'Binds when picked up'}</div>
                        <div className="flex items-center justify-between text-slate-200">
                          <span>{inspectedItem.slotName}</span>
                          <span className="text-slate-400">{inspectedItem.subclass}</span>
                        </div>
                        {inspectedItem.armorOrDps && (
                          <div className="font-mono text-white font-semibold pt-0.5">
                            {inspectedItem.armorOrDps}
                          </div>
                        )}
                      </div>

                      {/* Primary & Secondary Stats */}
                      <div className="pt-2 border-t border-slate-800/80 text-xs font-mono text-slate-100 space-y-1">
                        {inspectedItem.stats.split('·').map((st, idx) => (
                          <div key={idx} className="text-slate-200">
                            {st.trim()}
                          </div>
                        ))}
                      </div>

                      {/* Permanent Enchant */}
                      {inspectedItem.enchant && (
                        <div className="text-xs font-mono text-emerald-400">
                          Enchanted: {inspectedItem.enchant}
                        </div>
                      )}

                      {/* Socketed Gems & Socket Bonus */}
                      {inspectedItem.gems && inspectedItem.gems.length > 0 && (
                        <div className="pt-1.5 border-t border-slate-800/80 space-y-1 text-xs font-mono">
                          {inspectedItem.gems.map((gem, idx) => (
                            <div key={idx} className="text-amber-200 flex items-center gap-1.5">
                              <span className="text-amber-400">◆</span>
                              <span>Socket {idx + 1}: {gem}</span>
                            </div>
                          ))}
                          {inspectedItem.socketBonus && (
                            <div className="text-emerald-400 text-[11px]">
                              Socket Bonus: {inspectedItem.socketBonus}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Green Equip / Use Proc Text */}
                      {inspectedItem.procEffect && (
                        <div className="pt-1.5 border-t border-slate-800/80 text-xs text-emerald-400 leading-relaxed">
                          {inspectedItem.procEffect}
                        </div>
                      )}

                      {/* Tier 10.5 Set Bonus Breakdown */}
                      {inspectedItem.setName && inspectedItem.setBonuses && (
                        <div className="pt-2 border-t border-slate-800/80 space-y-1 text-xs">
                          <div className="font-semibold text-amber-300">
                            {inspectedItem.setName}
                          </div>
                          {inspectedItem.setBonuses.map((sb) => (
                            <div
                              key={sb.pieces}
                              className={
                                sb.active ? 'text-emerald-400' : 'text-slate-500'
                              }
                            >
                              ({sb.pieces}) Set: {sb.description}
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span>Requires Level 80</span>
                        <span>Entry #{inspectedItem.itemId}</span>
                      </div>
                    </div>
                  )}

                  {/* Character Combat Attribute Sheet (Base, Offense, Defense) */}
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                        Character Combat Attributes
                      </h4>
                      <span className="text-[11px] font-mono text-slate-400">
                        Level 80 Base + Gear
                      </span>
                    </div>

                    {/* Vitals Pool */}
                    <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                      <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                        <div className="text-[10px] font-sans text-slate-400">Maximum Health</div>
                        <div className="text-sm font-bold text-emerald-400 tabular-nums">
                          {activePlayer.stats.health.toLocaleString()} HP
                        </div>
                      </div>
                      <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800">
                        <div className="text-[10px] font-sans text-slate-400">
                          {activePlayer.stats.resourceName} Pool
                        </div>
                        <div className="text-sm font-bold text-cyan-400 tabular-nums">
                          {activePlayer.stats.manaOrResource.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {/* Detailed Stat Rows */}
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                        <span className="font-sans text-slate-400">
                          Primary ({activePlayer.stats.primaryStatLabel})
                        </span>
                        <span className="text-white font-semibold tabular-nums">
                          {activePlayer.stats.primaryStatValue.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                        <span className="font-sans text-slate-400">Stamina</span>
                        <span className="text-white font-semibold tabular-nums">
                          {activePlayer.stats.stamina.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                        <span className="font-sans text-slate-400">
                          Attack / Spell Power
                        </span>
                        <span className="text-amber-300 font-semibold tabular-nums">
                          {(activePlayer.stats.primaryStatValue * 2 + 640).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                        <span className="font-sans text-slate-400">Critical Strike Chance</span>
                        <span className="text-emerald-400 font-semibold tabular-nums">
                          {activePlayer.stats.critPct}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1 border-b border-slate-800/60">
                        <span className="font-sans text-slate-400">Haste Rating</span>
                        <span className="text-cyan-300 font-semibold tabular-nums">
                          {activePlayer.stats.hastePct}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between py-1">
                        <span className="font-sans text-slate-400">Hit Chance (Cap Verified)</span>
                        <span className="text-slate-200 font-semibold tabular-nums">
                          {activePlayer.stats.hitPct}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Paper-Doll Column (10 Slots: Hands -> Trinket 2 + Tabard/Shirt) */}
                <div className="xl:col-span-4 space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 px-1">
                    Lower Armor, Rings, Trinkets & Emblem
                  </div>
                  {rightColumnSlots.map((slot) => renderSlotCard(slot))}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 2: INTERACTIVE 3-TREE WOTLK TALENT CALCULATOR (ALL 10 CLASSES)*/}
            {/* ================================================================= */}
            {profileTab === 'talents' && (
              <WotlkTalentCalculator
                player={activePlayer}
                selectedSpecIdx={selectedSpecIdx}
                onSelectSpec={handleSelectSpec}
                onSaveTalents={async (guid, payload) => {
                  if (onSaveTalents) {
                    await onSaveTalents(guid, payload);
                  } else {
                    await fetch(`/api/armory/characters/${guid}/talents`, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload)
                    });
                  }
                  setActionNotice(
                    `Saved 3-tree talent allocation '${payload.specName} (${payload.treeDistribution})' and glyphs to ${activePlayer.name} (logged to worldserver.log).`
                  );
                }}
              />
            )}

            {/* ================================================================= */}
            {/* TAB 3: WOTLK RAID PROGRESSION MATRIX (10N / 10H / 25N / 25H)      */}
            {/* ================================================================= */}
            {profileTab === 'raids' && (
              <div className="space-y-4">
                {raidProgression.map((raid) => (
                  <div
                    key={raid.id}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                      <div>
                        <h4 className="text-base font-bold text-white">{raid.raidName}</h4>
                        <div className="text-xs text-slate-400 font-mono">
                          Level {raid.zoneLevel} Raid · {raid.tierLabel}
                        </div>
                      </div>
                      <span className="text-xs font-mono text-emerald-400 font-semibold">
                        Heroic Lockout Verified
                      </span>
                    </div>

                    {/* 10/25 Normal & Heroic Progress Bars */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {raid.modes.map((m) => {
                        const pct = Math.round((m.cleared / m.total) * 100);
                        return (
                          <div
                            key={m.mode}
                            className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-200">{m.mode}</span>
                              <span className="font-mono text-amber-300 font-bold tabular-nums">
                                {m.cleared}/{m.total}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-emerald-400 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Boss Kill Counter Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-1">
                      {raid.bosses.map((boss) => (
                        <div
                          key={boss.name}
                          className="p-2.5 bg-slate-950/70 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs"
                        >
                          <div className="truncate pr-2">
                            <div className="font-medium text-slate-200 truncate">
                              {boss.name}
                            </div>
                            <div className="text-[10px] text-emerald-400 font-mono">
                              {boss.heroicCleared ? '25H Defeated' : '25N Defeated'}
                            </div>
                          </div>
                          <div className="font-mono text-xs font-bold text-white tabular-nums shrink-0">
                            {boss.kills}x
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 4: PVP ARENA TEAMS (2V2, 3V3, 5V5) & HONORABLE KILLS LEDGER   */}
            {/* ================================================================= */}
            {profileTab === 'pvp' && (
              <div className="space-y-6">
                {/* PvP Summary Banner */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
                  <div>
                    <div className="text-xs font-sans text-slate-400">
                      Lifetime Honorable Kills
                    </div>
                    <div className="text-lg font-bold text-amber-300 tabular-nums mt-0.5">
                      {activePlayer.honorableKills.toLocaleString()} HKs
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-sans text-slate-400">Arena Points</div>
                    <div className="text-lg font-bold text-purple-400 tabular-nums mt-0.5">
                      {activePlayer.arenaPoints.toLocaleString()} AP
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-sans text-slate-400">
                      Highest Personal Rating
                    </div>
                    <div className="text-lg font-bold text-emerald-400 tabular-nums mt-0.5">
                      {Math.max(...arenaTeams.map((t) => t.personalRating))} (3v3)
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-sans text-slate-400">TWW Season 2 Title</div>
                    <div className="text-sm font-bold text-white font-sans mt-1">
                      Prized Gladiator (11.1.0)
                    </div>
                  </div>
                </div>

                {/* 2v2, 3v3, 5v5 Arena Team Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {arenaTeams.map((team) => {
                    const losses = Math.max(0, team.seasonGames - team.seasonWins);
                    const winPct =
                      team.seasonGames > 0
                        ? Math.round((team.seasonWins / team.seasonGames) * 100)
                        : 0;
                    return (
                      <div
                        key={team.bracket}
                        className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
                      >
                        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
                          <div>
                            <span className="text-xs font-mono uppercase text-amber-400 font-bold">
                              {team.bracket} Arena Team · Rank #{team.rank}
                            </span>
                            <h4 className="text-base font-bold text-white mt-0.5">
                              &lt;{team.teamName}&gt;
                            </h4>
                            <div className="text-xs text-slate-400 mt-0.5">
                              {team.compSummary}
                            </div>
                          </div>
                          <div className="text-right font-mono">
                            <div className="text-xl font-bold text-amber-300 tabular-nums">
                              {team.teamRating}
                            </div>
                            <div className="text-[10px] text-slate-400">Team Rating</div>
                          </div>
                        </div>

                        <div className="space-y-2 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span className="font-sans text-slate-400">Personal Rating</span>
                            <span className="text-white font-bold tabular-nums">
                              {team.personalRating}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-sans text-slate-400">Season Record</span>
                            <span className="tabular-nums">
                              <span className="text-emerald-400 font-semibold">
                                {team.seasonWins}W
                              </span>{' '}
                              -{' '}
                              <span className="text-red-400 font-semibold">{losses}L</span> (
                              {winPct}%)
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-sans text-slate-400">Weekly Games Played</span>
                            <span className="text-slate-200 tabular-nums">
                              {team.weeklyGames} games (Flush Ready)
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================================================================= */}
            {/* TAB 5: ACHIEVEMENTS & NORTHREND FACTION REPUTATION BARS           */}
            {/* ================================================================= */}
            {profileTab === 'achievements' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left 6 Cols: Prestigious WotLK Achievements & Feats of Strength */}
                <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white">
                      Earned Achievements & Feats of Strength
                    </h4>
                    <span className="font-mono text-xs text-amber-300 font-bold tabular-nums">
                      {activePlayer.achievementPoints.toLocaleString()} Points
                    </span>
                  </div>

                  <div className="space-y-3">
                    {achievements.map((ach) => (
                      <div
                        key={ach.id}
                        className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-xs font-bold text-amber-300">
                              {ach.title}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {ach.category} · Earned {ach.dateEarned}
                            </div>
                          </div>
                          <span className="font-mono text-xs font-bold text-white tabular-nums shrink-0">
                            {ach.featOfStrength ? 'Feat of Strength' : `+${ach.points} pts`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {ach.description}
                        </p>
                        {ach.rewardTitle && (
                          <div className="text-[11px] font-mono text-emerald-400">
                            {ach.rewardTitle}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right 6 Cols: Northrend Faction Reputation Standings */}
                <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h4 className="text-sm font-bold text-white">
                      Khaz Algar Renown &amp; Faction Standings (11.1.0)
                    </h4>
                    <span className="font-mono text-xs text-emerald-400">
                      6 Exalted Standings
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    {reputations.map((rep) => {
                      const pct = Math.min(
                        100,
                        Math.round((rep.currentValue / rep.maxValue) * 100)
                      );
                      const barColor =
                        rep.standing === 'Exalted'
                          ? 'bg-emerald-400'
                          : rep.standing === 'Revered'
                          ? 'bg-blue-400'
                          : 'bg-amber-400';

                      return (
                        <div
                          key={rep.factionId}
                          className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-white">{rep.factionName}</span>
                              <div className="text-[11px] text-slate-400">
                                {rep.quartermasterZone}
                              </div>
                            </div>
                            <div className="text-right font-mono">
                              <span
                                className={
                                  rep.standing === 'Exalted'
                                    ? 'text-emerald-400 font-bold'
                                    : 'text-blue-400 font-semibold'
                                }
                              >
                                {rep.standing}
                              </span>
                              <div className="text-[11px] text-slate-400 tabular-nums">
                                {rep.currentValue.toLocaleString()} /{' '}
                                {rep.maxValue.toLocaleString()}
                              </div>
                            </div>
                          </div>

                          <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBVIEW 2: GUILDS & BANK VAULT EXPLORER */}
      {subView === 'guilds' && activeGuild && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Guild List */}
          <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-2 h-fit">
            <div className="text-xs font-semibold uppercase text-slate-400 px-2 py-1 tracking-wider">
              Registered Realm Guilds
            </div>
            {guilds.map((g) => {
              const isSelected = g.id === activeGuild.id;
              return (
                <button
                  key={g.id}
                  onClick={() => {
                    setSelectedGuildId(g.id);
                    setSelectedBankTab(1);
                  }}
                  className={`w-full text-left p-3.5 rounded-lg transition-colors border ${
                    isSelected
                      ? 'bg-slate-800 border-amber-400/50'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">&lt;{g.name}&gt;</span>
                    <span
                      className={`text-xs font-medium ${
                        g.faction === 'Alliance' ? 'text-blue-400' : 'text-red-400'
                      }`}
                    >
                      {g.faction}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">
                    {g.realmName} · GM: {g.leaderName} · {g.memberCount} members
                  </div>
                  <div className="text-[11px] font-mono text-amber-300 mt-1.5">
                    {g.raidProgression}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Guild Details & Bank Vault */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-xl font-bold text-white tracking-tight">
                    &lt;{activeGuild.name}&gt; · {activeGuild.realmName}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">{activeGuild.info}</p>
                </div>

                <div className="text-right font-mono">
                  <div className="text-sm font-bold text-amber-300 tabular-nums">
                    {activeGuild.bankGold.toLocaleString()} Gold
                  </div>
                  <div className="text-xs text-slate-400">Guild Vault Balance</div>
                </div>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                <span className="font-semibold text-emerald-400">Guild MOTD: </span>
                <span className="text-slate-200">{activeGuild.motd}</span>
              </div>

              {/* Guild Bank Tabs */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Guild Bank Vault Inventory
                  </h4>
                  <div className="flex items-center gap-2">
                    {activeGuild.bankTabs.map((tab) => (
                      <button
                        key={tab.tabId}
                        onClick={() => setSelectedBankTab(tab.tabId)}
                        className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                          selectedBankTab === tab.tabId
                            ? 'bg-amber-400 text-slate-950 font-semibold'
                            : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                        }`}
                      >
                        Tab {tab.tabId}: {tab.tabName}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    activeGuild.bankTabs.find((t) => t.tabId === selectedBankTab) ||
                    activeGuild.bankTabs[0]
                  )?.items.map((item) => (
                    <div
                      key={item.itemId}
                      className="p-3 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className={getQualityColor(item.quality)}>{item.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">
                          Item #{item.itemId} · iLvl {item.itemLevel}
                        </div>
                      </div>
                      <div className="font-mono text-sm font-bold text-white tabular-nums">
                        x{item.count}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Active Guild Roster */}
              {guildMembers.length > 0 && (
                <div className="pt-4 border-t border-slate-800">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                    Online Key Officers & Roster ({guildMembers.length} shown)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {guildMembers.map((m) => (
                      <div
                        key={m.guid}
                        className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className={`font-bold ${getClassColor(m.class)}`}>{m.name}</div>
                          <div className="text-slate-400">
                            {m.guildRank || 'Member'} · Lv {m.level} {m.class}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedGuid(m.guid);
                            setSubView('armory');
                          }}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded transition-colors"
                        >
                          Inspect Armory
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive GM Item Spawner & Slot Editor Modal */}
      {editingSlotItem && activePlayer && (
        <ArmoryItemEditorModal
          player={activePlayer}
          slotItem={editingSlotItem}
          onClose={() => setEditingSlotItem(null)}
          onSaveSlot={handleSaveSlot}
        />
      )}
    </div>
  );
};
