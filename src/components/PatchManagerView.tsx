import React, { useState, useEffect, useCallback } from 'react';
import {
  Realm,
  PatchHistoryEntry,
  PatchPoolStatus,
  LogEntry
} from '../types/cluster';
import {
  GitBranch,
  GitCommit,
  PackageCheck,
  RefreshCw,
  CheckCircle2,
  ArrowUpCircle,
  Cpu,
  FolderSync,
  Clock,
  RotateCcw,
  AlertTriangle,
  Check,
  X
} from 'lucide-react';
import { WotlkFrostIcon, TwwTitanIcon } from './FactionIcons';

interface PatchManagerViewProps {
  realms: Realm[];
  initialHistory?: PatchHistoryEntry[];
  onPatchApplied?: (data: {
    realms?: Realm[];
    patchHistory?: PatchHistoryEntry[];
    logs?: LogEntry[];
  }) => void;
}

export const PatchManagerView: React.FC<PatchManagerViewProps> = ({
  realms,
  initialHistory = [],
  onPatchApplied
}) => {
  const [pools, setPools] = useState<PatchPoolStatus[]>([]);
  const [patchHistory, setPatchHistory] = useState<PatchHistoryEntry[]>(initialHistory);
  const [selectedRealmIds, setSelectedRealmIds] = useState<number[]>(realms.map((r) => r.id));
  const [operation, setOperation] = useState<'full_rollout' | 'binary_patch' | 'data_sync'>('full_rollout');
  const [customRevision, setCustomRevision] = useState<string>('');
  const [tdbSync, setTdbSync] = useState<boolean>(true);
  const [applying, setApplying] = useState<boolean>(false);
  const [rollingBackId, setRollingBackId] = useState<string | null>(null);
  const [confirmRollbackId, setConfirmRollbackId] = useState<string | null>(null);
  const [loadingPools, setLoadingPools] = useState<boolean>(false);
  const [lastResultBanner, setLastResultBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const fetchPatchStatus = useCallback(async () => {
    setLoadingPools(true);
    try {
      const res = await fetch('/api/patches/status');
      if (res.ok) {
        const data = await res.json();
        if (data.pools) setPools(data.pools);
        if (data.patchHistory) setPatchHistory(data.patchHistory);
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Failed to verify disk patch manifests.'
      );
    } finally {
      setLoadingPools(false);
    }
  }, []);

  useEffect(() => {
    fetchPatchStatus();
  }, [fetchPatchStatus]);

  const toggleRealmSelection = (id: number) => {
    setSelectedRealmIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleTriggerPatch = async (
    overrideRealmIds?: number[],
    overrideOperation?: 'full_rollout' | 'binary_patch' | 'data_sync'
  ) => {
    const targetIds = overrideRealmIds || selectedRealmIds;
    const targetOp = overrideOperation || operation;
    if (targetIds.length === 0) return;

    setApplying(true);
    setLastResultBanner(null);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/patches/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          realmIds: targetIds,
          operation: targetOp,
          targetRevision: customRevision.trim() || undefined,
          tdbSync
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Patch deployment failed.');
        return;
      }
      if (data.pools) setPools(data.pools);
      if (data.patchHistory) setPatchHistory(data.patchHistory);
      if (data.entry?.summary) {
        setLastResultBanner(data.entry.summary);
      }
      setCustomRevision('');
      if (onPatchApplied) {
        onPatchApplied({
          realms: data.realms,
          patchHistory: data.patchHistory,
          logs: data.logs
        });
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Network error while dispatching patch.'
      );
    } finally {
      setApplying(false);
    }
  };

  const handleRollbackEntry = async (entry: PatchHistoryEntry) => {
    setRollingBackId(entry.id);
    setLastResultBanner(null);
    setErrorBanner(null);
    try {
      const res = await fetch('/api/patches/rollback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryId: entry.id })
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'Rollback operation failed.');
        return;
      }
      if (data.pools) setPools(data.pools);
      if (data.patchHistory) setPatchHistory(data.patchHistory);
      if (data.entry?.summary) {
        setLastResultBanner(data.entry.summary);
      }
      setConfirmRollbackId(null);
      if (onPatchApplied) {
        onPatchApplied({
          realms: data.realms,
          patchHistory: data.patchHistory,
          logs: data.logs
        });
      }
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Network error while executing rollback.'
      );
    } finally {
      setRollingBackId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 shadow-xl shadow-black/30">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-xl font-bold text-white tracking-tight">
                Core Version & Client Asset Patch Manager
              </h2>
              <span className="text-xs font-mono text-amber-400">
                Dual-Branch Rollout Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-3xl">
              Inspect active <span className="font-mono text-amber-300">worldserver</span> / <span className="font-mono text-amber-300">bnetserver</span> Git revisions across realms and trigger physical binary compilation or version-scoped client data asset updates (<span className="font-mono text-slate-300">dbc, gt, Cameras, maps, vmaps, mmaps</span>).
            </p>
          </div>

          <button
            onClick={fetchPatchStatus}
            disabled={loadingPools}
            className="px-3.5 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl transition-colors flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${loadingPools ? 'animate-spin' : ''}`} />
            <span>Verify Disk Manifests</span>
          </button>
        </div>

        {lastResultBanner && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3 text-xs text-emerald-300">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-mono">{lastResultBanner}</span>
            </div>
            <button
              onClick={() => setLastResultBanner(null)}
              className="text-slate-400 hover:text-white text-[11px] font-mono"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorBanner && (
          <div className="mt-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-3 text-xs text-rose-300">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="font-mono">{errorBanner}</span>
            </div>
            <button
              onClick={() => setErrorBanner(null)}
              className="text-slate-400 hover:text-white text-[11px] font-mono"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Section 1: Version-Scoped Upstream Core & Asset Pool Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {pools.map((pool) => {
          const isClassic = pool.poolId === '3.4.3_54261';
          const CrestIcon = isClassic ? WotlkFrostIcon : TwwTitanIcon;
          const isUpToDate = pool.installedRevision === pool.latestUpstreamRevision;
          const matchingRealms = realms.filter((r) =>
            isClassic
              ? r.version.includes('3.4.3') || r.version.includes('54261')
              : !r.version.includes('3.4.3') && !r.version.includes('54261')
          );

          return (
            <div
              key={pool.poolId}
              className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-5 shadow-lg shadow-black/20"
            >
              <div>
                {/* Pool Header */}
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2.5 rounded-xl border ${
                        isClassic
                          ? 'bg-cyan-950/40 border-cyan-500/30 text-cyan-400'
                          : 'bg-amber-950/40 border-amber-500/30 text-amber-400'
                      }`}
                    >
                      <CrestIcon size={22} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-white">
                          {pool.versionLabel}
                        </h3>
                        <span className="text-xs font-mono text-slate-400">
                          · {pool.branch}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">
                        Data Pool: <span className="text-emerald-400">{pool.dataDirPath}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs">
                    <span
                      className={
                        isUpToDate
                          ? 'text-emerald-400 font-semibold'
                          : 'text-amber-300 font-semibold'
                      }
                    >
                      {isUpToDate ? 'UP TO DATE' : 'UPDATE AVAILABLE'}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {pool.tdbRelease}
                    </div>
                  </div>
                </div>

                {/* Core Revision Comparison */}
                <div className="grid grid-cols-2 gap-3 my-4">
                  <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <GitCommit className="w-3.5 h-3.5 text-slate-400" />
                      <span>Installed Core Rev</span>
                    </div>
                    <div className="text-sm font-bold font-mono text-white mt-1">
                      #{pool.installedRevision}
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/80">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5 text-amber-400" />
                      <span>Upstream Branch Head</span>
                    </div>
                    <div className="text-sm font-bold font-mono text-amber-300 mt-1">
                      #{pool.latestUpstreamRevision}
                    </div>
                  </div>
                </div>

                {/* Subdirectory Asset Integrity */}
                <div>
                  <div className="text-xs font-semibold text-slate-300 mb-2 flex items-center justify-between">
                    <span>Extracted Client Data Directories</span>
                    <span className="font-mono text-[11px] text-slate-400">
                      {pool.subdirectories.filter((s) => s.present).length}/{pool.subdirectories.length} Present
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {pool.subdirectories.map((sub) => (
                      <div
                        key={sub.name}
                        className="px-2.5 py-2 bg-slate-950/80 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs font-mono"
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              sub.present ? 'bg-emerald-400' : 'bg-red-500'
                            }`}
                          />
                          <span className="text-slate-200 truncate">{sub.name}/</span>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          {sub.checksumShort ? sub.checksumShort.slice(0, 6) : 'OK'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Pool Rollout Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-slate-400">
                  Bound Realms:{' '}
                  <span className="text-slate-200 font-semibold">
                    {matchingRealms.map((r) => r.name).join(', ') || 'None'}
                  </span>
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handleTriggerPatch(
                        matchingRealms.map((r) => r.id),
                        'binary_patch'
                      )
                    }
                    disabled={applying || matchingRealms.length === 0}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Patch Binaries</span>
                  </button>

                  <button
                    onClick={() =>
                      handleTriggerPatch(
                        matchingRealms.map((r) => r.id),
                        'data_sync'
                      )
                    }
                    disabled={applying || matchingRealms.length === 0}
                    className="px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <FolderSync className="w-3.5 h-3.5" />
                    <span>Sync Data Pool</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Section 2: Realm-by-Realm Core Version Table & Batch Rollout Coordinator */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Active Realms Version Inventory */}
        <div className="lg:col-span-2 bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden flex flex-col justify-between">
          <div>
            <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white">
                  Per-Realm Core Binary & Data Asset Versions
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select realms to include in coordinated binary or client data updates.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {selectedRealmIds.length} of {realms.length} selected
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Target</th>
                    <th className="py-3 px-4">Realm & Branch</th>
                    <th className="py-3 px-4">Core Revision</th>
                    <th className="py-3 px-4">TDB Schema</th>
                    <th className="py-3 px-4">Last Binary Patch</th>
                    <th className="py-3 px-4 text-right">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {realms.map((r) => {
                    const isChecked = selectedRealmIds.includes(r.id);
                    const isClassic = r.version.includes('3.4.3') || r.version.includes('54261');
                    return (
                      <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleRealmSelection(r.id)}
                            className="rounded border-slate-700 bg-slate-950 text-amber-400 focus:ring-0 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 px-4 font-sans">
                          <div className="font-bold text-white">{r.name}</div>
                          <div className="text-[11px] font-mono text-slate-400">
                            {r.version} · {r.coreBranch || (isClassic ? 'wotlk_classic' : 'master')}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-amber-300 font-semibold">
                            #{r.coreRevision || (isClassic ? 'a4c8f19e2b4d' : '7f92d04c81e5')}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-emerald-400">
                          {r.tdbVersion || (isClassic ? 'TDB 343.24111' : 'TDB 1110.25021')}
                        </td>
                        <td className="py-3 px-4 text-slate-400 tabular-nums">
                          {r.binaryLastPatched || '2026-11-10 04:15:00'}
                        </td>
                        <td className="py-3 px-4 text-right font-sans">
                          <button
                            onClick={() => handleTriggerPatch([r.id], 'full_rollout')}
                            disabled={applying}
                            className="px-2.5 py-1 text-xs font-semibold text-amber-300 hover:text-slate-950 bg-amber-400/10 hover:bg-amber-400 border border-amber-400/30 rounded-lg transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            <ArrowUpCircle className="w-3.5 h-3.5" />
                            <span>Rollout</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="px-6 py-3 bg-slate-950/60 border-t border-slate-800/80 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Manifests staged in: data/Realms/&lt;Realm&gt;/bin/CORE_VERSION.json</span>
            <span>chmod 755 (binaries) · chmod 600 (configs)</span>
          </div>
        </div>

        {/* Right Column: Batch Update Trigger Form */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-amber-400" />
                <span>Batch Update Dispatcher</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Deploy updated core binaries or re-verify client map/DBC pools across selected realms.
              </p>
            </div>

            {/* Operation Mode Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Update Scope:
              </label>
              <div className="space-y-1.5">
                {(
                  [
                    {
                      id: 'full_rollout',
                      label: 'Full Binary + Data Pool Rollout',
                      desc: 'Updates worldserver/bnetserver binaries and syncs DBC/Map manifests'
                    },
                    {
                      id: 'binary_patch',
                      label: 'Core Binaries Only (worldserver / bnetserver)',
                      desc: 'Compiles and links updated branch binaries into Realms/<Name>/bin'
                    },
                    {
                      id: 'data_sync',
                      label: 'Client Data Assets & TDB Sync Only',
                      desc: 'Re-extracts and verifies version-scoped DBC, GT, Maps, VMaps & MMaps'
                    }
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOperation(opt.id)}
                    className={`w-full text-left p-2.5 rounded-xl border transition-all ${
                      operation === opt.id
                        ? 'bg-amber-400/10 border-amber-400/50 text-white'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <div className="text-xs font-semibold flex items-center justify-between">
                      <span>{opt.label}</span>
                      {operation === opt.id && (
                        <span className="w-2 h-2 rounded-full bg-amber-400" />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Target Commit Hash */}
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Target Git Commit Revision (Optional):
              </label>
              <input
                type="text"
                value={customRevision}
                onChange={(e) => setCustomRevision(e.target.value)}
                placeholder="Leave blank for latest upstream HEAD..."
                className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono placeholder-slate-600 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* TDB Sync Checkbox */}
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={tdbSync}
                onChange={(e) => setTdbSync(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-amber-400 focus:ring-0"
              />
              <span>Synchronize TDB world schema release metadata</span>
            </label>
          </div>

          <button
            onClick={() => handleTriggerPatch()}
            disabled={applying || selectedRealmIds.length === 0}
            className="w-full py-2.5 px-4 text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-xl transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <ArrowUpCircle className="w-4 h-4" />
            <span>
              {applying
                ? 'Deploying Patch Rollout...'
                : `Execute Rollout (${selectedRealmIds.length} Realm${selectedRealmIds.length === 1 ? '' : 's'})`}
            </span>
          </button>
        </div>
      </div>

      {/* Section 3: Persistent Patch & Rollout Audit Ledger */}
      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 bg-slate-950/60 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">
              Patch & Rollout Audit Ledger
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {patchHistory.length} Verified Operations
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Operation</th>
                <th className="py-3 px-4">Target Realms</th>
                <th className="py-3 px-4">Revision Transition</th>
                <th className="py-3 px-4">SHA-256 Digest</th>
                <th className="py-3 px-4 text-right">Duration</th>
                <th className="py-3 px-4">Summary</th>
                <th className="py-3 px-4 text-right">Recovery</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {patchHistory.map((item) => {
                const isConfirming = confirmRollbackId === item.id;
                const isRollingBackThis = rollingBackId === item.id;
                const isBusy = applying || rollingBackId !== null;
                const opLabel =
                  item.operation === 'binary_patch'
                    ? 'BINARY_PATCH'
                    : item.operation === 'data_sync'
                    ? 'DATA_SYNC'
                    : item.operation === 'rollback'
                    ? 'ROLLBACK'
                    : 'FULL_ROLLOUT';

                return (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 px-4 text-slate-300 tabular-nums whitespace-nowrap">
                      {item.timestamp}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`font-semibold ${
                          item.operation === 'rollback'
                            ? 'text-rose-400'
                            : 'text-amber-300'
                        }`}
                      >
                        {opLabel}
                      </span>
                      {item.status === 'rolled_back' && (
                        <div className="text-[10px] text-rose-400/90 font-normal mt-0.5">
                          REVERTED
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-white font-sans font-semibold whitespace-nowrap">
                      {item.targetRealms.join(', ')}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-slate-400">#{item.fromRevision}</span>
                      <span className="text-slate-600 mx-1.5">→</span>
                      <span
                        className={`font-semibold ${
                          item.operation === 'rollback'
                            ? 'text-amber-300'
                            : 'text-emerald-400'
                        }`}
                      >
                        #{item.toRevision}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-400 whitespace-nowrap">
                      {item.sha256Digest}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-300 tabular-nums whitespace-nowrap">
                      {item.elapsedMs}ms
                    </td>
                    <td className="py-3 px-4 text-slate-300 font-sans">
                      {item.summary}
                    </td>
                    <td className="py-3 px-4 text-right font-sans whitespace-nowrap">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRollbackEntry(item)}
                            disabled={isBusy}
                            title={`Revert ${item.targetRealms.join(', ')} to #${item.fromRevision}`}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-500 border border-rose-400/40 rounded-lg transition-colors inline-flex items-center gap-1 disabled:opacity-50"
                          >
                            {isRollingBackThis ? (
                              <RefreshCw className="w-3 h-3 animate-spin" />
                            ) : (
                              <Check className="w-3 h-3" />
                            )}
                            <span>
                              {isRollingBackThis
                                ? 'Reverting...'
                                : `Revert #${item.fromRevision.slice(0, 7)}`}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRollbackId(null)}
                            disabled={isBusy}
                            title="Cancel rollback"
                            className="p-1 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmRollbackId(item.id)}
                          disabled={isBusy}
                          title={`Rollback ${item.targetRealms.join(', ')} to #${item.fromRevision}`}
                          className="px-2.5 py-1 text-xs font-semibold text-rose-300 hover:text-white bg-rose-500/10 hover:bg-rose-600/80 border border-rose-500/30 rounded-lg transition-colors inline-flex items-center gap-1.5 disabled:opacity-50"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Rollback</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
