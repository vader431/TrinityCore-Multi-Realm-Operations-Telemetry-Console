import React, { useState } from 'react';
import { Terminal, Copy, Check, Play } from 'lucide-react';

import { Realm, ClusterStatus, BackupArchive, LogEntry } from '../types/cluster';

interface CliOrchestratorProps {
  onSyncState?: (data: {
    realms?: Realm[];
    clusterStatus?: ClusterStatus;
    backups?: BackupArchive[];
    logs?: LogEntry[];
  }) => void;
}

export const CliOrchestrator: React.FC<CliOrchestratorProps> = ({ onSyncState }) => {
  const [platform, setPlatform] = useState<'linux' | 'windows'>('linux');
  const [activeCommand, setActiveCommand] = useState<string>('health');
  const [targetRealm, setTargetRealm] = useState<string>('all');
  const [clientDir, setClientDir] = useState<string>('/games/World_of_Warcraft/_retail_');
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [executing, setExecuting] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<{
    exitCode: number;
    elapsedMs: number;
    output: string;
  } | null>(null);

  const commandCatalog = [
    {
      id: 'health',
      name: 'health',
      label: 'Cluster Health Probes',
      desc: 'Probes TCP sockets (1119, 8085, 8086, 3306, 3000), tests DB queries, and audits shared data files.',
      linuxArgs: '',
      winArgs: ''
    },
    {
      id: 'host-setup',
      name: 'host-setup',
      label: 'Toolchain & OS Dependencies',
      desc: 'Installs MariaDB, OpenSSL, Boost, Clang/MSVC, checks OpenSSL conflicts, and enables lingering.',
      linuxArgs: '',
      winArgs: '-InstallMissing'
    },
    {
      id: 'init-dirs',
      name: 'init-dirs',
      label: 'Provision Directory Layout',
      desc: 'Sets up version-scoped ~/WoW-Server/data/{3.4.3_54261,11.1.0_60257}/{dbc,gt,maps,vmaps,mmaps} and ~/WoW-Server/Realms/{Dalaran,Icecrown}.',
      linuxArgs: '',
      winArgs: ''
    },
    {
      id: 'build',
      name: 'build',
      label: 'Compile Realm Binaries',
      desc: 'Compiles wotlk_classic (3.4.3 Build 54261) for Dalaran and master (11.1.0 Build 60257) for Icecrown with -DTOOLS=1 for their respective extractors.',
      linuxArgs: targetRealm,
      winArgs: targetRealm
    },
    {
      id: 'extract',
      name: 'extract',
      label: 'Client Asset Extraction',
      desc: 'Runs branch-matched mapextractor, vmap4extractor, vmap4assembler, and mmaps_generator into version-scoped ~/WoW-Server/data/<version_build>.',
      linuxArgs: clientDir,
      winArgs: `-ClientDir "${clientDir}"`
    },
    {
      id: 'db-init',
      name: 'db-init',
      label: 'Database & SQL Migrations',
      desc: 'Creates auth, world_dalaran, characters_dalaran, world_icecrown, characters_icecrown and executes 10 custom migrations.',
      linuxArgs: '',
      winArgs: ''
    },
    {
      id: 'config-deploy',
      name: 'config-deploy',
      label: 'Deploy Configs (chmod 600)',
      desc: 'Interpolates templates with isolated ports, DBs, and shared data paths. Sets chmod 600 or NTFS ACLs.',
      linuxArgs: '',
      winArgs: ''
    },
    {
      id: 'start',
      name: 'start',
      label: 'Start Daemons (Systemd / WT)',
      desc: 'Starts tc-bnet.service and tc-world@.service instances, or launches Windows Terminal multi-tab session.',
      linuxArgs: targetRealm,
      winArgs: targetRealm
    },
    {
      id: 'status',
      name: 'status',
      label: 'Cluster Service Status',
      desc: 'Displays systemd user service status or running Windows process details.',
      linuxArgs: '',
      winArgs: ''
    },
    {
      id: 'backup',
      name: 'backup',
      label: 'Automated Database Backups',
      desc: 'Dumps auth and character databases with gzip/zstd compression and 7-day retention cleanup.',
      linuxArgs: '',
      winArgs: ''
    },
    {
      id: 'cert-rotate',
      name: 'cert-rotate',
      label: 'TLS 1.3 Certificate Rotation',
      desc: 'Rotates and validates BnetServer TLS 1.3 certificates (4096-bit RSA / Let\'s Encrypt) and applies chmod 600.',
      linuxArgs: '--self-signed',
      winArgs: '-GenerateSelfSigned'
    },
    {
      id: 'tdb-sync',
      name: 'tdb-sync',
      label: 'TDB Release Sync & Import',
      desc: 'Downloads matching TDB release (TDB 343.24111 or 1110.25021), verifies SHA-256, and imports into world databases.',
      linuxArgs: targetRealm,
      winArgs: `-Realm ${targetRealm}`
    },
    {
      id: 'crash-dump',
      name: 'crash-dump',
      label: 'GDB Crash Dump Harvester',
      desc: 'Disassembles core dumps via GDB/CDB, extracts decoded stack traces, and indexes symbolized crash diagnostics.',
      linuxArgs: `--realm ${targetRealm}`,
      winArgs: `-Realm ${targetRealm}`
    },
    {
      id: 'docker-up',
      name: 'docker-up',
      label: 'Docker Compose Stack',
      desc: 'Launches containerized MariaDB, BnetServer, Dalaran, Icecrown, and Web telemetry services.',
      linuxArgs: '',
      winArgs: ''
    }
  ];

  const currentCmd = commandCatalog.find((c) => c.id === activeCommand) || commandCatalog[0];

  const generatedCommand =
    platform === 'linux'
      ? `./scripts/linux/tc-cluster.sh ${currentCmd.name} ${currentCmd.linuxArgs}`.trim()
      : `.\\scripts\\windows\\tc-cluster.ps1 ${currentCmd.name} ${currentCmd.winArgs}`.trim();

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedCommand);
    setCopiedCmd(generatedCommand);
  };

  const handleExecuteScript = async () => {
    setExecuting(true);
    setExecutionResult(null);
    try {
      const res = await fetch('/api/cli/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subcommand: currentCmd.id,
          targetRealm,
          clientDir
        })
      });
      if (res.ok) {
        const data = await res.json();
        setExecutionResult(data);
        if (onSyncState) {
          onSyncState(data);
        }
      }
    } finally {
      setExecuting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Cluster Orchestrator & CLI Runner
            </h2>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl">
              Standardized operational runner supporting Linux distributions (Fedora 43+, Enterprise Linux 9+, Debian 12+) and Native Windows (Visual Studio 2022 MSVC v143, PowerShell).
            </p>
          </div>

          {/* Platform Segmented Switch */}
          <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800">
            <button
              onClick={() => setPlatform('linux')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                platform === 'linux'
                  ? 'bg-amber-400 text-slate-900 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Linux (Bash)
            </button>
            <button
              onClick={() => setPlatform('windows')}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                platform === 'windows'
                  ? 'bg-amber-400 text-slate-900 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Windows (PowerShell)
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Command Picker + Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Command List */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-1">
          <div className="text-xs font-semibold uppercase text-slate-400 px-3 py-2 tracking-wider">
            Lifecycle Subcommands
          </div>
          {commandCatalog.map((cmd) => {
            const isSelected = activeCommand === cmd.id;
            return (
              <button
                key={cmd.id}
                onClick={() => {
                  setActiveCommand(cmd.id);
                  setExecutionResult(null);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors flex items-center justify-between border ${
                  isSelected
                    ? 'bg-slate-800 text-amber-300 font-semibold border-amber-400/50'
                    : 'border-transparent text-slate-300 hover:bg-slate-800/50 hover:text-white'
                }`}
              >
                <span>{cmd.label}</span>
                <span className="font-mono text-[11px] text-slate-500">{cmd.name}</span>
              </button>
            );
          })}
        </div>

        {/* Right: Command Generator & Execution Console */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white tracking-tight">
                {currentCmd.label}
              </h3>
              <span className="text-xs font-mono text-amber-400">
                {platform === 'linux' ? 'tc-cluster.sh' : 'tc-cluster.ps1'}
              </span>
            </div>

            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              {currentCmd.desc}
            </p>

            {/* Parameter Inputs (when applicable) */}
            {currentCmd.id === 'build' || currentCmd.id === 'start' ? (
              <div className="mt-4 pt-4 border-t border-slate-800/80">
                <label className="text-xs font-medium text-slate-400 block mb-1">
                  Target Realm Instance:
                </label>
                <div className="flex items-center gap-2">
                  {(['all', 'Dalaran', 'Icecrown'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => setTargetRealm(r)}
                      className={`px-3 py-1 text-xs rounded-md font-medium border ${
                        targetRealm === r
                          ? 'bg-slate-800 text-white border-amber-400/60'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {r === 'all' ? 'All Realms' : r}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {currentCmd.id === 'extract' ? (
              <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium text-slate-400">
                    Client Directory Path & Target Version Pool:
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setClientDir('/games/World_of_Warcraft/_classic_ --out ~/WoW-Server/data/3.4.3_54261')}
                      className="px-2 py-1 text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-700 rounded transition-colors whitespace-nowrap"
                    >
                      3.4.3 Classic → data/3.4.3_54261
                    </button>
                    <button
                      type="button"
                      onClick={() => setClientDir('/games/World_of_Warcraft/_retail_ --out ~/WoW-Server/data/11.1.0_60257')}
                      className="px-2 py-1 text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-emerald-400 border border-slate-700 rounded transition-colors whitespace-nowrap"
                    >
                      11.1.0 Retail → data/11.1.0_60257
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={clientDir}
                  onChange={(e) => setClientDir(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
            ) : null}

            {/* Generated Command Box */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                <span>Executable Command Line:</span>
                <span className="font-mono text-slate-500">
                  {platform === 'linux' ? 'Bash Shell' : 'PowerShell 5.1/7+'}
                </span>
              </div>
              <div className="relative">
                <pre className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-amber-300 overflow-x-auto select-all">
                  {generatedCommand}
                </pre>
                <button
                  onClick={handleCopy}
                  className="absolute right-2.5 top-2.5 p-1.5 text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:bg-slate-800 rounded-md transition-colors"
                  title="Copy command"
                >
                  {copiedCmd === generatedCommand ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Real Host Execution */}
            <div className="mt-5 flex items-center gap-3">
              <button
                onClick={handleExecuteScript}
                disabled={executing}
                className="px-4 py-2 text-xs font-semibold text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-2 shadow-sm disabled:opacity-75"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{executing ? 'Executing Script...' : 'Execute Script on Host'}</span>
              </button>
            </div>
          </div>

          {/* Terminal Output Stream */}
          {executionResult && (
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 font-mono text-xs text-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-slate-400 mb-3">
                <span className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-amber-400" />
                  <span>Process Standard Output</span>
                </span>
                <span
                  className={`text-[11px] font-medium tabular-nums ${
                    executionResult.exitCode === 0 ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  Exit Code {executionResult.exitCode} · {executionResult.elapsedMs}ms
                </span>
              </div>
              <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed text-slate-300">
                {executionResult.output}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
