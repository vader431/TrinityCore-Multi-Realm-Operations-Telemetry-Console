import {
  EquippedItem,
  PlayerCharacter,
  WotlkCatalogItem,
  TalentTreeData,
  RaidLockoutEntry,
  ArenaTeamStanding,
  FactionReputation,
  AchievementEntry,
  ItemSetBonus,
  WotlkClassName
} from '../types/cluster';
import { buildTreesFromDistribution, WOTLK_CLASS_LIST } from './wotlkTalentTrees';

export const wotlkItemCatalog: WotlkCatalogItem[] = [
  // Slot 1: Head
  {
    itemId: 51277,
    slotId: 1,
    slotName: 'Head',
    name: 'Sanctified Lightsworn Helmet',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Plate Armor',
    armorOrDps: '2,239 Armor',
    stats: '+118 Str · +149 Sta · +92 Crit · +80 Haste',
    defaultEnchant: 'Arcanum of Torment (+50 AP / +20 Crit)',
    defaultGems: ['Chaotic Skyflare Diamond', 'Bold Cardinal Ruby'],
    socketBonus: '+8 Strength',
    setName: 'Lightsworn Battlegear',
    source: 'Icecrown Citadel 25 Heroic (Vendor / Token)'
  },
  {
    itemId: 50640,
    slotId: 1,
    slotName: 'Head',
    name: 'Broken Ram Skull Helm',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Plate Armor',
    armorOrDps: '2,415 Armor',
    stats: '+131 Str · +198 Sta · +95 Defense · +76 Expertise',
    defaultEnchant: 'Arcanum of the Stalwart Protector (+37 Sta / +20 Def)',
    defaultGems: ['Austere Earthsiege Diamond', 'Solid Majestic Zircon'],
    socketBonus: '+12 Stamina',
    source: 'Lady Deathwhisper (ICC 25 Heroic)'
  },
  {
    itemId: 51281,
    slotId: 1,
    slotName: 'Head',
    name: 'Sanctified Bloodmage Hood',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Cloth Armor',
    armorOrDps: '312 Armor',
    stats: '+139 Int · +122 Sta · +185 Spell Power · +92 Crit',
    defaultEnchant: 'Arcanum of Burning Mysteries (+30 SP / +20 Crit)',
    defaultGems: ['Chaotic Skyflare Diamond', 'Runed Cardinal Ruby'],
    socketBonus: '+9 Spell Power',
    setName: 'Bloodmage Regalia',
    source: 'Icecrown Citadel 25 Heroic (Token)'
  },
  // Slot 2: Neck
  {
    itemId: 50633,
    slotId: 2,
    slotName: 'Neck',
    name: "Sindragosa's Cruel Claw",
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Amulet',
    armorOrDps: 'Necklace',
    stats: '+98 Agi · +115 Sta · +102 Attack Power · +60 Crit · +56 ArP',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+4 Agility',
    source: 'Sindragosa (ICC 25 Heroic)'
  },
  {
    itemId: 54581,
    slotId: 2,
    slotName: 'Neck',
    name: 'Penumbra Pendant',
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Amulet',
    armorOrDps: 'Necklace',
    stats: '+116 Str · +144 Sta · +73 Crit · +65 Armor Pen',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+6 Strength',
    source: 'Halion (The Ruby Sanctum 25 Heroic)'
  },
  {
    itemId: 50724,
    slotId: 2,
    slotName: 'Neck',
    name: "Blood Queen's Crimson Choker",
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Amulet',
    armorOrDps: 'Necklace',
    stats: '+88 Int · +110 Spell Power · +68 Haste · +60 Crit',
    defaultGems: ['Runed Cardinal Ruby'],
    socketBonus: '+5 Spell Power',
    source: "Blood-Queen Lana'thel (ICC 25 Heroic)"
  },
  // Slot 3: Shoulders
  {
    itemId: 51279,
    slotId: 3,
    slotName: 'Shoulders',
    name: 'Sanctified Lightsworn Shoulderplates',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Plate Armor',
    armorOrDps: '2,067 Armor',
    stats: '+105 Str · +122 Sta · +80 Haste · +72 Crit',
    defaultEnchant: 'Greater Inscription of the Axe (+40 AP / +15 Crit)',
    defaultGems: ['Inscribed Ametrine'],
    socketBonus: '+6 Strength',
    setName: 'Lightsworn Battlegear',
    source: 'Icecrown Citadel 25 Heroic (Token)'
  },
  {
    itemId: 51284,
    slotId: 3,
    slotName: 'Shoulders',
    name: 'Sanctified Bloodmage Shoulderpads',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Cloth Armor',
    armorOrDps: '288 Armor',
    stats: '+104 Int · +150 Spell Power · +80 Haste · +74 Crit',
    defaultEnchant: 'Greater Inscription of the Storm (+24 SP / +15 Crit)',
    defaultGems: ['Reckless Ametrine'],
    socketBonus: '+5 Spell Power',
    setName: 'Bloodmage Regalia',
    source: 'Icecrown Citadel 25 Heroic (Token)'
  },
  // Slot 4: Back
  {
    itemId: 50677,
    slotId: 4,
    slotName: 'Back',
    name: 'Winding Sheet',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Cloak',
    armorOrDps: '185 Armor',
    stats: '+90 Str · +112 Sta · +68 Armor Pen · +60 Haste',
    defaultEnchant: 'Scroll of Enchant Cloak - Major Agility (+22 Agi)',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+4 Strength',
    source: 'Rotface (ICC 25 Heroic)'
  },
  {
    itemId: 54583,
    slotId: 4,
    slotName: 'Back',
    name: 'Cloak of Burning Dusk',
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Cloak',
    armorOrDps: '193 Armor',
    stats: '+96 Int · +130 Spell Power · +78 Haste · +68 Crit',
    defaultEnchant: 'Lightweave Embroidery (+295 Spell Power Proc)',
    defaultGems: ['Runed Cardinal Ruby'],
    socketBonus: '+5 Spell Power',
    source: 'Halion (The Ruby Sanctum 25 Heroic)'
  },
  // Slot 5: Chest
  {
    itemId: 51275,
    slotId: 5,
    slotName: 'Chest',
    name: 'Sanctified Lightsworn Battleplate',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Plate Armor',
    armorOrDps: '2,756 Armor',
    stats: '+138 Str · +162 Sta · +94 Crit · +86 Expertise',
    defaultEnchant: 'Enchant Chest - Powerful Stats (+10 All Stats)',
    defaultGems: ['Bold Cardinal Ruby', 'Sovereign Dreadstone'],
    socketBonus: '+6 Strength',
    setName: 'Lightsworn Battlegear',
    source: 'Icecrown Citadel 25 Heroic (Token)'
  },
  {
    itemId: 51283,
    slotId: 5,
    slotName: 'Chest',
    name: 'Sanctified Bloodmage Robe',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Cloth Armor',
    armorOrDps: '384 Armor',
    stats: '+142 Int · +192 Spell Power · +98 Crit · +86 Haste',
    defaultEnchant: 'Enchant Chest - Powerful Stats (+10 All Stats)',
    defaultGems: ['Runed Cardinal Ruby', 'Purified Dreadstone'],
    socketBonus: '+7 Spell Power',
    setName: 'Bloodmage Regalia',
    source: 'Icecrown Citadel 25 Heroic (Token)'
  },
  // Slot 6: Wrist
  {
    itemId: 54580,
    slotId: 6,
    slotName: 'Wrist',
    name: 'Umbrage Armbands',
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Leather / Melee',
    armorOrDps: '452 Armor',
    stats: '+96 Str · +118 Sta · +72 Crit · +68 Armor Pen',
    defaultEnchant: 'Enchant Bracer - Greater Assault (+50 AP)',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+4 Strength',
    source: 'Halion (The Ruby Sanctum 25 Heroic)'
  },
  {
    itemId: 54582,
    slotId: 6,
    slotName: 'Wrist',
    name: 'Bracers of Fiery Night',
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Cloth Armor',
    armorOrDps: '168 Armor',
    stats: '+92 Int · +128 Spell Power · +72 Haste · +64 Crit',
    defaultEnchant: 'Enchant Bracer - Superior Spellpower (+30 SP)',
    defaultGems: ['Runed Cardinal Ruby'],
    socketBonus: '+5 Spell Power',
    source: 'Halion (The Ruby Sanctum 25 Heroic)'
  },
  // Slot 7: Hands
  {
    itemId: 51276,
    slotId: 7,
    slotName: 'Hands',
    name: 'Sanctified Lightsworn Gauntlets',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Plate Armor',
    armorOrDps: '1,722 Armor',
    stats: '+102 Str · +120 Sta · +76 Crit · +68 Hit',
    defaultEnchant: 'Hyperspeed Accelerators (+340 Haste Rating On-Use)',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+4 Strength',
    setName: 'Lightsworn Battlegear',
    source: 'Icecrown Citadel 25 Heroic (Token)'
  },
  // Slot 8: Waist
  {
    itemId: 50707,
    slotId: 8,
    slotName: 'Waist',
    name: "Astrylian's Sutured Cinch",
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Leather / Melee',
    armorOrDps: '542 Armor',
    stats: '+96 Str · +118 Sta · +84 Crit · +72 Armor Pen',
    defaultEnchant: 'Eternal Belt Buckle (+1 Prismatic Socket)',
    defaultGems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby'],
    socketBonus: '+6 Attack Power',
    source: 'Professor Putricide (ICC 25 Heroic)'
  },
  {
    itemId: 50613,
    slotId: 8,
    slotName: 'Waist',
    name: 'Crushing Coldwraith Belt',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Cloth Armor',
    armorOrDps: '216 Armor',
    stats: '+102 Int · +148 Spell Power · +84 Haste · +72 Crit',
    defaultEnchant: 'Eternal Belt Buckle (+1 Prismatic Socket)',
    defaultGems: ['Runed Cardinal Ruby', 'Runed Cardinal Ruby'],
    socketBonus: '+7 Spell Power',
    source: 'Lord Marrowgar (ICC 25 Heroic)'
  },
  // Slot 9: Legs
  {
    itemId: 51278,
    slotId: 9,
    slotName: 'Legs',
    name: 'Sanctified Lightsworn Legplates',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Plate Armor',
    armorOrDps: '2,411 Armor',
    stats: '+128 Str · +154 Sta · +88 Haste · +80 Crit',
    defaultEnchant: 'Icescale Leg Armor (+75 AP / +22 Crit)',
    defaultGems: ['Bold Cardinal Ruby', 'Inscribed Ametrine'],
    socketBonus: '+6 Strength',
    setName: 'Lightsworn Battlegear',
    source: 'Icecrown Citadel 25 Heroic (Token)'
  },
  // Slot 10: Feet
  {
    itemId: 54578,
    slotId: 10,
    slotName: 'Feet',
    name: "Apocalypse's Advance",
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Plate Armor',
    armorOrDps: '1,945 Armor',
    stats: '+108 Str · +128 Sta · +82 Armor Pen · +76 Crit',
    defaultEnchant: 'Nitro Boosts (+24 Crit & Rocket Sprint)',
    defaultGems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby'],
    socketBonus: '+6 Strength',
    source: 'Halion (The Ruby Sanctum 25 Heroic)'
  },
  // Slot 11 & 12: Rings
  {
    itemId: 50402,
    slotId: 11,
    slotName: 'Finger 1',
    name: 'Ashen Band of Endless Vengeance',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Ring (Unique-Equipped)',
    armorOrDps: 'Finger',
    stats: '+86 Agi · +104 Sta · +59 Crit · +57 Hit',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+4 Agility',
    procEffect: 'Equip: Chance on hit to increase Attack Power by 480 for 10 sec.',
    source: 'The Ashen Verdict — Exalted Reputation'
  },
  {
    itemId: 50618,
    slotId: 12,
    slotName: 'Finger 2',
    name: 'Frostbrood Sapphire Ring',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Ring',
    armorOrDps: 'Finger',
    stats: '+88 Str · +102 Sta · +64 Crit · +60 Armor Pen',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+4 Strength',
    source: 'Valithria Dreamwalker (ICC 25 Heroic)'
  },
  // Slot 13 & 14: Trinkets
  {
    itemId: 50363,
    slotId: 13,
    slotName: 'Trinket 1',
    name: "Deathbringer's Will",
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Trinket (Unique-Equipped)',
    armorOrDps: 'Trinket',
    stats: '+167 Armor Penetration Rating',
    procEffect: 'Equip: Your attacks have a chance to awaken the power of the races of Northrend, granting +700 Strength, Agility, or Haste for 30 sec.',
    source: 'Deathbringer Saurfang (ICC 25 Heroic)'
  },
  {
    itemId: 50706,
    slotId: 13,
    slotName: 'Trinket 1',
    name: 'Tiny Abomination in a Jar',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Trinket (Unique-Equipped)',
    armorOrDps: 'Trinket',
    stats: '+85 Hit Rating',
    procEffect: 'Equip: Your melee attacks have a chance to grant a Mote of Anger. At 7 motes, unleashes Manifest Anger for 50% weapon damage.',
    source: 'Professor Putricide (ICC 25 Heroic)'
  },
  {
    itemId: 54590,
    slotId: 14,
    slotName: 'Trinket 2',
    name: 'Sharpened Twilight Scale',
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Trinket (Unique-Equipped)',
    armorOrDps: 'Trinket',
    stats: '+184 Armor Penetration Rating',
    procEffect: 'Equip: When you deal damage, you have a chance to gain 1,472 Attack Power for 15 sec.',
    source: 'Halion (The Ruby Sanctum 25 Heroic)'
  },
  {
    itemId: 54588,
    slotId: 14,
    slotName: 'Trinket 2',
    name: 'Charred Twilight Scale',
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Trinket (Unique-Equipped)',
    armorOrDps: 'Trinket',
    stats: '+184 Haste Rating',
    procEffect: 'Equip: Your damaging spells have a chance to grant 861 Spell Power for 15 sec.',
    source: 'Halion (The Ruby Sanctum 25 Heroic)'
  },
  // Slot 15: Main Hand Weapons
  {
    itemId: 49623,
    slotId: 15,
    slotName: 'Main Hand',
    name: 'Shadowmourne',
    itemLevel: 284,
    quality: 'Legendary',
    subclass: 'Two-Hand Axe (3.70 Speed)',
    armorOrDps: '954 - 1,592 Damage (344.1 DPS)',
    stats: '+151 Str · +198 Sta · +114 Crit · +114 Armor Pen',
    defaultEnchant: 'Rune of the Fallen Crusader / Berserking',
    defaultGems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby', 'Bold Cardinal Ruby'],
    socketBonus: '+8 Strength',
    procEffect: 'Equip: Your melee attacks drain a Soul Fragment granting +30 Strength. At 10 stacks, unleashes Chaos Bane (1,900-2,100 Shadow AoE + 270 Strength).',
    source: 'Legendary Questline — The Sacred and the Corrupt (ICC 25)'
  },
  {
    itemId: 50730,
    slotId: 15,
    slotName: 'Main Hand',
    name: 'Glorenzelg, High-Blade of the Silver Hand',
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Two-Hand Sword (3.60 Speed)',
    armorOrDps: '972 - 1,459 Damage (337.6 DPS)',
    stats: '+159 Str · +192 Sta · +114 Crit · +102 Expertise',
    defaultEnchant: 'Rune of the Fallen Crusader',
    defaultGems: ['Bold Cardinal Ruby', 'Bold Cardinal Ruby', 'Bold Cardinal Ruby'],
    socketBonus: '+8 Strength',
    source: 'The Lich King (ICC 25 Heroic)'
  },
  {
    itemId: 46017,
    slotId: 15,
    slotName: 'Main Hand',
    name: "Val'anyr, Hammer of Ancient Kings",
    itemLevel: 245,
    quality: 'Legendary',
    subclass: 'One-Hand Mace (1.80 Speed)',
    armorOrDps: '254 - 473 Damage (201.9 DPS)',
    stats: '+67 Int · +64 Sta · +587 Spell Power · +56 Crit · +57 Haste',
    defaultEnchant: 'Enchant Weapon - Mighty Spellpower (+63 SP)',
    procEffect: 'Equip: Your healing spells have a chance to cause Blessing of Ancient Kings for 15 sec, shielding the target for 15% of the amount healed.',
    source: 'Yogg-Saron (Ulduar 25 — 30 Fragments of Val\'anyr)'
  },
  {
    itemId: 50732,
    slotId: 15,
    slotName: 'Main Hand',
    name: "Bloodsurge, Kel'Thuzad's Blade of Agony",
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'One-Hand Sword (1.80 Speed)',
    armorOrDps: '286 - 532 Damage (227.2 DPS)',
    stats: '+98 Int · +892 Spell Power · +68 Haste · +60 Crit',
    defaultEnchant: 'Enchant Weapon - Mighty Spellpower (+63 SP)',
    defaultGems: ['Runed Cardinal Ruby'],
    socketBonus: '+5 Spell Power',
    source: 'The Lich King (ICC 25 Heroic)'
  },
  // Slot 16: Off Hand
  {
    itemId: 50729,
    slotId: 16,
    slotName: 'Off Hand',
    name: 'Icecrown Glacial Wall',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Shield',
    armorOrDps: '9,607 Armor (273 Block)',
    stats: '+102 Str · +148 Sta · +68 Defense · +62 Block Value',
    defaultEnchant: 'Enchant Shield - Titanium Plating (+81 Block Value)',
    defaultGems: ['Solid Majestic Zircon'],
    socketBonus: '+6 Stamina',
    source: "Blood-Queen Lana'thel (ICC 25 Heroic)"
  },
  {
    itemId: 50719,
    slotId: 16,
    slotName: 'Off Hand',
    name: 'Shadow Silk Spindle',
    itemLevel: 277,
    quality: 'Epic',
    subclass: 'Held In Off-hand',
    armorOrDps: 'Off-Hand Frill',
    stats: '+88 Int · +112 Spell Power · +64 Haste · +58 Crit',
    source: 'Blood Prince Council (ICC 25 Heroic)'
  },
  // Slot 17: Ranged / Relic
  {
    itemId: 50733,
    slotId: 17,
    slotName: 'Ranged / Libram',
    name: "Fal'inrush, Defender of Quel'thalas",
    itemLevel: 284,
    quality: 'Epic',
    subclass: 'Crossbow (3.00 Speed)',
    armorOrDps: '774 - 1,162 Damage (322.7 DPS)',
    stats: '+62 Agi · +68 Sta · +92 Attack Power · +48 Crit · +42 ArP',
    defaultGems: ['Bold Cardinal Ruby'],
    socketBonus: '+4 Agility',
    source: 'The Lich King (ICC 25 Heroic)'
  },
  {
    itemId: 50455,
    slotId: 17,
    slotName: 'Ranged / Libram',
    name: 'Libram of Three Truths',
    itemLevel: 264,
    quality: 'Epic',
    subclass: 'Libram Relic',
    armorOrDps: 'Relic',
    stats: 'Paladin Retribution Relic',
    procEffect: 'Equip: Your Crusader Strike ability also grants 44 Strength for 15 sec, stacking up to 5 times.',
    source: 'Emblem of Frost Quartermaster (Dalaran)'
  },
  // Slot 18: Tabard
  {
    itemId: 52252,
    slotId: 18,
    slotName: 'Tabard',
    name: 'Tabard of the Lightbringer',
    itemLevel: 80,
    quality: 'Epic',
    subclass: 'Tabard',
    armorOrDps: 'Cosmetic Emblem',
    stats: 'Binds when equipped',
    procEffect: 'Use: Infuses you with radiant Holy Light for 5 min (30 Min Cooldown).',
    source: "The Lightbringer's Redemption (Shadowmourne Chest)"
  }
];

