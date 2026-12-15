import React, { useState, useMemo } from 'react';
import { PlayerCharacter, Realm } from '../types/cluster';
import { X, Search, Shield, Filter, MapPin, Zap, AlertCircle } from 'lucide-react';

interface PlayerRosterModalProps {
  realm: Realm | null;
  players: PlayerCharacter[];
  onClose: () => void;
  onUnstuck: (characterName: string) => void;
}

export const PlayerRosterModal: React.FC<PlayerRosterModalProps> = ({
  realm,
  players,
  onClose,
  onUnstuck
}) => {
  const [search, setSearch] = useState('');
  const [selectedFaction, setSelectedFaction] = useState<'All' | 'Alliance' | 'Horde'>('All');
  const [selectedClass, setSelectedClass] = useState<string>('All');
  const [unstuckMessage, setUnstuckMessage] = useState<string | null>(null);

  // Filter players
  const filteredPlayers = useMemo(() => {
    return players.filter((p) => {
      // Realm filter
      if (realm && p.realmId !== realm.id) return false;
      // Faction filter
      if (selectedFaction !== 'All' && p.faction !== selectedFaction) return false;
      // Class filter
      if (selectedClass !== 'All' && p.class !== selectedClass) return false;
      // Text search
      if (search.trim() !== '') {
        const query = search.toLowerCase();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesGuild = p.guild?.toLowerCase().includes(query) ?? false;
        const matchesZone = p.zone.toLowerCase().includes(query);
        if (!matchesName && !matchesGuild && !matchesZone) return false;
      }
      return true;
    });
  }, [players, realm, selectedFaction, selectedClass, search]);

  const getClassColor = (className: string) => {
    switch (className) {
      case 'Warrior': return 'text-amber-700';
      case 'Paladin': return 'text-pink-400';
      case 'Hunter': return 'text-green-500';
      case 'Rogue': return 'text-yellow-400';
      case 'Priest': return 'text-slate-100';
      case 'Death Knight': return 'text-red-500';
      case 'Shaman': return 'text-blue-400';
      case 'Mage': return 'text-cyan-400';
      case 'Warlock': return 'text-purple-400';
      case 'Druid': return 'text-orange-400';
      default: return 'text-slate-300';
    }
  };

  const handleTriggerUnstuck = (name: string) => {
    onUnstuck(name);
    setUnstuckMessage(`Character '${name}' homebind coordinates reset to safety!`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Player Census {realm ? `· ${realm.name} Realm` : '· Cluster Wide'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live connected session telemetry with GM privacy masking and rescue tools.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {unstuckMessage && (
          <div className="mx-5 mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400 text-xs flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 shrink-0" />
              <span>{unstuckMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setUnstuckMessage(null)}
              className="text-emerald-300 hover:text-white font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Filter Controls Bar */}
        <div className="p-5 border-b border-slate-800/80 bg-slate-950/40 flex flex-wrap items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by character, guild, or zone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* Faction Segmented Buttons */}
          <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
            {(['All', 'Alliance', 'Horde'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setSelectedFaction(f)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  selectedFaction === f
                    ? 'bg-slate-800 text-white font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Class Selector */}
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-900 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="All">All Classes</option>
            <option value="Warrior">Warrior</option>
            <option value="Paladin">Paladin</option>
            <option value="Hunter">Hunter</option>
            <option value="Rogue">Rogue</option>
            <option value="Priest">Priest</option>
            <option value="Death Knight">Death Knight</option>
            <option value="Shaman">Shaman</option>
            <option value="Mage">Mage</option>
            <option value="Warlock">Warlock</option>
            <option value="Druid">Druid</option>
          </select>
        </div>

        {/* Players Table View */}
        <div className="flex-1 overflow-y-auto">
          {filteredPlayers.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-xs">
              No active characters match the selected filters.
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-950/90 text-slate-400 border-b border-slate-800 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Character</th>
                  <th className="py-2.5 px-4">Level</th>
                  <th className="py-2.5 px-4">Class</th>
                  <th className="py-2.5 px-4">Race</th>
                  <th className="py-2.5 px-4">Faction</th>
                  <th className="py-2.5 px-4">Zone / Coordinates</th>
                  <th className="py-2.5 px-4">Guild</th>
                  <th className="py-2.5 px-4 text-right">Ping</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredPlayers.map((player) => (
                  <tr key={player.guid} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-2.5 px-4 font-sans font-medium text-white flex items-center gap-2">
                      <span>{player.name}</span>
                      {player.securityLevel >= 1 && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                          {player.securityLevel === 3 ? 'ADMIN' : 'GM'}
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-slate-300 tabular-nums">
                      {player.level}
                    </td>
                    <td className={`py-2.5 px-4 font-sans font-medium ${getClassColor(player.class)}`}>
                      {player.class}
                    </td>
                    <td className="py-2.5 px-4 font-sans text-slate-300">
                      {player.race}
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={player.faction === 'Alliance' ? 'text-blue-400' : 'text-red-400'}>
                        {player.faction}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans text-slate-300 flex items-center gap-1.5 truncate max-w-[180px]">
                      <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                      <span className="truncate">{player.zone}</span>
                    </td>
                    <td className="py-2.5 px-4 font-sans text-slate-400">
                      {player.guild || <span className="text-slate-600">—</span>}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums text-slate-400">
                      {player.latencyMs}ms
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        onClick={() => handleTriggerUnstuck(player.name)}
                        title="Reset character to homebind location (sql/custom/maintenance/10_unstuck_character.sql)"
                        className="px-2 py-1 text-[11px] font-sans text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded transition-colors"
                      >
                        Unstuck
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
          <span>Showing {filteredPlayers.length} connected characters</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
