import React, { useState, useMemo } from 'react';
import { EquippedItem, PlayerCharacter, WotlkCatalogItem } from '../types/cluster';
import { wotlkItemCatalog, gemPresets, enchantPresets } from '../data/armoryCatalog';
import { X, Search, Wrench, Check, Sparkles } from 'lucide-react';

interface ArmoryItemEditorModalProps {
  player: PlayerCharacter;
  slotItem: EquippedItem;
  onClose: () => void;
  onSaveSlot: (
    guid: number,
    payload: {
      slotId: number;
      itemId: number;
      name: string;
      itemLevel: number;
      quality: EquippedItem['quality'];
      enchant?: string;
      gems?: string[];
      stats: string;
      subclass?: string;
      armorOrDps?: string;
      procEffect?: string;
    }
  ) => Promise<void>;
}

export const ArmoryItemEditorModal: React.FC<ArmoryItemEditorModalProps> = ({
  player,
  slotItem,
  onClose,
  onSaveSlot
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [itemId, setItemId] = useState<number>(slotItem.itemId || 50730);
  const [name, setName] = useState<string>(slotItem.name);
  const [itemLevel, setItemLevel] = useState<number>(slotItem.itemLevel || 277);
  const [quality, setQuality] = useState<EquippedItem['quality']>(slotItem.quality || 'Epic');
  const [subclass, setSubclass] = useState<string>(slotItem.subclass || 'Sanctified Armor');
  const [armorOrDps, setArmorOrDps] = useState<string>(slotItem.armorOrDps || '2,239 Armor');
  const [stats, setStats] = useState<string>(slotItem.stats);
  const [enchant, setEnchant] = useState<string>(slotItem.enchant || '');
  const [gem1, setGem1] = useState<string>(slotItem.gems?.[0] || '');
  const [gem2, setGem2] = useState<string>(slotItem.gems?.[1] || '');
  const [gem3, setGem3] = useState<string>(slotItem.gems?.[2] || '');
  const [procEffect, setProcEffect] = useState<string>(slotItem.procEffect || '');
  const [saving, setSaving] = useState<boolean>(false);

  const matchingCatalogItems = useMemo(() => {
    const slotSpecific = wotlkItemCatalog.filter((c) => c.slotId === slotItem.slotId);
    const pool = slotSpecific.length > 0 ? slotSpecific : wotlkItemCatalog;
    if (!searchQuery.trim()) return pool;
    const q = searchQuery.toLowerCase();
    return wotlkItemCatalog.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        String(c.itemId).includes(q) ||
        c.stats.toLowerCase().includes(q)
    );
  }, [slotItem.slotId, searchQuery]);

  const handleApplyCatalogPreset = (preset: WotlkCatalogItem) => {
    setItemId(preset.itemId);
    setName(preset.name);
    setItemLevel(preset.itemLevel);
    setQuality(preset.quality);
    setSubclass(preset.subclass);
    setArmorOrDps(preset.armorOrDps);
    setStats(preset.stats);
    setEnchant(preset.defaultEnchant || '');
    setGem1(preset.defaultGems?.[0] || '');
    setGem2(preset.defaultGems?.[1] || '');
    setGem3(preset.defaultGems?.[2] || '');
    setProcEffect(preset.procEffect || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const gems = [gem1, gem2, gem3].map((g) => g.trim()).filter(Boolean);
      await onSaveSlot(player.guid, {
        slotId: slotItem.slotId,
        itemId: Number(itemId) || 50000,
        name: name.trim() || slotItem.name,
        itemLevel: Number(itemLevel) || 277,
        quality,
        enchant: enchant.trim() || undefined,
        gems,
        stats: stats.trim() || '+100 Primary Stat',
        subclass: subclass.trim() || undefined,
        armorOrDps: armorOrDps.trim() || undefined,
        procEffect: procEffect.trim() || undefined
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const getQualityTextClass = (q: string) => {
    switch (q) {
      case 'Legendary':
        return 'text-orange-400 font-bold';
      case 'Epic':
        return 'text-purple-400 font-semibold';
      case 'Rare':
        return 'text-blue-400 font-medium';
      case 'Heirloom':
        return 'text-amber-300 font-semibold';
      default:
        return 'text-emerald-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-amber-400 text-xs font-mono uppercase tracking-wider">
              <Wrench className="w-3.5 h-3.5" />
              <span>GM Item Spawner & Armory Slot Editor · Slot #{slotItem.slotId} ({slotItem.slotName})</span>
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight mt-0.5">
              Equip or Customize {slotItem.slotName} on {player.name} ({player.realmName})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 5 Cols: Curated Item Database Picker */}
          <div className="lg:col-span-5 space-y-3">
            <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
              <span>TrinityCore BiS Item Database</span>
              <span className="font-mono text-[11px] text-emerald-400">11.1.0 · Build 60257</span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item name or entry ID across all slots..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {matchingCatalogItems.map((cat) => {
                const isSelected = cat.itemId === itemId;
                return (
                  <button
                    key={`${cat.slotId}-${cat.itemId}`}
                    type="button"
                    onClick={() => handleApplyCatalogPreset(cat)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      isSelected
                        ? 'bg-slate-800 border-amber-400/60'
                        : 'bg-slate-950/70 border-slate-800 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-xs ${getQualityTextClass(cat.quality)}`}>
                        {cat.name}
                      </span>
                      <span className="font-mono text-[11px] text-amber-300 shrink-0 tabular-nums">
                        iLvl {cat.itemLevel}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400 mt-1">
                      Entry #{cat.itemId} · {cat.subclass}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-1 font-mono">{cat.stats}</div>
                    <div className="text-[10px] text-slate-500 mt-1">{cat.source}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 Cols: Custom Item & Socket/Enchant Editor Form */}
          <form id="armory-slot-form" onSubmit={handleSubmit} className="lg:col-span-7 space-y-4">
            <div className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 font-mono text-xs text-slate-300 flex items-center justify-between">
              <span>GM Console Equivalent:</span>
              <span className="text-amber-300 select-all">
                .additem {itemId} 1
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Item Entry ID
                </label>
                <input
                  type="number"
                  value={itemId}
                  onChange={(e) => setItemId(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-300 font-mono tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Item Level (iLvl)
                </label>
                <input
                  type="number"
                  min={1}
                  max={300}
                  value={itemLevel}
                  onChange={(e) => setItemLevel(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white font-mono tabular-nums focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Item Quality Rarity
                </label>
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value as EquippedItem['quality'])}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                >
                  <option value="Legendary">Legendary (Orange)</option>
                  <option value="Epic">Epic (Purple)</option>
                  <option value="Rare">Rare (Superior Blue)</option>
                  <option value="Heirloom">Heirloom (Artifact Gold)</option>
                  <option value="Uncommon">Uncommon (Green)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Item Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">
                  Armor / Weapon Damage Line
                </label>
                <input
                  type="text"
                  value={armorOrDps}
                  onChange={(e) => setArmorOrDps(e.target.value)}
                  placeholder="e.g. 2,415 Armor or 344.1 DPS"
                  className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Primary & Secondary Combat Stats
              </label>
              <input
                type="text"
                value={stats}
                onChange={(e) => setStats(e.target.value)}
                placeholder="+151 Str · +198 Sta · +114 Crit · +114 Armor Pen"
                className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Permanent Enchantment
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={enchant}
                  onChange={(e) => setEnchant(e.target.value)}
                  placeholder="None or select preset..."
                  className="flex-1 px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-emerald-400 font-mono focus:outline-none focus:border-amber-400"
                />
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setEnchant(e.target.value);
                  }}
                  className="px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-300 focus:outline-none focus:border-amber-400 max-w-[180px]"
                >
                  <option value="">Enchant Presets...</option>
                  {enchantPresets.map((ep) => (
                    <option key={ep} value={ep}>
                      {ep}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Socketed Gems (Up to 3 Prismatic / Colored Sockets)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { val: gem1, setVal: setGem1, label: 'Socket 1' },
                  { val: gem2, setVal: setGem2, label: 'Socket 2' },
                  { val: gem3, setVal: setGem3, label: 'Socket 3' }
                ].map((sock, idx) => (
                  <div key={idx} className="space-y-1">
                    <input
                      type="text"
                      value={sock.val}
                      onChange={(e) => sock.setVal(e.target.value)}
                      placeholder={`${sock.label} (Empty)`}
                      className="w-full px-2.5 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-amber-200 font-mono focus:outline-none focus:border-amber-400"
                    />
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) sock.setVal(e.target.value);
                      }}
                      className="w-full px-2 py-1 text-[11px] bg-slate-950 border border-slate-800 rounded text-slate-400"
                    >
                      <option value="">Pick Gem...</option>
                      {gemPresets.map((gp) => (
                        <option key={gp} value={gp}>
                          {gp}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Equip / Use Special Proc Effect (Optional)
              </label>
              <textarea
                rows={2}
                value={procEffect}
                onChange={(e) => setProcEffect(e.target.value)}
                placeholder="Equip: Your melee attacks have a chance to grant..."
                className="w-full px-3 py-1.5 text-xs bg-slate-950 border border-slate-800 rounded-lg text-emerald-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Automatically recalculates <span className="text-amber-300 font-mono">avgItemLevel</span>, <span className="text-amber-300 font-mono">gearScore</span>, and primary attributes in <span className="font-mono text-slate-300">characters_{player.realmName.toLowerCase()}</span>.
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="armory-slot-form"
              disabled={saving}
              className="px-4 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors flex items-center gap-1.5 disabled:opacity-75"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{saving ? 'Updating Armory...' : 'Equip & Persist to Realm DB'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
