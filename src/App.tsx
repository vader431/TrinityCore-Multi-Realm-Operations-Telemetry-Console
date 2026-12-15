import React, { useState, useEffect, useCallback } from 'react';
import {
  initialRealms,
  initialClusterStatus,
  samplePlayers,
  initialGuilds,
  initialAccounts,
  initialBans,
  initialGmHistory,
  initialLogs,
  initialBackups,
  deploymentTasks,
  sqlMigrations as seedMigrations,
  initialPatchHistory,
  initialDownloadCatalog
} from './data/clusterSeed';
import {
  Realm,
  PlayerCharacter,
  ClusterStatus,
  GuildInfo,
  AccountRecord,
  BanEntry,
  GmCommandEntry,
  LogEntry,
  BackupArchive,
  RealmConfigSettings,
  SqlQueryResult,
  TaskItem,
  SqlMigration,
  TalentTreeData,
  PatchHistoryEntry,
  DownloadCatalog
} from './types/cluster';
import { AppSidebar } from './components/AppSidebar';
import { CommandHeader } from './components/CommandHeader';
import { ClusterOverview } from './components/ClusterOverview';
import { RealmCard } from './components/RealmCard';
import { PlayerRosterModal } from './components/PlayerRosterModal';
import { DemographicsModal } from './components/DemographicsModal';
import { ConfigViewerModal } from './components/ConfigViewerModal';
import { RealmProvisionModal } from './components/RealmProvisionModal';
import { GmConsolePanel } from './components/GmConsolePanel';
import { ArmoryGuildsView } from './components/ArmoryGuildsView';
import { AccountRbacView } from './components/AccountRbacView';
import { CliOrchestrator } from './components/CliOrchestrator';
import { SqlExplorer } from './components/SqlExplorer';
import { ArchitectureView } from './components/ArchitectureView';
import { RoadmapTracker } from './components/RoadmapTracker';
import { PatchManagerView } from './components/PatchManagerView';
import { ClientsLaunchersView } from './components/ClientsLaunchersView';
import { Plus, Users, Terminal, Layers, CheckSquare, PackageCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('realms');
  const [infraSubTab, setInfraSubTab] = useState<'cli' | 'patches' | 'architecture' | 'roadmap'>('cli');

  // Modern Command Deck UI Preferences
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tc_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });

  const [isDense, setIsDense] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tc_dense_mode') === 'true';
    } catch {
      return false;
    }
  });

  const handleToggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('tc_sidebar_collapsed', String(next));
      } catch {}
      return next;
    });
  };

  const handleToggleDense = () => {
    setIsDense((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('tc_dense_mode', String(next));
      } catch {}
      return next;
    });
  };

  // Cluster State hydrated from Express backend (/api/bootstrap)
  const [realms, setRealms] = useState<Realm[]>(initialRealms);
  const [clusterStatus, setClusterStatus] = useState<ClusterStatus>(initialClusterStatus);
  const [players, setPlayers] = useState<PlayerCharacter[]>(samplePlayers);
  const [guilds, setGuilds] = useState<GuildInfo[]>(initialGuilds);
  const [accounts, setAccounts] = useState<AccountRecord[]>(initialAccounts);
  const [bans, setBans] = useState<BanEntry[]>(initialBans);
  const [gmHistory, setGmHistory] = useState<GmCommandEntry[]>(initialGmHistory);
  const [logs, setLogs] = useState<LogEntry[]>(initialLogs);
  const [backups, setBackups] = useState<BackupArchive[]>(initialBackups);
  const [tasks, setTasks] = useState<TaskItem[]>(deploymentTasks);
  const [migrations, setMigrations] = useState<SqlMigration[]>(seedMigrations);
  const [patchHistory, setPatchHistory] = useState<PatchHistoryEntry[]>(initialPatchHistory);
  const [downloadCatalog, setDownloadCatalog] = useState<DownloadCatalog>(initialDownloadCatalog);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Modals
  const [selectedRosterRealm, setSelectedRosterRealm] = useState<Realm | null>(null);
  const [showClusterRoster, setShowClusterRoster] = useState<boolean>(false);
  const [selectedDemoRealm, setSelectedDemoRealm] = useState<Realm | null>(null);
  const [selectedConfigRealm, setSelectedConfigRealm] = useState<Realm | null>(null);
  const [showProvisionModal, setShowProvisionModal] = useState<boolean>(false);

  // Bootstrap from Express API on mount
  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) return;
      const data = await res.json();
      if (data.realms) setRealms(data.realms);
      if (data.clusterStatus) setClusterStatus(data.clusterStatus);
      if (data.players) setPlayers(data.players);
      if (data.guilds) setGuilds(data.guilds);
      if (data.accounts) setAccounts(data.accounts);
      if (data.bans) setBans(data.bans);
      if (data.gmHistory) setGmHistory(data.gmHistory);
      if (data.logs) setLogs(data.logs);
      if (data.backups) setBackups(data.backups);
      if (data.tasks) setTasks(data.tasks);
      if (data.migrations) setMigrations(data.migrations);
      if (data.patchHistory) setPatchHistory(data.patchHistory);
      if (data.downloadCatalog) setDownloadCatalog(data.downloadCatalog);
    } catch {
      // Use seed state until backend responds
    }
  }, []);

  useEffect(() => {
    fetchBootstrap();
  }, [fetchBootstrap]);

  // 1. Live TCP Socket Health Audit
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/cluster/status');
      if (res.ok) {
        const data = await res.json();
        if (data.clusterStatus) setClusterStatus(data.clusterStatus);
        if (data.realms) setRealms(data.realms);
        if (data.logs) setLogs(data.logs);
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  // 2. Provision New Isolated Realm
  const handleProvisionRealm = async (payload: {
    name: string;
    tag: string;
    type: 'PvE' | 'PvP' | 'RP' | 'Instant';
    port: number;
    rateXp: number;
    maxPlayers: number;
    description: string;
    version?: string;
    config?: RealmConfigSettings;
  }) => {
    const res = await fetch('/api/realms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to provision realm');
    }
    if (data.realms) setRealms(data.realms);
    if (data.clusterStatus) setClusterStatus(data.clusterStatus);
    if (data.logs) setLogs(data.logs);
  };

  // 3. Toggle Realm Daemon Status
  const handleToggleStatus = async (realmId: number) => {
    const res = await fetch(`/api/realms/${realmId}/toggle`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.realms) setRealms(data.realms);
      if (data.clusterStatus) setClusterStatus(data.clusterStatus);
      if (data.logs) setLogs(data.logs);
    }
  };

  // 4. Save Realm Configuration (.conf)
  const handleSaveRealmConfig = async (realmId: number, config: RealmConfigSettings) => {
    const res = await fetch(`/api/realms/${realmId}/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.realms) setRealms(data.realms);
      if (data.realm) setSelectedConfigRealm(data.realm);
      if (data.logs) setLogs(data.logs);
    }
  };

  // 5. Execute GM Console Command
  const handleExecuteGmCommand = async (realmName: string, command: string) => {
    const res = await fetch('/api/gm/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ realmName, command, operator: 'ADMIN' })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.gmHistory) setGmHistory(data.gmHistory);
      if (data.players) setPlayers(data.players);
      if (data.accounts) setAccounts(data.accounts);
      if (data.bans) setBans(data.bans);
      if (data.logs) setLogs(data.logs);
    }
  };

  // 5B. Scheduled Realm Maintenance & Rolling Restart
  const handleTriggerMaintenance = async (realmIds: number[], countdownSeconds: number, reason: string) => {
    const res = await fetch('/api/realms/maintenance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ realmIds, countdownSeconds, reason })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.realms) setRealms(data.realms);
      if (data.players) setPlayers(data.players);
      if (data.logs) setLogs(data.logs);
    }
  };

  // 6. Run Real Filesystem & Daemon Log Audit
  const handleRunLogAudit = async (scope: 'permissions' | 'sql_integrity' | 'sockets' | 'crash_harvester') => {
    const res = await fetch('/api/logs/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.logs) setLogs(data.logs);
    }
  };

  // 7. Unstuck Character & Official WoW Armory Handlers
  const handleUnstuck = async (characterName: string) => {
    const res = await fetch('/api/players/unstuck', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ characterName })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.players) setPlayers(data.players);
      if (data.logs) setLogs(data.logs);
    }
  };

  const handleEquipArmoryItem = async (
    guid: number,
    payload: {
      slotId: number;
      itemId: number;
      name: string;
      itemLevel: number;
      quality: 'Legendary' | 'Epic' | 'Rare' | 'Uncommon' | 'Heirloom';
      enchant?: string;
      gems?: string[];
      stats: string;
      subclass?: string;
      armorOrDps?: string;
      procEffect?: string;
    }
  ) => {
    const res = await fetch(`/api/armory/characters/${guid}/equip`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.players) setPlayers(data.players);
      if (data.logs) setLogs(data.logs);
    }
  };

  const handleSwitchTalentSpec = async (guid: number, specIndex: number) => {
    const res = await fetch(`/api/armory/characters/${guid}/spec`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ specIndex })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.players) setPlayers(data.players);
      if (data.logs) setLogs(data.logs);
    }
  };

  const handleSaveCharacterTalents = async (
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
  ) => {
    const res = await fetch(`/api/armory/characters/${guid}/talents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.players) setPlayers(data.players);
      if (data.logs) setLogs(data.logs);
    }
  };

  // 8. Update Account RBAC or Create Account
  const handleUpdateRbac = async (payload: {
    accountId?: number;
    username?: string;
    email?: string;
    securityLevel: number;
    realmIdAccess: number;
    rbacPermissions: number[];
  }) => {
    const res = await fetch('/api/accounts/rbac', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.accounts) setAccounts(data.accounts);
      if (data.players) setPlayers(data.players);
      if (data.logs) setLogs(data.logs);
    }
  };

  // 9. Issue or Lift Ban
  const handleIssueBan = async (payload: {
    type: 'account' | 'ip';
    target: string;
    duration: string;
    reason: string;
  }) => {
    const res = await fetch('/api/accounts/ban', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.bans) setBans(data.bans);
      if (data.accounts) setAccounts(data.accounts);
      if (data.logs) setLogs(data.logs);
    }
  };

  const handleLiftBan = async (payload: { banId?: string; accountId?: number }) => {
    const res = await fetch('/api/accounts/unban', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      const data = await res.json();
      if (data.bans) setBans(data.bans);
      if (data.accounts) setAccounts(data.accounts);
    }
  };

  // 10. SQL Query Studio & Backup Archive Handlers
  const handleExecuteSql = async (database: string, query: string): Promise<SqlQueryResult> => {
    const res = await fetch('/api/sql/query', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ database, query })
    });
    const data = await res.json();
    if (data.players) setPlayers(data.players);
    if (data.accounts) setAccounts(data.accounts);
    if (data.realms) setRealms(data.realms);
    if (data.logs) setLogs(data.logs);
    return data.result;
  };

  const handleCreateBackup = async (compression: 'gzip' | 'zstd') => {
    const res = await fetch('/api/backups', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        compression,
        databases: ['auth', ...realms.map((r) => r.dbCharacters)]
      })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.backups) setBackups(data.backups);
      if (data.logs) setLogs(data.logs);
    }
  };

  const handleDeleteBackup = async (id: string) => {
    const res = await fetch(`/api/backups/${id}`, { method: 'DELETE' });
    if (res.ok) {
      const data = await res.json();
      if (data.backups) setBackups(data.backups);
    }
  };

  const handleReplicateBackup = async (id: string, targetRemote?: string) => {
    const res = await fetch(`/api/backups/${id}/replicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetRemote })
    });
    if (res.ok) {
      const data = await res.json();
      if (data.backups) setBackups(data.backups);
      if (data.logs) setLogs(data.logs);
    }
  };

  // 11. Toggle Deployment Roadmap Task
  const handleToggleTask = async (id: string) => {
    const res = await fetch(`/api/tasks/${id}/toggle`, { method: 'POST' });
    if (res.ok) {
      const data = await res.json();
      if (data.tasks) setTasks(data.tasks);
    }
  };

  const onlineRealmsCount = realms.filter((r) => r.status === 'online').length;

  return (
    <div className="flex h-screen bg-[#070A11] text-slate-100 overflow-hidden font-sans">
      {/* Sleek Dark Command Deck Left Sidebar */}
      <AppSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebar}
        clusterStatus={clusterStatus}
        onlineRealmsCount={onlineRealmsCount}
        totalRealmsCount={realms.length}
      />

      {/* Main Viewport Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Floating Top Command Header with Breadcrumbs & Telemetry */}
        <CommandHeader
          activeTab={activeTab}
          isDense={isDense}
          onToggleDense={handleToggleDense}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          clusterStatus={clusterStatus}
        />

        {/* Scrollable Workspace Body */}
        <div className={`flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 ${isDense ? 'py-4 space-y-4' : 'py-6 space-y-6'}`}>
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Cluster KPI Strip */}
            <ClusterOverview
              status={clusterStatus}
              onlineRealmsCount={onlineRealmsCount}
              totalRealmsCount={realms.length}
              isDense={isDense}
            />

        {/* WORKSPACE 1: REALMS, DYNAMIC PROVISIONING & LIVE GM CONSOLE */}
        {activeTab === 'realms' && (
          <div className="space-y-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Active Game Realms & Daemon Telemetry
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Single shared authentication server (<span className="font-mono text-amber-300">bnetserver:1119</span>) powering isolated game realms with unified client map data.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setShowClusterRoster(true)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 hover:text-white rounded-lg transition-colors border border-slate-800 flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Player Census ({players.length})</span>
                  </button>

                  <button
                    onClick={() => setShowProvisionModal(true)}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Provision New Realm</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {realms.map((realm) => (
                  <RealmCard
                    key={realm.id}
                    realm={realm}
                    onViewPlayers={(r) => setSelectedRosterRealm(r)}
                    onViewDemographics={(r) => setSelectedDemoRealm(r)}
                    onViewConfig={(r) => setSelectedConfigRealm(r)}
                    onToggleStatus={handleToggleStatus}
                    isDense={isDense}
                  />
                ))}
              </div>
            </div>

            {/* Interactive GM Console & Real-Time Log Streamer */}
            <GmConsolePanel
              realms={realms}
              gmHistory={gmHistory}
              logs={logs}
              onExecuteGmCommand={handleExecuteGmCommand}
              onRunLogAudit={handleRunLogAudit}
              onTriggerMaintenance={handleTriggerMaintenance}
            />
          </div>
        )}

        {/* WORKSPACE 2: ARMORY & GUILDS */}
        {activeTab === 'armory' && (
          <ArmoryGuildsView
            players={players}
            guilds={guilds}
            realms={realms}
            onUnstuckCharacter={handleUnstuck}
            onEquipItem={handleEquipArmoryItem}
            onSwitchTalentSpec={handleSwitchTalentSpec}
            onSaveTalents={handleSaveCharacterTalents}
          />
        )}

        {/* WORKSPACE 3: ACCOUNTS, RBAC & BAN ADMINISTRATION */}
        {activeTab === 'accounts' && (
          <AccountRbacView
            accounts={accounts}
            bans={bans}
            realms={realms}
            onUpdateRbac={handleUpdateRbac}
            onIssueBan={handleIssueBan}
            onLiftBan={handleLiftBan}
          />
        )}

        {/* WORKSPACE 4: SQL QUERY STUDIO, BACKUPS & CUSTOM MIGRATIONS */}
        {activeTab === 'sql' && (
          <SqlExplorer
            backups={backups}
            migrations={migrations}
            onExecuteSql={handleExecuteSql}
            onCreateBackup={handleCreateBackup}
            onDeleteBackup={handleDeleteBackup}
            onReplicateBackup={handleReplicateBackup}
          />
        )}

        {/* WORKSPACE 5: INFRASTRUCTURE, CLI RUNNER, PATCH MANAGER, ARCHITECTURE & ROADMAP */}
        {activeTab === 'infra' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800 w-fit">
              <button
                onClick={() => setInfraSubTab('cli')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  infraSubTab === 'cli'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>CLI Orchestrator (Linux & Windows)</span>
              </button>

              <button
                onClick={() => setInfraSubTab('patches')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  infraSubTab === 'patches'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <PackageCheck className="w-3.5 h-3.5" />
                <span>Patch Manager (Core & Data)</span>
              </button>

              <button
                onClick={() => setInfraSubTab('architecture')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  infraSubTab === 'architecture'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Directory & Topology Blueprint</span>
              </button>

              <button
                onClick={() => setInfraSubTab('roadmap')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
                  infraSubTab === 'roadmap'
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" />
                <span>Deployment Roadmap (Phases 1–24)</span>
              </button>
            </div>

            {infraSubTab === 'cli' && (
              <CliOrchestrator
                onSyncState={(data) => {
                  if (data.realms) setRealms(data.realms);
                  if (data.clusterStatus) setClusterStatus(data.clusterStatus);
                  if (data.backups) setBackups(data.backups);
                  if (data.logs) setLogs(data.logs);
                }}
              />
            )}
            {infraSubTab === 'patches' && (
              <PatchManagerView
                realms={realms}
                initialHistory={patchHistory}
                onPatchApplied={(data) => {
                  if (data.realms) setRealms(data.realms);
                  if (data.patchHistory) setPatchHistory(data.patchHistory);
                  if (data.logs) setLogs(data.logs);
                }}
              />
            )}
            {infraSubTab === 'architecture' && <ArchitectureView />}
            {infraSubTab === 'roadmap' && (
              <RoadmapTracker tasks={tasks} onToggleTask={handleToggleTask} />
            )}
          </div>
        )}

        {/* WORKSPACE 6: CLIENTS & LAUNCHERS DOWNLOAD CENTER */}
        {activeTab === 'clients' && (
          <ClientsLaunchersView
            realms={realms}
            clusterStatus={clusterStatus}
            initialCatalog={downloadCatalog}
            isDense={isDense}
            onSyncState={(data) => {
              if (data.downloadCatalog) setDownloadCatalog(data.downloadCatalog);
              if (data.logs) setLogs(data.logs);
            }}
          />
        )}
          </div>

          {/* Clean Streamlined Operational Footer */}
          <footer className="mt-8 border-t border-slate-800/80 pt-4 pb-6 text-xs text-slate-400">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[11px]">
              <div className="flex items-center gap-2">
                <span className="text-slate-300 font-semibold font-sans">TrinityCore Multi-Realm Operations</span>
                <span className="text-slate-600">·</span>
                <span className="text-emerald-400 font-medium">11.1.0 Build 60257 & 3.4.3 Build 54261</span>
              </div>
              <div className="text-slate-400">
                {realms.map((r) => `${r.name} (:${r.port})`).join(' · ')} · bnetserver (:1119) · mariadb (:3306)
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Modals */}
      {(selectedRosterRealm || showClusterRoster) && (
        <PlayerRosterModal
          realm={showClusterRoster ? null : selectedRosterRealm}
          players={players}
          onClose={() => {
            setSelectedRosterRealm(null);
            setShowClusterRoster(false);
          }}
          onUnstuck={handleUnstuck}
        />
      )}

      {selectedDemoRealm && (
        <DemographicsModal
          realm={selectedDemoRealm}
          players={players}
          onClose={() => setSelectedDemoRealm(null)}
        />
      )}

      {selectedConfigRealm && (
        <ConfigViewerModal
          realm={selectedConfigRealm}
          onClose={() => setSelectedConfigRealm(null)}
          onSaveConfig={handleSaveRealmConfig}
        />
      )}

      {showProvisionModal && (
        <RealmProvisionModal
          existingRealms={realms}
          onClose={() => setShowProvisionModal(false)}
          onProvision={handleProvisionRealm}
        />
      )}
    </div>
  );
}
