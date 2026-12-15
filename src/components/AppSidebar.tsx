import React from 'react';
import {
  Server,
  Shield,
  Users,
  Database,
  Terminal,
  Download,
  ChevronLeft,
  ChevronRight,
  Zap
} from 'lucide-react';
import { ClusterStatus } from '../types/cluster';

export interface NavWorkspaceItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  badgeTone?: 'emerald' | 'amber' | 'cyan' | 'purple';
}

interface AppSidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  clusterStatus: ClusterStatus;
  onlineRealmsCount: number;
  totalRealmsCount: number;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  activeTab,
  setActiveTab,
  collapsed,
  onToggleCollapse,
  clusterStatus,
  onlineRealmsCount,
  totalRealmsCount
}) => {
  const workspaces: NavWorkspaceItem[] = [
    {
      id: 'realms',
      label: 'Realms & Console',
      shortLabel: 'Realms',
      icon: Server,
      badge: `${onlineRealmsCount}/${totalRealmsCount}`,
      badgeTone: 'emerald'
    },
    {
      id: 'armory',
      label: 'Armory & Guilds',
      shortLabel: 'Armory',
      icon: Users,
      badge: `${clusterStatus.totalOnline}`,
      badgeTone: 'cyan'
    },
    {
      id: 'accounts',
      label: 'Accounts & RBAC',
      shortLabel: 'RBAC',
      icon: Shield
    },
    {
      id: 'sql',
      label: 'SQL Studio & Backups',
      shortLabel: 'SQL',
      icon: Database
    },
    {
      id: 'infra',
      label: 'Infra Orchestrator',
      shortLabel: 'Infra',
      icon: Terminal,
      badge: 'Dual-Build',
      badgeTone: 'amber'
    },
    {
      id: 'clients',
      label: 'Clients & Launchers',
      shortLabel: 'Clients',
      icon: Download,
      badge: '3.4.3 / 11.1',
      badgeTone: 'cyan'
    }
  ];

  return (
    <aside
      className={`relative z-40 bg-slate-950/95 border-r border-slate-800/80 backdrop-blur-xl flex flex-col transition-all duration-300 ease-in-out shrink-0 select-none ${
        collapsed ? 'w-[72px]' : 'w-[260px]'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0 border border-amber-300/30">
            <Zap className="w-5 h-5 text-slate-950 fill-slate-950" />
          </div>
          {!collapsed && (
            <div className="flex flex-col truncate">
              <span className="text-sm font-bold tracking-tight text-white font-sans truncate">
                TrinityCore
              </span>
              <span className="text-[11px] font-mono text-amber-400/90 truncate">
                Command Deck
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          title={collapsed ? 'Expand Sidebar (Ctrl+[)' : 'Collapse Sidebar (Ctrl+[)'}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors shrink-0"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 text-amber-400" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Workspace Navigation Links */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        <div className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-500">
          {!collapsed ? 'Cluster Workspaces' : '•'}
        </div>

        {workspaces.map((item) => {
          const isActive = activeTab === item.id;
          const Icon = item.icon;

          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all group relative ${
                isActive
                  ? 'bg-gradient-to-r from-amber-400/15 to-transparent text-amber-300 border border-amber-400/40 shadow-sm shadow-amber-500/10'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'
              }`}
              title={collapsed ? `${item.label} (${item.badge || ''})` : undefined}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform ${
                  isActive ? 'text-amber-400 scale-110' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />

              {!collapsed && (
                <div className="flex-1 flex items-center justify-between text-left truncate">
                  <span className="truncate">{item.label}</span>
                  {item.badge && (
                    <span
                      className={`ml-2 px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums ${
                        item.badgeTone === 'emerald'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : item.badgeTone === 'cyan'
                          ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                          : 'bg-amber-400/15 text-amber-300 border border-amber-400/30'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
              )}

              {/* Active Indicator Bar on Edge */}
              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1 bg-amber-400 rounded-r-full shadow-sm shadow-amber-400" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Daemon Health Indicator in Sidebar Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-slate-950/80 shrink-0">
        {!collapsed ? (
          <div className="p-2.5 bg-slate-900/80 rounded-xl border border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-medium">BnetServer</span>
              <span
                className={`font-mono font-semibold ${
                  clusterStatus.bnetOnline ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                :{clusterStatus.bnetPort} {clusterStatus.bnetOnline ? 'LIVE' : 'DOWN'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-medium">MariaDB 11.4</span>
              <span
                className={`font-mono font-semibold ${
                  clusterStatus.dbOnline ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                :{clusterStatus.dbPort} {clusterStatus.dbOnline ? 'LIVE' : 'DOWN'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-1 border-t border-slate-800/60">
              <span>Dual-Build</span>
              <span>3.4.3 & 11.1.0</span>
            </div>
          </div>
        ) : (
          <div
            className="flex flex-col items-center gap-1.5 py-1"
            title={`Core Daemons: Bnet :${clusterStatus.bnetPort} (${
              clusterStatus.bnetOnline ? 'ONLINE' : 'OFFLINE'
            }) & MariaDB :${clusterStatus.dbPort} (${clusterStatus.dbOnline ? 'ONLINE' : 'OFFLINE'})`}
          >
            <span
              className={`w-2.5 h-2.5 rounded-full ring-2 ${
                clusterStatus.bnetOnline && clusterStatus.dbOnline
                  ? 'bg-emerald-500 ring-emerald-500/20 animate-pulse'
                  : 'bg-red-500 ring-red-500/20'
              }`}
            />
            <span className="text-[10px] font-mono text-slate-400">
              {clusterStatus.bnetOnline && clusterStatus.dbOnline ? 'OK' : 'WARN'}
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};
