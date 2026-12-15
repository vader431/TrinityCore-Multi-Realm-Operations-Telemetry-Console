import React, { useState, useEffect, useMemo } from 'react';
import {
  PlayerCharacter,
  TalentNode,
  TalentTreeData,
  WotlkClassName
} from '../types/cluster';
import {
  WOTLK_CLASS_LIST,
  WOTLK_TALENT_DEFINITIONS,
  TRINITYCORE_SUPPORTED_VERSIONS,
  buildTreesFromDistribution,
  canAllocateTalentPoint,
  canDeallocateTalentPoint,
  formatTalentRankDescription,
  encodeWotlkBuildString,
  decodeWotlkBuildString
} from '../data/wotlkTalentTrees';
import {
  GitBranch,
  RotateCcw,
  Save,
  Copy,
  Check,
  Lock,
  Sparkles,
  AlertCircle,
  Terminal,
  Plus,
  Minus,
  Layers,
  Info
} from 'lucide-react';

interface WotlkTalentCalculatorProps {
  player: PlayerCharacter;
  selectedSpecIdx: number;
  onSelectSpec: (specIdx: number) => void;
  onSaveTalents: (
    guid: number,
    payload: {
      specIndex: number;
      specName: string;
      role: 'Tank' | 'Healer' | 'Melee DPS' | 'Ranged DPS';
      treeDistribution: string;
      trees: TalentTreeData[];
      majorGlyphs: string[];
      minorGlyphs: string[];
    }
  ) => Promise<void>;
}