export const gemPresets: string[] = [
  'Bold Cardinal Ruby (+20 Strength)',
  'Runed Cardinal Ruby (+23 Spell Power)',
  'Delicate Cardinal Ruby (+20 Agility)',
  'Fractured Cardinal Ruby (+20 Armor Penetration)',
  'Quick King\'s Amber (+20 Haste Rating)',
  'Solid Majestic Zircon (+30 Stamina)',
  'Inscribed Ametrine (+10 Str / +10 Crit)',
  'Reckless Ametrine (+12 SP / +10 Haste)',
  'Sovereign Dreadstone (+10 Str / +15 Sta)',
  'Chaotic Skyflare Diamond (+21 Crit / +3% Crit Dmg)'
];

export const enchantPresets: string[] = [
  'Arcanum of Torment (+50 AP / +20 Crit)',
  'Arcanum of Burning Mysteries (+30 SP / +20 Crit)',
  'Greater Inscription of the Axe (+40 AP / +15 Crit)',
  'Greater Inscription of the Storm (+24 SP / +15 Crit)',
  'Enchant Chest - Powerful Stats (+10 All Stats)',
  'Icescale Leg Armor (+75 AP / +22 Crit)',
  'Sanctified Spellthread (+50 SP / +30 Sta)',
  'Rune of the Fallen Crusader (+15% Str & Heal Proc)',
  'Scroll of Enchant Weapon - Berserking (+400 AP Proc)',
  'Enchant Weapon - Mighty Spellpower (+63 SP)',
  'Hyperspeed Accelerators (+340 Haste On-Use)',
  'Nitro Boosts (+24 Crit & Rocket Sprint)'
];

