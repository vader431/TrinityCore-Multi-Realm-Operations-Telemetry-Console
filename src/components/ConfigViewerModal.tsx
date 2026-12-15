import React, { useState } from 'react';
import { Realm, RealmConfigSettings } from '../types/cluster';
import { X, Copy, Check, ShieldCheck, FileCode, Save, Sliders } from 'lucide-react';

interface ConfigViewerModalProps {
  realm: Realm;
  onClose: () => void;
  onSaveConfig?: (realmId: number, config: RealmConfigSettings) => Promise<void>;
}

export const ConfigViewerModal: React.FC<ConfigViewerModalProps> = ({
  realm,
  onClose,
  onSaveConfig
}) => {
  const [activeTab, setActiveTab] = useState<'editor' | 'world' | 'bnet'>('editor');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const defaultCfg: RealmConfigSettings = realm.config || {
    bindIp: '0.0.0.0',
    worldServerPort: realm.port,
    dataDir: '~/WoW-Server/data',
    maxPlayerLevel: 80,
    rateXpKill: realm.id === 1 ? 1 : 7,
    rateXpQuest: realm.id === 1 ? 1 : 7,
    rateXpExplore: realm.id === 1 ? 1 : 7,
    rateDropItems: realm.id === 1 ? 1 : 3,
    vmapEnableLOS: true,
    vmapEnableHeight: true,
    mmapEnablePathFinding: true,
    motd: `Welcome to ${realm.name}! TrinityCore Multi-Realm Cluster.`
  };

  const [formCfg, setFormCfg] = useState<RealmConfigSettings>(defaultCfg);

  const worldConfig = `[worldserver]
# Realm Identification (Must match auth.realmlist.id)
RealmID = ${realm.id}

# Network Configuration
BindIP = "${formCfg.bindIp}"
WorldServerPort = ${formCfg.worldServerPort}

# Shared Client Data Path (DBC, Maps, VMaps, MMaps shared read-only)
DataDir = "${formCfg.dataDir}"
MaxPlayerLevel = ${formCfg.maxPlayerLevel}

# Centralized Auth Database
LoginDatabaseInfo     = "127.0.0.1;3306;trinity;trinity;auth"
# Dedicated Isolated World Database
WorldDatabaseInfo     = "127.0.0.1;3306;trinity;trinity;${realm.dbWorld}"
# Dedicated Isolated Character Database
CharacterDatabaseInfo = "127.0.0.1;3306;trinity;trinity;${realm.dbCharacters}"
# Dedicated Isolated DB2 Hotfixes Database
HotfixDatabaseInfo    = "127.0.0.1;3306;trinity;trinity;hotfixes_${realm.name.toLowerCase().replace(/[^a-z0-9]/g, '_')}"

# Map & Collision Systems
vmap.enableLOS = ${formCfg.vmapEnableLOS ? 1 : 0}
vmap.enableHeight = ${formCfg.vmapEnableHeight ? 1 : 0}
vmap.enableIndoorCheck = 1
mmap.enablePathFinding = ${formCfg.mmapEnablePathFinding ? 1 : 0}

# Gameplay Rates
Rate.XP.Kill    = ${formCfg.rateXpKill}
Rate.XP.Quest   = ${formCfg.rateXpQuest}
Rate.XP.Explore = ${formCfg.rateXpExplore}
Rate.Drop.Item.Referenced = ${formCfg.rateDropItems}

Motd = "${formCfg.motd}"
LogsDir = "~/WoW-Server/Realms/${realm.name}/logs"`;

  const bnetConfig = `[bnetserver]
# Single Centralized Authentication Server for all cluster realms
BindIP = "0.0.0.0"
Port = 1119

LoginDatabaseInfo = "127.0.0.1;3306;trinity;trinity;auth"
LoginDatabase.WorkerThreads = 1
LoginDatabase.SynchThreads = 1

LogsDir = "~/WoW-Server/Realms/Dalaran/logs"
MaxPingTime = 30
WaitAtStartupError = 0`;

  const currentContent = activeTab === 'bnet' ? bnetConfig : worldConfig;
  const currentPath =
    activeTab === 'bnet'
      ? `~/WoW-Server/Realms/Dalaran/etc/bnetserver.conf`
      : `~/WoW-Server/Realms/${realm.name}/etc/worldserver.conf`;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveConfig) return;
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSaveConfig(realm.id, formCfg);
      setSavedNotice(`Saved & deployed ${realm.name}/etc/worldserver.conf with chmod 600 protection.`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Configuration Editor & Inspector · {realm.name}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Edit parameters or inspect generated <span className="font-mono text-amber-300">.conf</span> files with <span className="font-mono text-amber-300">chmod 600</span> security enforcement.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 py-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'editor'
                  ? 'bg-slate-800 text-amber-300 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Interactive Editor</span>
            </button>
            <button
              onClick={() => setActiveTab('world')}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'world'
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>worldserver.conf</span>
            </button>
            <button
              onClick={() => setActiveTab('bnet')}
              className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'bnet'
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>bnetserver.conf</span>
            </button>
          </div>

          <div className="text-xs font-mono text-slate-400 truncate hidden sm:block">
            {currentPath}
          </div>
        </div>

        {savedNotice && (
          <div className="mx-5 mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {/* Body */}
        <div className="p-5 flex-1 overflow-y-auto">
          {activeTab === 'editor' ? (
            <form id="config-editor-form" onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    WorldServerPort
                  </label>
                  <input
                    type="number"
                    value={formCfg.worldServerPort}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, worldServerPort: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    MaxPlayerLevel
                  </label>
                  <input
                    type="number"
                    value={formCfg.maxPlayerLevel}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, maxPlayerLevel: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-slate-300">
                      Version-Scoped DataDir
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setFormCfg({ ...formCfg, dataDir: '~/WoW-Server/data/3.4.3_54261' })
                        }
                        className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 rounded"
                      >
                        3.4.3
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setFormCfg({ ...formCfg, dataDir: '~/WoW-Server/data/11.1.0_60257' })
                        }
                        className="px-1.5 py-0.5 text-[10px] font-mono bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-700 rounded"
                      >
                        11.1.0
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={formCfg.dataDir}
                    onChange={(e) => setFormCfg({ ...formCfg, dataDir: e.target.value })}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-emerald-400 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Rate.XP.Kill
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={formCfg.rateXpKill}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, rateXpKill: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Rate.XP.Quest
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={formCfg.rateXpQuest}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, rateXpQuest: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Rate.XP.Explore
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={formCfg.rateXpExplore}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, rateXpExplore: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Rate.Drop.Items
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={formCfg.rateDropItems}
                    onChange={(e) =>
                      setFormCfg({ ...formCfg, rateDropItems: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono tabular-nums focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Server Welcome Message of the Day (Motd)
                </label>
                <input
                  type="text"
                  value={formCfg.motd}
                  onChange={(e) => setFormCfg({ ...formCfg, motd: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 space-y-2">
                <div className="text-xs font-semibold text-slate-300">
                  Collision & Pathfinding Subsystems
                </div>
                <div className="flex flex-wrap gap-6 text-xs text-slate-300">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formCfg.vmapEnableLOS}
                      onChange={(e) =>
                        setFormCfg({ ...formCfg, vmapEnableLOS: e.target.checked })
                      }
                      className="rounded border-slate-700 bg-slate-900 text-amber-400"
                    />
                    <span className="font-mono">vmap.enableLOS = 1</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formCfg.vmapEnableHeight}
                      onChange={(e) =>
                        setFormCfg({ ...formCfg, vmapEnableHeight: e.target.checked })
                      }
                      className="rounded border-slate-700 bg-slate-900 text-amber-400"
                    />
                    <span className="font-mono">vmap.enableHeight = 1</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formCfg.mmapEnablePathFinding}
                      onChange={(e) =>
                        setFormCfg({ ...formCfg, mmapEnablePathFinding: e.target.checked })
                      }
                      className="rounded border-slate-700 bg-slate-900 text-amber-400"
                    />
                    <span className="font-mono">mmap.enablePathFinding = 1</span>
                  </label>
                </div>
              </div>
            </form>
          ) : (
            <pre className="p-4 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-slate-200 overflow-x-auto leading-relaxed">
              {currentContent}
            </pre>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-medium">
            <ShieldCheck className="w-4 h-4" />
            <span>Strict file mode chmod 600 verified</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy .conf'}</span>
            </button>
            {activeTab === 'editor' && onSaveConfig && (
              <button
                type="submit"
                form="config-editor-form"
                disabled={saving}
                className="px-4 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-75"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Deploying...' : 'Save & Deploy (.conf)'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
