import React, { useState } from 'react';
import { sqlMigrations as defaultMigrations } from '../data/clusterSeed';
import { BackupArchive, SqlMigration, SqlQueryResult } from '../types/cluster';
import {
  Database,
  Copy,
  Check,
  Wrench,
  Play,
  Archive,
  Trash2,
  Plus,
  FileCode,
  Download,
  Cloud,
  CloudUpload,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

interface SqlExplorerProps {
  backups: BackupArchive[];
  migrations?: SqlMigration[];
  onExecuteSql: (database: string, query: string) => Promise<SqlQueryResult>;
  onCreateBackup: (compression: 'gzip' | 'zstd') => Promise<void>;
  onDeleteBackup: (id: string) => Promise<void>;
  onReplicateBackup?: (id: string, targetRemote?: string) => Promise<void>;
}

export const SqlExplorer: React.FC<SqlExplorerProps> = ({
  backups,
  migrations = defaultMigrations,
  onExecuteSql,
  onCreateBackup,
  onDeleteBackup,
  onReplicateBackup
}) => {
  const [subView, setSubView] = useState<'studio' | 'backups' | 'migrations'>('studio');

  // SQL Query Studio State
  const [targetDb, setTargetDb] = useState<string>('auth');
  const [sqlQuery, setSqlQuery] = useState<string>(
    'SELECT id, name, address, localAddress, port, population, gamebuild FROM realmlist ORDER BY id ASC;'
  );
  const [runningQuery, setRunningQuery] = useState<boolean>(false);
  const [queryResult, setQueryResult] = useState<SqlQueryResult | null>(null);

  // Backup State
  const [compressionType, setCompressionType] = useState<'gzip' | 'zstd'>('gzip');
  const [creatingBackup, setCreatingBackup] = useState<boolean>(false);
  const [replicatingId, setReplicatingId] = useState<string | null>(null);

  // Migrations State
  const [selectedId, setSelectedId] = useState<string>('01_create_admin_accounts');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<'all' | 'auth' | 'world' | 'maintenance'>('all');
  const [unstuckCharName, setUnstuckCharName] = useState<string>('StuckWarrior');
  const [generatedUnstuckSql, setGeneratedUnstuckSql] = useState<string | null>(null);

  const presetQueries = [
    {
      label: 'Cluster Realmlist',
      db: 'auth',
      sql: 'SELECT id, name, address, localAddress, port, population, gamebuild FROM realmlist ORDER BY id ASC;'
    },
    {
      label: 'Accounts & RBAC Grants',
      db: 'auth',
      sql: 'SELECT AccountID, SecurityLevel, RealmID FROM account_access ORDER BY AccountID ASC;'
    },
    {
      label: 'Dalaran Characters',
      db: 'characters_dalaran',
      sql: 'SELECT guid, name, race, class, level, zone, avgItemLevel, gearScore, gold FROM characters WHERE realmId = 1;'
    },
    {
      label: 'Icecrown Characters',
      db: 'characters_icecrown',
      sql: 'SELECT guid, name, race, class, level, zone, avgItemLevel, gearScore, gold FROM characters WHERE realmId = 2;'
    },
    {
      label: 'Guild Vaults & Progression',
      db: 'characters_dalaran',
      sql: 'SELECT guildid, name, leaderName, memberCount, BankMoney_Gold, raidProgression FROM guild;'
    },
    {
      label: 'DB2 Hotfix Registry',
      db: 'hotfixes_icecrown',
      sql: 'SELECT Id, UniqueId, TableHash, RecordId, Status FROM hotfix_data ORDER BY Id DESC;'
    },
    {
      label: 'Optimize InnoDB Tables',
      db: 'characters_dalaran',
      sql: 'OPTIMIZE TABLE characters, character_inventory, item_instance;'
    }
  ];

  const handleRunSql = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sqlQuery.trim()) return;
    setRunningQuery(true);
    try {
      const res = await onExecuteSql(targetDb, sqlQuery);
      setQueryResult(res);
    } finally {
      setRunningQuery(false);
    }
  };

  const handleTriggerBackup = async () => {
    setCreatingBackup(true);
    try {
      await onCreateBackup(compressionType);
    } finally {
      setCreatingBackup(false);
    }
  };

  const filteredMigrations = migrations.filter((m) => {
    if (filterCategory !== 'all' && m.category !== filterCategory) return false;
    return true;
  });

  const selectedMigration =
    migrations.find((m) => m.id === selectedId) || migrations[0];

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
  };

  const handleGenerateUnstuck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = unstuckCharName.trim() || 'StuckPlayer';
    const query = `-- Emergency Rescue Query for Character '${cleanName}'
-- Database: characters_dalaran or characters_icecrown

UPDATE \`characters\` c
INNER JOIN \`character_homebind\` h ON c.\`guid\` = h.\`guid\`
SET 
    c.\`position_x\` = h.\`posX\`,
    c.\`position_y\` = h.\`posY\`,
    c.\`position_z\` = h.\`posZ\`,
    c.\`map\` = h.\`mapId\`,
    c.\`zone\` = h.\`zoneId\`,
    c.\`online\` = 0
WHERE c.\`name\` = '${cleanName}';

-- Clear active flight taxi auras
DELETE cp FROM \`character_aura\` cp
INNER JOIN \`characters\` c ON cp.\`guid\` = c.\`guid\`
WHERE c.\`name\` = '${cleanName}' AND cp.\`spell\` IN (347, 433, 444);`;
    setGeneratedUnstuckSql(query);
  };

  return (
    <div className="space-y-6">
      {/* Header & Sub-View Navigation */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">
            Database Query Studio, Backups & Custom Migrations
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Execute SQL queries across isolated MariaDB 11.4 schemas, manage physical <span className="font-mono text-amber-300">.sql.gz</span> snapshots in <span className="font-mono text-slate-300">data/backups/</span>, and inspect custom SQL files on disk.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
          <button
            onClick={() => setSubView('studio')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
              subView === 'studio'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Interactive SQL Studio</span>
          </button>

          <button
            onClick={() => setSubView('backups')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
              subView === 'backups'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Archive className="w-3.5 h-3.5" />
            <span>Backup Archives ({backups.length})</span>
          </button>

          <button
            onClick={() => setSubView('migrations')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 ${
              subView === 'migrations'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Custom Migrations ({migrations.length})</span>
          </button>
        </div>
      </div>

      {/* SUBVIEW 1: INTERACTIVE SQL QUERY STUDIO */}
      {subView === 'studio' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="font-medium">Quick Relational Query Presets:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {presetQueries.map((pq) => (
                  <button
                    key={pq.label}
                    type="button"
                    onClick={() => {
                      setTargetDb(pq.db);
                      setSqlQuery(pq.sql);
                    }}
                    className="px-2.5 py-1 text-xs font-medium bg-slate-950 hover:bg-slate-800 text-slate-300 hover:text-amber-300 border border-slate-800 rounded-md transition-colors"
                  >
                    {pq.label}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleRunSql} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-medium text-slate-300">
                    Target Schema:
                  </label>
                  <select
                    value={targetDb}
                    onChange={(e) => setTargetDb(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono focus:outline-none focus:border-amber-400"
                  >
                    <option value="auth">auth (Centralized Auth & Realmlist)</option>
                    <option value="world_dalaran">world_dalaran (Realm 1 World · 3.4.3)</option>
                    <option value="characters_dalaran">characters_dalaran (Realm 1 Characters · 3.4.3)</option>
                    <option value="hotfixes_dalaran">hotfixes_dalaran (Realm 1 DB2 Hotfixes · 54261)</option>
                    <option value="world_icecrown">world_icecrown (Realm 2 World · 11.1.0)</option>
                    <option value="characters_icecrown">characters_icecrown (Realm 2 Characters · 11.1.0)</option>
                    <option value="hotfixes_icecrown">hotfixes_icecrown (Realm 2 DB2 Hotfixes · 60257)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={runningQuery}
                  className="px-4 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-75"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{runningQuery ? 'Executing SQL...' : 'Run SQL Query'}</span>
                </button>
              </div>

              <textarea
                rows={4}
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                className="w-full p-3.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono focus:outline-none focus:border-amber-400 leading-relaxed"
              />
            </form>
          </div>

          {/* Query Results Grid */}
          {queryResult && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-6 py-3.5 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="font-semibold text-white">
                  Result Set · <span className="font-mono text-amber-300">{queryResult.database}</span>
                </div>
                <div className="font-mono text-slate-400 tabular-nums">
                  {queryResult.rowCount} rows returned in {queryResult.executionTimeMs}ms
                </div>
              </div>

              {queryResult.notice && (
                <div className="px-6 py-2.5 bg-emerald-500/10 border-b border-emerald-500/20 text-xs text-emerald-400">
                  {queryResult.notice}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                    <tr>
                      {queryResult.columns.map((col) => (
                        <th key={col} className="py-2.5 px-4">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {queryResult.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-800/40 transition-colors">
                        {queryResult.columns.map((col) => (
                          <td key={col} className="py-2.5 px-4 text-slate-200 tabular-nums">
                            {String(row[col] ?? 'NULL')}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUBVIEW 2: BACKUP ARCHIVE MANAGER */}
      {subView === 'backups' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-white">
                Physical Database Backup Vault (data/backups)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Compressed <span className="font-mono text-amber-300">.sql.gz</span> archives written to disk with real SHA-256 verification and direct file download.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <select
                value={compressionType}
                onChange={(e) => setCompressionType(e.target.value as 'gzip' | 'zstd')}
                className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono focus:outline-none focus:border-amber-400"
              >
                <option value="gzip">gzip (.sql.gz)</option>
                <option value="zstd">zstd (.sql.zst)</option>
              </select>

              <button
                onClick={handleTriggerBackup}
                disabled={creatingBackup}
                className="px-4 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-75"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{creatingBackup ? 'Archiving...' : 'Create Snapshot Now'}</span>
              </button>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Snapshot Filename</th>
                  <th className="py-3 px-4">Created Timestamp</th>
                  <th className="py-3 px-4">Included Databases</th>
                  <th className="py-3 px-4 text-right">Size</th>
                  <th className="py-3 px-4">SHA-256 Prefix</th>
                  <th className="py-3 px-4 text-center">Off-Site Cloud (S3)</th>
                  <th className="py-3 px-4 text-right">Retention</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {backups.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 text-amber-300 font-semibold">{b.filename}</td>
                    <td className="py-3 px-4 text-slate-300 tabular-nums">{b.timestamp}</td>
                    <td className="py-3 px-4 text-slate-400 font-sans">
                      {b.databases.join(' · ')}
                    </td>
                    <td className="py-3 px-4 text-right text-white tabular-nums">
                      {b.sizeMb} KB
                    </td>
                    <td className="py-3 px-4 text-slate-400">{b.checksumSha256}...</td>
                    <td className="py-3 px-4 text-center">
                      {b.offSiteReplicated ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-sans" title={`Synced to ${b.offSiteTarget || 'S3'}`}>
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          <span>Replicated</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-slate-800 text-slate-400 font-sans">
                          <Cloud className="w-3 h-3 text-slate-500" />
                          <span>Local Only</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400 tabular-nums">
                      {b.retentionDaysLeft}d remaining
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {onReplicateBackup && (
                          <button
                            onClick={async () => {
                              setReplicatingId(b.id);
                              try {
                                await onReplicateBackup(b.id);
                              } finally {
                                setReplicatingId(null);
                              }
                            }}
                            disabled={replicatingId === b.id}
                            className={`p-1.5 rounded transition-colors ${
                              b.offSiteReplicated
                                ? 'text-emerald-400 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-800/40'
                                : 'text-cyan-300 hover:text-cyan-200 bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-800/40'
                            }`}
                            title={b.offSiteReplicated ? 'Re-sync to Off-Site S3 Target' : 'Replicate Snapshot to Off-Site Cloud (rclone / S3)'}
                          >
                            {replicatingId === b.id ? (
                              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-300" />
                            ) : (
                              <CloudUpload className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                        <a
                          href={`/api/backups/${b.id}/download`}
                          download={b.filename}
                          className="p-1.5 text-slate-300 hover:text-amber-300 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
                          title="Download physical .sql.gz archive"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => onDeleteBackup(b.id)}
                          className="p-1.5 text-slate-400 hover:text-red-400 bg-slate-800 hover:bg-slate-700 rounded transition-colors"
                          title="Prune backup archive from disk"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUBVIEW 3: CUSTOM SQL MIGRATIONS & UNSTUCK GENERATOR */}
      {subView === 'migrations' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Migration List */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
              {(['all', 'auth', 'world', 'maintenance'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`flex-1 py-1 text-center font-medium rounded-md capitalize transition-colors ${
                    filterCategory === cat
                      ? 'bg-slate-800 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-1">
              {filteredMigrations.map((m) => {
                const isSelected = selectedId === m.id;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedId(m.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors flex items-center justify-between ${
                      isSelected
                        ? 'bg-slate-800 text-amber-300 font-semibold'
                        : 'text-slate-300 hover:bg-slate-800/50 hover:text-white'
                    }`}
                  >
                    <span className="truncate mr-2">{m.name}</span>
                    <span className="font-mono text-[10px] text-slate-500 uppercase shrink-0">
                      {m.category}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Migration Details & Viewer */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    {selectedMigration.name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 font-mono">
                    <span>Target DB:</span>
                    <span className="text-amber-400 font-semibold">
                      {selectedMigration.targetDb}
                    </span>
                    <span>·</span>
                    <span className="text-slate-400">sql/custom/{selectedMigration.category}/{selectedMigration.id}.sql</span>
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(selectedMigration.sqlContent)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  {copiedText === selectedMigration.sqlContent ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedText === selectedMigration.sqlContent ? 'Copied' : 'Copy SQL'}</span>
                </button>
              </div>

              <p className="text-xs text-slate-300 my-4 leading-relaxed">
                {selectedMigration.description}
              </p>

              <pre className="p-4 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed max-h-[380px]">
                {selectedMigration.sqlContent}
              </pre>
            </div>

            {/* Emergency Unstuck Query Generator */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex items-center gap-2 text-amber-400 mb-2">
                <Wrench className="w-4 h-4" />
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Emergency Unstuck Character Query Generator
                </h3>
              </div>
              <p className="text-xs text-slate-400 mb-4">
                Enter the character name below to generate the parameterized homebind rescue SQL based on <span className="font-mono text-slate-300">sql/custom/maintenance/10_unstuck_character.sql</span>.
              </p>

              <form onSubmit={handleGenerateUnstuck} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Character Name (e.g. StuckWarrior)"
                  value={unstuckCharName}
                  onChange={(e) => setUnstuckCharName(e.target.value)}
                  className="flex-1 px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors"
                >
                  Generate SQL
                </button>
              </form>

              {generatedUnstuckSql && (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                    <span>Custom Rescue SQL:</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={async () => {
                          setTargetDb('characters_dalaran');
                          setSqlQuery(generatedUnstuckSql);
                          setSubView('studio');
                          setRunningQuery(true);
                          try {
                            const res = await onExecuteSql('characters_dalaran', generatedUnstuckSql);
                            setQueryResult(res);
                          } finally {
                            setRunningQuery(false);
                          }
                        }}
                        className="px-2.5 py-1 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 rounded font-semibold flex items-center gap-1 transition-colors"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>Execute Rescue SQL Now</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleCopy(generatedUnstuckSql)}
                        className="text-amber-400 hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedText === generatedUnstuckSql ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>
                  <pre className="p-3 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto">
                    {generatedUnstuckSql}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