export function enrichEquippedItem(item: EquippedItem, allEquipment: EquippedItem[]): EquippedItem {
  const catalogMatch = wotlkItemCatalog.find((c) => c.itemId === item.itemId);
  const setCount = allEquipment.filter(
    (e) =>
      e.name.includes('Sanctified') ||
      e.name.includes('Lightsworn') ||
      e.name.includes('Scourgelord') ||
      e.name.includes('Bloodmage')
  ).length;

  const isTierPiece =
    item.name.includes('Sanctified') ||
    item.name.includes('Lightsworn') ||
    item.name.includes('Scourgelord') ||
    item.name.includes('Bloodmage');

  const setBonuses: ItemSetBonus[] | undefined = isTierPiece
    ? [
        {
          pieces: 2,
          description:
            'Your melee and spell attacks have a chance to reset the cooldown on Divine Storm / Obliterate or grant 12% Haste for 8 sec.',
          active: setCount >= 2
        },
        {
          pieces: 4,
          description:
            'Increases damage dealt by your Seals, Judgements, Scourge Strike, and core rotational abilities by 10%.',
          active: setCount >= 4
        }
      ]
    : undefined;

  return {
    ...item,
    bindType: item.bindType || (item.itemId === 0 ? 'Empty Slot' : 'Binds when picked up'),
    subclass:
      item.subclass ||
      catalogMatch?.subclass ||
      (item.slotId === 15
        ? 'Main Hand Weapon'
        : item.slotId >= 11 && item.slotId <= 14
        ? 'Jewelry / Trinket'
        : 'Sanctified Armor'),
    armorOrDps:
      item.armorOrDps ||
      catalogMatch?.armorOrDps ||
      (item.slotId === 15
        ? '344.1 DPS (3.70 Speed)'
        : item.itemLevel >= 270
        ? '2,180 Armor'
        : 'Cosmetic'),
    socketBonus: item.socketBonus || catalogMatch?.socketBonus || (item.gems?.length ? '+6 Primary Stat (Active)' : undefined),
    durability: item.durability || (item.itemId > 0 && item.slotId <= 10 ? '120 / 120' : undefined),
    procEffect: item.procEffect || catalogMatch?.procEffect,
    setName: isTierPiece ? `Sanctified Tier 10.5 Set (${Math.min(5, setCount)}/5)` : undefined,
    setBonuses
  };
}

