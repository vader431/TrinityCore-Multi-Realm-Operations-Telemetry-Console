import React, { useState } from 'react';
import { TaskItem } from '../types/cluster';
import { CheckSquare, Square } from 'lucide-react';

interface RoadmapTrackerProps {
  tasks: TaskItem[];
  onToggleTask: (id: string) => Promise<void>;
}

export const RoadmapTracker: React.FC<RoadmapTrackerProps> = ({ tasks, onToggleTask }) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredTasks = tasks.filter((t) => {
    if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const progressPercent = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header & Progress Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Deployment Roadmap & Engineering TODO Tracker
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Tracking Phases 1–16 and upcoming P1/P2 backlog items across Linux, Windows, Docker, and Dual-Version (<span className="font-mono text-amber-300">3.4.3</span> + <span className="font-mono text-amber-300">11.1.0</span>) realms. Synced with <span className="font-mono text-slate-300">TODO.md</span>, <span className="font-mono text-slate-300">CHANGELOG.md</span>, and <span className="font-mono text-slate-300">data/cluster-state.json</span>.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-base font-bold text-white font-mono tabular-nums">
                {completedCount} / {tasks.length} Completed
              </div>
              <div className="text-xs text-emerald-400 font-medium tabular-nums">
                {progressPercent}% Production Readiness
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden mt-4 border border-slate-800">
          <div
            className="bg-amber-400 h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs w-fit">
        {(['all', 'linux', 'windows', 'docker', 'database', 'core'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 font-medium rounded-md capitalize transition-colors ${
              categoryFilter === cat
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl divide-y divide-slate-800/80 overflow-hidden">
        {filteredTasks.map((task) => (
          <div
            key={task.id}
            onClick={() => onToggleTask(task.id)}
            className="p-4 hover:bg-slate-800/40 transition-colors cursor-pointer flex items-start gap-3.5"
          >
            <button
              type="button"
              className="mt-0.5 text-amber-400 shrink-0"
              aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
            >
              {task.completed ? (
                <CheckSquare className="w-4 h-4 text-emerald-400" />
              ) : (
                <Square className="w-4 h-4 text-slate-500" />
              )}
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-0.5">
                <span
                  className={`text-xs font-semibold ${
                    task.completed ? 'text-slate-200 line-through' : 'text-white'
                  }`}
                >
                  {task.title}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  {task.phase}
                </span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-950 text-slate-400 font-mono uppercase border border-slate-800">
                  {task.category}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {task.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
