import React from 'react';
import { Realm, PlayerCharacter } from '../types/cluster';
import { X, PieChart, Shield, Users } from 'lucide-react';

interface DemographicsModalProps {
  realm: Realm;
  players: PlayerCharacter[];
  onClose: () => void;
}

export const DemographicsModal: React.FC<DemographicsModalProps> = ({
  realm,
  players,
  onClose
}) => {
  const realmPlayers = players.filter((p) => p.realmId === realm.id);
  const total = realmPlayers.length || 1;

  // Class counts
  const classCounts: Record<string, number> = {};
  const raceCounts: Record<string, number> = {};
  let allianceCount = 0;
  let hordeCount = 0;

  realmPlayers.forEach((p) => {
    classCounts[p.class] = (classCounts[p.class] || 0) + 1;
    raceCounts[p.race] = (raceCounts[p.race] || 0) + 1;
    if (p.faction === 'Alliance') allianceCount++;
    else hordeCount++;
  });

  const sortedClasses = Object.entries(classCounts).sort((a, b) => b[1] - a[1]);
  const sortedRaces = Object.entries(raceCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight">
              Demographics & Balance · {realm.name}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Population telemetry across faction allegiance, character class, and race.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Faction Distribution */}
          <div>
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="font-semibold text-blue-400">
                Alliance ({allianceCount} · {Math.round((allianceCount / total) * 100)}%)
              </span>
              <span className="font-semibold text-red-400">
                Horde ({hordeCount} · {Math.round((hordeCount / total) * 100)}%)
              </span>
            </div>
            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden flex border border-slate-800">
              <div
                className="bg-blue-500 h-full"
                style={{ width: `${(allianceCount / total) * 100}%` }}
              />
              <div
                className="bg-red-500 h-full"
                style={{ width: `${(hordeCount / total) * 100}%` }}
              />
            </div>
          </div>

          {/* Class Breakdown */}
          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
              Class Distribution
            </h4>
            <div className="space-y-2">
              {sortedClasses.map(([cls, count]) => {
                const pct = Math.round((count / total) * 100);
                return (
                  <div key={cls} className="text-xs">
                    <div className="flex justify-between text-slate-300 mb-1">
                      <span>{cls}</span>
                      <span className="font-mono tabular-nums text-slate-400">
                        {count} ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800/60">
                      <div
                        className="bg-amber-400 h-full rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Race Breakdown */}
          <div>
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">
              Race Representation
            </h4>
            <div className="grid grid-cols-2 gap-3">
              {sortedRaces.map(([race, count]) => (
                <div
                  key={race}
                  className="p-2.5 bg-slate-950/60 rounded-lg border border-slate-800/80 flex items-center justify-between text-xs"
                >
                  <span className="text-slate-300">{race}</span>
                  <span className="font-mono tabular-nums text-slate-400 font-semibold">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex justify-end">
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