export function getCharacterTitle(player: PlayerCharacter): string {
  if (player.title) return player.title;
  if (player.securityLevel >= 3) return `${player.name}, High Overlord & Cluster Architect`;
  if (player.securityLevel === 2) return `Watcher ${player.name}, Guardian of Tirisfal`;
  if (player.gearScore >= 6800) return `${player.name}, the Light of Dawn`;
  if (player.honorableKills >= 80000) return `Wrathful Gladiator ${player.name}`;
  if (player.gearScore >= 6500) return `${player.name}, Bane of the Fallen King`;
  return `Starcaller ${player.name}`;
}

export function getClassTalentTrees(player: PlayerCharacter, activeSpecIndex: number): TalentTreeData[] {
  const spec = player.talents[activeSpecIndex] || player.talents[0];
  if (spec?.trees && spec.trees.length === 3 && spec.trees[0].nodes.length >= 10) {
    return spec.trees;
  }

  const distParts = (spec?.treeDistribution || '7 / 5 / 59')
    .split('/')
    .map((s) => Number(s.trim()) || 0);
  const [p1 = 7, p2 = 5, p3 = 59] = distParts;

  const matchedClass: WotlkClassName = WOTLK_CLASS_LIST.includes(player.class as WotlkClassName)
    ? (player.class as WotlkClassName)
    : 'Paladin';

  return buildTreesFromDistribution(matchedClass, [p1, p2, p3]);
}

