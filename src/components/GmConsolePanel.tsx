import React, { useState, useMemo } from 'react';
import { Realm, GmCommandEntry, LogEntry } from '../types/cluster';
import { Terminal, Play, FileText, Bug, Search, Wrench, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface GmConsolePanelProps {
  realms: Realm[];
  gmHistory: GmCommandEntry[];
  logs: LogEntry[];
  onExecuteGmCommand: (realmName: string, command: string) => Promise<void>;
  onRunLogAudit: (scope: 'permissions' | 'sql_integrity' | 'sockets' | 'crash_harvester') => Promise<void>;
  onTriggerMaintenance?: (realmIds: number[], countdownSeconds: number, reason: string) => Promise<void>;
}

export const GmConsolePanel: React.FC<GmConsolePanelProps> = ({
  realms,
  gmHistory,
  logs,
  onExecuteGmCommand,
  onRunLogAudit,
  onTriggerMaintenance
}) => {
  const [subTab, setSubTab] = useState<'console' | 'logs' | 'maintenance'>('console');
  const [selectedRealm, setSelectedRealm] = useState<string>(realms[0]?.name || 'Dalaran');
  const [commandInput, setCommandInput] = useState<string>('.server info');
  const [executing, setExecuting] = useState<boolean>(false);

  // Maintenance Coordinator State
  const [maintRealms, setMaintRealms] = useState<number[]>(realms.map((r) => r.id));
  const [maintCountdown, setMaintCountdown] = useState<number>(30);
  const [maintReason, setMaintReason] = useState<string>(
    'Scheduled database defragmentation and table optimization'
  );
  const [maintActive, setMaintActive] = useState<boolean>(false);
  const [maintNotice, setMaintNotice] = useState<string | null>(null);

  // Log filters
  const [daemonFilter, setDaemonFilter] = useState<'all' | 'bnetserver' | 'worldserver' | 'dberrors'>('all');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'INFO' | 'WARN' | 'ERROR' | 'CRASH'>('ALL');
  const [logSearch, setLogSearch] = useState<string>('');
  const [expandedStackId, setExpandedStackId] = useState<string | null>('log-5');

  const quickCommands = [
    { label: 'Server Info', cmd: '.server info' },
    { label: 'Reload Config', cmd: '.reload config' },
    { label: 'Save All Players', cmd: '.saveall' },
    { label: 'Open Tickets', cmd: '.ticket list' },
    { label: 'Broadcast Event', cmd: '.announce Icecrown Citadel 25H raid reset in 30 minutes!' },
    { label: 'Teleport Dalaran', cmd: '.tele dalaran_center ADMIN' },
    { label: 'Lookup Paladin', cmd: '.lookup player Aethelgard' }
  ];

  const handleRunCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;
    setExecuting(true);
    try {
      await onExecuteGmCommand(selectedRealm, commandInput.trim());
    } finally {
      setExecuting(false);
    }
  };

  const filteredLogs = useMemo(() => {
    return logs.filter((entry) => {
      if (daemonFilter !== 'all' && entry.daemon !== daemonFilter) return false;
      if (severityFilter !== 'ALL' && entry.severity !== severityFilter) return false;
      if (logSearch.trim() !== '') {
        const q = logSearch.toLowerCase();
        const matchMsg = entry.message.toLowerCase().includes(q);
        const matchSub = entry.subsystem.toLowerCase().includes(q);
        const matchRealm = entry.realmName.toLowerCase().includes(q);
        if (!matchMsg && !matchSub && !matchRealm) return false;
      }
      return true;
    });
  }, [logs, daemonFilter, severityFilter, logSearch]);

  const crashCount = logs.filter((l) => l.severity === 'CRASH' || l.severity === 'ERROR').length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
      {/* Sub-navigation Header */}
      <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSubTab('console')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
              subTab === 'console'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>Interactive GM Console (RA / SOAP)</span>
          </button>

          <button
            onClick={() => setSubTab('logs')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
              subTab === 'logs'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Real-Time Logs & Crash Diagnostics ({logs.length})</span>
          </button>

          <button
            onClick={() => setSubTab('maintenance')}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-2 ${
              subTab === 'maintenance'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white bg-slate-900 border border-slate-800'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Scheduled Maintenance Coordinator</span>
          </button>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          {subTab === 'console'
            ? `Target Daemon: worldserver (${selectedRealm})`
            : subTab === 'logs'
            ? `${crashCount} Errors / Crash Dumps Indexed`
            : 'Coordinated Rolling Restarts & Table Optimization'}
        </div>
      </div>

      {/* View 1: Interactive GM Console */}
      {subTab === 'console' && (
        <div className="p-6 space-y-5">
          {/* Quick Macros Bar */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span className="font-medium">Quick GM Command Macros:</span>
              <span className="font-mono text-slate-500">SecurityLevel 3 (ADMIN)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {quickCommands.map((m) => (
                <button
                  key={m.label}
                  type="button"
                  onClick={() => setCommandInput(m.cmd)}
                  className="px-2.5 py-1 text-xs font-mono text-slate-300 hover:text-amber-300 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-md transition-colors whitespace-nowrap"
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Command Runner Form */}
          <form onSubmit={handleRunCommand} className="flex flex-wrap sm:flex-nowrap gap-3">
            <select
              value={selectedRealm}
              onChange={(e) => setSelectedRealm(e.target.value)}
              className="px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-medium focus:outline-none focus:border-amber-400"
            >
              {realms.map((r) => (
                <option key={r.id} value={r.name}>
                  {r.name} (Port {r.port})
                </option>
              ))}
            </select>

            <div className="relative flex-1 min-w-[240px]">
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                placeholder="Enter TrinityCore GM command (e.g. .server info, .announce, .tele, .lookup player)..."
                className="w-full px-3.5 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono placeholder-slate-600 focus:outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={executing}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-75"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{executing ? 'Executing...' : 'Execute Command'}</span>
            </button>
          </form>

          {/* Terminal Output History */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-4 max-h-[380px] overflow-y-auto font-mono text-xs">
            {gmHistory.map((item) => (
              <div key={item.id} className="border-b border-slate-900 pb-3 last:border-b-0 last:pb-0">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 font-semibold">[{item.realmName}]</span>
                    <span className="text-slate-300">{item.operator}@worldserver&gt;</span>
                    <span className="text-white font-semibold">{item.command}</span>
                  </div>
                  <span className="tabular-nums text-slate-500">{item.timestamp}</span>
                </div>
                <pre
                  className={`pl-3 whitespace-pre-wrap leading-relaxed ${
                    item.status === 'warning' ? 'text-amber-200' : 'text-slate-300'
                  }`}
                >
                  {item.output}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* View 2: Real-Time Log Streamer & Crash Diagnostics */}
      {subTab === 'logs' && (
        <div className="p-6 space-y-5">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Daemon Filter */}
              <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                {(
                  [
                    { id: 'all', label: 'All Logs' },
                    { id: 'bnetserver', label: 'bnetserver.log' },
                    { id: 'worldserver', label: 'worldserver.log' },
                    { id: 'dberrors', label: 'DBErrors.log' }
                  ] as const
                ).map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDaemonFilter(d.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                      daemonFilter === d.id
                        ? 'bg-slate-800 text-white font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {/* Severity Filter */}
              <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
                {(['ALL', 'INFO', 'WARN', 'ERROR', 'CRASH'] as const).map((sev) => (
                  <button
                    key={sev}
                    onClick={() => setSeverityFilter(sev)}
                    className={`px-2.5 py-1 rounded-md font-mono transition-colors ${
                      severityFilter === sev
                        ? 'bg-slate-800 text-amber-300 font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Real Filesystem Diagnostic Audits */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="Filter subsystem or message..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="button"
                onClick={() => onRunLogAudit('permissions')}
                className="px-2.5 py-1.5 text-xs font-medium text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 rounded-lg transition-colors whitespace-nowrap"
              >
                Audit .conf Permissions (0600)
              </button>
              <button
                type="button"
                onClick={() => onRunLogAudit('sql_integrity')}
                className="px-2.5 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg transition-colors whitespace-nowrap"
              >
                Verify SQL Disk Scripts
              </button>
              <button
                type="button"
                onClick={() => onRunLogAudit('crash_harvester')}
                className="px-2.5 py-1.5 text-xs font-medium text-red-300 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg transition-colors whitespace-nowrap flex items-center gap-1.5"
                title="Run GDB symbolizer across core dumps in WoW-Server/logs/crashes/"
              >
                <Bug className="w-3.5 h-3.5" />
                <span>Harvest & Symbolize Crashes</span>
              </button>
            </div>
          </div>

          {/* Log Stream Table */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg divide-y divide-slate-900 max-h-[420px] overflow-y-auto font-mono text-xs">
            {filteredLogs.length === 0 ? (
              <div className="py-12 text-center text-slate-500 font-sans">
                No log entries match your current filter criteria.
              </div>
            ) : (
              filteredLogs.map((log) => {
                const isExpanded = expandedStackId === log.id;
                const badgeColor =
                  log.severity === 'CRASH'
                    ? 'text-red-400 font-bold'
                    : log.severity === 'ERROR'
                    ? 'text-red-400 font-semibold'
                    : log.severity === 'WARN'
                    ? 'text-amber-400 font-semibold'
                    : 'text-emerald-400';

                return (
                  <div key={log.id} className="p-3.5 hover:bg-slate-900/50 transition-colors">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-slate-500 tabular-nums">{log.timestamp}</span>
                        <span className={badgeColor}>[{log.severity}]</span>
                        <span className="text-slate-400">
                          {log.daemon} · {log.realmName}
                        </span>
                        <span className="text-slate-500">({log.subsystem})</span>
                      </div>

                      {(log.stackTrace || log.remediationHint) && (
                        <button
                          type="button"
                          onClick={() => setExpandedStackId(isExpanded ? null : log.id)}
                          className="px-2 py-0.5 text-[11px] font-sans font-medium bg-slate-800 hover:bg-slate-700 text-amber-300 rounded transition-colors flex items-center gap-1"
                        >
                          <Bug className="w-3 h-3" />
                          <span>{isExpanded ? 'Hide Diagnostics' : 'Inspect Crash / Fix'}</span>
                        </button>
                      )}
                    </div>

                    <div className="mt-1.5 text-slate-200 leading-relaxed">{log.message}</div>

                    {isExpanded && (log.stackTrace || log.remediationHint) && (
                      <div className="mt-3 p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-2.5">
                        {log.stackTrace && (
                          <div>
                            <div className="text-[11px] font-sans font-semibold text-red-400 uppercase tracking-wider mb-1">
                              GDB / Backtrace Dump:
                            </div>
                            <pre className="p-2.5 bg-slate-950 rounded border border-slate-800 text-[11px] text-red-200 overflow-x-auto leading-relaxed">
                              {log.stackTrace}
                            </pre>
                          </div>
                        )}
                        {log.remediationHint && (
                          <div className="flex items-start gap-2 text-xs font-sans text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded">
                            <Wrench className="w-4 h-4 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold">Automated Remediation Advice: </span>
                              <span>{log.remediationHint}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* View 3: Scheduled Realm Maintenance & Rolling Restarts */}
      {subTab === 'maintenance' && (
        <div className="p-6 space-y-6">
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span>Scheduled Maintenance & In-Game Countdown Coordinator</span>
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Broadcasts synchronized <code className="text-amber-300 font-mono">.server restart &lt;seconds&gt;</code> warnings across selected realms, safely persists player states, verifies clean termination, and executes automated InnoDB defragmentation (<code className="text-cyan-300 font-mono">09_optimize_tables.sql</code>).
                </p>
              </div>
              <span className="px-2.5 py-1 text-xs font-mono font-semibold bg-amber-400/10 text-amber-300 border border-amber-400/30 rounded-lg">
                Automated Rolling Restart
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Target Realms:
                </label>
                <div className="space-y-1.5 bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                  {realms.map((r) => {
                    const isChecked = maintRealms.includes(r.id);
                    return (
                      <label key={r.id} className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setMaintRealms([...maintRealms, r.id]);
                            } else {
                              setMaintRealms(maintRealms.filter((id) => id !== r.id));
                            }
                          }}
                          className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-950 text-amber-500 focus:ring-0"
                        />
                        <span>{r.name}</span>
                        <span className="text-slate-500 font-mono text-[11px]">({r.version})</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Countdown Duration (Seconds):
                </label>
                <select
                  value={maintCountdown}
                  onChange={(e) => setMaintCountdown(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white font-mono focus:outline-none focus:border-amber-400"
                >
                  <option value={10}>10 Seconds (Quick Emergency Restart)</option>
                  <option value={30}>30 Seconds (Standard Rolling Reboot)</option>
                  <option value={60}>60 Seconds (1-Minute In-Game Warning)</option>
                  <option value={180}>180 Seconds (3-Minute Guild Notice)</option>
                  <option value={300}>300 Seconds (5-Minute Raid Warning)</option>
                </select>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Broadcasts countdown ticks at 60s, 30s, 10s, and 5s in system announcement channels.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Reason Broadcast to Players:
                </label>
                <input
                  type="text"
                  value={maintReason}
                  onChange={(e) => setMaintReason(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  placeholder="Enter broadcast notice message..."
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Displayed as red server announcement banner on connected clients.
                </p>
              </div>
            </div>

            {maintNotice && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-xs text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                <span>{maintNotice}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-2 text-xs text-amber-300/90 font-mono">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Target: {maintRealms.length} realm(s) selected ({maintCountdown}s countdown)</span>
              </div>

              <button
                type="button"
                disabled={maintActive || maintRealms.length === 0}
                onClick={async () => {
                  if (!onTriggerMaintenance) return;
                  setMaintActive(true);
                  setMaintNotice(null);
                  try {
                    await onTriggerMaintenance(maintRealms, maintCountdown, maintReason);
                    setMaintNotice(
                      `Maintenance sequence successfully initiated: Broadcasted ${maintCountdown}s countdown across ${maintRealms.length} realm(s) and triggered 09_optimize_tables.sql.`
                    );
                  } catch (err: unknown) {
                    setMaintNotice(`Failed to trigger maintenance: ${err instanceof Error ? err.message : String(err)}`);
                  } finally {
                    setMaintActive(false);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-2"
              >
                <Clock className="w-4 h-4" />
                <span>{maintActive ? 'Coordinating Maintenance...' : 'Execute Rolling Maintenance Restart'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
