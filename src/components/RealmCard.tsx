import React from 'react';
import { Realm } from '../types/cluster';
import { Users, Shield, Cpu, Activity, Settings, Power, Clock, Wifi } from 'lucide-react';
import { AllianceLionIcon, HordeCrestIcon, WotlkFrostIcon, TwwTitanIcon } from './FactionIcons';
import { Sparkline } from './Sparkline';

interface RealmCardProps {
  realm: Realm;
  onViewPlayers: (realm: Realm) => void;
  onViewDemographics: (realm: Realm) => void;
  onViewConfig: (realm: Realm) => void;
  onToggleStatus: (realmId: number) => void;
  isDense?: boolean;
}

export const RealmCard: React.FC<RealmCardProps> = ({
  realm,
  onViewPlayers,
  onViewDemographics,
  onViewConfig,
  onToggleStatus,
  isDense = false
}) => {
  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${days}d ${hours}h ${mins}m`;
  };

  const totalFaction = realm.allianceCount + realm.hordeCount;
  const alliancePercent = totalFaction > 0 ? Math.round((realm.allianceCount / totalFaction) * 100) : 50;
  const hordePercent = 100 - alliancePercent;
  const capacityPercent = Math.min(100, Math.round((realm.onlinePlayers / realm.maxPlayers) * 100));

  const isOnline = realm.status === 'online';

  // Determine expansion theme icon & accent tone
  const isClassicWotlk = realm.version.includes('3.4.3') || realm.name.toLowerCase().includes('dalaran');
  const ExpansionCrest = isClassicWotlk ? WotlkFrostIcon : TwwTitanIcon;
  const expansionLabel = isClassicWotlk ? 'WotLK Classic (3.4.3)' : 'The War Within (11.1.0)';
  const crestColorClass = isClassicWotlk ? 'text-cyan-400' : 'text-amber-400';

  // Use real measured TCP socket RTT history from server telemetry
  const baseLatency = realm.latencyMs || 1;
  const latencyHistory =
    realm.latencyHistory && realm.latencyHistory.length >= 2
      ? realm.latencyHistory
      : [baseLatency, baseLatency];

  return (
    <div
      className={`relative bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl transition-all duration-300 hover:border-slate-700/90 shadow-xl shadow-black/40 overflow-hidden group ${
        isDense ? 'p-4' : 'p-6'
      }`}
    >
      {/* Subtle top accent gradient */}
      <div
        className={`absolute top-0 left-0 right-0 h-[2px] transition-opacity duration-300 ${
          isClassicWotlk
            ? 'bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent'
            : 'bg-gradient-to-r from-transparent via-amber-400/50 to-transparent'
        } opacity-0 group-hover:opacity-100`}
      />

      {/* Realm Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-800/80">
        <div className="flex items-start gap-3.5">
          <div
            className={`p-2.5 rounded-xl border shrink-0 mt-0.5 shadow-md ${
              isClassicWotlk
                ? 'bg-cyan-950/40 border-cyan-500/30 shadow-cyan-500/10'
                : 'bg-amber-950/40 border-amber-500/30 shadow-amber-500/10'
            }`}
            title={expansionLabel}
          >
            <ExpansionCrest className={crestColorClass} size={22} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-xl font-bold text-white tracking-tight font-sans">
                {realm.name}
              </h3>
              <span className="font-mono text-xs font-semibold text-amber-300/90">
                {realm.version}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400 font-mono tabular-nums">
                RealmID {realm.id} · Port {realm.port}
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-xs text-slate-400 font-mono">
                {realm.type} ({realm.rates})
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              {realm.description}
            </p>
          </div>
        </div>

        {/* Live Sparkline & Status */}
        <div className="flex items-center gap-4 shrink-0">
          {/* Latency Sparkline */}
          <div className="hidden sm:flex flex-col items-end">
            <div className="flex items-center gap-1.5 text-xs font-mono">
              <span className="text-slate-400">Ping</span>
              <span className="text-slate-200 font-bold tabular-nums">{realm.latencyMs}ms</span>
            </div>
            <Sparkline
              data={latencyHistory}
              color={isOnline ? (realm.latencyMs < 30 ? '#10B981' : '#F59E0B') : '#EF4444'}
              width={76}
              height={20}
              className="mt-1"
            />
          </div>

          <div className="h-8 w-[1px] bg-slate-800/80 hidden sm:block" />

          {/* Status Indicator */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                isOnline
                  ? 'bg-emerald-400 ring-4 ring-emerald-400/20 animate-pulse'
                  : 'bg-red-500 ring-4 ring-red-500/20'
              }`}
            />
            <span
              className={`font-semibold tracking-wider ${
                isOnline ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {realm.status.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Telemetry, Faction Balance & Parameters */}
      <div
        className={`grid grid-cols-1 md:grid-cols-3 gap-6 border-b border-slate-800/80 ${
          isDense ? 'py-3.5' : 'py-5'
        }`}
      >
        {/* Population & Load */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
              <span className="font-semibold text-slate-300">Online Population</span>
              <span className="font-mono tabular-nums text-slate-200 font-bold">
                {realm.onlinePlayers} / {realm.maxPlayers}
              </span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/80 shadow-inner">
              <div
                className="bg-gradient-to-r from-amber-500 to-amber-300 h-full rounded-full transition-all duration-500 shadow-sm shadow-amber-400/40"
                style={{ width: `${capacityPercent}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-400 mt-2 font-mono">
            <span>Peak: {realm.peakPlayers} players</span>
            <span className="text-amber-300 font-semibold">{capacityPercent}% capacity</span>
          </div>
        </div>

        {/* Authentic Faction Balance Meter with Lions & Crests */}
        <div className="flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs mb-1.5 font-sans">
              <div className="flex items-center gap-1.5 text-blue-400 font-semibold">
                <AllianceLionIcon size={14} className="text-blue-400" />
                <span>Alliance {alliancePercent}%</span>
              </div>
              <div className="flex items-center gap-1.5 text-red-400 font-semibold">
                <span>Horde {hordePercent}%</span>
                <HordeCrestIcon size={14} className="text-red-400" />
              </div>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden flex border border-slate-800/80 shadow-inner">
              <div
                className="bg-gradient-to-r from-blue-600 to-blue-400 h-full transition-all duration-500 shadow-sm shadow-blue-500/40"
                style={{ width: `${alliancePercent}%` }}
              />
              <div
                className="bg-gradient-to-r from-red-500 to-red-600 h-full transition-all duration-500 shadow-sm shadow-red-500/40"
                style={{ width: `${hordePercent}%` }}
              />
            </div>
          </div>
          <div className="flex justify-between items-center text-xs text-slate-400 mt-2 font-mono">
            <span className="text-blue-400/90">{realm.allianceCount} online</span>
            <span className="text-red-400/90">{realm.hordeCount} online</span>
          </div>
        </div>

        {/* Engine Specs & Scoped Data Pool */}
        <div className="text-xs space-y-1.5 font-mono text-slate-300 bg-slate-950/70 p-3 rounded-xl border border-slate-800/80">
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-sans">Daemon Uptime:</span>
            <span className="text-slate-200 font-medium">{formatUptime(realm.uptimeSeconds)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-sans">DataDir:</span>
            <span className="truncate max-w-[170px] text-emerald-400" title={realm.config?.dataDir}>
              {realm.config?.dataDir || (isClassicWotlk ? 'data/3.4.3_54261' : 'data/11.1.0_60257')}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400 font-sans">Databases:</span>
            <span className="truncate max-w-[170px] text-slate-400" title={`${realm.dbWorld} · ${realm.dbCharacters}`}>
              {realm.dbWorld} · {realm.dbCharacters}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div
        className={`flex flex-wrap items-center justify-between gap-3 ${
          isDense ? 'pt-3' : 'pt-4'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onViewPlayers(realm)}
            className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700 hover:text-white rounded-lg transition-colors border border-slate-700/60 flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5 text-cyan-400" />
            <span>Player Census ({realm.onlinePlayers})</span>
          </button>

          <button
            onClick={() => onViewDemographics(realm)}
            className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700 hover:text-white rounded-lg transition-colors border border-slate-700/60 flex items-center gap-1.5"
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>Demographics</span>
          </button>

          <button
            onClick={() => onViewConfig(realm)}
            className="px-3 py-1.5 text-xs font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700 hover:text-white rounded-lg transition-colors border border-slate-700/60 flex items-center gap-1.5"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span>Config (.conf)</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onToggleStatus(realm.id)}
            className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 border shadow-sm ${
              isOnline
                ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/30 shadow-red-500/5'
                : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/30 shadow-emerald-500/5'
            }`}
          >
            <Power className="w-3.5 h-3.5" />
            <span>{isOnline ? 'Stop Daemon' : 'Start Daemon'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