export function getCharacterRaidProgression(player: PlayerCharacter): RaidLockoutEntry[] {
  if (player.raidProgression && player.raidProgression.length > 0) {
    return player.raidProgression;
  }

  const isBiS = player.gearScore >= 6600;
  return [
    {
      id: 'undermine',
      raidName: 'Liberation of Undermine (Khaz Algar)',
      zoneLevel: 80,
      tierLabel: 'The War Within Season 2 · Patch 11.1.0 (Build 60257)',
      modes: [
        { mode: '10 Normal', cleared: 8, total: 8 },
        { mode: '10 Heroic', cleared: 8, total: 8 },
        { mode: '25 Normal', cleared: 8, total: 8 },
        { mode: '25 Heroic', cleared: isBiS ? 8 : 7, total: 8 }
      ],
      bosses: [
        { name: 'Vexie and the Geargrinders', heroicCleared: true, kills: 14 },
        { name: 'Cauldron of Carnage', heroicCleared: true, kills: 14 },
        { name: 'Rik Reverb', heroicCleared: true, kills: 13 },
        { name: 'Stix Bunkjunker', heroicCleared: true, kills: 12 },
        { name: 'Sprocketmonger Lockenstock', heroicCleared: true, kills: 11 },
        { name: 'The One-Armed Bandit', heroicCleared: true, kills: 10 },
        { name: "Mug'Zee, Heads of Security", heroicCleared: true, kills: 9 },
        { name: 'Chrome King Gallywix (Mythic)', heroicCleared: isBiS, kills: isBiS ? 6 : 2 }
      ]
    },
    {
      id: 'nerubar',
      raidName: 'Nerub-ar Palace (Azj-Kahet)',
      zoneLevel: 80,
      tierLabel: 'The War Within Season 1 · Patch 11.0.5',
      modes: [
        { mode: '10 Normal', cleared: 8, total: 8 },
        { mode: '10 Heroic', cleared: 8, total: 8 },
        { mode: '25 Normal', cleared: 8, total: 8 },
        { mode: '25 Heroic', cleared: 8, total: 8 }
      ],
      bosses: [
        { name: 'Ulgrax the Devourer', heroicCleared: true, kills: 22 },
        { name: 'The Bloodbound Horror', heroicCleared: true, kills: 22 },
        { name: 'Sikran, Captain of the Sureki', heroicCleared: true, kills: 21 },
        { name: "Rasha'nan", heroicCleared: true, kills: 21 },
        { name: "Broodtwister Ovi'nax", heroicCleared: true, kills: 19 },
        { name: "Nexus-Princess Ky'veza", heroicCleared: true, kills: 18 },
        { name: 'The Silken Court', heroicCleared: true, kills: 17 },
        { name: 'Queen Ansurek (Mythic)', heroicCleared: true, kills: 15 }
      ]
    },
    {
      id: 'icc',
      raidName: 'Icecrown Citadel (Timewalking / Legacy)',
      zoneLevel: 80,
      tierLabel: 'Tier 10 · Legacy Raid',
      modes: [
        { mode: '10 Normal', cleared: 12, total: 12 },
        { mode: '10 Heroic', cleared: 12, total: 12 },
        { mode: '25 Normal', cleared: 12, total: 12 },
        { mode: '25 Heroic', cleared: isBiS ? 12 : 11, total: 12 }
      ],
      bosses: [
        { name: 'Lord Marrowgar', heroicCleared: true, kills: 28 },
        { name: 'Lady Deathwhisper', heroicCleared: true, kills: 27 },
        { name: 'Deathbringer Saurfang', heroicCleared: true, kills: 26 },
        { name: 'Professor Putricide', heroicCleared: true, kills: 22 },
        { name: "Blood-Queen Lana'thel", heroicCleared: true, kills: 24 },
        { name: 'Sindragosa', heroicCleared: true, kills: 19 },
        { name: 'The Lich King', heroicCleared: isBiS, kills: isBiS ? 14 : 6 }
      ]
    },
    {
      id: 'rs',
      raidName: 'The Ruby Sanctum',
      zoneLevel: 80,
      tierLabel: 'Tier 10.5 · Legacy Raid',
      modes: [
        { mode: '10 Normal', cleared: 4, total: 4 },
        { mode: '10 Heroic', cleared: 4, total: 4 },
        { mode: '25 Normal', cleared: 4, total: 4 },
        { mode: '25 Heroic', cleared: isBiS ? 4 : 3, total: 4 }
      ],
      bosses: [
        { name: 'Baltharus the Warborn', heroicCleared: true, kills: 16 },
        { name: 'Saviana Ragefire', heroicCleared: true, kills: 16 },
        { name: 'General Zarithrian', heroicCleared: true, kills: 16 },
        { name: 'Halion the Twilight Destroyer', heroicCleared: isBiS, kills: isBiS ? 11 : 4 }
      ]
    }
  ];
}

