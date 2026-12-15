import React from 'react';
import { ClusterStatus } from '../types/cluster';
import { Server, Database, FolderArchive, Users, Activity } from 'lucide-react';
import { Sparkline } from './Sparkline';

interface ClusterOverviewProps {
  status: ClusterStatus;
  onlineRealmsCount: number;
  totalRealmsCount: number;
  isDense?: boolean;
}

export const ClusterOverview: React.FC<ClusterOverviewProps> = ({
  status,
  onlineRealmsCount,
  totalRealmsCount,
  isDense = false
}) => {
  const censusTrend =
    status.censusHistory && status.censusHistory.length >= 2
      ? status.censusHistory
      : [status.totalOnline, status.totalOnline];

  const currentTickDiff = status.worldTickDiffMs ?? 18.0;
  const tickDiffTrend =
    status.worldTickHistory && status.worldTickHistory.length >= 2
      ? status.worldTickHistory
      : [currentTickDiff, currentTickDiff];

  const allAssetsReady =
    status.sharedAssetsFound.dbc &&
    status.sharedAssetsFound.maps &&
    status.sharedAssetsFound.vmaps &&
    status.sharedAssetsFound.mmaps;

  const totalSchemasCount = 1 + totalRealmsCount * 2;

  return (
    <div
      className={`bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl transition-all shadow-xl shadow-black/30 ${
        isDense ? 'p-3 mb-4' : 'p-5 mb-6'
      }`}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* KPI 1: Central Auth Daemon */}
        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/70 hover:border-slate-700/80 transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Central Auth</span>
            <div className="p-1 rounded bg-slate-900 border border-slate-800 text-amber-400 group-hover:text-amber-300 transition-colors">
              <Server className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight text-white font-mono tabular-nums">
                Port {status.bnetPort}
              </span>
              <span
                className={`text-[11px] font-medium font-mono flex items-center gap-1 ${
                  status.bnetOnline ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    status.bnetOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'
                  }`}
                />
                {status.bnetOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 truncate">
              bnetserver (RTT {status.bnetRttMs ?? 1}ms)
            </div>
          </div>
        </div>

        {/* KPI 2: MariaDB Database Engine */}
        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/70 hover:border-slate-700/80 transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Database Engine</span>
            <div className="p-1 rounded bg-slate-900 border border-slate-800 text-cyan-400 group-hover:text-cyan-300 transition-colors">
              <Database className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight text-white font-mono tabular-nums">
                {status.dbHost}:{status.dbPort}
              </span>
              <span
                className={`text-[11px] font-medium font-mono ${
                  status.dbOnline ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {status.dbOnline ? '11.4 LIVE' : 'OFFLINE'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 truncate">
              {totalSchemasCount} Isolated Schemas ({status.dbRttMs ?? 1}ms)
            </div>
          </div>
        </div>

        {/* KPI 3: Version-Scoped Client Asset Pools */}
        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/70 hover:border-slate-700/80 transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Asset Data Pools</span>
            <div className="p-1 rounded bg-slate-900 border border-slate-800 text-purple-400 group-hover:text-purple-300 transition-colors">
              <FolderArchive className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold tracking-tight text-white font-mono tabular-nums">
                2 Build Pools
              </span>
              <span
                className={`text-[11px] font-medium font-mono ${
                  allAssetsReady ? 'text-purple-300' : 'text-amber-400'
                }`}
              >
                {allAssetsReady ? 'Verified' : 'Partial'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 font-mono truncate">
              3.4.3 & 11.1.0 data/
            </div>
          </div>
        </div>

        {/* KPI 4: World Loop Tick & Latency Trend */}
        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/70 hover:border-slate-700/80 transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">World Tick Diff</span>
            <div className="p-1 rounded bg-slate-900 border border-slate-800 text-emerald-400 group-hover:text-emerald-300 transition-colors">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold tracking-tight text-emerald-400 font-mono tabular-nums">
                  {currentTickDiff.toFixed(1)} ms
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 font-mono">
                50 Hz Target (~20ms)
              </div>
            </div>
            <Sparkline data={tickDiffTrend} color="#10B981" width={72} height={26} />
          </div>
        </div>

        {/* KPI 5: Total Online Census with Sparkline */}
        <div className="p-3 bg-slate-950/70 rounded-xl border border-slate-800/70 hover:border-slate-700/80 transition-all flex flex-col justify-between group">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span className="font-semibold text-slate-300">Active Population</span>
            <div className="p-1 rounded bg-slate-900 border border-slate-800 text-amber-400 group-hover:text-amber-300 transition-colors">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-lg font-bold tracking-tight text-white font-mono tabular-nums">
                  {status.totalOnline.toLocaleString()}
                </span>
                <span className="text-[10px] text-amber-400 font-mono">
                  {onlineRealmsCount}/{totalRealmsCount} R
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                {status.lastHealthCheck}
              </div>
            </div>
            <Sparkline data={censusTrend} color="#F59E0B" width={72} height={26} />
          </div>
        </div>
      </div>
    </div>
  );
};
