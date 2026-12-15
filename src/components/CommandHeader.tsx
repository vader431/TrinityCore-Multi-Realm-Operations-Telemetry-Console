import React from 'react';
import {
  RefreshCw,
  SlidersHorizontal,
  Wifi,
  ChevronRight,
  Database,
  Shield,
  Server,
  Users,
  Terminal,
  Download
} from 'lucide-react';
import { ClusterStatus } from '../types/cluster';

interface CommandHeaderProps {
  activeTab: string;
  isDense: boolean;
  onToggleDense: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  clusterStatus: ClusterStatus;
}

export const CommandHeader: React.FC<CommandHeaderProps> = ({
  activeTab,
  isDense,
  onToggleDense,
  onRefresh,
  isRefreshing,
  clusterStatus
}) => {
  const tabMetadata: Record<
    string,
    { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    realms: {
      title: 'Realms & Console',
      subtitle: 'Multi-realm daemons, telemetry & live GM console',
      icon: Server
    },
    armory: {
      title: 'Armory & Guild Roster',
      subtitle: 'Character equipment, dual-spec talents & roster',
      icon: Users
    },
    accounts: {
      title: 'Accounts & RBAC Administration',
      subtitle: 'Security permissions, realm access & ban logs',
      icon: Shield
    },
    sql: {
      title: 'SQL Studio & Database Archives',
      subtitle: 'Direct query runner, migrations & automated mysqldump',
      icon: Database
    },
    infra: {
      title: 'Infrastructure & CLI Orchestrator',
      subtitle: 'Dual-build pipelines, systemd services & architecture',
      icon: Terminal
    },
    clients: {
      title: 'Clients & Launchers Download Center',
      subtitle: 'Auto-generated Config.wtf, Arctium patchers & verified mirrors',
      icon: Download
    }
  };

  const currentMeta = tabMetadata[activeTab] || tabMetadata.realms;
  const TabIcon = currentMeta.icon;
  const rttMs = clusterStatus.bnetRttMs ?? 1;

  return (
    <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 shrink-0 transition-all">
      {/* Left: Command Breadcrumbs & Current Context */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="text-slate-500 hover:text-slate-300 transition-colors">Cluster</span>
          <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0" />
          <div className="flex items-center gap-1.5 text-amber-300 font-semibold font-sans">
            <TabIcon className="w-3.5 h-3.5 text-amber-400" />
            <span className="truncate">{currentMeta.title}</span>
          </div>
        </div>

        <span className="hidden xl:inline text-slate-700">|</span>

        {/* Quiet context metadata - zero pill discipline */}
        <span className="hidden xl:inline text-[11px] text-slate-400 font-mono truncate">
          {currentMeta.subtitle}
        </span>
      </div>

      {/* Right: Telemetry pill-free stats, Dense Mode toggle, Audit button */}
      <div className="flex items-center gap-3 shrink-0">
        {/* Real-time loopback socket status */}
        <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-900/80 border border-slate-800/80 text-[11px] font-mono">
          <div
            className={`flex items-center gap-1.5 ${
              clusterStatus.bnetOnline ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                clusterStatus.bnetOnline ? 'bg-emerald-400 animate-pulse' : 'bg-red-500'
              }`}
            />
            <Wifi className="w-3 h-3" />
            <span>
              {clusterStatus.dbHost}:{clusterStatus.bnetPort}
            </span>
          </div>
          <span className="text-slate-600">·</span>
          <span className="text-slate-400">RTT {rttMs}ms</span>
          <span className="text-slate-600">·</span>
          <div className="flex items-center gap-1 text-slate-300">
            <Users className="w-3 h-3 text-cyan-400" />
            <span>{clusterStatus.totalOnline} online</span>
          </div>
        </div>

        {/* High-Density Dense Mode Toggle */}
        <button
          onClick={onToggleDense}
          title={isDense ? 'Switch to Standard Layout' : 'Switch to High-Density Compact Layout'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
            isDense
              ? 'bg-amber-400/15 text-amber-300 border-amber-400/40 shadow-sm shadow-amber-500/10'
              : 'bg-slate-900/80 text-slate-300 hover:text-white border-slate-800/80 hover:bg-slate-800'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden md:inline font-mono text-[11px]">
            {isDense ? 'Dense Mode' : 'Standard'}
          </span>
        </button>

        {/* Primary Socket Probe Action */}
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 rounded-lg transition-all shadow-md shadow-amber-500/20 whitespace-nowrap disabled:opacity-75 font-sans"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Auditing...' : 'Audit Sockets'}</span>
        </button>
      </div>
    </header>
  );
};