export function getCharacterArenaTeams(player: PlayerCharacter): ArenaTeamStanding[] {
  if (player.arenaTeams && player.arenaTeams.length > 0) {
    return player.arenaTeams;
  }

  const baseRating = player.realmId === 2 ? 2540 : 2280;
  return [
    {
      bracket: '2v2',
      teamName: player.faction === 'Alliance' ? 'Dornogal Vanguard' : 'Undermine Syndicate',
      teamRating: baseRating,
      personalRating: baseRating + 24,
      seasonWins: 184,
      seasonGames: 230,
      weeklyGames: 14,
      rank: player.realmId === 2 ? 2 : 7,
      compSummary: `${player.class} / Discipline Priest`
    },
    {
      bracket: '3v3',
      teamName: player.faction === 'Alliance' ? 'Khaz Algar Champions' : 'Prized Gladiators',
      teamRating: baseRating + 195,
      personalRating: baseRating + 210,
      seasonWins: 242,
      seasonGames: 298,
      weeklyGames: 18,
      rank: 1,
      compSummary: `Solo Shuffle & 3v3 Cleave (${player.class})`
    },
    {
      bracket: '5v5',
      teamName: 'Battleground Blitz Roster',
      teamRating: baseRating - 120,
      personalRating: baseRating - 110,
      seasonWins: 76,
      seasonGames: 102,
      weeklyGames: 10,
      rank: 5,
      compSummary: 'Rated Battleground Blitz (11.1.0)'
    }
  ];
}

