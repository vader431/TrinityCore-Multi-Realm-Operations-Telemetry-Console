import React from 'react';
import { FolderTree, ShieldAlert, Lock } from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h2 className="text-xl font-bold text-white tracking-tight">
          TrinityCore Multi-Version Directory & Topology Architecture (3.4.3 + 11.1.0)
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl">
          Standardized multi-version blueprint hosting isolated game realms across <strong>WotLK Classic (3.4.3 Build 54261 · wotlk_classic)</strong> and <strong>The War Within (11.1.0 Build 60257 · master)</strong> with a single shared <code className="text-amber-300 font-mono">bnetserver</code> and version-scoped read-only client asset pools.
        </p>
      </div>

      {/* Directory Hierarchy Visualizer */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center gap-2 pb-4 border-b border-slate-800 text-amber-400">
          <FolderTree className="w-5 h-5" />
          <h3 className="text-base font-bold text-white tracking-tight">
            Version-Scoped Directory Hierarchy (~/WoW-Server/)
          </h3>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-5">
          {/* Visual Directory Tree */}
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800/80 font-mono text-xs text-slate-300 leading-relaxed overflow-x-auto">
            <div className="text-amber-400 font-bold mb-2">~/WoW-Server/ (Server Root)</div>
            <div className="pl-3 border-l border-slate-800 space-y-3">
              <div>
                <span className="text-emerald-400 font-semibold">├── data/</span>{' '}
                <span className="text-slate-500">(Version-Scoped Read-Only Asset Pools)</span>
                <div className="pl-4 text-slate-400 text-[11px] space-y-1.5 mt-1">
                  <div>
                    <span className="text-amber-300 font-semibold">├── 3.4.3_54261/</span>{' '}
                    <span className="text-slate-500">// Shared by all 3.4.3 WotLK Classic realms</span>
                    <div className="pl-4 text-slate-500">
                      └── dbc/ · gt/ · maps/ · vmaps/ · mmaps/
                    </div>
                  </div>
                  <div>
                    <span className="text-emerald-300 font-semibold">└── 11.1.0_60257/</span>{' '}
                    <span className="text-slate-500">// Shared by all 11.1.0 The War Within realms</span>
                    <div className="pl-4 text-slate-500">
                      └── dbc/ · gt/ · Cameras/ · maps/ · vmaps/ · mmaps/
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-blue-400 font-semibold">├── Realms/</span>{' '}
                <span className="text-slate-500">(Isolated Multi-Version Realm Instances)</span>
                <div className="pl-4 text-slate-400 text-[11px] space-y-2 mt-1">
                  <div>
                    <span className="text-amber-300 font-semibold">├── Dalaran/</span>{' '}
                    <span className="text-slate-500">(ID 1 · Port 8085 · 3.4.3 Build 54261 · wotlk_classic)</span>
                    <div className="pl-4 space-y-0.5 text-slate-400">
                      <div>
                        ├── bin/ <span className="text-slate-500">[bnetserver, worldserver (3.4.3), 3.4.3 extractors]</span>
                      </div>
                      <div>
                        └── etc/ <span className="text-slate-500">[bnetserver.conf, worldserver.conf → data/3.4.3_54261]</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="text-cyan-300 font-semibold">└── Icecrown/</span>{' '}
                    <span className="text-slate-500">(ID 2 · Port 8086 · 11.1.0 Build 60257 · master)</span>
                    <div className="pl-4 space-y-0.5 text-slate-400">
                      <div>
                        ├── bin/ <span className="text-slate-500">[worldserver (11.1.0), 11.1.0 extractors]</span>
                      </div>
                      <div>
                        └── etc/ <span className="text-slate-500">[worldserver.conf → data/11.1.0_60257]</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-purple-400 font-semibold">└── backups/</span>{' '}
                <span className="text-slate-500">(Automated mysqldump + configs archives)</span>
              </div>
            </div>
          </div>

          {/* Three Core Architectural Principles */}
          <div className="space-y-4">
            <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">
                1. Single Unified Battle.net Auth Server (Port 1119 / 8081)
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Both <code className="text-amber-300">wotlk_classic (3.4.3)</code> and <code className="text-amber-300">master (11.1.0)</code> use the modern TLS 1.3 Protobuf RPC protocol. A single <code className="text-amber-300">bnetserver</code> validates credentials against <code className="text-amber-300">auth</code> and routes each client build (<code className="text-slate-200">54261</code> vs <code className="text-slate-200">60257</code>) to compatible realms in <code className="text-amber-300">auth.realmlist</code>.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">
                2. Version-Scoped Shared Client Asset Pools
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Because DB2 tables, GameTables (<code className="text-amber-300">gt</code>), and map binary headers differ between builds, client data is partitioned into <code className="text-emerald-400">~/WoW-Server/data/3.4.3_54261</code> and <code className="text-emerald-400">~/WoW-Server/data/11.1.0_60257</code>. Multiple realms of the same version share their version pool read-only without duplication.
              </p>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-1">
                3. Isolated World, Character & DB2 Hotfixes Schemas
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Each realm binds to three isolated schemas (<code className="text-amber-300">world_&lt;realm&gt;</code>, <code className="text-amber-300">characters_&lt;realm&gt;</code>, and <code className="text-amber-300">hotfixes_&lt;realm&gt;</code>), ensuring complete separation between <code className="text-slate-200">TDB 343.24111</code> and <code className="text-slate-200">TDB 1110.25021</code>.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Critical Platform Guidelines */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-red-400 font-semibold text-xs uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4" />
            <span>OpenSSL Conflict Prohibition Rule</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            <strong>NEVER</strong> install <code className="text-red-300">compat-openssl10-devel</code> alongside <code className="text-emerald-300">openssl-devel</code> on Fedora/RHEL, or <code className="text-red-300">libssl1.0-dev</code> on Debian. These packages conflict on <code className="text-slate-400">/usr/include/openssl</code> headers and cause linker failures. TrinityCore natively supports modern OpenSSL 1.1 / 3.x.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs uppercase tracking-wider">
            <Lock className="w-4 h-4" />
            <span>Security Hardening & Permissions</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Daemons must never run as <code className="text-amber-300">root</code>. All deployed configuration files containing database connection strings must be hardened with <code className="text-amber-300">chmod 600</code> (or restricted NTFS ACLs via <code className="text-amber-300">icacls</code> on Windows). User services persist via <code className="text-amber-300">loginctl enable-linger $USER</code>.
          </p>
        </div>
      </div>
    </div>
  );
};