export const WotlkTalentCalculator: React.FC<WotlkTalentCalculatorProps> = ({
  player,
  selectedSpecIdx,
  onSelectSpec,
  onSaveTalents
}) => {
  const playerClass: WotlkClassName = WOTLK_CLASS_LIST.includes(player.class as WotlkClassName)
    ? (player.class as WotlkClassName)
    : 'Paladin';

  const [activeClass, setActiveClass] = useState<WotlkClassName>(playerClass);
  const [trees, setTrees] = useState<TalentTreeData[]>([]);
  const [majorGlyphs, setMajorGlyphs] = useState<string[]>([]);
  const [minorGlyphs, setMinorGlyphs] = useState<string[]>([]);
  const [inspectedNode, setInspectedNode] = useState<{
    treeIdx: number;
    node: TalentNode;
  } | null>(null);
  const [validationAlert, setValidationAlert] = useState<string | null>(null);
  const [buildCodeInput, setBuildCodeInput] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedGmMacro, setCopiedGmMacro] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showVersionMatrix, setShowVersionMatrix] = useState(false);

  const classDef = WOTLK_TALENT_DEFINITIONS[activeClass] || WOTLK_TALENT_DEFINITIONS.Paladin;

  // Synchronize when selected player or spec changes
  useEffect(() => {
    const validClass: WotlkClassName = WOTLK_CLASS_LIST.includes(player.class as WotlkClassName)
      ? (player.class as WotlkClassName)
      : 'Paladin';
    setActiveClass(validClass);

    const spec = player.talents[selectedSpecIdx] || player.talents[0];
    const def = WOTLK_TALENT_DEFINITIONS[validClass];

    let initialTrees: TalentTreeData[];
    if (spec?.trees && spec.trees.length === 3 && spec.trees[0].nodes.length >= 10) {
      initialTrees = spec.trees.map((t) => ({
        ...t,
        nodes: t.nodes.map((n) => ({ ...n }))
      }));
    } else {
      const distParts = (spec?.treeDistribution || '7 / 5 / 59')
        .split('/')
        .map((s) => Number(s.trim()) || 0);
      initialTrees = buildTreesFromDistribution(validClass, [
        distParts[0] || 0,
        distParts[1] || 0,
        distParts[2] || 0
      ]);
    }

    setTrees(initialTrees);
    setMajorGlyphs(
      spec?.majorGlyphs?.length === 3
        ? [...spec.majorGlyphs]
        : [...(def.presets[0]?.majorGlyphs || def.majorGlyphPool.slice(0, 3))]
    );
    setMinorGlyphs(
      spec?.minorGlyphs?.length === 3
        ? [...spec.minorGlyphs]
        : [...(def.presets[0]?.minorGlyphs || def.minorGlyphPool.slice(0, 3))]
    );

    const firstRanked =
      initialTrees[2]?.nodes.find((n) => n.rank > 0) ||
      initialTrees[0]?.nodes[0];
    if (firstRanked) {
      setInspectedNode({ treeIdx: initialTrees[2]?.nodes.includes(firstRanked) ? 2 : 0, node: firstRanked });
    }
    setValidationAlert(null);
  }, [player.guid, player.class, selectedSpecIdx, player.talents]);

  // Switch class in calculator (loads first preset of that class)
  const handleSelectClass = (newClass: WotlkClassName) => {
    setActiveClass(newClass);
    const def = WOTLK_TALENT_DEFINITIONS[newClass];
    const preset = def.presets[0];
    const built = buildTreesFromDistribution(
      newClass,
      preset ? preset.distribution : [0, 0, 0]
    );
    setTrees(built);
    setMajorGlyphs(preset ? [...preset.majorGlyphs] : def.majorGlyphPool.slice(0, 3));
    setMinorGlyphs(preset ? [...preset.minorGlyphs] : def.minorGlyphPool.slice(0, 3));
    if (built[0]?.nodes[0]) {
      setInspectedNode({ treeIdx: 0, node: built[0].nodes[0] });
    }
    setValidationAlert(null);
  };

  const handleApplyPreset = (presetId: string) => {
    const preset = classDef.presets.find((p) => p.id === presetId);
    if (!preset) return;
    const built = buildTreesFromDistribution(activeClass, preset.distribution);
    setTrees(built);
    setMajorGlyphs([...preset.majorGlyphs]);
    setMinorGlyphs([...preset.minorGlyphs]);
    setValidationAlert(null);
  };

  const totalPointsSpent = useMemo(
    () => trees.reduce((sum, t) => sum + t.pointsSpent, 0),
    [trees]
  );
  const pointsRemaining = Math.max(0, 71 - totalPointsSpent);
  const requiredLevel = totalPointsSpent === 0 ? 10 : Math.min(80, 9 + totalPointsSpent);
  const distributionLabel = trees.map((t) => t.pointsSpent).join(' / ');

  // Primary specialization based on highest points spent
  const primaryTree = useMemo(() => {
    if (trees.length === 0) return null;
    return [...trees].sort((a, b) => b.pointsSpent - a.pointsSpent)[0];
  }, [trees]);

  // Allocate +1 (or fill to maxRank when shiftKey is pressed)
  const handleAddPoint = (treeIdx: number, nodeId: string, fillToMax = false) => {
    setValidationAlert(null);
    const check = canAllocateTalentPoint(trees, treeIdx, nodeId, 71);
    if (!check.allowed) {
      setValidationAlert(check.reason || 'Cannot allocate point.');
      return;
    }

    setTrees((prev) => {
      const next = prev.map((t, idx) => {
        if (idx !== treeIdx) return t;
        const currentTotal = prev.reduce((s, tr) => s + tr.pointsSpent, 0);
        const budget = Math.max(0, 71 - currentTotal);
        let added = 0;

        const updatedNodes = t.nodes.map((n) => {
          if (n.id !== nodeId) return n;
          const delta = fillToMax
            ? Math.min(n.maxRank - n.rank, budget)
            : Math.min(1, n.maxRank - n.rank, budget);
          added = delta;
          const updated = { ...n, rank: n.rank + delta };
          setInspectedNode({ treeIdx, node: updated });
          return updated;
        });

        return {
          ...t,
          pointsSpent: t.pointsSpent + added,
          nodes: updatedNodes
        };
      });
      return next;
    });
  };

  // Deallocate -1 point
  const handleRemovePoint = (treeIdx: number, nodeId: string) => {
    setValidationAlert(null);
    const check = canDeallocateTalentPoint(trees, treeIdx, nodeId);
    if (!check.allowed) {
      setValidationAlert(check.reason || 'Cannot remove talent point.');
      return;
    }

    setTrees((prev) =>
      prev.map((t, idx) => {
        if (idx !== treeIdx) return t;
        const updatedNodes = t.nodes.map((n) => {
          if (n.id !== nodeId) return n;
          const updated = { ...n, rank: Math.max(0, n.rank - 1) };
          setInspectedNode({ treeIdx, node: updated });
          return updated;
        });
        return {
          ...t,
          pointsSpent: Math.max(0, t.pointsSpent - 1),
          nodes: updatedNodes
        };
      })
    );
  };

  const handleResetTree = (treeIdx: number) => {
    setValidationAlert(null);
    setTrees((prev) =>
      prev.map((t, idx) =>
        idx === treeIdx
          ? {
              ...t,
              pointsSpent: 0,
              nodes: t.nodes.map((n) => ({ ...n, rank: 0 }))
            }
          : t
      )
    );
  };

  const handleResetAll = () => {
    setValidationAlert(null);
    setTrees((prev) =>
      prev.map((t) => ({
        ...t,
        pointsSpent: 0,
        nodes: t.nodes.map((n) => ({ ...n, rank: 0 }))
      }))
    );
  };

  const buildCode = useMemo(
    () => (trees.length === 3 ? encodeWotlkBuildString(activeClass, trees) : ''),
    [activeClass, trees]
  );

  useEffect(() => {
    setBuildCodeInput(buildCode);
  }, [buildCode]);

  const handleImportBuildCode = () => {
    const decoded = decodeWotlkBuildString(buildCodeInput, activeClass);
    if (!decoded) {
      setValidationAlert(
        'Invalid WotLK build string format. Expected <class>:<tree1>-<tree2>-<tree3>.'
      );
      return;
    }
    setActiveClass(decoded.className);
    setTrees(decoded.trees);
    setValidationAlert(null);
  };

  const handleCopyBuildCode = () => {
    navigator.clipboard?.writeText(buildCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const gmLearnMacro = useMemo(() => {
    const activeNodes = trees.flatMap((t) => t.nodes.filter((n) => n.rank > 0));
    if (activeNodes.length === 0) return `.talents reset`;
    return activeNodes.map((n) => `.learn ${n.spellId}`).join(' ; ');
  }, [trees]);

  const handleCopyGmMacro = () => {
    navigator.clipboard?.writeText(gmLearnMacro);
    setCopiedGmMacro(true);
    setTimeout(() => setCopiedGmMacro(false), 1800);
  };

  const handlePersistToCharacter = async () => {
    if (!primaryTree) return;
    setSaving(true);
    setValidationAlert(null);
    try {
      await onSaveTalents(player.guid, {
        specIndex: selectedSpecIdx,
        specName: primaryTree.name,
        role: primaryTree.role,
        treeDistribution: distributionLabel,
        trees,
        majorGlyphs,
        minorGlyphs
      });
    } finally {
      setSaving(false);
    }
  };

  const getTreeAccentBorder = (tone: TalentTreeData['backgroundTone']) => {
    switch (tone) {
      case 'amber':
        return 'border-amber-500/35';
      case 'cyan':
        return 'border-cyan-500/35';
      case 'purple':
        return 'border-purple-500/35';
      case 'emerald':
        return 'border-emerald-500/35';
      case 'crimson':
        return 'border-red-500/35';
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Calculator Header & Dual-Spec / 13-Class Switcher */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-amber-400" />
              <h4 className="text-base font-bold text-white">
                TrinityCore 11.1.0 (The War Within · Build 60257) Interactive 3-Tree Talent Calculator
              </h4>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Left-click to allocate (+1), Shift+Click to max rank, Right-click (or −) to deallocate. Enforces 5-point tier gates &amp; talent prerequisites across all 13 playable classes.
            </p>
          </div>

          {/* Dual Specialization Selector for Active Character */}
          <div className="flex flex-wrap items-center gap-2">
            {player.talents.map((spec, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onSelectSpec(idx)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  selectedSpecIdx === idx
                    ? 'bg-amber-400 text-slate-950 border-amber-400'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
                }`}
              >
                {idx === 0 ? 'Primary Spec: ' : 'Secondary Spec: '}
                {spec.name} ({spec.treeDistribution})
              </button>
            ))}

            <button
              type="button"
              onClick={() => setShowVersionMatrix((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                showVersionMatrix
                  ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                  : 'bg-slate-950 text-cyan-300 border-slate-800 hover:border-cyan-500/50'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              <span>TrinityCore Client Versions (11.1.0)</span>
            </button>
          </div>
        </div>

        {/* Collapsible Official TrinityCore Supported Game Versions Matrix */}
        {showVersionMatrix && (
          <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Official TrinityCore Supported Game Client Versions &amp; Branch Matrix
                </span>
              </div>
              <span className="text-[11px] font-mono text-emerald-400">
                Active Cluster Target: master — The War Within 11.1.0 (Build 60257)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase text-slate-400 font-mono">
                    <th className="py-2 pr-3">Git Branch</th>
                    <th className="py-2 px-3">Expansion &amp; Patch</th>
                    <th className="py-2 px-3">Client Build</th>
                    <th className="py-2 px-3">Auth &amp; World Daemons</th>
                    <th className="py-2 px-3">TDB Database &amp; Completeness</th>
                    <th className="py-2 pl-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {TRINITYCORE_SUPPORTED_VERSIONS.map((ver) => (
                    <tr key={ver.branch} className="align-top">
                      <td className="py-2.5 pr-3 font-mono font-bold text-amber-300 whitespace-nowrap">
                        {ver.branch}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-white">{ver.expansion}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          Patch {ver.patchVersion}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-cyan-300 tabular-nums whitespace-nowrap">
                        Build {ver.clientBuild}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-slate-200 font-mono text-[11px]">{ver.daemons}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{ver.authProtocol}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="text-slate-200 font-medium">{ver.scriptCompleteness}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{ver.notes}</div>
                      </td>
                      <td className="py-2.5 pl-3 whitespace-nowrap">
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            ver.status.includes('Active Cluster Target')
                              ? 'text-emerald-400'
                              : ver.status.includes('Production Stable')
                              ? 'text-amber-300'
                              : 'text-slate-400'
                          }`}
                        >
                          {ver.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* All 13 Playable Classes Selector Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-300">
              Select Playable Class (All 13 Classes in The War Within 11.1.0 Supported):
            </span>
            {activeClass !== playerClass && (
              <span className="font-mono text-[11px] text-amber-300">
                Sandbox Preview Mode ({activeClass}) — Character {player.name} is a {playerClass}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {WOTLK_CLASS_LIST.map((cls) => {
              const def = WOTLK_TALENT_DEFINITIONS[cls];
              const isSelected = cls === activeClass;
              const isPlayerClass = cls === playerClass;
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => handleSelectClass(cls)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    isSelected
                      ? `${def.badgeBg} ${def.classColor} ring-1 ring-amber-400/50`
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <span>{cls}</span>
                  {isPlayerClass && (
                    <span className="text-[10px] font-mono px-1 py-0.2 bg-slate-900 rounded text-amber-300">
                      {player.name}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Telemetry Summary Strip + Meta Build Presets + Reset / Save Controls */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          {/* Point Allocation Telemetry */}
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-slate-400 font-sans mr-1.5">Distribution:</span>
              <span className="font-bold text-amber-300 tabular-nums">{distributionLabel}</span>
            </div>
            <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-slate-400 font-sans mr-1.5">Points Spent:</span>
              <span className="font-bold text-white tabular-nums">{totalPointsSpent} / 71</span>
              <span className="text-emerald-400 ml-1.5 tabular-nums">
                ({pointsRemaining} left)
              </span>
            </div>
            <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg">
              <span className="text-slate-400 font-sans mr-1.5">Required Level:</span>
              <span className="font-bold text-cyan-300 tabular-nums">Lv {requiredLevel}</span>
            </div>
          </div>

          {/* Preset Templates & Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              onChange={(e) => {
                if (e.target.value) handleApplyPreset(e.target.value);
              }}
              defaultValue=""
              className="px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-400"
            >
              <option value="" disabled>
                Load Meta Build Preset ({activeClass})...
              </option>
              {classDef.presets.map((pr) => (
                <option key={pr.id} value={pr.id}>
                  {pr.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleResetAll}
              className="px-3 py-1.5 text-xs font-semibold text-slate-300 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All (0/71)</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={handlePersistToCharacter}
              className="px-3.5 py-1.5 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-50 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {saving
                  ? 'Saving Spec...'
                  : `Save to ${player.name} (${selectedSpecIdx === 0 ? 'Primary' : 'Secondary'})`}
              </span>
            </button>
          </div>
        </div>

        {/* Validation Alert Banner */}
        {validationAlert && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-xs text-red-300 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{validationAlert}</span>
            </div>
            <button
              type="button"
              onClick={() => setValidationAlert(null)}
              className="text-red-200 hover:text-white font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* ================================================================= */}
      {/* 3-TREE 11-TIER × 4-COLUMN INTERACTIVE TALENT CALCULATOR GRID      */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        {trees.map((tree, treeIdx) => (
          <div
            key={tree.name}
            className={`bg-slate-900 border ${getTreeAccentBorder(
              tree.backgroundTone
            )} rounded-xl p-4 space-y-3`}
          >
            {/* Tree Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <h5 className="text-sm font-bold text-white">{tree.name}</h5>
                  <span className="text-[11px] font-mono text-slate-400">({tree.role})</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Unlocked up to Tier {Math.min(11, Math.floor(tree.pointsSpent / 5) + 1)} (
                  {tree.pointsSpent} pts spent)
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-slate-950 border border-slate-800 rounded-md font-mono text-xs font-bold text-amber-300 tabular-nums">
                  {tree.pointsSpent} / 71
                </span>
                <button
                  type="button"
                  onClick={() => handleResetTree(treeIdx)}
                  title={`Reset ${tree.name} Tree`}
                  className="p-1.5 text-slate-400 hover:text-white bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-md transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 11-Tier Grid Rows (Tier 1 to Tier 11) */}
            <div className="space-y-1.5">
              {Array.from({ length: 11 }, (_, i) => i + 1).map((tierNum) => {
                const reqPoints = (tierNum - 1) * 5;
                const tierUnlocked = tree.pointsSpent >= reqPoints;
                const tierNodes = tree.nodes.filter((n) => n.tier === tierNum);

                return (
                  <div
                    key={tierNum}
                    className={`grid grid-cols-12 gap-1.5 items-stretch p-1 rounded-lg ${
                      tierUnlocked ? 'bg-slate-950/65' : 'bg-slate-950/25 opacity-60'
                    }`}
                  >
                    {/* Left Tier Label (2 Cols) */}
                    <div className="col-span-2 flex flex-col justify-center px-1.5 py-1 border-r border-slate-800/80 font-mono">
                      <span className="text-[10px] font-bold text-slate-300 tabular-nums">
                        T{tierNum}
                      </span>
                      <span
                        className={`text-[9px] tabular-nums ${
                          tierUnlocked ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {reqPoints}p
                      </span>
                    </div>

                    {/* 4 Talent Columns (10 Cols -> 4 equal slots) */}
                    <div className="col-span-10 grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((colNum) => {
                        const node = tierNodes.find((n) => n.col === colNum);
                        if (!node) {
                          return (
                            <div
                              key={colNum}
                              className="h-14 rounded-md border border-slate-900/40 bg-slate-950/20"
                            />
                          );
                        }

                        const prereqNode = node.prereqId
                          ? tree.nodes.find((p) => p.id === node.prereqId)
                          : undefined;
                        const prereqMet = !prereqNode || prereqNode.rank >= prereqNode.maxRank;
                        const canLearn =
                          tierUnlocked &&
                          prereqMet &&
                          (node.rank > 0 || totalPointsSpent < 71);
                        const isMaxed = node.rank >= node.maxRank && node.rank > 0;
                        const isActive = node.rank > 0;
                        const isInspected = inspectedNode?.node.id === node.id;

                        return (
                          <div
                            key={colNum}
                            onClick={(e) => {
                              setInspectedNode({ treeIdx, node });
                              handleAddPoint(treeIdx, node.id, e.shiftKey);
                            }}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              setInspectedNode({ treeIdx, node });
                              handleRemovePoint(treeIdx, node.id);
                            }}
                            onMouseEnter={() => setInspectedNode({ treeIdx, node })}
                            role="button"
                            tabIndex={0}
                            className={`relative h-14 p-1.5 rounded-md border text-left transition-all select-none flex flex-col justify-between cursor-pointer group ${
                              isMaxed
                                ? 'bg-amber-500/15 border-amber-400 shadow-sm'
                                : isActive
                                ? 'bg-emerald-500/15 border-emerald-400'
                                : canLearn
                                ? 'bg-slate-900 border-slate-700 hover:border-slate-500'
                                : 'bg-slate-950 border-slate-800/70 opacity-60'
                            } ${isInspected ? 'ring-1 ring-white/60' : ''}`}
                          >
                            {/* Top Row: Talent Short Title & Prereq / Lock Indicator */}
                            <div className="flex items-start justify-between gap-0.5">
                              <span
                                className={`text-[10px] font-bold leading-tight line-clamp-2 ${
                                  isMaxed
                                    ? 'text-amber-200'
                                    : isActive
                                    ? 'text-emerald-200'
                                    : canLearn
                                    ? 'text-slate-200'
                                    : 'text-slate-500'
                                }`}
                              >
                                {node.name}
                              </span>
                              {!canLearn && node.rank === 0 && (
                                <Lock className="w-2.5 h-2.5 text-slate-500 shrink-0 mt-0.5" />
                              )}
                            </div>

                            {/* Bottom Row: Ability Tag + Quick -/+ Steppers & Rank Badge */}
                            <div className="flex items-center justify-between gap-1 mt-auto">
                              <div className="flex items-center gap-0.5">
                                {node.rank > 0 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setInspectedNode({ treeIdx, node });
                                      handleRemovePoint(treeIdx, node.id);
                                    }}
                                    title="Remove 1 point (Right-click)"
                                    className="w-3.5 h-3.5 rounded bg-slate-950/90 hover:bg-red-500/30 text-slate-300 hover:text-red-200 flex items-center justify-center border border-slate-700"
                                  >
                                    <Minus className="w-2.5 h-2.5" />
                                  </button>
                                )}
                                {canLearn && node.rank < node.maxRank && totalPointsSpent < 71 && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setInspectedNode({ treeIdx, node });
                                      handleAddPoint(treeIdx, node.id, e.shiftKey);
                                    }}
                                    title="Add 1 point (Left-click)"
                                    className="w-3.5 h-3.5 rounded bg-slate-950/90 hover:bg-emerald-500/30 text-slate-300 hover:text-emerald-200 flex items-center justify-center border border-slate-700"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>

                              <span
                                className={`font-mono text-[10px] font-bold tabular-nums px-1 rounded ${
                                  isMaxed
                                    ? 'bg-amber-400 text-slate-950'
                                    : isActive
                                    ? 'bg-emerald-400 text-slate-950'
                                    : 'bg-slate-950 text-slate-400'
                                }`}
                              >
                                {node.rank}/{node.maxRank}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ================================================================= */}
      {/* SELECTED TALENT TOOLTIP INSPECTOR & GLYPH / BUILD EXPORT PANEL    */}
      {/* ================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 6 Cols: Authentic WotLK Talent Rank Tooltip Inspector */}
        <div className="lg:col-span-6 bg-slate-950 border-2 border-amber-400/50 rounded-xl p-5 space-y-3 shadow-xl">
          {inspectedNode ? (
            (() => {
              const { treeIdx, node } = inspectedNode;
              const liveTree = trees[treeIdx];
              const liveNode =
                liveTree?.nodes.find((n) => n.id === node.id) || node;
              const reqPts = (liveNode.tier - 1) * 5;
              const prereq = liveNode.prereqId
                ? liveTree?.nodes.find((p) => p.id === liveNode.prereqId)
                : undefined;

              const currentDesc = formatTalentRankDescription(
                liveNode.description,
                Math.max(1, liveNode.rank),
                liveNode.maxRank
              );
              const nextDesc =
                liveNode.rank > 0 && liveNode.rank < liveNode.maxRank
                  ? formatTalentRankDescription(
                      liveNode.description,
                      liveNode.rank + 1,
                      liveNode.maxRank
                    )
                  : null;

              return (
                <>
                  <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h5 className="text-base font-bold text-amber-300">
                          {liveNode.name}
                        </h5>
                        {liveNode.isAbility && (
                          <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-400/15 text-amber-300 border border-amber-400/30">
                            Active Ability
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono text-slate-400 mt-0.5">
                        {liveTree?.name} Tree · Tier {liveNode.tier}, Column {liveNode.col} · Spell ID #{liveNode.spellId}
                      </div>
                      {liveNode.castInfo && (
                        <div className="text-xs text-cyan-300 font-mono mt-1">
                          {liveNode.castInfo}
                        </div>
                      )}
                    </div>

                    <div className="text-right font-mono shrink-0">
                      <div className="text-sm font-bold text-white tabular-nums">
                        Rank {liveNode.rank} / {liveNode.maxRank}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Req {reqPts} pts in {liveTree?.name}
                      </div>
                    </div>
                  </div>

                  {prereq && (
                    <div
                      className={`text-xs font-mono ${
                        prereq.rank >= prereq.maxRank
                          ? 'text-emerald-400'
                          : 'text-red-400'
                      }`}
                    >
                      Prerequisite: Requires {prereq.maxRank} pt(s) in {prereq.name} (
                      {prereq.rank}/{prereq.maxRank})
                    </div>
                  )}

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="text-[11px] font-mono uppercase text-slate-400">
                        {liveNode.rank === 0 ? 'Rank 1 Effect:' : `Current Rank (${liveNode.rank}/${liveNode.maxRank}):`}
                      </div>
                      <p className="text-amber-200/95 leading-relaxed mt-0.5">
                        {currentDesc}
                      </p>
                    </div>

                    {nextDesc && (
                      <div className="pt-2 border-t border-slate-800/80">
                        <div className="text-[11px] font-mono uppercase text-emerald-400">
                          Next Rank ({liveNode.rank + 1}/{liveNode.maxRank}):
                        </div>
                        <p className="text-slate-300 leading-relaxed mt-0.5">
                          {nextDesc}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Direct Add / Remove Controls inside Tooltip */}
                  <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[11px] font-mono text-slate-400">
                      GM Command: <span className="text-emerald-400">.learn {liveNode.spellId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={liveNode.rank <= 0}
                        onClick={() => handleRemovePoint(treeIdx, liveNode.id)}
                        className="px-2.5 py-1 text-xs font-semibold bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-200 border border-slate-700 rounded-md transition-colors"
                      >
                        − Remove Point
                      </button>
                      <button
                        type="button"
                        disabled={liveNode.rank >= liveNode.maxRank || totalPointsSpent >= 71}
                        onClick={() => handleAddPoint(treeIdx, liveNode.id, false)}
                        className="px-2.5 py-1 text-xs font-bold bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 rounded-md transition-colors"
                      >
                        + Allocate Point
                      </button>
                    </div>
                  </div>
                </>
              );
            })()
          ) : (
            <div className="text-xs text-slate-400 py-6 text-center">
              Hover or click any talent node in the 3 trees above to inspect rank scaling, spell IDs, and prerequisites.
            </div>
          )}
        </div>

        {/* Right 6 Cols: Interactive Major/Minor Glyphs + Build Export / GM Macro */}
        <div className="lg:col-span-6 space-y-4">
          {/* Inscribed Major & Minor Glyph Pickers */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Major Glyphs (3 Slots)</span>
              </div>
              {[0, 1, 2].map((slotIdx) => (
                <select
                  key={slotIdx}
                  value={majorGlyphs[slotIdx] || ''}
                  onChange={(e) => {
                    const next = [...majorGlyphs];
                    next[slotIdx] = e.target.value;
                    setMajorGlyphs(next);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-amber-400"
                >
                  {classDef.majorGlyphPool.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Minor Glyphs (3 Slots)</span>
              </div>
              {[0, 1, 2].map((slotIdx) => (
                <select
                  key={slotIdx}
                  value={minorGlyphs[slotIdx] || ''}
                  onChange={(e) => {
                    const next = [...minorGlyphs];
                    next[slotIdx] = e.target.value;
                    setMinorGlyphs(next);
                  }}
                  className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-cyan-400"
                >
                  {classDef.minorGlyphPool.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              ))}
            </div>
          </div>

          {/* Build String Export / Import & TrinityCore GM Macro */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white">
                WotLK Talent Build String &amp; GM <code className="text-amber-300">.learn</code> Batch
              </span>
              <button
                type="button"
                onClick={handleCopyGmMacro}
                className="px-2.5 py-1 text-[11px] font-mono font-semibold bg-slate-950 hover:bg-slate-800 text-emerald-400 border border-slate-800 rounded-md flex items-center gap-1"
              >
                {copiedGmMacro ? <Check className="w-3 h-3" /> : <Terminal className="w-3 h-3" />}
                <span>{copiedGmMacro ? 'Copied GM .learn Macro' : 'Copy GM .learn Macro'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={buildCodeInput}
                onChange={(e) => setBuildCodeInput(e.target.value)}
                className="flex-1 px-3 py-1.5 text-xs font-mono bg-slate-950 border border-slate-800 rounded-lg text-amber-300 focus:outline-none focus:border-amber-400"
              />
              <button
                type="button"
                onClick={handleImportBuildCode}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-white rounded-lg whitespace-nowrap shrink-0"
              >
                Import String
              </button>
              <button
                type="button"
                onClick={handleCopyBuildCode}
                className="px-3 py-1.5 text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-200 border border-slate-800 rounded-lg flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