export function getCharacterReputations(player: PlayerCharacter): FactionReputation[] {
  if (player.reputations && player.reputations.length > 0) {
    return player.reputations;
  }

  return [
    {
      factionId: 2653,
      factionName: 'The Cartels of Undermine (Renown 20)',
      expansion: 'The War Within (11.1)',
      standing: 'Exalted',
      currentValue: 21000,
      maxValue: 21000,
      quartermasterZone: 'Incontinental Hotel (Undermine)'
    },
    {
      factionId: 2590,
      factionName: 'Council of Dornogal (Renown 25)',
      expansion: 'The War Within (11.1)',
      standing: 'Exalted',
      currentValue: 21000,
      maxValue: 21000,
      quartermasterZone: 'Foundation Hall (Dornogal, Isle of Dorn)'
    },
    {
      factionId: 2594,
      factionName: 'The Assembly of the Deeps (Renown 25)',
      expansion: 'The War Within (11.1)',
      standing: 'Exalted',
      currentValue: 21000,
      maxValue: 21000,
      quartermasterZone: 'Gundargaz (The Ringing Deeps)'
    },
    {
      factionId: 2570,
      factionName: 'Hallowfall Arathi (Renown 25)',
      expansion: 'The War Within (11.1)',
      standing: 'Exalted',
      currentValue: 21000,
      maxValue: 21000,
      quartermasterZone: 'Mereldar (Hallowfall)'
    },
    {
      factionId: 2600,
      factionName: 'The Severed Threads (Renown 25)',
      expansion: 'The War Within (11.1)',
      standing: 'Exalted',
      currentValue: 21000,
      maxValue: 21000,
      quartermasterZone: "Weaver's Lair (Azj-Kahet)"
    },
    {
      factionId: 1156,
      factionName: 'The Ashen Verdict',
      expansion: 'Wrath of the Lich King',
      standing: 'Exalted',
      currentValue: 21000,
      maxValue: 21000,
      quartermasterZone: "Icecrown Citadel (Light's Hammer)"
    }
  ];
}

export function getCharacterAchievements(player: PlayerCharacter): AchievementEntry[] {
  if (player.recentAchievements && player.recentAchievements.length > 0) {
    return player.recentAchievements;
  }

  return [
    {
      id: 41298,
      title: 'Cutting Edge: Chrome King Gallywix',
      category: 'Feats of Strength',
      points: 0,
      dateEarned: '2026-11-08',
      description: 'Defeat Chrome King Gallywix in Liberation of Undermine on Mythic difficulty before the release of the next tier of content.',
      rewardTitle: 'Title Reward: the High Roller & Keys to the Big G',
      featOfStrength: true
    },
    {
      id: 40255,
      title: 'Cutting Edge: Queen Ansurek',
      category: 'Feats of Strength',
      points: 0,
      dateEarned: '2026-10-12',
      description: 'Defeat Queen Ansurek in Nerub-ar Palace on Mythic difficulty (The War Within Season 1).',
      rewardTitle: 'Title Reward: Queenslayer',
      featOfStrength: true
    },
    {
      id: 4584,
      title: 'The Light of Dawn',
      category: 'Dungeons & Raids',
      points: 25,
      dateEarned: '2026-10-18',
      description: 'Defeat the Lich King in Icecrown Citadel in 25-player Heroic mode.',
      rewardTitle: 'Title Reward: the Light of Dawn'
    },
    {
      id: 4623,
      title: 'Shadowmourne',
      category: 'Feats of Strength',
      points: 0,
      dateEarned: '2026-10-24',
      description: "Wielder of Shadowmourne, the Legendary Two-Handed Axe forged from Light's Vengeance and 50 Shadowfrost Shards.",
      featOfStrength: true
    },
    {
      id: 41190,
      title: 'Prized Gladiator: The War Within Season 2',
      category: 'Player vs. Player',
      points: 0,
      dateEarned: '2026-11-04',
      description: 'End The War Within PvP Season 2 in the top 0.1% of the 3v3 arena ladder (Build 60257).',
      rewardTitle: "Mount: Prized Gladiator's Fel Bat",
      featOfStrength: true
    }
  ];
}
