import { TalentNode, TalentTreeData, WotlkClassName } from '../types/cluster';

export interface ClassTalentPreset {
  id: string;
  label: string;
  distribution: [number, number, number];
  role: 'Tank' | 'Healer' | 'Melee DPS' | 'Ranged DPS';
  majorGlyphs: string[];
  minorGlyphs: string[];
}

export interface WotlkClassTalentDefinition {
  className: WotlkClassName;
  classColor: string;
  badgeBg: string;
  resourceType: 'Mana' | 'Rage' | 'Energy' | 'Runic Power' | 'Fury' | 'Essence';
  majorGlyphPool: string[];
  minorGlyphPool: string[];
  presets: ClassTalentPreset[];
  trees: Omit<TalentTreeData, 'pointsSpent'>[];
}

function n(
  id: string,
  tier: number,
  col: number,
  name: string,
  maxRank: number,
  spellId: number,
  description: string,
  opts?: { prereqId?: string; isAbility?: boolean; castInfo?: string }
): TalentNode {
  return {
    id,
    tier,
    col,
    name,
    rank: 0,
    maxRank,
    spellId,
    description,
    prereqId: opts?.prereqId,
    isAbility: opts?.isAbility,
    castInfo: opts?.castInfo
  };
}

export const WOTLK_CLASS_LIST: WotlkClassName[] = [
  'Paladin',
  'Death Knight',
  'Demon Hunter',
  'Evoker',
  'Monk',
  'Warrior',
  'Mage',
  'Priest',
  'Warlock',
  'Rogue',
  'Druid',
  'Hunter',
  'Shaman'
];

export const WOTLK_TALENT_DEFINITIONS_PART_A: Record<string, WotlkClassTalentDefinition> = {
  Paladin: {
    className: 'Paladin',
    classColor: 'text-pink-400',
    badgeBg: 'border-pink-500/40 bg-pink-500/10',
    resourceType: 'Mana',
    majorGlyphPool: [
      'Glyph of Judgement (+10% Judgement Damage)',
      'Glyph of Seal of Vengeance (+10 Expertise)',
      'Glyph of Consecration (+2 sec Duration)',
      'Glyph of Holy Light (10% Splash Heal to 5 Targets)',
      'Glyph of Beacon of Light (+30 sec Duration)',
      'Glyph of Divine Plea (-3% Damage Taken Active)'
    ],
    minorGlyphPool: [
      'Glyph of Blessing of Might (+20 min Duration)',
      'Glyph of Sense Undead (+1% Undead Damage)',
      'Glyph of Lay on Hands (-5 min Cooldown)',
      'Glyph of Blessing of Kings (-50% Mana Cost)'
    ],
    presets: [
      {
        id: 'pal-ret',
        label: 'Retribution PvE BiS (7 / 5 / 59)',
        distribution: [7, 5, 59],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Judgement (+10% Judgement Damage)',
          'Glyph of Seal of Vengeance (+10 Expertise)',
          'Glyph of Consecration (+2 sec Duration)'
        ],
        minorGlyphs: [
          'Glyph of Blessing of Might (+20 min Duration)',
          'Glyph of Sense Undead (+1% Undead Damage)',
          'Glyph of Lay on Hands (-5 min Cooldown)'
        ]
      },
      {
        id: 'pal-holy',
        label: 'Holy Beacon Raid Healer (52 / 19 / 0)',
        distribution: [52, 19, 0],
        role: 'Healer',
        majorGlyphs: [
          'Glyph of Holy Light (10% Splash Heal to 5 Targets)',
          'Glyph of Beacon of Light (+30 sec Duration)',
          'Glyph of Seal of Vengeance (+10 Expertise)'
        ],
        minorGlyphs: [
          'Glyph of Lay on Hands (-5 min Cooldown)',
          'Glyph of Blessing of Kings (-50% Mana Cost)',
          'Glyph of Blessing of Might (+20 min Duration)'
        ]
      },
      {
        id: 'pal-prot',
        label: 'Protection ICC 25H Main Tank (0 / 53 / 18)',
        distribution: [0, 53, 18],
        role: 'Tank',
        majorGlyphs: [
          'Glyph of Divine Plea (-3% Damage Taken Active)',
          'Glyph of Seal of Vengeance (+10 Expertise)',
          'Glyph of Judgement (+10% Judgement Damage)'
        ],
        minorGlyphs: [
          'Glyph of Sense Undead (+1% Undead Damage)',
          'Glyph of Lay on Hands (-5 min Cooldown)',
          'Glyph of Blessing of Kings (-50% Mana Cost)'
        ]
      }
    ],
    trees: [
      {
        name: 'Holy',
        role: 'Healer',
        backgroundTone: 'amber',
        nodes: [
          n('pal-h-1', 1, 2, 'Spiritual Focus', 5, 20205, 'Reduces pushback suffered from damaging attacks while casting Flash of Light and Holy Light by {14/28/42/56/70}%.'),
          n('pal-h-2', 1, 3, 'Seals of the Pure', 5, 20224, 'Increases the damage done by your Seal of Righteousness, Seal of Vengeance and Seal of Corruption by {3/6/9/12/15}%.'),
          n('pal-h-3', 2, 1, 'Healing Light', 3, 20237, 'Increases the amount healed by your Holy Light, Flash of Light and Holy Shock spells by {4/8/12}%.'),
          n('pal-h-4', 2, 2, 'Divine Intellect', 5, 20257, 'Increases your total Intellect by {2/4/6/8/10}%.'),
          n('pal-h-5', 3, 1, 'Aura Mastery', 1, 31821, 'Causes your Concentration Aura to make all affected targets immune to Silence and Interrupt effects and improve the effect of all other auras by 100% for 6 sec.', { isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('pal-h-6', 3, 3, 'Illumination', 5, 20210, 'After getting a critical effect from your Flash of Light, Holy Light, or Holy Shock heal spell, gives you a {20/40/60/80/100}% chance to gain Mana equal to 30% of the base cost.'),
          n('pal-h-7', 4, 2, 'Improved Concentration Aura', 3, 20254, 'Increases the effect of your Concentration Aura by an additional {5/10/15}%.'),
          n('pal-h-8', 5, 2, 'Divine Favor', 1, 20216, 'When activated, gives your next Flash of Light, Holy Light, or Holy Shock spell a 100% critical effect chance.', { prereqId: 'pal-h-6', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('pal-h-9', 5, 3, 'Sanctified Light', 3, 20359, 'Increases the critical effect chance of your Holy Light and Holy Shock spells by {2/4/6}%.'),
          n('pal-h-10', 6, 3, 'Holy Power', 5, 5923, 'Increases the critical effect chance of your Holy spells by {1/2/3/4/5}%.'),
          n('pal-h-11', 7, 2, 'Holy Shock', 1, 20473, 'Blasts the target with Holy energy, causing Holy damage to an enemy, or healing an ally.', { prereqId: 'pal-h-8', isAbility: true, castInfo: 'Instant · 6 sec cooldown' }),
          n('pal-h-12', 8, 3, 'Sacred Cleansing', 3, 53551, 'Your Cleanse spell has a {10/20/30}% chance to increase the target\'s resistance to Disease, Magic and Poison by 30% for 10 sec.'),
          n('pal-h-13', 9, 1, 'Enlightened Judgements', 2, 53556, 'Increases the range of your Judgement of Light and Judgement of Wisdom spells by {15/30} yards and increases your chance to hit by {2/4}%.'),
          n('pal-h-14', 9, 3, 'Infusion of Light', 2, 53569, 'Your Holy Shock critical hits reduce the cast time of your next Flash of Light by {0.75/1.5} sec or increase critical chance of Holy Light by {10/20}%.', { prereqId: 'pal-h-11' }),
          n('pal-h-15', 10, 2, 'Judgements of the Pure', 5, 53671, 'Your Judgement spells increase your casting and melee haste by {3/6/9/12/15}% for 1 min.'),
          n('pal-h-16', 11, 2, 'Beacon of Light', 1, 53563, 'The target becomes a Beacon of Light to all members of your party or raid within a 60 yard radius. Any heals you cast on party or raid members will also heal the Beacon for 100% of the amount healed.', { isAbility: true, castInfo: '35% Base Mana · Instant' })
        ]
      },
      {
        name: 'Protection',
        role: 'Tank',
        backgroundTone: 'cyan',
        nodes: [
          n('pal-p-1', 1, 2, 'Divinity', 5, 63646, 'Increases all healing done by you and all healing effects on you by {1/2/3/4/5}%.'),
          n('pal-p-2', 1, 3, 'Anticipation', 5, 20096, 'Increases your chance to dodge by {1/2/3/4/5}%.'),
          n('pal-p-3', 2, 1, 'Stoicism', 3, 31844, 'Reduces the duration of all Stun effects by an additional {10/20/30}% and reduces the chance your helpful spells and damage over time effects will be dispelled by {10/20/30}%.'),
          n('pal-p-4', 2, 2, 'Guardian\'s Favor', 2, 20174, 'Reduces the cooldown of your Hand of Protection by {60/120} sec and increases the duration of your Hand of Freedom by {2/4} sec.'),
          n('pal-p-5', 2, 3, 'Toughness', 5, 20143, 'Increases your armor value from items by {2/4/6/8/10}% and reduces the duration of all movement slowing effects by {6/12/18/24/30}%.'),
          n('pal-p-6', 3, 1, 'Divine Sacrifice', 1, 64205, '30% of all damage taken by party members within 30 yards is redirected to the Paladin for 10 sec.', { isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('pal-p-7', 3, 2, 'Improved Righteous Fury', 3, 20468, 'While Righteous Fury is active, all damage taken is reduced by {2/4/6}%.'),
          n('pal-p-8', 4, 1, 'Divine Guardian', 2, 53527, 'While Divine Sacrifice is active, party and raid members within 30 yards take {10/20}% reduced damage.', { prereqId: 'pal-p-6' }),
          n('pal-p-9', 5, 2, 'Blessing of Sanctuary', 1, 20911, 'Places a Blessing on the friendly target, reducing damage taken from all sources by 3% for 10 min andincreasing Strength and Stamina by 10%.', { isAbility: true, castInfo: 'Instant' }),
          n('pal-p-10', 6, 2, 'Sacred Duty', 2, 31848, 'Increases your total Stamina by {2/4}%, reduces the cooldown of your Divine Shield and Divine Protection spells by {30/60} sec.'),
          n('pal-p-11', 6, 3, 'One-Handed Weapon Specialization', 3, 20196, 'Increases all damage you deal when a one-handed melee weapon is equipped by {4/7/10}%.'),
          n('pal-p-12', 7, 2, 'Holy Shield', 1, 20925, 'Increases chance to block by 30% for 10 sec and deals Holy damage for each attack blocked.', { prereqId: 'pal-p-9', isAbility: true, castInfo: 'Instant · 8 sec cooldown' }),
          n('pal-p-13', 7, 3, 'Ardent Defender', 3, 31850, 'Damage that takes you below 35% health is reduced by {7/13/20}%. In addition, attacks which would otherwise kill you cause you to be healed for up to {10/20/30}% of your maximum health.'),
          n('pal-p-14', 8, 3, 'Combat Expertise', 3, 31858, 'Increases your expertise by {2/4/6}, total Stamina and chance to critically hit by {2/4/6}%.'),
          n('pal-p-15', 9, 1, 'Touched by the Light', 3, 53590, 'Increases your spell power by an amount equal to {20/40/60}% of your Strength and increases the amount healed by your critical heals by {10/20/30}%.'),
          n('pal-p-16', 9, 2, 'Avenger\'s Shield', 1, 31935, 'Hurls a holy shield at the enemy, dealing Holy damage, Dazing them and then jumping to additional nearby enemies.', { prereqId: 'pal-p-12', isAbility: true, castInfo: 'Instant · 30 sec cooldown' }),
          n('pal-p-17', 10, 2, 'Shield of the Templar', 3, 53709, 'Reduces all damage taken by {1/2/3}% and gives your Avenger\'s Shield a {33/66/100}% chance to silence your targets for 3 sec.', { prereqId: 'pal-p-16' }),
          n('pal-p-18', 11, 2, 'Hammer of the Righteous', 1, 53595, 'Hammer the current target and up to 2 additional nearby targets, causing 4 times your main hand damage per second as Holy damage.', { isAbility: true, castInfo: 'Instant · 6 sec cooldown' })
        ]
      },
      {
        name: 'Retribution',
        role: 'Melee DPS',
        backgroundTone: 'amber',
        nodes: [
          n('pal-r-1', 1, 2, 'Deflection', 5, 20060, 'Increases your Parry chance by {1/2/3/4/5}%.'),
          n('pal-r-2', 1, 3, 'Benediction', 5, 20101, 'Reduces the mana cost of all instant cast spells by {2/4/6/8/10}%.'),
          n('pal-r-3', 2, 1, 'Improved Judgements', 2, 25956, 'Decreases the cooldown of your Judgement spells by {1/2} sec.'),
          n('pal-r-4', 2, 2, 'Heart of the Crusader', 3, 20335, 'In addition to the normal effect, your Judgement spells will also increase the critical strike chance of all attacks made against that target by an additional {1/2/3}%.'),
          n('pal-r-5', 2, 3, 'Improved Blessing of Might', 2, 20042, 'Increases the attack power bonus of your Blessing of Might by {12/25}%.'),
          n('pal-r-6', 3, 1, 'Vindication', 2, 9452, 'Gives the Paladin\'s damaging melee attacks a chance to reduce the target\'s attack power by {23/46} for 10 sec.'),
          n('pal-r-7', 3, 2, 'Conviction', 5, 20117, 'Increases your chance to get a critical strike with all spells and attacks by {1/2/3/4/5}%.'),
          n('pal-r-8', 3, 3, 'Seal of Command', 1, 20375, 'All melee attacks deal additional Holy damage. When used with attacks or abilities that strike a single target, this additional Holy damage will strike up to 2 additional targets.', { isAbility: true, castInfo: 'Instant' }),
          n('pal-r-9', 3, 4, 'Pursuit of Justice', 2, 26022, 'Reduces the duration of all Disarm effects by {25/50}% and increases movement and mounted movement speed by {8/15}%.'),
          n('pal-r-10', 4, 3, 'Sanctity of Battle', 3, 31869, 'Increases your chance to critically hit with all spells and attacks by {1/2/3}% and increases the damage caused by Exorcism and Crusader Strike by {5/10/15}%.'),
          n('pal-r-11', 4, 4, 'Crusade', 3, 31866, 'Increases all damage caused by {1/2/3}% and all damage caused against Humanoids, Demons, Undead and Elementals by an additional {1/2/3}%.'),
          n('pal-r-12', 5, 1, 'Two-Handed Weapon Specialization', 3, 20111, 'Increases the damage you deal with two-handed melee weapons by {2/4/6}%.'),
          n('pal-r-13', 5, 3, 'Sanctified Retribution', 1, 31869, 'Increases the damage caused by Retribution Aura by 50% and all damage caused by friendly targets affected by any of your Auras is increased by 3%.'),
          n('pal-r-14', 6, 2, 'Vengeance', 3, 20049, 'Gives you a {1/2/3}% bonus to Physical and Holy damage you deal for 30 sec after dealing a critical strike from a weapon swing, spell, or ability. Stacks up to 3 times.', { prereqId: 'pal-r-7' }),
          n('pal-r-15', 7, 2, 'The Art of War', 2, 53486, 'Increases the damage of your Judgement, Crusader Strike and Divine Storm abilities by {5/10}% and when your melee attacks critically hit the cast time of your next Flash of Light or Exorcism is reduced by {0.75/1.50} sec.'),
          n('pal-r-16', 7, 3, 'Repentance', 1, 20066, 'Puts the enemy target in a state of meditation, incapacitating them for up to 1 min.', { isAbility: true, castInfo: 'Instant · 1 min cooldown' }),
          n('pal-r-17', 8, 2, 'Judgements of the Wise', 3, 31876, 'Your damaging Judgement spells have a {33/66/100}% chance to grant the Replenishment effect to up to 10 party or raid members and immediately grant you 25% of your base mana.'),
          n('pal-r-18', 8, 3, 'Fanaticism', 3, 31879, 'Increases the critical strike chance of all Judgements capable of a critical hit by {6/12/18}% and reduces threat caused by all actions by {10/20/30}%.', { prereqId: 'pal-r-16' }),
          n('pal-r-19', 9, 2, 'Crusader Strike', 1, 35395, 'An instant strike that causes 75% weapon damage.', { isAbility: true, castInfo: '5% Base Mana · Instant · 4 sec cooldown' }),
          n('pal-r-20', 9, 3, 'Sheath of Light', 3, 53501, 'Increases your spell power by an amount equal to {10/20/30}% of your attack power and your critical healing spells heal the target for {20/40/60}% of the healed amount over 12 sec.'),
          n('pal-r-21', 10, 2, 'Righteous Vengeance', 3, 53380, 'When your Judgement, Crusader Strike and Divine Storm spells deal a critical strike, your target will take {10/20/30}% additional damage over 8 sec.'),
          n('pal-r-22', 11, 2, 'Divine Storm', 1, 53385, 'An instant weapon attack that causes 110% of weapon damage to up to 4 enemies within 8 yards. The Divine Storm heals up to 3 party or raid members totaling 25% of the damage caused.', { isAbility: true, castInfo: '12% Base Mana · Instant · 10 sec cooldown' })
        ]
      }
    ]
  },

  'Death Knight': {
    className: 'Death Knight',
    classColor: 'text-red-500',
    badgeBg: 'border-red-500/40 bg-red-500/10',
    resourceType: 'Runic Power',
    majorGlyphPool: [
      'Glyph of the Ghoul (+40% Strength to Ghoul)',
      'Glyph of Dark Death (+15% Death Coil Damage)',
      'Glyph of Icy Touch (+20% Frost Fever Damage)',
      'Glyph of Frost Strike (-8 Runic Power Cost)',
      'Glyph of Obliterate (+25% Obliterate Damage)',
      'Glyph of Vampiric Blood (+5 sec Duration)'
    ],
    minorGlyphPool: [
      'Glyph of Horn of Winter (+1 min Duration)',
      'Glyph of Pestilence (+5 yd Radius)',
      'Glyph of Raise Dead (No Corpse Dust Reagent)',
      'Glyph of Blood Tap (No Health Cost)'
    ],
    presets: [
      {
        id: 'dk-unholy',
        label: 'Unholy 2H Shadowmourne DPS (0 / 17 / 54)',
        distribution: [0, 17, 54],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of the Ghoul (+40% Strength to Ghoul)',
          'Glyph of Dark Death (+15% Death Coil Damage)',
          'Glyph of Icy Touch (+20% Frost Fever Damage)'
        ],
        minorGlyphs: [
          'Glyph of Horn of Winter (+1 min Duration)',
          'Glyph of Pestilence (+5 yd Radius)',
          'Glyph of Raise Dead (No Corpse Dust Reagent)'
        ]
      },
      {
        id: 'dk-frost',
        label: 'Frost Dual-Wield Armor Pen (0 / 53 / 18)',
        distribution: [0, 53, 18],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Frost Strike (-8 Runic Power Cost)',
          'Glyph of Obliterate (+25% Obliterate Damage)',
          'Glyph of Pestilence (+5 yd Radius)'
        ],
        minorGlyphs: [
          'Glyph of Horn of Winter (+1 min Duration)',
          'Glyph of Pestilence (+5 yd Radius)',
          'Glyph of Blood Tap (No Health Cost)'
        ]
      },
      {
        id: 'dk-blood',
        label: 'Blood ICC 25H Main Tank (53 / 8 / 10)',
        distribution: [53, 8, 10],
        role: 'Tank',
        majorGlyphs: [
          'Glyph of Vampiric Blood (+5 sec Duration)',
          'Glyph of Dark Death (+15% Death Coil Damage)',
          'Glyph of Icy Touch (+20% Frost Fever Damage)'
        ],
        minorGlyphs: [
          'Glyph of Blood Tap (No Health Cost)',
          'Glyph of Horn of Winter (+1 min Duration)',
          'Glyph of Pestilence (+5 yd Radius)'
        ]
      }
    ],
    trees: [
      {
        name: 'Blood',
        role: 'Tank',
        backgroundTone: 'crimson',
        nodes: [
          n('dk-b-1', 1, 1, 'Butchery', 2, 48979, 'Whenever you kill an enemy that grants experience or honor, you generate up to {10/20} Runic Power.'),
          n('dk-b-2', 1, 2, 'Subversion', 3, 48997, 'Increases the critical strike chance of Blood Strike, Scourge Strike, Heart Strike and Obliterate by {3/6/9}%.'),
          n('dk-b-3', 1, 3, 'Blade Barrier', 5, 49182, 'Whenever your Blood Runes are on cooldown, you gain the Blade Barrier effect, which decreases damage taken by {1/2/3/4/5}% for the next 10 sec.'),
          n('dk-b-4', 2, 1, 'Bladed Armor', 5, 48978, 'Increases your attack power by {1/2/3/4/5} for every 180 armor value you have.'),
          n('dk-b-5', 2, 3, 'Two-Handed Weapon Specialization', 2, 55107, 'Increases the damage you deal with two-handed melee weapons by {2/4}%.'),
          n('dk-b-6', 3, 1, 'Rune Tap', 1, 48982, 'Converts 1 Blood Rune into 10% of your maximum health.', { isAbility: true, castInfo: '1 Blood Rune · Instant · 1 min cooldown' }),
          n('dk-b-7', 3, 2, 'Dark Conviction', 5, 48987, 'Increases your chance to critically hit with weapons, spells and abilities by {1/2/3/4/5}%.'),
          n('dk-b-8', 4, 1, 'Improved Rune Tap', 3, 48985, 'Increases the health provided by Rune Tap by {33/66/100}% and lowers its cooldown by {10/20/30} sec.', { prereqId: 'dk-b-6' }),
          n('dk-b-9', 4, 3, 'Spell Deflection', 3, 49145, 'You have a chance equal to your Parry chance of taking {15/30/45}% less damage from a direct damage spell.'),
          n('dk-b-10', 5, 3, 'Veteran of the Third War', 3, 49004, 'Increases your total Strength by {2/4/6}%, your Stamina by {1/2/3}%, and your Expertise by {2/4/6}.'),
          n('dk-b-11', 6, 2, 'Bloody Vengeance', 3, 48988, 'Gives you a {1/2/3}% bonus to physical damage you deal for 30 sec after dealing a critical strike. Stacks up to 3 times.', { prereqId: 'dk-b-7' }),
          n('dk-b-12', 6, 3, 'Abomination\'s Might', 2, 53137, 'Increases the attack power by {5/10}% of party and raid members within 100 yards. Also increases your total Strength by {1/2}%.'),
          n('dk-b-13', 7, 2, 'Hysteria', 1, 49016, 'Induces a friendly unit into a killing frenzy for 30 sec. The target is Enraged, which increases their physical damage by 20%, but causes them to lose health equal to 1% of their maximum health every second.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('dk-b-14', 8, 2, 'Improved Blood Presence', 2, 50365, 'While in Frost Presence or Unholy Presence, you retain {2/4}% healing from Blood Presence, and healing done to you is increased by {5/10}% in Blood Presence.'),
          n('dk-b-15', 8, 3, 'Vampiric Blood', 1, 55233, 'Temporarily grants the Death Knight 15% of maximum health and increases the amount of health generated through spells and effects by 35% for 10 sec.', { isAbility: true, castInfo: '1 Blood Rune · Instant · 1 min cooldown' }),
          n('dk-b-16', 9, 1, 'Will of the Necropolis', 3, 49189, 'Damage that would take you below 35% health or taken while you are at 35% health is reduced by {5/10/15}%.'),
          n('dk-b-17', 9, 2, 'Heart Strike', 1, 55050, 'Instantly strike the target and his nearest ally, causing 50% weapon damage plus 125 on the primary target, and 25% less on the secondary target.', { isAbility: true, castInfo: '1 Blood Rune · Instant' }),
          n('dk-b-18', 10, 2, 'Blood Gorged', 5, 61154, 'When you are above 75% health, you deal {2/4/6/8/10}% more damage. In addition, your attacks ignore up to {2/4/6/8/10}% of your opponent\'s armor.'),
          n('dk-b-19', 11, 2, 'Dancing Rune Weapon', 1, 49028, 'Summons a second rune weapon that fights on its own for 12 sec, doing the same attacks as the Death Knight.', { isAbility: true, castInfo: '60 Runic Power · Instant · 1.5 min cooldown' })
        ]
      },
      {
        name: 'Frost',
        role: 'Melee DPS',
        backgroundTone: 'cyan',
        nodes: [
          n('dk-f-1', 1, 1, 'Improved Icy Touch', 3, 49175, 'Your Icy Touch deals an additional {5/10/15}% damage and your Frost Fever reduces melee and ranged attack speed by an additional {2/4/6}%.'),
          n('dk-f-2', 1, 2, 'Runic Power Mastery', 2, 49455, 'Increases your maximum Runic Power by {15/30}.'),
          n('dk-f-3', 1, 3, 'Toughness', 5, 49042, 'Increases your armor value from items by {2/4/6/8/10}% and reduces the duration of all movement slowing effects by {6/12/18/24/30}%.'),
          n('dk-f-4', 2, 2, 'Black Ice', 5, 49140, 'Increases your Frost and Shadow damage by {2/4/6/8/10}%.'),
          n('dk-f-5', 2, 3, 'Nerves of Cold Steel', 3, 49226, 'Increases your chance to hit with a one-handed melee weapon by {1/2/3}% and increases the damage done by your offhand weapon by {8/16/25}%.'),
          n('dk-f-6', 3, 1, 'Icy Talons', 5, 50887, 'You leech heat from victims of your Frost Fever, so that when their melee attack speed is reduced, yours increases by {4/8/12/16/20}% for the next 20 sec.', { prereqId: 'dk-f-1' }),
          n('dk-f-7', 3, 3, 'Annihilation', 3, 51468, 'Increases the critical strike chance of your melee special abilities by {1/2/3}%. In addition, there is a {33/66/100}% chance that your Obliterate will do its damage without consuming diseases.'),
          n('dk-f-8', 4, 2, 'Killing Machine', 5, 51123, 'Your melee attacks have a chance to make your next Icy Touch, Howling Blast or Frost Strike a critical strike.'),
          n('dk-f-9', 4, 3, 'Chill of the Grave', 2, 49149, 'Your Chains of Ice, Howling Blast, Icy Touch and Obliterate generate {2.5/5} additional runic power.'),
          n('dk-f-10', 5, 2, 'Glacier Rot', 3, 49471, 'Diseased enemies take {7/13/20}% more damage from your Icy Touch, Howling Blast and Frost Strike.'),
          n('dk-f-11', 6, 1, 'Improved Icy Talons', 1, 55610, 'Increases the melee haste of all party and raid members within 100 yds by 20% and your haste by an additional 5%.', { prereqId: 'dk-f-6' }),
          n('dk-f-12', 6, 2, 'Merciless Combat', 2, 49024, 'Your Icy Touch, Howling Blast, Obliterate and Frost Strike do an additional {6/12}% damage when striking targets with less than 35% health.'),
          n('dk-f-13', 7, 3, 'Rime', 3, 49188, 'Increases the critical strike chance of your Icy Touch and Obliterate by {5/10/15}% and casting Obliterate has a {5/10/15}% chance to reset the cooldown on Howling Blast and cause your next Howling Blast to consume no runes.'),
          n('dk-f-14', 8, 2, 'Frost Strike', 1, 49143, 'Instantly strike the enemy, causing 55% weapon damage plus Frost damage.', { isAbility: true, castInfo: '40 Runic Power · Instant' }),
          n('dk-f-15', 9, 2, 'Blood of the North', 3, 54639, 'Increases Blood Strike and Frost Strike damage by {3/6/10}%. Whenever you hit with Blood Strike or Pestilence there is a {30/60/100}% chance that the Blood Rune will become a Death Rune.'),
          n('dk-f-16', 9, 3, 'Unbreakable Armor', 1, 51271, 'Reinforces your armor with a thick coat of ice, increasing your armor by 25% and increasing your Strength by 20% for 20 sec.', { isAbility: true, castInfo: '1 Frost Rune · Instant · 1 min cooldown' }),
          n('dk-f-17', 10, 2, 'Threat of Thassarian', 3, 65661, 'When dual-wielding, your Death Strikes, Obliterates, Plague Strikes, Rune Strikes, Blood Strikes and Frost Strikes have a {30/60/100}% chance to also deal damage with your off-hand weapon.'),
          n('dk-f-18', 10, 3, 'Guile of Gorefiend', 3, 50190, 'Increases the critical strike damage bonus of your Blood Strike, Frost Strike, Howling Blast and Obliterate abilities by {15/30/45}%.'),
          n('dk-f-19', 11, 2, 'Howling Blast', 1, 49184, 'Blast the target with a frigid wind dealing Frost damage to all enemies within 10 yards.', { isAbility: true, castInfo: '1 Frost, 1 Unholy · Instant · 8 sec cooldown' })
        ]
      },
      {
        name: 'Unholy',
        role: 'Melee DPS',
        backgroundTone: 'emerald',
        nodes: [
          n('dk-u-1', 1, 1, 'Vicious Strikes', 2, 51775, 'Increases the critical strike chance by {3/6}% and critical strike damage bonus by {15/30}% of your Plague Strike and Scourge Strike.'),
          n('dk-u-2', 1, 2, 'Virulence', 3, 48962, 'Increases your chance to hit with your spells by {1/2/3}% and reduces the chance that your damage over time diseases can be cured by {10/20/30}%.'),
          n('dk-u-3', 1, 3, 'Anticipation', 5, 55129, 'Increases your Dodge chance by {1/2/3/4/5}%.'),
          n('dk-u-4', 2, 1, 'Epidemic', 2, 49036, 'Increases the duration of Blood Plague and Frost Fever by {3/6} sec.'),
          n('dk-u-5', 2, 2, 'Morbidity', 3, 48963, 'Increases the damage and healing of Death Coil by {5/10/15}% and reduces the cooldown on Death and Decay by {5/10/15} sec.'),
          n('dk-u-6', 2, 4, 'Ravenous Dead', 3, 48965, 'Increases your total Strength by {1/2/3}% and the contribution your Ghoul gets from your Strength and Stamina by {20/40/60}%.'),
          n('dk-u-7', 3, 1, 'Outbreak', 3, 49013, 'Increases the damage of Plague Strike by {10/20/30}% and Scourge Strike by {7/13/20}%.'),
          n('dk-u-8', 3, 2, 'Necrosis', 5, 51459, 'Your auto attacks deal an additional {4/8/12/16/20}% Shadow damage.'),
          n('dk-u-9', 4, 3, 'Blood-Caked Blade', 3, 49219, 'Your auto attacks have a {10/20/30}% chance to cause a Blood-Caked Strike, which hits for 25% weapon damage plus 12.5% for each of your diseases on the target.'),
          n('dk-u-10', 4, 4, 'Night of the Dead', 2, 55620, 'Reduces the cooldown on Raise Dead by {45/90} sec and the cooldown on Army of the Dead by {2/4} min, and reduces the damage your pet takes from creature AoE attacks by {45/90}%.', { prereqId: 'dk-u-6' }),
          n('dk-u-11', 5, 2, 'Impurity', 5, 49220, 'Your spells receive an additional {4/8/12/16/20}% benefit from your attack power.'),
          n('dk-u-12', 5, 4, 'Master of Ghouls', 1, 52143, 'Reduces the cooldown on Raise Dead by 60 sec, and the Ghoul summoned by your Raise Dead spell is considered a permanent pet under your control.', { prereqId: 'dk-u-10' }),
          n('dk-u-13', 6, 1, 'Desolation', 5, 66799, 'Your Blood Strikes cause you to deal {1/2/3/4/5}% additional damage with all attacks for the next 20 sec.'),
          n('dk-u-14', 6, 3, 'UnholyPresence / Dirge', 2, 49223, 'Your Death Strike, Plague Strike and Scourge Strike generate {2.5/5} additional runic power.'),
          n('dk-u-15', 7, 2, 'Crypt Fever', 3, 49032, 'Your diseases also cause Crypt Fever, which increases disease damage taken by the target by {10/20/30}%.'),
          n('dk-u-16', 7, 3, 'Bone Shield', 1, 49222, 'The Death Knight is surrounded by 3 whirling bones. While at least 1 bone remains, he takes 20% less damage from all sources and deals 2% more damage.', { isAbility: true, castInfo: '1 Unholy Rune · Instant · 1 min cooldown' }),
          n('dk-u-17', 8, 1, 'Wandering Plague', 3, 49217, 'When your diseases damage an enemy, there is a chance equal to your melee critical strike chance that they will cause {33/66/100}% additional damage to the target and all enemies within 8 yards.'),
          n('dk-u-18', 8, 2, 'Ebon Plaguebringer', 3, 51099, 'Your Crypt Fever morphs into Ebon Plague, which increases magic damage taken by {4/9/13}% in addition to increasing disease damage, and increases your critical strike chance by {1/2/3}%.', { prereqId: 'dk-u-15' }),
          n('dk-u-19', 9, 2, 'Scourge Strike', 1, 55090, 'An unholy strike that deals 70% of weapon damage as Physical damage plus additional Shadow damage per disease on the target.', { isAbility: true, castInfo: '1 Unholy, 1 Frost · Instant' }),
          n('dk-u-20', 10, 2, 'Rage of Rivendare', 5, 50117, 'Your spells and abilities deal {2/4/6/8/10}% more damage to targets infected with Blood Plague. Also increases your expertise by {1/2/3/4/5}.'),
          n('dk-u-21', 11, 2, 'Summon Gargoyle', 1, 49206, 'A Gargoyle flies into the area and bombards the target with Nature damage modified by the Death Knight\'s attack power. Persists for 30 sec.', { isAbility: true, castInfo: '60 Runic Power · Instant · 3 min cooldown' })
        ]
      }
    ]
  },

  Warrior: {
    className: 'Warrior',
    classColor: 'text-amber-500',
    badgeBg: 'border-amber-500/40 bg-amber-500/10',
    resourceType: 'Rage',
    majorGlyphPool: [
      'Glyph of Heroic Strike (+10 Rage on Crit)',
      'Glyph of Whirlwind (-2 sec Cooldown)',
      'Glyph of Cleave (+1 Additional Target)',
      'Glyph of Mortal Strike (+10% Mortal Strike Damage)',
      'Glyph of Rending (+6 sec Duration)',
      'Glyph of Blocking (+10% Block Value after Shield Slam)'
    ],
    minorGlyphPool: [
      'Glyph of Battle (+2 min Battle Shout Duration)',
      'Glyph of Bloodrage (No Health Cost)',
      'Glyph of Charge (+5 yd Range)',
      'Glyph of Command (+2 min Commanding Shout)'
    ],
    presets: [
      {
        id: 'war-fury',
        label: 'Fury Titan\'s Grip ICC BiS (18 / 53 / 0)',
        distribution: [18, 53, 0],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Heroic Strike (+10 Rage on Crit)',
          'Glyph of Whirlwind (-2 sec Cooldown)',
          'Glyph of Cleave (+1 Additional Target)'
        ],
        minorGlyphs: [
          'Glyph of Battle (+2 min Battle Shout Duration)',
          'Glyph of Bloodrage (No Health Cost)',
          'Glyph of Charge (+5 yd Range)'
        ]
      },
      {
        id: 'war-arms',
        label: 'Arms Bladestorm / Arena & PvE (54 / 17 / 0)',
        distribution: [54, 17, 0],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Mortal Strike (+10% Mortal Strike Damage)',
          'Glyph of Rending (+6 sec Duration)',
          'Glyph of Heroic Strike (+10 Rage on Crit)'
        ],
        minorGlyphs: [
          'Glyph of Charge (+5 yd Range)',
          'Glyph of Battle (+2 min Battle Shout Duration)',
          'Glyph of Bloodrage (No Health Cost)'
        ]
      },
      {
        id: 'war-prot',
        label: 'Protection Fortress Tank (15 / 3 / 53)',
        distribution: [15, 3, 53],
        role: 'Tank',
        majorGlyphs: [
          'Glyph of Blocking (+10% Block Value after Shield Slam)',
          'Glyph of Cleave (+1 Additional Target)',
          'Glyph of Heroic Strike (+10 Rage on Crit)'
        ],
        minorGlyphs: [
          'Glyph of Command (+2 min Commanding Shout)',
          'Glyph of Bloodrage (No Health Cost)',
          'Glyph of Charge (+5 yd Range)'
        ]
      }
    ],
    trees: [
      {
        name: 'Arms',
        role: 'Melee DPS',
        backgroundTone: 'amber',
        nodes: [
          n('war-a-1', 1, 1, 'Improved Heroic Strike', 3, 12282, 'Reduces the cost of your Heroic Strike ability by {1/2/3} rage points.'),
          n('war-a-2', 1, 2, 'Deflection', 5, 16462, 'Increases your Parry chance by {1/2/3/4/5}%.'),
          n('war-a-3', 1, 3, 'Improved Rend', 2, 12286, 'Increases the bleed damage done by your Rend ability by {10/20}%.'),
          n('war-a-4', 2, 2, 'Tactical Mastery', 3, 12295, 'You retain up to an additional {5/10/15} of your rage points when you change stances.'),
          n('war-a-5', 3, 1, 'Iron Will', 3, 12300, 'Reduces the duration of all Stun and Charm effects used against you by {7/13/20}%.'),
          n('war-a-6', 3, 3, 'Impale', 2, 16493, 'Increases the critical strike damage bonus of your abilities by {10/20}%.'),
          n('war-a-7', 3, 4, 'Deep Wounds', 3, 12834, 'Your critical strikes cause the opponent to bleed, dealing {16/32/48}% of your melee weapon\'s average damage over 6 sec.', { prereqId: 'war-a-6' }),
          n('war-a-8', 4, 2, 'Two-Handed Weapon Specialization', 3, 12163, 'Increases the damage you deal with two-handed melee weapons by {2/4/6}%.'),
          n('war-a-9', 4, 3, 'Taste for Blood', 3, 56636, 'Whenever your Rend ability causes damage, you have a {33/66/100}% chance of allowing the use of your Overpower ability for 9 sec.'),
          n('war-a-10', 5, 2, 'Sweeping Strikes', 1, 12328, 'Your next 5 melee attacks strike an additional nearby opponent.', { isAbility: true, castInfo: '30 Rage · Instant · 30 sec cooldown' }),
          n('war-a-11', 6, 3, 'Trauma', 2, 46854, 'Your melee critical strikes increase the effectiveness of Bleed effects on the target by {15/30}% for 1 min.'),
          n('war-a-12', 7, 2, 'Mortal Strike', 1, 12294, 'A vicious strike that deals weapon damage plus 380 and wounds the target, reducing the effectiveness of any healing by 50% for 10 sec.', { prereqId: 'war-a-10', isAbility: true, castInfo: '30 Rage · Instant · 6 sec cooldown' }),
          n('war-a-13', 7, 3, 'Strength of Arms', 2, 46865, 'Increases your total Strength and Stamina by {2/4}% and your Expertise by {2/4}.'),
          n('war-a-14', 8, 3, 'Blood Frenzy', 2, 29836, 'Increases your attack speed by {5/10}%. In addition your Rend and Deep Wounds abilities also increase all physical damage caused to that target by {2/4}%.'),
          n('war-a-15', 9, 2, 'Wrecking Crew', 5, 46867, 'Your melee critical hits Enrage you, increasing all damage caused by {2/4/6/8/10}% for 12 sec.'),
          n('war-a-16', 11, 2, 'Bladestorm', 1, 46924, 'Instantly Whirlwind up to 4 nearby targets and for the next 6 sec you will perform a whirlwind attack every 1 sec.', { isAbility: true, castInfo: '25 Rage · Instant · 1.5 min cooldown' })
        ]
      },
      {
        name: 'Fury',
        role: 'Melee DPS',
        backgroundTone: 'crimson',
        nodes: [
          n('war-f-1', 1, 1, 'Armored to the Teeth', 3, 61216, 'Increases your attack power by {1/2/3} for every 108 armor value you have.'),
          n('war-f-2', 1, 3, 'Cruelty', 5, 12320, 'Increases your chance to get a critical strike with melee weapons by {1/2/3/4/5}%.'),
          n('war-f-3', 2, 2, 'Unbridled Wrath', 5, 12322, 'Gives you a chance to generate an additional rage point when you deal melee damage with a weapon.'),
          n('war-f-4', 3, 1, 'Improved Cleave', 3, 12329, 'Increases the bonus damage done by your Cleave ability by {40/80/120}%.'),
          n('war-f-5', 3, 3, 'Blood Craze', 3, 16487, 'Regenerates {2/4/6}% of your total Health over 6 sec after being the victim of a critical strike.'),
          n('war-f-6', 3, 4, 'Commanding Presence', 5, 12318, 'Increases the melee attack power bonus of your Battle Shout and the health bonus of your Commanding Shout by {5/10/15/20/25}%.'),
          n('war-f-7', 4, 1, 'Dual Wield Specialization', 5, 23584, 'Increases the damage done by your offhand weapon by {5/10/15/20/25}%.'),
          n('war-f-8', 5, 2, 'Death Wish', 1, 12292, 'When activated, increases your physical damage by 20% and makes you immune to Fear effects, but increases all damage taken by 5%. Lasts 30 sec.', { isAbility: true, castInfo: '10 Rage · Instant · 3 min cooldown' }),
          n('war-f-9', 6, 1, 'Precision', 3, 29590, 'Increases your chance to hit with melee weapons by {1/2/3}%.'),
          n('war-f-10', 6, 3, 'Flurry', 5, 12319, 'Increases your attack speed by {5/10/15/20/25}% for your next 3 swings after dealing a melee critical strike.'),
          n('war-f-11', 7, 2, 'Bloodthirst', 1, 23881, 'Instantly attack the target causing damage equal to 50% of your attack power. In addition, the next 3 successful melee attacks will restore 1% of max health.', { prereqId: 'war-f-8', isAbility: true, castInfo: '20 Rage · Instant · 4 sec cooldown' }),
          n('war-f-12', 8, 4, 'Improved Whirlwind', 2, 29721, 'Increases the damage of your Whirlwind ability by {10/20}%.'),
          n('war-f-13', 9, 2, 'Rampage', 1, 29801, 'Increases ranged and melee critical hit chance of all party and raid members within 100 yds by 5%.', { prereqId: 'war-f-11' }),
          n('war-f-14', 9, 3, 'Bloodsurge', 3, 46913, 'Your Heroic Strike, Bloodthirst and Whirlwind hits have a {7/13/20}% chance of making your next Slam instant for 5 sec.', { prereqId: 'war-f-11' }),
          n('war-f-15', 10, 2, 'Unending Fury', 5, 56927, 'Increases the damage done by your Slam, Whirlwind and Bloodthirst abilities by {2/4/6/8/10}%.'),
          n('war-f-16', 11, 2, 'Titan\'s Grip', 1, 46917, 'Allows you to equip two-handed axes, maces and swords in one hand, while dealing 10% less physical damage.')
        ]
      },
      {
        name: 'Protection',
        role: 'Tank',
        backgroundTone: 'cyan',
        nodes: [
          n('war-p-1', 1, 2, 'Shield Specialization', 5, 12298, 'Increases your chance to block attacks with a shield by {1/2/3/4/5}% and has a {20/40/60/80/100}% chance to generate 5 rage when a block, dodge, or parry occurs.'),
          n('war-p-2', 1, 3, 'Anticipation', 5, 12297, 'Increases your Dodge chance by {1/2/3/4/5}%.'),
          n('war-p-3', 2, 2, 'Toughness', 5, 12299, 'Increases your armor value from items by {2/4/6/8/10}% and reduces the duration of all movement slowing effects by {6/12/18/24/30}%.'),
          n('war-p-4', 3, 1, 'Last Stand', 1, 12975, 'When activated, this ability temporarily grants you 30% of your maximum health for 20 sec.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('war-p-5', 3, 2, 'Improved Shield Block', 1, 12945, 'Reduces the cooldown of your Shield Block ability by 20 sec.', { prereqId: 'war-p-1' }),
          n('war-p-6', 4, 2, 'Concussion Blow', 1, 12809, 'Stuns the opponent for 5 sec and deals damage based on your attack power.', { isAbility: true, castInfo: '15 Rage · Instant · 30 sec cooldown' }),
          n('war-p-7', 5, 3, 'One-Handed Weapon Specialization', 5, 16538, 'Increases physical damage you deal when a one-handed melee weapon is equipped by {2/4/6/8/10}%.'),
          n('war-p-8', 6, 3, 'Vitality', 3, 29140, 'Increases your total Strength, Stamina and Expertise by {2/4/6}%.'),
          n('war-p-9', 7, 1, 'Vigilance', 1, 50720, 'Focus your protective gaze on a group or raid member, reducing their damage taken by 3% and transferring 10% of their threat to you.', { isAbility: true, castInfo: 'Instant · 30 yd range' }),
          n('war-p-10', 7, 2, 'Shield Slam', 1, 23922, 'Slam the target with your shield, causing damage based on your block value and dispelling 1 magic effect.', { prereqId: 'war-p-6', isAbility: true, castInfo: '20 Rage · Instant · 6 sec cooldown' }),
          n('war-p-11', 8, 2, 'Devastate', 1, 20243, 'Sunder the target\'s armor causing the Sunder Armor effect and 120% weapon damage.', { isAbility: true, castInfo: '15 Rage · Instant' }),
          n('war-p-12', 9, 2, 'Critical Block', 3, 47294, 'Your successful blocks have a {20/40/60}% chance to block double the normal amount and increases your chance to critically hit with your Shield Slam ability by an additional {5/10/15}%.'),
          n('war-p-13', 9, 3, 'Sword and Board', 3, 46951, 'When your Devastate or Revenge ability deals damage it has a {10/20/30}% chance of refreshing the cooldown of your Shield Slam ability and reducing its cost by 100% for 5 sec.'),
          n('war-p-14', 10, 2, 'Damage Shield', 2, 58872, 'Whenever you take damage from or block a melee attack you cause damage equal to {10/20}% of your block value.'),
          n('war-p-15', 11, 2, 'Shockwave', 1, 46968, 'Sends a wave of force in front of the warrior, causing damage and stunning all enemy targets within 10 yards in a frontal cone for 4 sec.', { isAbility: true, castInfo: '15 Rage · Instant · 20 sec cooldown' })
        ]
      }
    ]
  },

  Mage: {
    className: 'Mage',
    classColor: 'text-cyan-400',
    badgeBg: 'border-cyan-500/40 bg-cyan-500/10',
    resourceType: 'Mana',
    majorGlyphPool: [
      'Glyph of Fireball (-0.15s Cast Time)',
      'Glyph of Living Bomb (Periodic Ticks Can Crit)',
      'Glyph of Molten Armor (+20% Spirit to Crit)',
      'Glyph of Arcane Blast (+3% Stacking Buff)',
      'Glyph of Arcane Missiles (+25% Crit Damage Bonus)',
      'Glyph of Frostfire (+2% Damage & +2% Crit)'
    ],
    minorGlyphPool: [
      'Glyph of Arcane Brilliance (-50% Mana Cost)',
      'Glyph of Slow Fall (No Light Feather Reagent)',
      'Glyph of Fire Ward (+5% Reflection Chance)',
      'Glyph of Frost Ward (+5% Reflection Chance)'
    ],
    presets: [
      {
        id: 'mage-fire',
        label: 'Fire TTW / Living Bomb BiS (20 / 51 / 0)',
        distribution: [20, 51, 0],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Fireball (-0.15s Cast Time)',
          'Glyph of Living Bomb (Periodic Ticks Can Crit)',
          'Glyph of Molten Armor (+20% Spirit to Crit)'
        ],
        minorGlyphs: [
          'Glyph of Arcane Brilliance (-50% Mana Cost)',
          'Glyph of Slow Fall (No Light Feather Reagent)',
          'Glyph of Fire Ward (+5% Reflection Chance)'
        ]
      },
      {
        id: 'mage-arcane',
        label: 'Arcane Burst & Haste (57 / 3 / 11)',
        distribution: [57, 3, 11],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Arcane Blast (+3% Stacking Buff)',
          'Glyph of Arcane Missiles (+25% Crit Damage Bonus)',
          'Glyph of Molten Armor (+20% Spirit to Crit)'
        ],
        minorGlyphs: [
          'Glyph of Arcane Brilliance (-50% Mana Cost)',
          'Glyph of Slow Fall (No Light Feather Reagent)',
          'Glyph of Frost Ward (+5% Reflection Chance)'
        ]
      }
    ],
    trees: [
      {
        name: 'Arcane',
        role: 'Ranged DPS',
        backgroundTone: 'purple',
        nodes: [
          n('mag-a-1', 1, 2, 'Arcane Focus', 3, 11222, 'Increases your chance to hit and reduces the mana cost of your Arcane spells by {1/2/3}%.'),
          n('mag-a-2', 1, 3, 'Arcane Subtlety', 2, 11210, 'Reduces the chance your helpful spells and damage over time effects will be dispelled by {15/30}% and reduces the threat caused by your Arcane spells by {20/40}%.'),
          n('mag-a-3', 2, 1, 'Arcane Concentration', 5, 11213, 'Gives you a {2/4/6/8/10}% chance of entering a Clearcasting state after any damage spell hits a target, reducing the mana cost of your next damage spell by 100%.'),
          n('mag-a-4', 2, 3, 'Spell Impact', 3, 11242, 'Increases the damage of your Arcane Explosion, Arcane Blast, Blast Wave, Fire Blast, Scorch, Fireball, Ice Lance and Cone of Cold spells by {2/4/6}%.'),
          n('mag-a-5', 3, 1, 'Student of the Mind', 3, 44397, 'Increases your total Spirit by {4/7/10}%.'),
          n('mag-a-6', 3, 2, 'Focus Magic', 1, 54646, 'Increases the target\'s chance to critically hit with spells by 3%. When the target critically hits the caster\'s chance to critically hit with spells is increased by 3% for 10 sec.', { isAbility: true, castInfo: 'Instant · 30 yd range' }),
          n('mag-a-7', 4, 2, 'Torment the Weak', 3, 55340, 'Your Frostbolt, Fireball, Frostfire Bolt, Pyroblast, Arcane Missiles, and Arcane Barrage abilities deal {4/8/12}% more damage to snared or slowed targets.'),
          n('mag-a-8', 5, 2, 'Presence of Mind', 1, 12043, 'When activated, your next Mage spell with a casting time less than 10 sec becomes an instant cast spell.', { isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('mag-a-9', 5, 3, 'Arcane Mind', 5, 11232, 'Increases your total Intellect by {3/6/9/12/15}%.'),
          n('mag-a-10', 6, 2, 'Arcane Instability', 3, 15058, 'Increases the damage of your spells and your critical strike chance by {1/2/3}%.', { prereqId: 'mag-a-8' }),
          n('mag-a-11', 7, 2, 'Arcane Power', 1, 12042, 'When activated, your spells deal 20% more damage while costing 20% more mana to cast. This effect lasts 15 sec.', { prereqId: 'mag-a-10', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('mag-a-12', 8, 3, 'Mind Mastery', 5, 31584, 'Increases spell power by {3/6/9/12/15}% of your total Intellect.'),
          n('mag-a-13', 9, 3, 'Missile Barrage', 5, 44404, 'Gives your Arcane Blast, Arcane Barrage, Fireball, Frostbolt and Frostfire Bolt spells a {8/16/24/32/40}% chance to reduce the channeled duration of the next Arcane Missiles spell by 2.5 sec and fire missiles every 0.5 sec at no mana cost.'),
          n('mag-a-14', 10, 2, 'Spell Power', 2, 35578, 'Increases critical strike damage bonus of all spells by {25/50}%.'),
          n('mag-a-15', 11, 2, 'Arcane Barrage', 1, 44425, 'Launches several missiles at the enemy target, causing Arcane damage.', { isAbility: true, castInfo: '18% Base Mana · Instant · 3 sec cooldown' })
        ]
      },
      {
        name: 'Fire',
        role: 'Ranged DPS',
        backgroundTone: 'amber',
        nodes: [
          n('mag-f-1', 1, 2, 'Incineration', 3, 18459, 'Increases the critical strike chance of your Fire Blast, Scorch, Arcane Blast and Cone of Cold spells by {2/4/6}%.'),
          n('mag-f-2', 1, 3, 'Improved Fireball', 5, 11069, 'Reduces the casting time of your Fireball spell by {0.1/0.2/0.3/0.4/0.5} sec.'),
          n('mag-f-3', 2, 1, 'Ignite', 5, 11119, 'Your critical strikes from Fire damage spells cause the target to burn for an additional {8/16/24/32/40}% of your spell\'s damage over 4 sec.'),
          n('mag-f-4', 2, 3, 'World in Flames', 3, 11108, 'Increases the critical strike chance of your Flamestrike, Pyroblast, Blast Wave, Dragon\'s Breath, Living Bomb, Blizzard and Arcane Explosion spells by {2/4/6}%.'),
          n('mag-f-5', 3, 2, 'Pyroblast', 1, 11366, 'Hurls an immense fiery boulder that causes high Fire damage and an additional Fire DoT over 12 sec.', { isAbility: true, castInfo: '5 sec cast · 35 yd range' }),
          n('mag-f-6', 4, 1, 'Improved Scorch', 3, 11095, 'Increases your chance to critically hit with Scorch, Fireball and Frostfire Bolt by {1/2/3}% and your damaging Scorch spells have a {33/66/100}% chance to apply a 5% spell critical strike debuff on the target.'),
          n('mag-f-7', 4, 3, 'Master of Elements', 3, 29074, 'Your spell criticals will refund {10/20/30}% of their base mana cost.'),
          n('mag-f-8', 5, 2, 'Critical Mass', 3, 11115, 'Increases the critical strike chance of your Fire spells by {2/4/6}%.'),
          n('mag-f-9', 6, 3, 'Fire Power', 5, 11124, 'Increases the damage done by your Fire spells by {2/4/6/8/10}%.'),
          n('mag-f-10', 7, 2, 'Combustion', 1, 11129, 'When activated, each time you hit with a Fire damage spell, you gain 10% critical strike chance with Fire damage spells until you have caused 3 critical strikes.', { prereqId: 'mag-f-8', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('mag-f-11', 7, 3, 'Molten Fury', 2, 31679, 'Increases damage of all spells against targets with less than 35% health by {6/12}%.'),
          n('mag-f-12', 8, 3, 'Empowered Fire', 3, 31656, 'Increases the damage of your Fireball, Frostfire Bolt and Pyroblast spells by an amount equal to {5/10/15}% of your spell power.'),
          n('mag-f-13', 9, 2, 'Hot Streak', 3, 44445, 'Any time you score 2 non-periodic spell criticals in a row using Fireball, Fire Blast, Scorch, Living Bomb, or Frostfire Bolt, you have a {33/66/100}% chance the next Pyroblast spell cast within 10 sec will be instant cast.'),
          n('mag-f-14', 10, 2, 'Burnout', 5, 44449, 'Increases your spell critical damage bonus with all Fire spells by {10/20/30/40/50}%.'),
          n('mag-f-15', 11, 2, 'Living Bomb', 1, 44457, 'The target becomes a Living Bomb, taking Fire damage over 12 sec. After 12 sec, the target explodes dealing Fire damage to all enemies within 10 yards.', { isAbility: true, castInfo: '22% Base Mana · Instant' })
        ]
      },
      {
        name: 'Frost',
        role: 'Ranged DPS',
        backgroundTone: 'cyan',
        nodes: [
          n('mag-fr-1', 1, 2, 'Improved Frostbolt', 5, 11070, 'Reduces the casting time of your Frostbolt spell by {0.1/0.2/0.3/0.4/0.5} sec.'),
          n('mag-fr-2', 1, 3, 'Ice Floes', 3, 31670, 'Reduces the cooldown of your Frost Nova, Cone of Cold, Ice Block and Icy Veins spells by {7/14/20}%.'),
          n('mag-fr-3', 2, 1, 'Ice Shards', 3, 11207, 'Increases the critical strike damage bonus of your Frost spells by {33/66/100}%.'),
          n('mag-fr-4', 2, 3, 'Precision', 3, 29438, 'Reduces the mana cost and increases your chance to hit with Frost spells by {1/2/3}%.'),
          n('mag-fr-5', 3, 1, 'Piercing Ice', 3, 11151, 'Increases the damage done by your Frost spells by {2/4/6}%.'),
          n('mag-fr-6', 3, 2, 'Icy Veins', 1, 12472, 'Hastens your spellcasting, increasing spell casting speed by 20% and reduces pushback by 100% for 20 sec.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('mag-fr-7', 4, 2, 'Shatter', 3, 11170, 'Increases the critical strike chance of all your spells against frozen targets by {17/34/50}%.'),
          n('mag-fr-8', 5, 2, 'Cold Snap', 1, 11958, 'When activated, this spell finishes the cooldown on all of your Frost spells.', { isAbility: true, castInfo: 'Instant · 8 min cooldown' }),
          n('mag-fr-9', 6, 3, 'Winter\'s Chill', 3, 11180, 'Increases your chance to critically hit with Frostbolt by {1/2/3}% and gives your Frost damage spells a {33/66/100}% chance to apply the Winter\'s Chill effect.'),
          n('mag-fr-10', 7, 2, 'Ice Barrier', 1, 11426, 'Instantly shields you, absorbing damage for 1 min. While the shield holds, spellcasting will not be delayed by damage.', { prereqId: 'mag-fr-8', isAbility: true, castInfo: 'Instant · 30 sec cooldown' }),
          n('mag-fr-11', 8, 2, 'Fingers of Frost', 2, 44543, 'Gives your Chill effects a {7/15}% chance to grant you the Fingers of Frost effect, which treats your next 2 spells cast as if the target were Frozen.'),
          n('mag-fr-12', 9, 1, 'Brain Freeze', 3, 44546, 'Your Frost damage spells with chilling effects have a {5/10/15}% chance to cause your next Fireball or Frostfire Bolt spell to be instant cast and cost no mana.'),
          n('mag-fr-13', 9, 2, 'Summon Water Elemental', 1, 31687, 'Summon a Water Elemental to fight for the caster for 45 sec.', { isAbility: true, castInfo: '16% Base Mana · Instant · 3 min cooldown' }),
          n('mag-fr-14', 10, 2, 'Chilled to the Bone', 5, 44566, 'Increases the damage caused by your Frostbolt, Frostfire Bolt and Ice Lance spells by {1/2/3/4/5}%.'),
          n('mag-fr-15', 11, 2, 'Deep Freeze', 1, 44572, 'Stuns the target for 5 sec. Only usable on Frozen targets. Deals high Frost damage to targets permanently immune to stuns.', { isAbility: true, castInfo: '9% Base Mana · Instant · 30 sec cooldown' })
        ]
      }
    ]
  },

  Priest: {
    className: 'Priest',
    classColor: 'text-slate-100',
    badgeBg: 'border-slate-300/40 bg-slate-200/10',
    resourceType: 'Mana',
    majorGlyphPool: [
      'Glyph of Power Word: Shield (Instant Heal for 20% of Shield)',
      'Glyph of Penance (-2 sec Cooldown)',
      'Glyph of Prayer of Mending (Instant 60% Heal on First Charge)',
      'Glyph of Mind Flay (+10% Damage with Shadow Word: Pain)',
      'Glyph of Shadow (+30% Spirit to Spell Power on Crit)',
      'Glyph of Dispersion (-45 sec Cooldown)'
    ],
    minorGlyphPool: [
      'Glyph of Levitate (No Light Feather Reagent)',
      'Glyph of Shadowfiend (+5% Mana if Shadowfiend Dies)',
      'Glyph of Fortitude (-50% Mana Cost)',
      'Glyph of Shadow Protection (+10 min Duration)'
    ],
    presets: [
      {
        id: 'pri-disc',
        label: 'Discipline Shield & Penance Healer (57 / 14 / 0)',
        distribution: [57, 14, 0],
        role: 'Healer',
        majorGlyphs: [
          'Glyph of Power Word: Shield (Instant Heal for 20% of Shield)',
          'Glyph of Penance (-2 sec Cooldown)',
          'Glyph of Prayer of Mending (Instant 60% Heal on First Charge)'
        ],
        minorGlyphs: [
          'Glyph of Levitate (No Light Feather Reagent)',
          'Glyph of Shadowfiend (+5% Mana if Shadowfiend Dies)',
          'Glyph of Fortitude (-50% Mana Cost)'
        ]
      },
      {
        id: 'pri-shadow',
        label: 'Shadow DoT & Mind Flay Caster (13 / 0 / 58)',
        distribution: [13, 0, 58],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Mind Flay (+10% Damage with Shadow Word: Pain)',
          'Glyph of Shadow (+30% Spirit to Spell Power on Crit)',
          'Glyph of Dispersion (-45 sec Cooldown)'
        ],
        minorGlyphs: [
          'Glyph of Shadowfiend (+5% Mana if Shadowfiend Dies)',
          'Glyph of Levitate (No Light Feather Reagent)',
          'Glyph of Fortitude (-50% Mana Cost)'
        ]
      }
    ],
    trees: [
      {
        name: 'Discipline',
        role: 'Healer',
        backgroundTone: 'amber',
        nodes: [
          n('pri-d-1', 1, 2, 'Twin Disciplines', 5, 47586, 'Increases the damage and healing done by your instant spells by {1/2/3/4/5}%.'),
          n('pri-d-2', 1, 3, 'Silent Resolve', 3, 14523, 'Reduces the threat generated by your Holy and Discipline spells by {7/14/20}% and reduces the chance your helpful spells will be dispelled by {10/20/30}%.'),
          n('pri-d-3', 2, 2, 'Improved Inner Fire', 3, 14747, 'Increases the effect of your Inner Fire spell by {15/30/45}%, and increases the total number of charges by {4/8/12}.'),
          n('pri-d-4', 2, 3, 'Improved Power Word: Fortitude', 2, 14749, 'Increases the effect of your Power Word: Fortitude and Prayer of Fortitude spells by {15/30}%, and increases your total Stamina by {2/4}%.'),
          n('pri-d-5', 3, 1, 'Inner Focus', 1, 14751, 'When activated, reduces the mana cost of your next spell by 100% and increases its critical effect chance by 25%.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('pri-d-6', 3, 2, 'Improved Power Word: Shield', 3, 14748, 'Increases the damage absorbed by your Power Word: Shield by {5/10/15}%.'),
          n('pri-d-7', 3, 4, 'Meditation', 3, 14521, 'Allows {17/33/50}% of your mana regeneration to continue while casting.'),
          n('pri-d-8', 4, 3, 'Mental Agility', 3, 14520, 'Reduces the mana cost of your instant cast spells by {4/7/10}%.'),
          n('pri-d-9', 5, 2, 'Mental Strength', 5, 18551, 'Increases your total Intellect by {3/6/9/12/15}%.'),
          n('pri-d-10', 5, 3, 'Soul Warding', 1, 63574, 'Reduces the cooldown of your Power Word: Shield ability by 4 sec, and reduces the mana cost of your Power Word: Shield by 15%.', { prereqId: 'pri-d-6' }),
          n('pri-d-11', 6, 3, 'Focused Power', 2, 33186, 'Increases damage and healing done by your spells by {2/4}%.'),
          n('pri-d-12', 7, 2, 'Power Infusion', 1, 10060, 'Infuses the target with power, increasing spell casting speed by 20% and reducing the mana cost of all spells by 20%. Lasts 15 sec.', { prereqId: 'pri-d-9', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('pri-d-13', 8, 2, 'Rapture', 3, 47535, 'When your Power Word: Shield is completely absorbed or dispelled you are instantly energized with {1.5/2/2.5}% of your total mana.'),
          n('pri-d-14', 9, 1, 'Divine Aegis', 3, 47509, 'Critical heals create a protective shield on the target, absorbing {10/20/30}% of the amount healed. Lasts 12 sec.'),
          n('pri-d-15', 9, 2, 'Pain Suppression', 1, 33206, 'Instantly reduces a friendly target\'s threat by 5% and reduces all damage taken by 40% for 8 sec.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('pri-d-16', 10, 2, 'Borrowed Time', 5, 52795, 'Grants {5/10/15/20/25}% spell haste for your next spell after casting Power Word: Shield, and increases the amount absorbed by your Power Word: Shield equal to {8/16/24/32/40}% of your spell power.'),
          n('pri-d-17', 11, 2, 'Penance', 1, 47540, 'Launches a volley of holy light at the target, causing Holy damage to an enemy, or healing an ally instantly and every 1 sec for 2 sec.', { isAbility: true, castInfo: 'Channeled (2 sec) · 10 sec cooldown' })
        ]
      },
      {
        name: 'Holy',
        role: 'Healer',
        backgroundTone: 'cyan',
        nodes: [
          n('pri-h-1', 1, 1, 'Healing Focus', 2, 14913, 'Reduces the pushback suffered from damaging attacks while casting any healing spell by {35/70}%.'),
          n('pri-h-2', 1, 2, 'Improved Renew', 3, 14908, 'Increases the amount healed by your Renew spell by {5/10/15}%.'),
          n('pri-h-3', 1, 3, 'Holy Specialization', 5, 14889, 'Increases the critical effect chance of your Holy spells by {1/2/3/4/5}%.'),
          n('pri-h-4', 2, 2, 'Divine Fury', 5, 18530, 'Reduces the casting time of your Smite, Holy Fire, Heal and Greater Heal spells by {0.1/0.2/0.3/0.4/0.5} sec.'),
          n('pri-h-5', 3, 1, 'Inspiration', 3, 14892, 'Reduces your target\'s physical damage taken by {3/7/10}% for 15 sec after getting a critical effect from your Flash Heal, Heal, Greater Heal, Binding Heal, Penance or Circle of Healing.'),
          n('pri-h-6', 4, 2, 'Searing Light', 2, 14909, 'Increases the damage of your Smite, Holy Fire, Holy Nova and Penance spells by {5/10}%.', { prereqId: 'pri-h-4' }),
          n('pri-h-7', 5, 2, 'Spirit of Redemption', 1, 20711, 'Increases total Spirit by 5% and upon death, the priest becomes the Spirit of Redemption for 15 sec, able to cast any healing spell free of cost.'),
          n('pri-h-8', 5, 3, 'Spiritual Guidance', 5, 14901, 'Increases spell power by {5/10/15/20/25}% of your total Spirit.'),
          n('pri-h-9', 6, 3, 'Spiritual Healing', 5, 14898, 'Increases the amount healed by your healing spells by {2/4/6/8/10}%.'),
          n('pri-h-10', 7, 2, 'Lightwell', 1, 724, 'Creates a Holy Lightwell. Friendly players can click the Lightwell to restore health over 6 sec.', { prereqId: 'pri-h-7', isAbility: true, castInfo: '0.5 sec cast · 3 min cooldown' }),
          n('pri-h-11', 8, 2, 'Empowered Healing', 5, 33158, 'Your Greater Heal spell gains an additional {8/16/24/32/40}% and your Flash Heal and Binding Heal gain an additional {4/8/12/16/20}% of your bonus healing effects.'),
          n('pri-h-12', 9, 2, 'Circle of Healing', 1, 34861, 'Heals up to 5 friendly party or raid members within 15 yards of the target.', { isAbility: true, castInfo: '21% Base Mana · Instant · 6 sec cooldown' }),
          n('pri-h-13', 10, 2, 'Divine Providence', 5, 47562, 'Increases the amount healed by Circle of Healing, Binding Heal, Holy Nova, Prayer of Healing, Divine Hymn and Prayer of Mending by {2/4/6/8/10}%.'),
          n('pri-h-14', 11, 2, 'Guardian Spirit', 1, 47788, 'Calls upon a guardian spirit to watch over the friendly target, increasing healing received by 40% and preventing the target from dying by sacrificing itself.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' })
        ]
      },
      {
        name: 'Shadow',
        role: 'Ranged DPS',
        backgroundTone: 'purple',
        nodes: [
          n('pri-s-1', 1, 1, 'Spirit Tap', 3, 15270, 'Gives you a {33/66/100}% chance to gain a 100% bonus to your Spirit after killing a target that yields experience or honor.'),
          n('pri-s-2', 1, 3, 'Darkness', 5, 15259, 'Increases your Shadow spell damage by {2/4/6/8/10}%.'),
          n('pri-s-3', 2, 1, 'Shadow Affinity', 3, 15318, 'Reduces the threat generated by your Shadow spells by {8/16/25}%.'),
          n('pri-s-4', 2, 2, 'Improved Shadow Word: Pain', 2, 15275, 'Increases the damage of your Shadow Word: Pain spell by {3/6}%.'),
          n('pri-s-5', 2, 3, 'Shadow Focus', 3, 15260, 'Increases your chance to hit with your Shadow spells by {1/2/3}%, and reduces the mana cost of your Shadow spells by {2/4/6}%.'),
          n('pri-s-6', 3, 2, 'Mind Flay', 1, 15407, 'Assault the target\'s mind with Shadow energy, causing Shadow damage over 3 sec and slowing their movement speed to 50%.', { isAbility: true, castInfo: 'Channeled (3 sec) · 30 yd range' }),
          n('pri-s-7', 4, 3, 'Shadow Reach', 2, 17322, 'Increases the range of your offensive Shadow spells by {10/20}%.'),
          n('pri-s-8', 4, 4, 'Shadow Weaving', 3, 15257, 'Your Shadow damage spells have a {33/66/100}% chance to increase the Shadow damage you deal by 2% for 15 sec. Stacks up to 5 times.'),
          n('pri-s-9', 5, 2, 'Vampiric Embrace', 1, 15286, 'Fills you with the embrace of Shadow energy, causing you to be healed for 15% and other party members for 3% of any single-target Shadow spell damage you deal.', { isAbility: true, castInfo: 'Instant' }),
          n('pri-s-10', 5, 4, 'Focused Mind', 3, 33213, 'Reduces the mana cost of your Mind Blast, Mind Control, Mind Flay and Mind Sear spells by {5/10/15}%.'),
          n('pri-s-11', 6, 3, 'Mind Melt', 2, 14910, 'Increases the critical strike chance of your Mind Blast, Mind Flay and Mind Sear spells by {2/4}%, and increases the periodic critical strike chance of your Vampiric Touch, Devouring Plague and Shadow Word: Pain spells by {3/6}%.'),
          n('pri-s-12', 7, 2, 'Shadowform', 1, 15473, 'Assume a Shadowform, increasing your Shadow damage by 15%, reducing Physical damage done to you by 15% and threat generated by 30%. Also grants periodic damage spells the ability to critically strike for 100% bonus damage.', { prereqId: 'pri-s-9', isAbility: true, castInfo: 'Instant' }),
          n('pri-s-13', 7, 3, 'Shadow Power', 5, 33221, 'Increases the critical strike damage bonus of your Mind Blast, Mind Flay and Shadow Word: Death spells by {20/40/60/80/100}%.'),
          n('pri-s-14', 8, 3, 'Misery', 3, 33191, 'Your Shadow Word: Pain, Mind Flay and Vampiric Touch spells also increase the chance for harmful spells to hit that target by {1/2/3}%.'),
          n('pri-s-15', 9, 2, 'Vampiric Touch', 1, 34914, 'Causes Shadow damage over 15 sec to your target and causes up to 10 party or raid members to gain 1% of their maximum mana per 5 sec when you deal damage from Mind Blast.', { prereqId: 'pri-s-12', isAbility: true, castInfo: '1.5 sec cast · 30 yd range' }),
          n('pri-s-16', 9, 3, 'Pain and Suffering', 3, 47580, 'Your Mind Flay has a {33/66/100}% chance to refresh the duration of your Shadow Word: Pain on the target.'),
          n('pri-s-17', 10, 2, 'Twisted Faith', 5, 47573, 'Increases your spell power by {4/8/12/16/20}% of your total Spirit, and your damage done by Mind Flay and Mind Blast is increased by {2/4/6/8/10}% if your target is afflicted by your Shadow Word: Pain.'),
          n('pri-s-18', 11, 2, 'Dispersion', 1, 47585, 'You disperse into pure Shadow energy, reducing all damage taken by 90% and regenerating 6% mana every 1 sec for 6 sec.', { prereqId: 'pri-s-15', isAbility: true, castInfo: 'Instant · 2 min cooldown' })
        ]
      }
    ]
  }
};


export const WOTLK_TALENT_DEFINITIONS_PART_B: Record<string, WotlkClassTalentDefinition> = {
  Warlock: {
    className: 'Warlock',
    classColor: 'text-purple-400',
    badgeBg: 'border-purple-500/40 bg-purple-500/10',
    resourceType: 'Mana',
    majorGlyphPool: [
      'Glyph of Haunt (+3% Bonus Damage from Haunt)',
      'Glyph of Quick Decay (Haste Reduces Corruption Period)',
      'Glyph of Life Tap (+20% Spirit to Spell Power for 40 sec)',
      'Glyph of Metamorphosis (+6 sec Duration)',
      'Glyph of Incinerate (+5% Incinerate Damage)',
      'Glyph of Conflagrate (Does Not Consume Immolate)'
    ],
    minorGlyphPool: [
      'Glyph of Drain Soul (Chance for Extra Soul Shard)',
      'Glyph of Unending Breath (+20% Swim Speed)',
      'Glyph of Souls (-70% Ritual of Souls Mana Cost)',
      'Glyph of Kilrogg (+50% Eye of Kilrogg Speed)'
    ],
    presets: [
      {
        id: 'wlk-aff',
        label: 'Affliction Haunt & Drain Soul BiS (55 / 0 / 16)',
        distribution: [55, 0, 16],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Haunt (+3% Bonus Damage from Haunt)',
          'Glyph of Quick Decay (Haste Reduces Corruption Period)',
          'Glyph of Life Tap (+20% Spirit to Spell Power for 40 sec)'
        ],
        minorGlyphs: [
          'Glyph of Drain Soul (Chance for Extra Soul Shard)',
          'Glyph of Unending Breath (+20% Swim Speed)',
          'Glyph of Souls (-70% Ritual of Souls Mana Cost)'
        ]
      },
      {
        id: 'wlk-demo',
        label: 'Demonology Demonic Pact Raid Buffer (0 / 56 / 15)',
        distribution: [0, 56, 15],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Metamorphosis (+6 sec Duration)',
          'Glyph of Quick Decay (Haste Reduces Corruption Period)',
          'Glyph of Life Tap (+20% Spirit to Spell Power for 40 sec)'
        ],
        minorGlyphs: [
          'Glyph of Drain Soul (Chance for Extra Soul Shard)',
          'Glyph of Souls (-70% Ritual of Souls Mana Cost)',
          'Glyph of Unending Breath (+20% Swim Speed)'
        ]
      },
      {
        id: 'wlk-destro',
        label: 'Destruction Chaos Bolt & Conflagrate (0 / 18 / 53)',
        distribution: [0, 18, 53],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Conflagrate (Does Not Consume Immolate)',
          'Glyph of Incinerate (+5% Incinerate Damage)',
          'Glyph of Life Tap (+20% Spirit to Spell Power for 40 sec)'
        ],
        minorGlyphs: [
          'Glyph of Drain Soul (Chance for Extra Soul Shard)',
          'Glyph of Unending Breath (+20% Swim Speed)',
          'Glyph of Kilrogg (+50% Eye of Kilrogg Speed)'
        ]
      }
    ],
    trees: [
      {
        name: 'Affliction',
        role: 'Ranged DPS',
        backgroundTone: 'purple',
        nodes: [
          n('wlk-a-1', 1, 2, 'Improved Corruption', 5, 17810, 'Increases the damage done by your Corruption by {4/8/12/16/20}% and increases the critical strike chance of your Seed of Corruption by {1/2/3/4/5}%.'),
          n('wlk-a-2', 1, 3, 'Suppression', 3, 18174, 'Increases your chance to hit with spells by {1/2/3}%, and reduces the mana cost of your Affliction spells by {2/4/6}%.'),
          n('wlk-a-3', 2, 1, 'Improved Curse of Agony', 2, 18827, 'Increases the damage done by your Curse of Agony by {5/10}%.'),
          n('wlk-a-4', 2, 3, 'Improved Life Tap', 2, 18182, 'Increases the amount of Mana awarded by your Life Tap spell by {10/20}%.'),
          n('wlk-a-5', 3, 2, 'Fel Concentration', 3, 17783, 'Reduces the pushback suffered from damaging attacks while casting Drain Life, Drain Mana, Drain Soul, Unstable Affliction and Haunt by {23/46/70}%.'),
          n('wlk-a-6', 4, 2, 'Grim Reach', 2, 18218, 'Increases the range of your Affliction spells by {10/20}%.'),
          n('wlk-a-7', 4, 3, 'Nightfall', 2, 18094, 'Gives your Corruption and Drain Life spells a {2/4}% chance to cause you to enter a Shadow Trance state after damaging the opponent, reducing the cast time of your next Shadow Bolt by 100%.'),
          n('wlk-a-8', 5, 2, 'Siphon Life', 1, 63108, 'When you deal damage with your Corruption spell, you are instantly healed for 40% of the damage done. In addition, the damage done by your Corruption, Seed of Corruption and Unstable Affliction is increased by 5%.'),
          n('wlk-a-9', 6, 2, 'Shadow Mastery', 5, 18271, 'Increases the damage dealt or life drained by your Shadow spells by {3/6/9/12/15}%.', { prereqId: 'wlk-a-8' }),
          n('wlk-a-10', 7, 2, 'Eradication', 3, 47195, 'When you deal damage with Corruption, you have a {6/12/20}% chance to gain the Eradication effect, increasing your spell casting speed by 20% for 10 sec.'),
          n('wlk-a-11', 7, 3, 'Contagion', 5, 30060, 'Increases the damage of Curse of Agony, Corruption and Seed of Corruption by {1/2/3/4/5}% and reduces the chance your Affliction spells will be dispelled by {6/12/18/24/30}%.'),
          n('wlk-a-12', 8, 3, 'Malediction', 3, 32477, 'Increases your spell damage by {1/2/3}%, and increases the periodic critical strike chance of your Corruption and Unstable Affliction spells by {3/6/9}%.'),
          n('wlk-a-13', 9, 1, 'Death\'s Embrace', 3, 47198, 'Increases the amount drained by your Drain Life by {10/20/30}% while your health is at or below 20%, and increases the damage done by your Shadow spells by {4/8/12}% when your target is at or below 35% health.'),
          n('wlk-a-14', 9, 2, 'Unstable Affliction', 1, 30108, 'Shadow energy slowly destroys the target, causing Shadow damage over 15 sec. In addition, if the Unstable Affliction is dispelled it will cause high damage to the dispeller and silence them for 5 sec.', { prereqId: 'wlk-a-11', isAbility: true, castInfo: '1.5 sec cast · 30 yd range' }),
          n('wlk-a-15', 9, 3, 'Pandemic', 1, 58435, 'Grants the periodic damage from your Corruption and Unstable Affliction spells the capability to critically hit for 100% increased damage, and increases the critical strike damage bonus of your Haunt spell by 100%.', { prereqId: 'wlk-a-14' }),
          n('wlk-a-16', 10, 2, 'Everlasting Affliction', 5, 47201, 'Your Corruption and Unstable Affliction spells gain an additional {1/2/3/4/5}% of your bonus spell damage, and your Drain Life, Drain Soul, Shadow Bolt and Haunt spells have a {20/40/60/80/100}% chance to reset the duration of your Corruption spell on the target.'),
          n('wlk-a-17', 11, 2, 'Haunt', 1, 48181, 'You send a ghostly soul into the target, dealing Shadow damage and increasing all damage done by your Shadow damage-over-time effects on the target by 20% for 12 sec. When the Haunt spell ends, the soul returns to you and heals you for 100% of the damage it did.', { isAbility: true, castInfo: '1.5 sec cast · 8 sec cooldown' })
        ]
      },
      {
        name: 'Demonology',
        role: 'Ranged DPS',
        backgroundTone: 'crimson',
        nodes: [
          n('wlk-d-1', 1, 2, 'Improved Imp', 3, 18694, 'Increases the effect of your Imp\'s Firebolt, Fire Shield, and Blood Pact spells by {10/20/30}%.'),
          n('wlk-d-2', 1, 3, 'Demonic Embrace', 3, 18697, 'Increases your total Stamina by {4/7/10}%.'),
          n('wlk-d-3', 2, 2, 'Demonic Brutality', 3, 18705, 'Increases the effectiveness of your Voidwalker\'s Torment, Consume Shadows, Sacrifice and Suffering spells by {10/20/30}%, and increases the attack power bonus on your Felguard\'s Demonic Frenzy effect by {1/2/3}%.'),
          n('wlk-d-4', 2, 3, 'Fel Vitality', 3, 18731, 'Increases the Stamina and Intellect of your Imp, Voidwalker, Succubus, Felhunter and Felguard by {5/10/15}% and increases your maximum health and mana by {1/2/3}%.'),
          n('wlk-d-5', 3, 2, 'Soul Link', 1, 19028, 'When active, 20% of all damage taken by the caster is taken by your Imp, Voidwalker, Succubus, Felhunter or Felguard demon instead.', { isAbility: true, castInfo: 'Instant' }),
          n('wlk-d-6', 4, 2, 'Unholy Power', 5, 18769, 'Increases the damage done by your Voidwalker, Succubus, Felhunter and Felguard\'s melee attacks and your Imp\'s Firebolt by {4/8/12/16/20}%.'),
          n('wlk-d-7', 5, 2, 'Master Summoner', 2, 18709, 'Reduces the casting time of your Imp, Voidwalker, Succubus, Felhunter and Felguard Summoning spells by {2/4} sec.'),
          n('wlk-d-8', 6, 3, 'Demonic Knowledge', 3, 35691, 'Increases your spell damage by an amount equal to {4/8/12}% of the total of your active demon\'s Stamina plus Intellect.'),
          n('wlk-d-9', 7, 2, 'Summon Felguard', 1, 30146, 'Summons a Felguard under the command of the Warlock.', { isAbility: true, castInfo: '10 sec cast · 1 Soul Shard' }),
          n('wlk-d-10', 8, 2, 'Demonic Tactics', 5, 30242, 'Increases melee and spell critical strike chance for you and your summoned demon by {2/4/6/8/10}%.'),
          n('wlk-d-11', 8, 3, 'Decimation', 2, 63156, 'When you Shadowbolt, Incinerate or Soul Fire a target that is at or below 35% health, the cast time of your Soul Fire spell is reduced by {20/40}% for 10 sec and costs no Soul Shard.'),
          n('wlk-d-12', 9, 2, 'Nemesis', 3, 63117, 'Reduces the cooldown of your Demonic Empowerment, Metamorphosis, Soulstone and Fel Domination spells by {10/20/30}%.'),
          n('wlk-d-13', 10, 2, 'Demonic Pact', 5, 47236, 'Increases your spell damage by {2/4/6/8/10}%, and your summoned demon\'s criticals apply the Demonic Pact effect to your party or raid members, increasing spell power by {2/4/6/8/10}% of your Spell Damage for 45 sec.'),
          n('wlk-d-14', 11, 2, 'Metamorphosis', 1, 59672, 'You transform into a Demon for 30 sec. This form increases your armor by 600%, damage by 20%, and reduces the chance you\'ll be critically hit by melee attacks by 6%.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' })
        ]
      },
      {
        name: 'Destruction',
        role: 'Ranged DPS',
        backgroundTone: 'amber',
        nodes: [
          n('wlk-de-1', 1, 2, 'Improved Shadow Bolt', 5, 17793, 'Increases the damage done by your Shadow Bolt spell by {2/4/6/8/10}%, and your Shadow Bolt has a {20/40/60/80/100}% chance to cause your target to be vulnerable to spell damage, increasing spell critical strike chance against that target by 5%.'),
          n('wlk-de-2', 1, 3, 'Bane', 5, 17788, 'Reduces the casting time of your Shadow Bolt, Chaos Bolt and Immolate spells by {0.1/0.2/0.3/0.4/0.5} sec and your Soul Fire spell by {0.4/0.8/1.2/1.6/2.0} sec.'),
          n('wlk-de-3', 2, 2, 'Cataclysm', 3, 17778, 'Reduces the Mana cost of your Destruction spells by {4/7/10}%.'),
          n('wlk-de-4', 2, 3, 'Demonic Power', 2, 18126, 'Reduces the cooldown of your Succubus\' Lash of Pain spell by {3/6} sec, and reduces the casting time of your Imp\'s Firebolt spell by {0.25/0.50} sec.'),
          n('wlk-de-5', 3, 3, 'Devastation', 1, 18130, 'Increases the critical strike chance of your Destruction spells by 5%.'),
          n('wlk-de-6', 4, 2, 'Intensity', 2, 18135, 'Reduces the pushback suffered from damaging attacks while casting or channeling any Destruction spell by {35/70}%.'),
          n('wlk-de-7', 4, 3, 'Destructive Reach', 2, 17917, 'Increases the range of your Destruction spells by {10/20}% and reduces threat caused by Destruction spells by {10/20}%.'),
          n('wlk-de-8', 5, 2, 'Ruin', 5, 17959, 'Increases the critical strike damage bonus of your Destruction spells and your Imp\'s Firebolt spell by {20/40/60/80/100}%.', { prereqId: 'wlk-de-5' }),
          n('wlk-de-9', 6, 3, 'Emberstorm', 5, 17954, 'Increases the damage done by your Fire spells by {3/6/9/12/15}% and reduces the cast time of your Incinerate spell by {0.05/0.10/0.15/0.20/0.25} sec.'),
          n('wlk-de-10', 7, 2, 'Conflagrate', 1, 17962, 'Consumes an Immolate or Shadowflame effect on the enemy target to instantly deal damage equal to 60% of your Immolate or Shadowflame, and causes an additional 40% damage over 6 sec.', { isAbility: true, castInfo: 'Instant · 10 sec cooldown' }),
          n('wlk-de-11', 7, 3, 'Soul Leech', 3, 30293, 'Gives your Shadow Bolt, Shadowburn, Chaos Bolt, Soul Fire, Incinerate, Searing Pain and Conflagrate spells a {10/20/30}% chance to return health equal to 20% of the damage caused.'),
          n('wlk-de-12', 8, 2, 'Backdraft', 3, 47258, 'When you cast Conflagrate, the cast time and global cooldown of your next three Destruction spells is reduced by {10/20/30}%. Lasts 15 sec.', { prereqId: 'wlk-de-10' }),
          n('wlk-de-13', 9, 2, 'Shadowfury', 1, 30283, 'Shadowfury is unleashed, causing Shadow damage and stunning all enemies within 8 yds for 3 sec.', { isAbility: true, castInfo: 'Instant · 20 sec cooldown' }),
          n('wlk-de-14', 10, 2, 'Fire and Brimstone', 5, 47266, 'Increases the damage done by your Incinerate and Chaos Bolt spells to targets afflicted by your Immolate by {2/4/6/8/10}%, and increases the critical strike chance of your Conflagrate spell by {5/10/15/20/25}%.'),
          n('wlk-de-15', 11, 2, 'Chaos Bolt', 1, 50796, 'Sends a bolt of chaotic fire at the enemy, dealing Fire damage. Chaos Bolt cannot be resisted, and pierces through all absorption effects.', { isAbility: true, castInfo: '2.5 sec cast · 12 sec cooldown' })
        ]
      }
    ]
  },

  Rogue: {
    className: 'Rogue',
    classColor: 'text-yellow-300',
    badgeBg: 'border-yellow-400/40 bg-yellow-400/10',
    resourceType: 'Energy',
    majorGlyphPool: [
      'Glyph of Mutilate (-5 Energy Cost)',
      'Glyph of Hunger for Blood (+3% Bonus Damage)',
      'Glyph of Tricks of the Trade (+4 sec Duration)',
      'Glyph of Sinister Strike (50% Chance for Extra Combo Point on Crit)',
      'Glyph of Killing Spree (-45 sec Cooldown)',
      'Glyph of Shadow Dance (+2 sec Duration)'
    ],
    minorGlyphPool: [
      'Glyph of Safe Fall (+10 yd Fall Distance)',
      'Glyph of Blurred Speed (Walk on Water with Sprint)',
      'Glyph of Vanish (+30% Movement Speed while Vanished)',
      'Glyph of Pick Lock (-100% Cast Time)'
    ],
    presets: [
      {
        id: 'rog-combat',
        label: 'Combat Armor Pen & Killing Spree (20 / 51 / 0)',
        distribution: [20, 51, 0],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Sinister Strike (50% Chance for Extra Combo Point on Crit)',
          'Glyph of Killing Spree (-45 sec Cooldown)',
          'Glyph of Tricks of the Trade (+4 sec Duration)'
        ],
        minorGlyphs: [
          'Glyph of Safe Fall (+10 yd Fall Distance)',
          'Glyph of Blurred Speed (Walk on Water with Sprint)',
          'Glyph of Vanish (+30% Movement Speed while Vanished)'
        ]
      },
      {
        id: 'rog-mut',
        label: 'Assassination Mutilate & Envenom (51 / 13 / 7)',
        distribution: [51, 13, 7],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Mutilate (-5 Energy Cost)',
          'Glyph of Hunger for Blood (+3% Bonus Damage)',
          'Glyph of Tricks of the Trade (+4 sec Duration)'
        ],
        minorGlyphs: [
          'Glyph of Safe Fall (+10 yd Fall Distance)',
          'Glyph of Blurred Speed (Walk on Water with Sprint)',
          'Glyph of Pick Lock (-100% Cast Time)'
        ]
      }
    ],
    trees: [
      {
        name: 'Assassination',
        role: 'Melee DPS',
        backgroundTone: 'emerald',
        nodes: [
          n('rog-a-1', 1, 1, 'Improved Eviscerate', 3, 14162, 'Increases the damage done by your Eviscerate ability by {7/14/20}%.'),
          n('rog-a-2', 1, 3, 'Malice', 5, 14138, 'Increases your critical strike chance by {1/2/3/4/5}%.'),
          n('rog-a-3', 2, 1, 'Ruthlessness', 3, 14156, 'Gives your melee finishing moves a {20/40/60}% chance to add a combo point to your target.'),
          n('rog-a-4', 2, 3, 'Puncturing Wounds', 3, 13733, 'Increases the critical strike chance of your Backstab ability by {10/20/30}%, and the critical strike chance of your Mutilate ability by {5/10/15}%.'),
          n('rog-a-5', 3, 2, 'Lethality', 5, 14144, 'Increases the critical strike damage bonus of all combo point-generating abilities that do not require stealth by {6/12/18/24/30}%.', { prereqId: 'rog-a-2' }),
          n('rog-a-6', 4, 2, 'Vile Poisons', 3, 16513, 'Increases the damage dealt by your poisons and Envenom ability by {7/14/20}% and gives your damage over time poisons an additional {10/20/30}% chance to resist dispel effects.'),
          n('rog-a-7', 4, 3, 'Improved Poisons', 5, 14113, 'Increases the chance to apply Deadly Poison to your target by {4/8/12/16/20}% and the frequency of applying Instant Poison to your target by {10/20/30/40/50}%.'),
          n('rog-a-8', 5, 2, 'Cold Blood', 1, 14177, 'When activated, increases the critical strike chance of your next offensive ability by 100%.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('rog-a-9', 6, 2, 'Seal Fate', 5, 14186, 'Your critical strikes from abilities that add combo points have a {20/40/60/80/100}% chance to add an additional combo point.', { prereqId: 'rog-a-8' }),
          n('rog-a-10', 7, 2, 'Overkill', 1, 58426, 'While stealthed, and for 20 seconds after breaking stealth, you regenerate 30% additional energy.'),
          n('rog-a-11', 8, 3, 'Master Poisoner', 3, 31226, 'Increases the critical hit chance of all attacks made against any target you have poisoned by {1/2/3}% and gives Envenom a {33/66/100}% chance not to consume Deadly Poison.'),
          n('rog-a-12', 9, 2, 'Mutilate', 1, 1329, 'Instantly attacks with both weapons for 100% weapon damage plus additional damage with each weapon. Damage is increased by 20% against Poisoned targets. Awards 2 combo points.', { isAbility: true, castInfo: '60 Energy · Instant' }),
          n('rog-a-13', 10, 2, 'Cut to the Chase', 5, 51664, 'Your Eviscerate and Envenom abilities have a {20/40/60/80/100}% chance to refresh your Slice and Dice duration to its 5 combo point maximum.'),
          n('rog-a-14', 11, 2, 'Hunger for Blood', 1, 51662, 'Enrages you, increasing all damage caused by 5%. Requires a bleed effect to be active on the target. Lasts 1 min.', { isAbility: true, castInfo: '15 Energy · Instant' })
        ]
      },
      {
        name: 'Combat',
        role: 'Melee DPS',
        backgroundTone: 'amber',
        nodes: [
          n('rog-c-1', 1, 2, 'Improved Sinister Strike', 2, 13732, 'Reduces the Energy cost of your Sinister Strike ability by {3/5}.'),
          n('rog-c-2', 1, 3, 'Dual Wield Specialization', 5, 13715, 'Increases the damage done by your offhand weapon by {10/20/30/40/50}%.'),
          n('rog-c-3', 2, 1, 'Improved Slice and Dice', 2, 14165, 'Increases the duration of your Slice and Dice ability by {25/50}%.'),
          n('rog-c-4', 2, 3, 'Precision', 5, 13705, 'Increases your chance to hit with weapon and poison attacks by {1/2/3/4/5}%.'),
          n('rog-c-5', 3, 2, 'Close Quarters Combat', 5, 13706, 'Increases your chance to get a critical strike with Daggers and Fist Weapons by {1/2/3/4/5}%.'),
          n('rog-c-6', 3, 3, 'Lightning Reflexes', 3, 13712, 'Increases your Dodge chance by {2/4/6}% and gives you {4/7/10}% melee haste.'),
          n('rog-c-7', 4, 2, 'Aggression', 5, 18427, 'Increases the damage of your Sinister Strike, Backstab and Eviscerate abilities by {3/6/9/12/15}%.'),
          n('rog-c-8', 5, 2, 'Blade Flurry', 1, 13877, 'Increases your attack speed by 20%. In addition, attacks strike an additional nearby opponent. Lasts 15 sec.', { isAbility: true, castInfo: '25 Energy · Instant · 2 min cooldown' }),
          n('rog-c-9', 5, 3, 'Hack and Slash', 5, 13960, 'Gives you a {1/2/3/4/5}% chance to get an extra attack on the same target after hitting your target with your Sword or Axe.'),
          n('rog-c-10', 6, 2, 'Weapon Expertise', 2, 30919, 'Increases your expertise by {5/10}.', { prereqId: 'rog-c-8' }),
          n('rog-c-11', 6, 3, 'Blade Twisting', 2, 31124, 'Increases the damage dealt by Sinister Strike and Backstab by {5/10}%.'),
          n('rog-c-12', 7, 1, 'Vitality', 3, 31122, 'Increases your Energy regeneration rate by {8/16/25}%.'),
          n('rog-c-13', 7, 2, 'Adrenaline Rush', 1, 13750, 'Increases your Energy regeneration rate by 100% for 15 sec.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('rog-c-14', 8, 3, 'Combat Potency', 5, 35541, 'Gives your successful off-hand melee attacks a 20% chance to generate {3/6/9/12/15} Energy.'),
          n('rog-c-15', 9, 2, 'Savage Combat', 2, 51682, 'Increases your total attack power by {2/4}% and all physical damage caused to enemies you have poisoned is increased by {2/4}%.'),
          n('rog-c-16', 10, 2, 'Prey on the Weak', 5, 51685, 'Your critical strike damage is increased by {4/8/12/16/20}% when the target has less health than you (as a percentage of total health).'),
          n('rog-c-17', 11, 2, 'Killing Spree', 1, 51690, 'Step through the shadows from enemy to enemy within 10 yards, attacking an enemy every 0.5 secs with both weapons until 5 assaults are made, and increasing all damage done by 20% for the duration.', { isAbility: true, castInfo: 'Instant · 2 min cooldown' })
        ]
      },
      {
        name: 'Subtlety',
        role: 'Melee DPS',
        backgroundTone: 'purple',
        nodes: [
          n('rog-s-1', 1, 1, 'Relentless Strikes', 5, 14179, 'Your finishing moves have a {4/8/12/16/20}% chance per combo point to restore 25 energy.'),
          n('rog-s-2', 1, 2, 'Master of Deception', 3, 13958, 'Reduces the chance enemies have to detect you while in Stealth mode.'),
          n('rog-s-3', 1, 3, 'Opportunity', 2, 14057, 'Increases the damage dealt with your Backstab, Mutilate, Garrote and Ambush abilities by {10/20}%.'),
          n('rog-s-4', 2, 3, 'Dirty Tricks', 2, 14076, 'Increases the range of your Blind and Sap abilities by {2/5} yards and reduces the energy cost of your Blind and Sap abilities by {25/50}%.'),
          n('rog-s-5', 3, 3, 'Improved Ambush', 2, 14079, 'Increases the critical strike chance of your Ambush ability by {25/50}%.'),
          n('rog-s-6', 4, 3, 'Serrated Blades', 3, 14171, 'Causes your attacks to ignore up to {3/6/9}% of your target\'s Armor and increases the damage dealt by your Rupture ability by {10/20/30}%.'),
          n('rog-s-7', 5, 2, 'Preparation', 1, 14185, 'When activated, this ability immediately finishes the cooldown on your Evasion, Sprint, Vanish, Cold Blood and Shadowstep abilities.', { isAbility: true, castInfo: 'Instant · 8 min cooldown' }),
          n('rog-s-8', 5, 3, 'Hemorrhage', 1, 16511, 'An instant strike that deals 110% weapon damage and causes the target to take additional physical damage.', { prereqId: 'rog-s-6', isAbility: true, castInfo: '35 Energy · Instant' }),
          n('rog-s-9', 6, 3, 'Deadliness', 5, 30902, 'Increases your Attack Power by {2/4/6/8/10}%.'),
          n('rog-s-10', 7, 2, 'Premeditation', 1, 14183, 'When used, adds 2 combo points to your target. You must add to or use those combo points within 20 sec or the combo points are lost.', { prereqId: 'rog-s-7', isAbility: true, castInfo: 'Instant · 20 sec cooldown' }),
          n('rog-s-11', 8, 3, 'Sinister Calling', 5, 31216, 'Increases your total Agility by {3/6/9/12/15}% and increases the percentage damage bonus of Backstab and Hemorrhage by an additional {2/4/6/8/10}%.'),
          n('rog-s-12', 9, 2, 'Shadowstep', 1, 36554, 'Attempts to step through the shadows and reappear behind your enemy target and increases movement speed by 70% for 3 sec. The damage of your next ability is increased by 20%.', { isAbility: true, castInfo: '10 Energy · Instant · 30 sec cooldown' }),
          n('rog-s-13', 10, 2, 'Slaughter from the Shadows', 5, 51708, 'Reduces the energy cost of your Backstab and Ambush abilities by {4/8/12/16/20} and the energy cost of your Hemorrhage by {1/2/3/4/5}, and increases all damage done by {1/2/3/4/5}%.'),
          n('rog-s-14', 11, 2, 'Shadow Dance', 1, 51713, 'Enter the Shadow Dance for 6 sec, allowing the use of Sap, Garrote, Ambush, Cheap Shot, Premeditation, Pickpocket and Disarm Trap regardless of being stealthed.', { isAbility: true, castInfo: 'Instant · 1 min cooldown' })
        ]
      }
    ]
  },

  Druid: {
    className: 'Druid',
    classColor: 'text-orange-400',
    badgeBg: 'border-orange-500/40 bg-orange-500/10',
    resourceType: 'Mana',
    majorGlyphPool: [
      'Glyph of Starfire (Increases Moonfire Duration up to 9 sec)',
      'Glyph of Moonfire (-90% Initial Damage, +75% Periodic Damage)',
      'Glyph of Starfall (-30 sec Cooldown)',
      'Glyph of Shred (Increases Rip Duration up to 6 sec)',
      'Glyph of Savage Roar (+3% Bonus Damage)',
      'Glyph of Wild Growth (+1 Additional Target)'
    ],
    minorGlyphPool: [
      'Glyph of the Wild (-50% Mana Cost)',
      'Glyph of Unburdened Rebirth (No Reagent Required)',
      'Glyph of Dash (-20% Cooldown)',
      'Glyph of Aquatic Form (+50% Swim Speed)'
    ],
    presets: [
      {
        id: 'dru-balance',
        label: 'Balance Moonkin Eclipse & Starfall (58 / 0 / 13)',
        distribution: [58, 0, 13],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Starfire (Increases Moonfire Duration up to 9 sec)',
          'Glyph of Moonfire (-90% Initial Damage, +75% Periodic Damage)',
          'Glyph of Starfall (-30 sec Cooldown)'
        ],
        minorGlyphs: [
          'Glyph of the Wild (-50% Mana Cost)',
          'Glyph of Unburdened Rebirth (No Reagent Required)',
          'Glyph of Dash (-20% Cooldown)'
        ]
      },
      {
        id: 'dru-feral',
        label: 'Feral Cat Bleed & Berserk DPS (0 / 55 / 16)',
        distribution: [0, 55, 16],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Shred (Increases Rip Duration up to 6 sec)',
          'Glyph of Savage Roar (+3% Bonus Damage)',
          'Glyph of Unburdened Rebirth (No Reagent Required)'
        ],
        minorGlyphs: [
          'Glyph of Dash (-20% Cooldown)',
          'Glyph of the Wild (-50% Mana Cost)',
          'Glyph of Unburdened Rebirth (No Reagent Required)'
        ]
      },
      {
        id: 'dru-resto',
        label: 'Restoration Tree of Life Healer (11 / 0 / 60)',
        distribution: [11, 0, 60],
        role: 'Healer',
        majorGlyphs: [
          'Glyph of Wild Growth (+1 Additional Target)',
          'Glyph of the Wild (-50% Mana Cost)',
          'Glyph of Unburdened Rebirth (No Reagent Required)'
        ],
        minorGlyphs: [
          'Glyph of Unburdened Rebirth (No Reagent Required)',
          'Glyph of the Wild (-50% Mana Cost)',
          'Glyph of Aquatic Form (+50% Swim Speed)'
        ]
      }
    ],
    trees: [
      {
        name: 'Balance',
        role: 'Ranged DPS',
        backgroundTone: 'purple',
        nodes: [
          n('dru-b-1', 1, 2, 'Starlight Wrath', 5, 16814, 'Reduces the cast time of your Wrath and Starfire spells by {0.1/0.2/0.3/0.4/0.5} sec.'),
          n('dru-b-2', 1, 3, 'Genesis', 5, 57810, 'Increases the damage and healing done by your periodic spell damage and healing effects by {1/2/3/4/5}%.'),
          n('dru-b-3', 2, 2, 'Majesty of Nature', 2, 35363, 'Increases the critical strike chance of your Wrath, Starfire, Starfall, Nourish and Healing Touch spells by {2/4}%.'),
          n('dru-b-4', 2, 3, 'Improved Moonfire', 2, 16821, 'Increases the damage and critical strike chance of your Moonfire spell by {5/10}%.'),
          n('dru-b-5', 3, 1, 'Nature\'s Grace', 3, 16880, 'All non-periodic spell criticals have a {33/66/100}% chance to grace you with a blessing of nature, increasing your spell casting speed by 20% for 3 sec.'),
          n('dru-b-6', 3, 2, 'Nature\'s Splendor', 1, 57865, 'Increases the duration of your Moonfire and Rejuvenation spells by 3 sec, your Regrowth spell by 6 sec, and your Insect Swarm and Lifebloom spells by 2 sec.', { prereqId: 'dru-b-3' }),
          n('dru-b-7', 4, 2, 'Vengeance', 5, 16909, 'Increases the critical strike damage bonus of your Starfire, Starfall, Moonfire, and Wrath spells by {20/40/60/80/100}%.'),
          n('dru-b-8', 5, 2, 'Insect Swarm', 1, 5570, 'The enemy target is swarmed by insects, decreasing their chance to hit by 3% and causing Nature damage over 12 sec.', { isAbility: true, castInfo: 'Instant · 30 yd range' }),
          n('dru-b-9', 6, 2, 'Moonfury', 3, 16896, 'Increases the damage done by your Starfire, Moonfire and Wrath spells by {3/6/10}%.'),
          n('dru-b-10', 6, 3, 'Balance of Power', 2, 33592, 'Increases your chance to hit with all spells by {2/4}% and reduces your damage taken from all spells by {3/6}%.'),
          n('dru-b-11', 7, 2, 'Moonkin Form', 1, 24858, 'Shapeshift into Moonkin Form, increasing arcane and nature spell damage, armor by 370%, and granting 5% spell critical strike chance to all raid members within 100 yards.', { isAbility: true, castInfo: 'Instant' }),
          n('dru-b-12', 8, 3, 'Wrath of Cenarius', 5, 33603, 'Your Starfire spell gains an additional {4/8/12/16/20}% and your Wrath gains an additional {2/4/6/8/10}% of your bonus damage effects.'),
          n('dru-b-13', 9, 1, 'Eclipse', 3, 48516, 'When you critically hit with Starfire, you have a {33/66/100}% chance of increasing damage done by Wrath by 40%. When you critically hit with Wrath, you have a {20/40/60}% chance of increasing your critical strike chance with Starfire by 40%.'),
          n('dru-b-14', 9, 2, 'Typhoon', 1, 50516, 'You summon a violent Typhoon that does Nature damage to targets in front of the caster, knocking them back and dazing them for 6 sec.', { prereqId: 'dru-b-11', isAbility: true, castInfo: 'Instant · 20 sec cooldown' }),
          n('dru-b-15', 10, 2, 'Earth and Moon', 3, 48506, 'Your Wrath and Starfire spells have a 100% chance to apply the Earth and Moon effect, which increases spell damage taken by {4/9/13}% for 12 sec. Also increases your spell damage by {2/4/6}%.'),
          n('dru-b-16', 11, 2, 'Starfall', 1, 48505, 'You summon a flurry of stars from the sky on all targets within 30 yards of the caster, each dealing Arcane damage. Lasts 10 sec.', { isAbility: true, castInfo: 'Instant · 1.5 min cooldown' })
        ]
      },
      {
        name: 'Feral Combat',
        role: 'Melee DPS',
        backgroundTone: 'amber',
        nodes: [
          n('dru-f-1', 1, 2, 'Ferocity', 5, 16934, 'Reduces the cost of your Maul, Swipe, Claw, Rake and Mangle abilities by {1/2/3/4/5} Rage or Energy.'),
          n('dru-f-2', 1, 3, 'Feral Aggression', 5, 16858, 'Increases the attack power reduction of your Demoralizing Roar by {8/16/24/32/40}% and the damage caused by your Ferocious Bite by {3/6/9/12/15}%.'),
          n('dru-f-3', 2, 1, 'Feral Instinct', 3, 16947, 'Increases the damage done by your Swipe ability by {10/20/30}% and reduces the chance enemies have to detect you while Prowling.'),
          n('dru-f-4', 2, 3, 'Thick Hide', 3, 16929, 'Increases your Armor contribution from cloth and leather items by {4/7/10}%.'),
          n('dru-f-5', 3, 1, 'Feral Swiftness', 2, 17002, 'Increases your movement speed by {15/30}% in Cat Form and increases your chance to dodge while in Cat, Bear and Dire Bear Form by {2/4}%.'),
          n('dru-f-6', 3, 2, 'Survival Instincts', 1, 61336, 'When activated, this ability temporarily grants you 30% of your maximum health for 20 sec while in Bear, Dire Bear or Cat Form.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('dru-f-7', 3, 3, 'Sharpened Claws', 3, 16942, 'Increases your critical strike chance while in Bear, Dire Bear or Cat Form by {2/4/6}%.'),
          n('dru-f-8', 4, 2, 'Predatory Strikes', 3, 16972, 'Increases your melee attack power in Cat, Bear and Dire Bear Forms by {50/100/150}% of your level and 20% of the attack power on your equipped weapon.'),
          n('dru-f-9', 4, 3, 'Primal Fury', 2, 37116, 'Gives you a {50/100}% chance to gain an additional 5 Rage anytime you get a critical strike while in Bear and Dire Bear Form and your critical strikes from Cat Form abilities that add combo points have a {50/100}% chance to add an additional combo point.', { prereqId: 'dru-f-7' }),
          n('dru-f-10', 5, 3, 'Savage Fury', 2, 16998, 'Increases the damage caused by your Claw, Rake, Mangle (Cat), Mangle (Bear), and Maul abilities by {10/20}%.'),
          n('dru-f-11', 6, 2, 'Heart of the Wild', 5, 17003, 'Increases your Intellect by {4/8/12/16/20}%. In addition, while in Bear or Dire Bear Form your Stamina is increased by {2/4/6/8/10}% and while in Cat Form your attack power is increased by {2/4/6/8/10}%.', { prereqId: 'dru-f-8' }),
          n('dru-f-12', 7, 2, 'Leader of the Pack', 1, 17007, 'While in Cat, Bear or Dire Bear Form, the Leader of the Pack increases ranged and melee critical chance of all party and raid members within 100 yards by 5%.'),
          n('dru-f-13', 8, 3, 'Predatory Instincts', 3, 33859, 'While in Cat Form increases your damage from melee critical strikes by {3/7/10}% and reduces the damage taken from AoE attacks by {10/20/30}%.'),
          n('dru-f-14', 9, 2, 'Mangle', 1, 33917, 'Mangle the target, inflicting damage and causing the target to take 30% additional damage from bleed effects for 1 min.', { prereqId: 'dru-f-12', isAbility: true, castInfo: 'Instant · Cat or Bear Form' }),
          n('dru-f-15', 10, 2, 'Rend and Tear', 5, 48432, 'Increases damage done by your Maul and Shred abilities on bleeding targets by {4/8/12/16/20}%, and increases the critical strike chance of your Ferocious Bite ability on bleeding targets by {5/10/15/20/25}%.'),
          n('dru-f-16', 10, 3, 'Primal Gore', 1, 63503, 'Grants the periodic damage from your Lacerate and Rip abilities the ability to critically hit.', { prereqId: 'dru-f-15' }),
          n('dru-f-17', 11, 2, 'Berserk', 1, 50334, 'When activated, this ability causes your Mangle (Bear) ability to hit up to 3 targets and have no cooldown, and reduces the energy cost of all your Cat Form abilities by 50%. Lasts 15 sec.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' })
        ]
      },
      {
        name: 'Restoration',
        role: 'Healer',
        backgroundTone: 'emerald',
        nodes: [
          n('dru-r-1', 1, 1, 'Improved Mark of the Wild', 2, 17050, 'Increases the effects of your Mark of the Wild and Gift of the Wild spells by {20/40}%, and increases all of your total attributes by {1/2}%.'),
          n('dru-r-2', 1, 3, 'Furor', 5, 17056, 'Gives you {20/40/60/80/100}% chance to gain 10 Rage when you shapeshift into Bear Form, keep up to {20/40/60/80/100} of your Energy when you shapeshift into Cat Form, and increases your total Intellect while in Moonkin form by {2/4/6/8/10}%.'),
          n('dru-r-3', 2, 2, 'Naturalist', 5, 17069, 'Reduces the cast time of your Healing Touch spell by {0.1/0.2/0.3/0.4/0.5} sec and increases the physical damage you deal in all forms by {2/4/6/8/10}%.'),
          n('dru-r-4', 3, 1, 'Intensity', 3, 17106, 'Allows {17/33/50}% of your Mana regeneration to continue while casting and causes your Enrage ability to instantly generate {4/7/10} rage.'),
          n('dru-r-5', 3, 2, 'Omen of Clarity', 1, 16864, 'Each of the Druid\'s damage, healing spells and auto attacks has a chance of causing the caster to enter a Clearcasting state, reducing the Mana, Rage or Energy cost of your next skill by 100%.'),
          n('dru-r-6', 4, 3, 'Improved Rejuvenation', 3, 17111, 'Increases the effect of your Rejuvenation spell by {5/10/15}%.'),
          n('dru-r-7', 5, 2, 'Nature\'s Swiftness', 1, 17116, 'When activated, your next Nature spell with a base casting time less than 10 sec becomes an instant cast spell.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('dru-r-8', 5, 3, 'Gift of Nature', 5, 17104, 'Increases the effectiveness of all healing spells by {2/4/6/8/10}%.'),
          n('dru-r-9', 6, 3, 'Empowered Rejuvenation', 5, 33886, 'The bonus healing effects of your healing over time spells is increased by {4/8/12/16/20}%.', { prereqId: 'dru-r-6' }),
          n('dru-r-10', 7, 2, 'Swiftmend', 1, 18562, 'Consumes a Rejuvenation or Regrowth effect on a friendly target to instantly heal the target for an amount equal to 12 sec of Rejuvenation or 18 sec of Regrowth.', { prereqId: 'dru-r-8', isAbility: true, castInfo: 'Instant · 15 sec cooldown' }),
          n('dru-r-11', 7, 3, 'Living Spirit', 3, 34151, 'Increases your total Spirit by {5/10/15}%.'),
          n('dru-r-12', 8, 2, 'Natural Perfection', 3, 33881, 'Your critical strike chance with all spells is increased by {1/2/3}% and critical strikes against you give you the Natural Perfection effect reducing all damage taken by {2/3/4}%.'),
          n('dru-r-13', 9, 2, 'Tree of Life', 1, 33891, 'Reduces the mana cost of your healing over time spells by 20% and grants Tree of Life Form, increasing healing received by 6% for all party and raid members within 100 yards.', { prereqId: 'dru-r-9', isAbility: true, castInfo: 'Instant' }),
          n('dru-r-14', 10, 3, 'Gift of the Earthmother', 5, 51179, 'Increases your total spell haste by {2/4/6/8/10}% and reduces the base cooldown of your Lifebloom spell by {2/4/6/8/10}%.'),
          n('dru-r-15', 11, 2, 'Wild Growth', 1, 48438, 'Heals up to 5 friendly party or raid members within 15 yards of the target for Nature healing over 7 sec.', { prereqId: 'dru-r-13', isAbility: true, castInfo: 'Instant · 6 sec cooldown' })
        ]
      }
    ]
  },

  Hunter: {
    className: 'Hunter',
    classColor: 'text-emerald-400',
    badgeBg: 'border-emerald-500/40 bg-emerald-500/10',
    resourceType: 'Mana',
    majorGlyphPool: [
      'Glyph of Steady Shot (+10% Damage with Serpent Sting)',
      'Glyph of Serpent Sting (+6 sec Duration)',
      'Glyph of Kill Shot (-6 sec Cooldown)',
      'Glyph of Explosive Shot (+4% Crit Chance)',
      'Glyph of Bestial Wrath (-20 sec Cooldown)',
      'Glyph of Chimera Shot (-1 sec Cooldown)'
    ],
    minorGlyphPool: [
      'Glyph of Feign Death (-5 sec Cooldown)',
      'Glyph of Mend Pet (+40% Pet Happiness)',
      'Glyph of Revive Pet (-100% Cast Pushback)',
      'Glyph of the Pack (+15 yd Aspect of the Pack Range)'
    ],
    presets: [
      {
        id: 'hun-mm',
        label: 'Marksmanship Armor Pen & Chimera Shot (7 / 57 / 7)',
        distribution: [7, 57, 7],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Steady Shot (+10% Damage with Serpent Sting)',
          'Glyph of Serpent Sting (+6 sec Duration)',
          'Glyph of Kill Shot (-6 sec Cooldown)'
        ],
        minorGlyphs: [
          'Glyph of Feign Death (-5 sec Cooldown)',
          'Glyph of Mend Pet (+40% Pet Happiness)',
          'Glyph of Revive Pet (-100% Cast Pushback)'
        ]
      },
      {
        id: 'hun-surv',
        label: 'Survival Explosive Shot & Lock and Load (0 / 15 / 56)',
        distribution: [0, 15, 56],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Explosive Shot (+4% Crit Chance)',
          'Glyph of Kill Shot (-6 sec Cooldown)',
          'Glyph of Serpent Sting (+6 sec Duration)'
        ],
        minorGlyphs: [
          'Glyph of Feign Death (-5 sec Cooldown)',
          'Glyph of Mend Pet (+40% Pet Happiness)',
          'Glyph of the Pack (+15 yd Aspect of the Pack Range)'
        ]
      }
    ],
    trees: [
      {
        name: 'Beast Mastery',
        role: 'Ranged DPS',
        backgroundTone: 'amber',
        nodes: [
          n('hun-bm-1', 1, 2, 'Improved Aspect of the Hawk', 5, 19552, 'While Aspect of the Hawk or Dragonhawk is active, all normal ranged attacks have a 10% chance of increasing ranged attack speed by {3/6/9/12/15}% for 12 sec.'),
          n('hun-bm-2', 1, 3, 'Endurance Training', 5, 19583, 'Increases the Health of your pet by {2/4/6/8/10}% and your total health by {1/2/3/4/5}%.'),
          n('hun-bm-3', 2, 1, 'Focused Fire', 2, 35029, 'All damage caused by you is increased by {1/2}% while your pet is active and the critical strike chance of your pet\'s special abilities is increased by {10/20}%.'),
          n('hun-bm-4', 3, 3, 'Unleashed Fury', 5, 19616, 'Increases the damage done by your pets by {3/6/9/12/15}%.'),
          n('hun-bm-5', 4, 3, 'Ferocity', 5, 19598, 'Increases the critical strike chance of your pet by {2/4/6/8/10}%.'),
          n('hun-bm-6', 5, 2, 'Intimidation', 1, 19577, 'Command your pet to intimidate the target on the next successful melee attack, causing a high amount of threat and stunning the target for 3 sec.', { isAbility: true, castInfo: 'Instant · 1 min cooldown' }),
          n('hun-bm-7', 6, 3, 'Frenzy', 5, 19621, 'Gives your pet a {20/40/60/80/100}% chance to gain a 30% attack speed increase for 8 sec after dealing a critical strike.', { prereqId: 'hun-bm-5' }),
          n('hun-bm-8', 7, 1, 'Ferocious Inspiration', 3, 34455, 'All party and raid members have all damage increased by {1/2/3}% within 100 yards of your pet. In addition, increases the damage dealt by Arcane Shot and Steady Shot by {3/6/9}%.'),
          n('hun-bm-9', 7, 2, 'Bestial Wrath', 1, 19574, 'Send your pet into a rage causing 50% additional damage for 10 sec. While enraged, the beast cannot be stopped unless killed.', { prereqId: 'hun-bm-6', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('hun-bm-10', 8, 3, 'Serpent\'s Swiftness', 5, 34466, 'Increases ranged combat attack speed by {4/8/12/16/20}% and your pet\'s melee attack speed by {4/8/12/16/20}%.'),
          n('hun-bm-11', 9, 2, 'The Beast Within', 1, 34692, 'When your pet is under the effects of Bestial Wrath, you also go into a rage causing 10% additional damage and reducing mana costs of all spells by 50% for 10 sec.', { prereqId: 'hun-bm-9' }),
          n('hun-bm-12', 10, 3, 'Kindred Spirits', 5, 56314, 'Increases your pet\'s damage by {4/8/12/16/20}% and you and your pet\'s movement speed by {2/4/6/8/10}% while your pet is active.'),
          n('hun-bm-13', 11, 2, 'Beast Mastery', 1, 53270, 'You master the art of Beast Training, teaching you the ability to tame Exotic pets and increasing your total amount of Pet Skill points by 4.')
        ]
      },
      {
        name: 'Marksmanship',
        role: 'Ranged DPS',
        backgroundTone: 'cyan',
        nodes: [
          n('hun-mm-1', 1, 2, 'Focused Aim', 3, 53620, 'Reduces the pushback suffered from damaging attacks while casting Steady Shot by {23/46/70}%, and increases your chance to hit by {1/2/3}%.'),
          n('hun-mm-2', 1, 3, 'Lethal Shots', 5, 19426, 'Increases your critical strike chance with ranged weapons by {1/2/3/4/5}%.'),
          n('hun-mm-3', 2, 1, 'Careful Aim', 3, 34482, 'Increases your ranged attack power by an amount equal to {33/66/100}% of your total Intellect.'),
          n('hun-mm-4', 2, 2, 'Improved Hunter\'s Mark', 3, 19421, 'Increases the bonus attack power granted by your Hunter\'s Mark ability by {10/20/30}%, and reduces the mana cost of your Hunter\'s Mark ability by {33/66/100}%.'),
          n('hun-mm-5', 2, 3, 'Mortal Shots', 5, 19485, 'Increases your ranged weapon critical strike damage bonus by {6/12/18/24/30}%.', { prereqId: 'hun-mm-2' }),
          n('hun-mm-6', 3, 1, 'Go for the Throat', 2, 34950, 'Your ranged critical hits cause your pet to generate {25/50} Focus.'),
          n('hun-mm-7', 3, 3, 'Aimed Shot', 1, 19434, 'An aimed shot that increases ranged damage by 408 and reduces healing done to that target by 50% for 10 sec.', { isAbility: true, castInfo: 'Instant · 10 sec cooldown' }),
          n('hun-mm-8', 4, 2, 'Improved Stings', 3, 19464, 'Increases the damage done by your Serpent Sting and Wyvern Sting by {10/20/30}% and the mana drained by your Viper Sting by {10/20/30}%.'),
          n('hun-mm-9', 5, 2, 'Readiness', 1, 23989, 'When activated, this ability immediately finishes the cooldown on your other Hunter abilities except Bestial Wrath.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('hun-mm-10', 5, 3, 'Barrage', 3, 19461, 'Increases the damage done by your Multi-Shot, Aimed Shot, and Volley spells by {4/8/12}%.'),
          n('hun-mm-11', 6, 1, 'Combat Experience', 2, 34475, 'Increases your total Agility and Intellect by {2/4}%.'),
          n('hun-mm-12', 6, 4, 'Ranged Weapon Specialization', 3, 19507, 'Increases the damage you deal with ranged weapons by {1/3/5}%.'),
          n('hun-mm-13', 7, 1, 'Piercing Shots', 3, 53234, 'Your critical Aimed, Steady and Chimera Shots cause the target to bleed for {10/20/30}% of the damage dealt over 8 sec.'),
          n('hun-mm-14', 7, 2, 'Trueshot Aura', 1, 19506, 'Increases the attack power of party and raid members within 100 yards by 10%.', { prereqId: 'hun-mm-9', isAbility: true, castInfo: 'Instant' }),
          n('hun-mm-15', 8, 2, 'Master Marksman', 5, 34485, 'Increases your critical strike chance by {1/2/3/4/5}%, and reduces the Mana cost of your Steady Shot, Aimed Shot, and Chimera Shot by {5/10/15/20/25}%.'),
          n('hun-mm-16', 9, 2, 'Wild Quiver', 3, 53215, 'Gives you a {4/8/12}% chance to shoot an additional arrow when doing damage with your auto shot, dealing 80% nature damage.'),
          n('hun-mm-17', 9, 3, 'Silencing Shot', 1, 34490, 'A shot that deals 50% weapon damage and Silences the target for 3 sec.', { prereqId: 'hun-mm-15', isAbility: true, castInfo: 'Instant · 20 sec cooldown' }),
          n('hun-mm-18', 10, 2, 'Marked for Death', 5, 53241, 'Increases your damage done by your shots and the damage done by your pet\'s special abilities by {1/2/3/4/5}% on marked targets, and increases the critical strike damage bonus of your Aimed Shot, Steady Shot, Kill Shot and Chimera Shot by {2/4/6/8/10}%.'),
          n('hun-mm-19', 11, 2, 'Chimera Shot', 1, 53209, 'You deal 125% weapon damage, refreshing the current Sting on your target and triggering an additional effect (Serpent Sting deals 40% of its total damage instantly).', { isAbility: true, castInfo: 'Instant · 10 sec cooldown' })
        ]
      },
      {
        name: 'Survival',
        role: 'Ranged DPS',
        backgroundTone: 'emerald',
        nodes: [
          n('hun-s-1', 1, 1, 'Improved Tracking', 5, 52783, 'While tracking Beasts, Demons, Dragonkin, Elementals, Giants, Humanoids and Undead, all ranged damage done to those types is increased by {1/2/3/4/5}%.'),
          n('hun-s-2', 1, 2, 'Hawk Eye', 3, 19498, 'Increases the range of your ranged weapons by {2/4/6} yards.'),
          n('hun-s-3', 2, 3, 'Trap Mastery', 3, 19376, 'Increases the duration of Frost and Freezing Trap effects by {10/20/30}%, increases the periodic damage of Immolation and Explosive Trap effects by {10/20/30}%, and increases the number of snakes summoned by Snake Trap by {2/4/6}.'),
          n('hun-s-4', 3, 1, 'Survivalist', 5, 19255, 'Increases your Stamina by {2/4/6/8/10}%.'),
          n('hun-s-5', 4, 2, 'Lock and Load', 3, 56342, 'You have a {33/66/100}% chance when you trap a target with Freezing Trap, Freezing Arrow or Frost Trap and a {2/4/6}% chance when you deal periodic damage with your Immolation Trap, Explosive Trap or Black Arrow to cause your next 2 Arcane Shot or Explosive Shot spells to trigger no cooldown and cost no mana.'),
          n('hun-s-6', 5, 2, 'Killer Instinct', 3, 19370, 'Increases your critical strike chance with all attacks by {1/2/3}%.'),
          n('hun-s-7', 6, 3, 'Lightning Reflexes', 5, 19168, 'Increases your Agility by {3/6/9/12/15}%.'),
          n('hun-s-8', 7, 2, 'Wyvern Sting', 1, 19386, 'A stinging shot that puts the target to sleep for 30 sec. Any damage will cancel the effect. When the target wakes up, the Sting causes Nature damage over 6 sec.', { prereqId: 'hun-s-6', isAbility: true, castInfo: 'Instant · 1 min cooldown' }),
          n('hun-s-9', 7, 3, 'Expose Weakness', 3, 34500, 'Your ranged criticals have a {33/66/100}% chance to grant you Expose Weakness, increasing your attack power by 25% of your Agility for 7 sec.', { prereqId: 'hun-s-7' }),
          n('hun-s-10', 8, 2, 'Master Tactician', 5, 34506, 'Your successful ranged attacks have a 10% chance to increase your critical strike chance with all attacks by {2/4/6/8/10}% for 8 sec.'),
          n('hun-s-11', 9, 1, 'Hunting Party', 3, 53290, 'Increases your total Agility by an additional {1/2/3}%, and your Arcane Shot, Explosive Shot and Steady Shot critical strikes have a {33/66/100}% chance to grant Replenishment.'),
          n('hun-s-12', 9, 2, 'Black Arrow', 1, 3674, 'Fires a Black Arrow at the target, increasing all damage done by you to the target by 6% and dealing Shadow damage over 15 sec.', { isAbility: true, castInfo: 'Instant · 30 sec cooldown' }),
          n('hun-s-13', 10, 2, 'Sniper Training', 3, 53302, 'Increases the critical strike chance of your Kill Shot ability by {5/10/15}%, and while standing still for 6 sec, you gain Sniper Training increasing the damage done by your Steady Shot, Aimed Shot, Black Arrow and Explosive Shot by {2/4/6}%.'),
          n('hun-s-14', 11, 2, 'Explosive Shot', 1, 53301, 'You fire an explosive charge into the enemy target, dealing Fire damage. The charge will blast the target every second for an additional 2 sec.', { prereqId: 'hun-s-12', isAbility: true, castInfo: 'Instant · 6 sec cooldown' })
        ]
      }
    ]
  },

  Shaman: {
    className: 'Shaman',
    classColor: 'text-blue-400',
    badgeBg: 'border-blue-500/40 bg-blue-500/10',
    resourceType: 'Mana',
    majorGlyphPool: [
      'Glyph of Lava (+10% Spell Power to Lava Burst)',
      'Glyph of Lightning Bolt (+4% Lightning Bolt Damage)',
      'Glyph of Totem of Wrath (+30% Bonus Spell Power Active)',
      'Glyph of Stormstrike (+8% Nature Damage Bonus)',
      'Glyph of Feral Spirit (+30% AP to Spirit Wolves)',
      'Glyph of Chain Heal (+1 Additional Target)'
    ],
    minorGlyphPool: [
      'Glyph of Water Shield (+1 Orb Charge)',
      'Glyph of Renewed Life (No Ankh Required for Reincarnation)',
      'Glyph of Ghost Wolf (+10% Health Regen)',
      'Glyph of Water Walking (No Fish Oil Reagent)'
    ],
    presets: [
      {
        id: 'sha-ele',
        label: 'Elemental Lava Burst & Thunderstorm (57 / 14 / 0)',
        distribution: [57, 14, 0],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Glyph of Lava (+10% Spell Power to Lava Burst)',
          'Glyph of Lightning Bolt (+4% Lightning Bolt Damage)',
          'Glyph of Totem of Wrath (+30% Bonus Spell Power Active)'
        ],
        minorGlyphs: [
          'Glyph of Renewed Life (No Ankh Required for Reincarnation)',
          'Glyph of Water Shield (+1 Orb Charge)',
          'Glyph of Water Walking (No Fish Oil Reagent)'
        ]
      },
      {
        id: 'sha-enh',
        label: 'Enhancement Maelstrom & Spirit Wolves (16 / 55 / 0)',
        distribution: [16, 55, 0],
        role: 'Melee DPS',
        majorGlyphs: [
          'Glyph of Stormstrike (+8% Nature Damage Bonus)',
          'Glyph of Feral Spirit (+30% AP to Spirit Wolves)',
          'Glyph of Lightning Bolt (+4% Lightning Bolt Damage)'
        ],
        minorGlyphs: [
          'Glyph of Renewed Life (No Ankh Required for Reincarnation)',
          'Glyph of Ghost Wolf (+10% Health Regen)',
          'Glyph of Water Walking (No Fish Oil Reagent)'
        ]
      },
      {
        id: 'sha-resto',
        label: 'Restoration Chain Heal & Riptide (0 / 16 / 55)',
        distribution: [0, 16, 55],
        role: 'Healer',
        majorGlyphs: [
          'Glyph of Chain Heal (+1 Additional Target)',
          'Glyph of Water Shield (+1 Orb Charge)',
          'Glyph of Renewed Life (No Ankh Required for Reincarnation)'
        ],
        minorGlyphs: [
          'Glyph of Water Shield (+1 Orb Charge)',
          'Glyph of Renewed Life (No Ankh Required for Reincarnation)',
          'Glyph of Water Walking (No Fish Oil Reagent)'
        ]
      }
    ],
    trees: [
      {
        name: 'Elemental',
        role: 'Ranged DPS',
        backgroundTone: 'cyan',
        nodes: [
          n('sha-el-1', 1, 2, 'Convection', 5, 16039, 'Reduces the mana cost of your Shock, Lightning Bolt, Chain Lightning, Lava Burst, and Wind Shear spells by {2/4/6/8/10}%.'),
          n('sha-el-2', 1, 3, 'Concussion', 5, 16035, 'Increases the damage done by your Lightning Bolt, Chain Lightning, Thunderstorm, Lava Burst and Shock spells by {1/2/3/4/5}%.'),
          n('sha-el-3', 2, 1, 'Call of Flame', 3, 16038, 'Increases the damage done by your Fire Totems and Fire Nova by {5/10/15}%, and damage done by your Lava Burst spell by {2/4/6}%.'),
          n('sha-el-4', 3, 1, 'Elemental Focus', 1, 16164, 'After landing a non-periodic critical strike with a Fire, Frost, or Nature damage spell, you enter a Clearcasting state, reducing the mana cost of your next 2 damage or healing spells by 40%.'),
          n('sha-el-5', 3, 2, 'Reverberation', 5, 16040, 'Reduces the cooldown of your Shock spells and Wind Shear by {0.2/0.4/0.6/0.8/1.0} sec.'),
          n('sha-el-6', 3, 3, 'Call of Thunder', 1, 16041, 'Increases the critical strike chance of your Lightning Bolt, Chain Lightning and Thunderstorm spells by an additional 5%.'),
          n('sha-el-7', 5, 2, 'Elemental Fury', 5, 16089, 'Increases the critical strike damage bonus of your Searing and Magma Totems and your Fire, Frost, and Nature spells by {20/40/60/80/100}%.'),
          n('sha-el-8', 6, 3, 'Lightning Mastery', 5, 16578, 'Reduces the cast time of your Lightning Bolt, Chain Lightning, and Lava Burst spells by {0.1/0.2/0.3/0.4/0.5} sec.', { prereqId: 'sha-el-6' }),
          n('sha-el-9', 7, 2, 'Elemental Mastery', 1, 16166, 'When activated, your next Lightning Bolt, Chain Lightning or Lava Burst spell becomes an instant cast spell. In addition, you gain 15% spell haste for 15 sec.', { prereqId: 'sha-el-7', isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('sha-el-10', 8, 2, 'Elemental Oath', 2, 51466, 'While Clearcasting from Elemental Focus is active, you deal {5/10}% more spell damage. In addition, party and raid members within 100 yards receive a {3/5}% bonus to their spell critical strike chance.', { prereqId: 'sha-el-4' }),
          n('sha-el-11', 8, 3, 'Lightning Overload', 3, 30675, 'Gives your Lightning Bolt and Chain Lightning spells a {11/22/33}% chance to cast a second, similar spell on the same target at no additional cost that causes half damage and no threat.'),
          n('sha-el-12', 9, 2, 'Totem of Wrath', 1, 30706, 'Summons a Totem of Wrath with 5 health at the feet of the caster. The totem increases spell power by 280 for all party and raid members, and increases the critical strike chance of all attacks by 3% against all enemies within 40 yards.', { isAbility: true, castInfo: 'Instant' }),
          n('sha-el-13', 9, 3, 'Lava Flows', 3, 51480, 'Increases the critical strike damage bonus of your Lava Burst spell by an additional {6/12/24}%, and when your Flame Shock is dispelled your spell casting speed is increased by {10/20/30}% for 6 sec.'),
          n('sha-el-14', 10, 2, 'Shamanism', 5, 62097, 'Your Lightning Bolt and Chain Lightning spells gain an additional {4/8/12/16/20}% and your Lava Burst gains an additional {5/10/15/20/25}% of your bonus damaging effects.'),
          n('sha-el-15', 11, 2, 'Thunderstorm', 1, 51490, 'You call down a bolt of lightning, energizing you and damaging nearby enemies within 10 yards. Restores 8% mana to you and deals Nature damage to all nearby enemies, knocking them back 20 yards.', { isAbility: true, castInfo: 'Instant · 45 sec cooldown' })
        ]
      },
      {
        name: 'Enhancement',
        role: 'Melee DPS',
        backgroundTone: 'amber',
        nodes: [
          n('sha-en-1', 1, 1, 'Enhancing Totems', 3, 52456, 'Increases the effect of your Strength of Earth and Flametongue Totems by {5/10/15}%.'),
          n('sha-en-2', 1, 3, 'Ancestral Knowledge', 5, 17485, 'Increases your Intellect by {2/4/6/8/10}%.'),
          n('sha-en-3', 2, 1, 'Thundering Strikes', 5, 16255, 'Improves your chance to get a critical strike with all spells and attacks by {1/2/3/4/5}%.'),
          n('sha-en-4', 3, 1, 'Elemental Weapons', 3, 16266, 'Increases the damage caused by your Windfury Weapon effect by {13/27/40}% and increases the spell damage on your Flametongue Weapon by {10/20/30}%.'),
          n('sha-en-5', 3, 3, 'Shamanistic Focus', 1, 43338, 'Reduces the mana cost of your Shock spells by 45%.'),
          n('sha-en-6', 4, 2, 'Flurry', 5, 16256, 'Increases your attack speed by {6/12/18/24/30}% for your next 3 swings after dealing a critical strike.', { prereqId: 'sha-en-3' }),
          n('sha-en-7', 5, 2, 'Spirit Weapons', 1, 16268, 'Gives a chance to parry enemy melee attacks and reduces all threat generated by 30%.'),
          n('sha-en-8', 5, 3, 'Mental Dexterity', 3, 51883, 'Increases your Attack Power by {33/66/100}% of your Intellect.'),
          n('sha-en-9', 6, 1, 'Unleashed Rage', 3, 30802, 'Causes your critical hits with melee attacks to increase all party and raid members\' attack power by {4/7/10}% within 100 yards.'),
          n('sha-en-10', 6, 3, 'Weapon Mastery', 3, 29082, 'Increases the damage you deal with all weapons by {4/7/10}%.'),
          n('sha-en-11', 7, 1, 'Dual Wield Specialization', 3, 30816, 'Increases your chance to hit while dual wielding by an additional {2/4/6}%.'),
          n('sha-en-12', 7, 2, 'Stormstrike', 1, 17364, 'Instantly attack with both weapons. In addition, the next 4 sources of Nature damage dealt to the target from the Shaman are increased by 20%.', { prereqId: 'sha-en-7', isAbility: true, castInfo: 'Instant · 8 sec cooldown' }),
          n('sha-en-13', 8, 2, 'Lava Lash', 1, 60103, 'You charge your off-hand weapon with lava, instantly dealing 100% off-hand Weapon damage. Damage is increased by 25% if your off-hand weapon is enchanted with Flametongue.', { isAbility: true, castInfo: 'Instant · 6 sec cooldown' }),
          n('sha-en-14', 9, 2, 'Shamanistic Rage', 1, 30823, 'Reduces all damage taken by 30% and gives your successful melee attacks a chance to regenerate mana equal to 15% of your attack power. Lasts 15 sec.', { isAbility: true, castInfo: 'Instant · 1 min cooldown' }),
          n('sha-en-15', 10, 2, 'Maelstrom Weapon', 5, 51528, 'When you deal damage with a melee weapon, you have a chance to reduce the cast time of your next Lightning Bolt, Chain Lightning, Lava Burst, Lesser Healing Wave, Chain Heal or Healing Wave spell by 20%. Stacks up to 5 times.'),
          n('sha-en-16', 11, 2, 'Feral Spirit', 1, 51533, 'Summons two Spirit Wolves under the command of the Shaman, lasting 45 sec.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' })
        ]
      },
      {
        name: 'Restoration',
        role: 'Healer',
        backgroundTone: 'emerald',
        nodes: [
          n('sha-r-1', 1, 2, 'Improved Healing Wave', 5, 16182, 'Reduces the casting time of your Healing Wave spell by {0.1/0.2/0.3/0.4/0.5} sec.'),
          n('sha-r-2', 1, 3, 'Totemic Focus', 5, 16173, 'Reduces the Mana cost of your Totems by {5/10/15/20/25}% and increases the duration of your Totems by {4/8/12/16/20}%.'),
          n('sha-r-3', 2, 2, 'Healing Grace', 3, 29187, 'Reduces the threat generated by your healing spells by {5/10/15}% and reduces the chance your helpful spells and damage over time effects will be dispelled by {10/20/30}%.'),
          n('sha-r-4', 2, 3, 'Restorative Totems', 5, 16187, 'Increases the effect of your Mana Spring Totem by {4/8/12/16/20}%, and increases the amount healed by your Healing Stream Totem by {15/30/45/60/75}%.'),
          n('sha-r-5', 3, 1, 'Tidal Focus', 5, 16179, 'Reduces the Mana cost of your healing spells by {1/2/3/4/5}%.'),
          n('sha-r-6', 3, 4, 'Tidal Force', 1, 55198, 'Increases the critical effect chance of your Healing Wave, Lesser Healing Wave and Chain Heal by 60%. Each critical heal reduces the chance by 20%. Lasts 20 sec.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' }),
          n('sha-r-7', 4, 2, 'Ancestral Healing', 3, 16176, 'Reduces your target\'s physical damage taken by {3/7/10}% for 15 sec after getting a critical effect from one of your healing spells.'),
          n('sha-r-8', 5, 1, 'Nature\'s Swiftness', 1, 16188, 'When activated, your next Nature spell with a base casting time less than 10 sec becomes an instant cast spell.', { isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('sha-r-9', 5, 3, 'Tidal Mastery', 5, 16194, 'Increases the critical effect chance of your healing and lightning spells by {1/2/3/4/5}%.'),
          n('sha-r-10', 6, 1, 'Cleanse Spirit', 1, 51886, 'Cleanse the spirit of a friendly target, removing 1 poison effect, 1 disease effect, and 1 curse effect.', { isAbility: true, castInfo: 'Instant' }),
          n('sha-r-11', 7, 2, 'Mana Tide Totem', 1, 16190, 'Summons a Mana Tide Totem with 10% of the caster\'s health at the feet of the caster for 12 sec that restores 6% of total mana every 3 seconds to group members within 30 yards.', { prereqId: 'sha-r-4', isAbility: true, castInfo: 'Instant · 5 min cooldown' }),
          n('sha-r-12', 7, 3, 'Earth Shield', 1, 974, 'Protects the target with an earthen shield, reducing casting or channeling time lost when damaged by 30% and causing attacks to heal the shielded target.', { isAbility: true, castInfo: 'Instant' }),
          n('sha-r-13', 8, 2, 'Blessing of the Eternals', 2, 51554, 'Increases the critical effect chance of your spells by {2/4}%, and increases the chance to apply the Earthliving heal over time effect on the target by {40/80}% when they are at or under 35% total health.'),
          n('sha-r-14', 9, 2, 'Ancestral Awakening', 3, 51556, 'When you critically heal with your Healing Wave, Lesser Healing Wave, or Riptide you summon an Ancestral spirit to aid you, instantly healing the lowest percentage health friendly party or raid target within 40 yards for {10/20/30}% of the amount healed.'),
          n('sha-r-15', 10, 2, 'Tidal Waves', 5, 51562, 'When you cast Chain Heal or Riptide, you have a {20/40/60/80/100}% chance to lower the cast time of your Healing Wave spell by 30% and increase the critical effect chance of your Lesser Healing Wave spell by 25%.'),
          n('sha-r-16', 11, 2, 'Riptide', 1, 61295, 'Heals a friendly target instantly and for additional Nature healing over 15 sec. Your next Chain Heal cast on that primary target within 15 sec will consume the healing over time effect and increase the amount of the Chain Heal by 25%.', { isAbility: true, castInfo: 'Instant · 6 sec cooldown' })
        ]
      }
    ]
  }
};

export const WOTLK_TALENT_DEFINITIONS_PART_C: Record<string, WotlkClassTalentDefinition> = {
  'Demon Hunter': {
    className: 'Demon Hunter',
    classColor: 'text-fuchsia-400',
    badgeBg: 'border-fuchsia-500/40 bg-fuchsia-500/10',
    resourceType: 'Fury',
    majorGlyphPool: [
      'Hero Node: Student of Suffering (+18% Mastery & Sigil of Flame Empower)',
      'Hero Node: Aldrachi Design (+20% Reaver\'s Glaive Cleave)',
      'Hero Node: Demonsurge (Metamorphosis Unleashes Fel Explosion)',
      'Glyph of Eye Beam (-5 sec Cooldown on Blade Dance)',
      'Glyph of Immolation Aura (+15% Critical Strike Damage)'
    ],
    minorGlyphPool: [
      'Glyph of Tattered Wings (Crimson Glide Visual)',
      'Glyph of Fel Touched Souls (Fel Green Soul Fragments)',
      'Glyph of Spectral Sight (+15% Movement Speed Active)'
    ],
    presets: [
      {
        id: 'dh-havoc',
        label: 'Havoc Fel-Scarred Mythic+ & Raid BiS (56 / 0 / 15)',
        distribution: [56, 0, 15],
        role: 'Melee DPS',
        majorGlyphs: [
          'Hero Node: Demonsurge (Metamorphosis Unleashes Fel Explosion)',
          'Glyph of Eye Beam (-5 sec Cooldown on Blade Dance)',
          'Glyph of Immolation Aura (+15% Critical Strike Damage)'
        ],
        minorGlyphs: [
          'Glyph of Tattered Wings (Crimson Glide Visual)',
          'Glyph of Fel Touched Souls (Fel Green Soul Fragments)',
          'Glyph of Spectral Sight (+15% Movement Speed Active)'
        ]
      },
      {
        id: 'dh-veng',
        label: 'Vengeance Aldrachi Reaver Tank (14 / 57 / 0)',
        distribution: [14, 57, 0],
        role: 'Tank',
        majorGlyphs: [
          'Hero Node: Aldrachi Design (+20% Reaver\'s Glaive Cleave)',
          'Hero Node: Student of Suffering (+18% Mastery & Sigil of Flame Empower)',
          'Glyph of Immolation Aura (+15% Critical Strike Damage)'
        ],
        minorGlyphs: [
          'Glyph of Fel Touched Souls (Fel Green Soul Fragments)',
          'Glyph of Tattered Wings (Crimson Glide Visual)',
          'Glyph of Spectral Sight (+15% Movement Speed Active)'
        ]
      }
    ],
    trees: [
      {
        name: 'Havoc',
        role: 'Melee DPS',
        backgroundTone: 'purple',
        nodes: [
          n('dh-h-1', 1, 2, 'Blind Fury', 5, 203550, 'Eye Beam generates {8/16/24/32/40} Fury every sec and its duration is increased by {10/20/30/40/50}%.'),
          n('dh-h-2', 1, 3, 'Demon Blades', 5, 203555, 'Your auto attacks have a {15/30/45/60/75}% chance to deal additional Shadow伤害 and generate Fury.'),
          n('dh-h-3', 2, 2, 'Immolation Aura', 3, 258920, 'Engulfs you in flames, instantly causing Fire damage to enemies within 8 yards and radiating Fire damage every sec. Increases Fury generation by {10/20/30}%.'),
          n('dh-h-4', 3, 2, 'First Blood', 3, 206416, 'Blade Dance deals {45/90/135}% increased damage to the first target struck.'),
          n('dh-h-5', 4, 3, 'Trail of Ruin', 5, 258881, 'The final slash of Blade Dance inflicts an additional {20/40/60/80/100}% Chaos damage over 4 sec.'),
          n('dh-h-6', 5, 2, 'Eye Beam', 1, 198013, 'Blasts all enemies in front of you, dealing guaranteed critical Chaos damage over 2 sec.', { isAbility: true, castInfo: '30 Fury · Channeled (2 sec) · 40 sec cooldown' }),
          n('dh-h-7', 6, 2, 'Unbound Chaos', 5, 347461, 'Activating Immolation Aura increases the damage of your next Fel Rush by {50/100/150/200/250}%.'),
          n('dh-h-8', 7, 2, 'Essence Break', 1, 258860, 'Slash all enemies in front of you for Chaos damage, and increase the damage your Chaos Strike and Blade Dance deal to them by 80% for 4 sec.', { prereqId: 'dh-h-6', isAbility: true, castInfo: 'Instant · 40 sec cooldown' }),
          n('dh-h-9', 9, 2, 'Inertia', 5, 427640, 'When Empowered by Unbound Chaos, Vengeful Retreat or Fel Rush increases all damage done by {4/8/12/16/20}% for 5 sec.'),
          n('dh-h-10', 10, 2, 'Shattered Destiny', 5, 388116, 'Demonic duration is extended by {0.1/0.2/0.3/0.4/0.5} sec for every 12 Fury spent.'),
          n('dh-h-11', 11, 2, 'The Hunt', 1, 370965, 'Charge to your target, striking them for massive Chaos damage, rooting them in place and inflicting high Chaos DoT to up to 5 enemies in your path.', { isAbility: true, castInfo: '1 sec cast · 1.5 min cooldown' })
        ]
      },
      {
        name: 'Vengeance',
        role: 'Tank',
        backgroundTone: 'crimson',
        nodes: [
          n('dh-v-1', 1, 2, 'Agonizing Flames', 5, 207548, 'Immolation Aura increases your movement speed by {4/8/12/16/20}% and its duration by {10/20/30/40/50}%.'),
          n('dh-v-2', 2, 2, 'Feast of Souls', 5, 207697, 'Soul Cleave heals you for an additional {15/30/45/60/75}% over 6 sec.'),
          n('dh-v-3', 3, 2, 'Fallout', 3, 227174, 'Immolation Aura\'s initial burst has a {25/50/75}% chance to shatter Lesser Soul Fragments from enemies.'),
          n('dh-v-4', 5, 2, 'Fiery Brand', 1, 204021, 'Brand an enemy with a demonic symbol, instantly dealing Fire damage and reducing the damage they deal to you by 40% for 8 sec.', { isAbility: true, castInfo: 'Instant · 1 min cooldown' }),
          n('dh-v-5', 7, 2, 'Spirit Bomb', 1, 247454, 'Consume up to 5 available Soul Fragments then explode, afflicting nearby enemies with Frailty for 6 sec and damaging them for Fire damage per fragment.', { prereqId: 'dh-v-4', isAbility: true, castInfo: '40 Fury · Instant' }),
          n('dh-v-6', 9, 2, 'Down in Flames', 5, 389718, 'Fiery Brand spreads to nearby enemies every 2 sec and deals {10/20/30/40/50}% increased periodic Fire damage.'),
          n('dh-v-7', 10, 2, 'Last Resort', 5, 209258, 'Sustaining fatal damage instead transforms you to Metamorphosis Form and restores {10/20/30/40/50}% health.'),
          n('dh-v-8', 11, 2, 'Fel Devastation', 1, 212084, 'Unleash the fel within you, damaging enemies directly in front of you for Fire damage over 2 sec and healing you significantly.', { isAbility: true, castInfo: '50 Fury · Channeled (2 sec) · 40 sec cooldown' })
        ]
      },
      {
        name: 'Fel-Scarred / Aldrachi',
        role: 'Melee DPS',
        backgroundTone: 'emerald',
        nodes: [
          n('dh-f-1', 1, 2, 'Art of the Glaive', 5, 442290, 'Consuming Soul Fragments grants {1/2/3/4/5} stacks of Glaive Mastery, empowering your next Throw Glaive into Reaver\'s Glaive.'),
          n('dh-f-2', 3, 2, 'Demonsurge', 5, 452402, 'Entering Metamorphosis empowers your core strikes to unleash a Fel explosion dealing {20/40/60/80/100}% bonus Chaos damage.'),
          n('dh-f-3', 7, 2, 'Reaver\'s Mark', 5, 442624, 'Fury of the Aldrachi causes target to take {3/6/9/12/15}% increased damage from all your attacks.'),
          n('dh-f-4', 11, 2, 'Monster Rising', 1, 452416, 'Mastery is increased by 15% while Metamorphosis is active and cooldowns recharge 25% faster.')
        ]
      }
    ]
  },

  Evoker: {
    className: 'Evoker',
    classColor: 'text-teal-400',
    badgeBg: 'border-teal-500/40 bg-teal-500/10',
    resourceType: 'Essence',
    majorGlyphPool: [
      'Hero Node: Mass Disintegrate (Strikes up to 3 Targets after Empower)',
      'Hero Node: Chronowarden (Warp Speed & Temporal Burst)',
      'Hero Node: Flameshaper (Engulf Detonates Periodic Fire)',
      'Glyph of Eternity Surge (+1 Empower Rank)',
      'Glyph of Dream Breath (+20% Instant Healing)'
    ],
    minorGlyphPool: [
      'Glyph of Soar (-30% Cooldown on Skyriding)',
      'Glyph of Visage (Auto-Visage Out of Combat)',
      'Glyph of Emerald Blossom (+2 yd Radius)'
    ],
    presets: [
      {
        id: 'evo-dev',
        label: 'Devastation Scalecommander Mythic BiS (57 / 0 / 14)',
        distribution: [57, 0, 14],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Hero Node: Mass Disintegrate (Strikes up to 3 Targets after Empower)',
          'Glyph of Eternity Surge (+1 Empower Rank)',
          'Hero Node: Flameshaper (Engulf Detonates Periodic Fire)'
        ],
        minorGlyphs: [
          'Glyph of Soar (-30% Cooldown on Skyriding)',
          'Glyph of Visage (Auto-Visage Out of Combat)',
          'Glyph of Emerald Blossom (+2 yd Radius)'
        ]
      },
      {
        id: 'evo-aug',
        label: 'Augmentation Ebon Might Raid Support (0 / 14 / 57)',
        distribution: [0, 14, 57],
        role: 'Ranged DPS',
        majorGlyphs: [
          'Hero Node: Chronowarden (Warp Speed & Temporal Burst)',
          'Glyph of Eternity Surge (+1 Empower Rank)',
          'Hero Node: Mass Disintegrate (Strikes up to 3 Targets after Empower)'
        ],
        minorGlyphs: [
          'Glyph of Soar (-30% Cooldown on Skyriding)',
          'Glyph of Visage (Auto-Visage Out of Combat)',
          'Glyph of Emerald Blossom (+2 yd Radius)'
        ]
      }
    ],
    trees: [
      {
        name: 'Devastation',
        role: 'Ranged DPS',
        backgroundTone: 'crimson',
        nodes: [
          n('evo-d-1', 1, 2, 'Ruby Essence Burst', 5, 375722, 'Living Flame has a {6/12/18/24/30}% chance to make your next Essence ability free of cost.'),
          n('evo-d-2', 2, 2, 'Obsidian Shards', 5, 375400, 'Increases Spell Critical Strike Damage bonus by {4/8/12/16/20}%.'),
          n('evo-d-3', 4, 2, 'Pyre Mastery', 5, 357211, 'Pyre deals {6/12/18/24/30}% increased Fire damage to all targets within 8 yards.'),
          n('evo-d-4', 5, 2, 'Eternity Surge', 1, 359073, 'Charge up and release a salvo of pure Spellfrost energy, damaging up to 4 enemies based on Empower level.', { isAbility: true, castInfo: '2.5 sec Empower · 30 sec cooldown' }),
          n('evo-d-5', 7, 2, 'Dragonrage', 1, 375087, 'Allows you to unleash Pyre at 3 nearby enemies and grants maximum Mastery: Giantkiller for 18 sec.', { prereqId: 'evo-d-4', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('evo-d-6', 9, 2, 'Shattering Star', 5, 370452, 'Exhale a bolt of concentrated power that cracks the target\'s defenses, increasing damage they take from you by {4/8/12/16/20}%.'),
          n('evo-d-7', 10, 2, 'Iridescence', 5, 370867, 'Casting an empower spell increases the damage of your next 2 spells of the same dragonflight color by {5/10/15/20/25}%.'),
          n('evo-d-8', 11, 2, 'Mass Disintegrate', 1, 436308, 'Empower spells cause your next Disintegrate to strike up to 3 targets for 100% Spellfrost damage.')
        ]
      },
      {
        name: 'Preservation',
        role: 'Healer',
        backgroundTone: 'emerald',
        nodes: [
          n('evo-p-1', 1, 2, 'Echo', 5, 364343, 'Wrap an ally with temporal energy, replicating {20/40/60/80/105}% of your next non-Echo healing spell onto them.'),
          n('evo-p-2', 3, 2, 'Time Dilation', 5, 357170, 'Stretch time around an ally for 8 sec, causing {10/20/30/40/50}% of damage they would take to instead be dealt over 8 sec.'),
          n('evo-p-3', 5, 2, 'Dream Breath', 1, 355936, 'Inhale, gathering the power of the Dream. Release to exhale, healing 5 injured allies in a 30 yd cone.', { isAbility: true, castInfo: '2.5 sec Empower · 30 sec cooldown' }),
          n('evo-p-4', 8, 2, 'Rewind', 5, 363534, 'Rewind {10/20/30/40/50}% of all damage taken by allies within 40 yds in the last 5 seconds.'),
          n('evo-p-5', 11, 2, 'Stasis', 1, 370537, 'Causes your next 3 helpful spells to be duplicated and stored in a time lock, releasing them simultaneously on activation.', { isAbility: true, castInfo: 'Instant · 1.5 min cooldown' })
        ]
      },
      {
        name: 'Augmentation',
        role: 'Ranged DPS',
        backgroundTone: 'amber',
        nodes: [
          n('evo-a-1', 1, 2, 'Ebon Might', 5, 395152, 'Increases the primary stat of your 4 nearest allies by {2/4/6/8/10}% of your own and causes you to deal {4/8/12/16/20}% more damage.'),
          n('evo-a-2', 3, 2, 'Prescience', 5, 409311, 'Grants a target {1/2/3/4/5}% Critical Strike chance for 18 sec and prioritizes them for Ebon Might.'),
          n('evo-a-3', 5, 2, 'Upheaval', 1, 396286, 'Gather earthen power beneath your enemy\'s feet and launch them upward, dealing Volcanic damage and extending Ebon Might by 2 sec.', { isAbility: true, castInfo: '2.5 sec Empower · 40 sec cooldown' }),
          n('evo-a-4', 7, 2, 'Breath of Eons', 1, 403631, 'Fly to the target location, exposing Temporal Wounds on enemies in your path that accumulate 15% of all damage dealt by your Ebon Might allies.', { prereqId: 'evo-a-3', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('evo-a-5', 9, 2, 'Fate Mirror', 5, 404977, 'Your damaging spells have a {3/6/9/12/15}% chance to trigger an echo of Bronze damage.'),
          n('evo-a-6', 10, 2, 'Shifting Sands', 5, 413984, 'Empower spells grant your 2 nearest allies Versatility equal to {20/40/60/80/100}% of your Mastery.'),
          n('evo-a-7', 11, 2, 'Time Skip', 1, 404977, 'Warp time for everyone within 40 yds, accelerating all active cooldowns by 12 sec.', { isAbility: true, castInfo: 'Channeled (2 sec) · 2.5 min cooldown' })
        ]
      }
    ]
  },

  Monk: {
    className: 'Monk',
    classColor: 'text-emerald-300',
    badgeBg: 'border-emerald-400/40 bg-emerald-400/10',
    resourceType: 'Energy',
    majorGlyphPool: [
      'Hero Node: Conduit of the Celestials (Heart of the Jade Serpent)',
      'Hero Node: Shado-Pan (Flurry Strikes & Wisdom of the Wall)',
      'Hero Node: Master of Harmony (Aspect of Harmony Vitality Pool)',
      'Glyph of Rising Sun Kick (+15% Critical Damage)',
      'Glyph of Fists of Fury (+20% Primary Target Damage)'
    ],
    minorGlyphPool: [
      'Glyph of Zen Flight (Instant Cloud Mount)',
      'Glyph of Crackling Tiger Lightning (White Tiger Visual)',
      'Glyph of Roll (+10% Movement Speed after Roll)'
    ],
    presets: [
      {
        id: 'mnk-ww',
        label: 'Windwalker Shado-Pan Mythic BiS (0 / 14 / 57)',
        distribution: [0, 14, 57],
        role: 'Melee DPS',
        majorGlyphs: [
          'Hero Node: Shado-Pan (Flurry Strikes & Wisdom of the Wall)',
          'Glyph of Rising Sun Kick (+15% Critical Damage)',
          'Glyph of Fists of Fury (+20% Primary Target Damage)'
        ],
        minorGlyphs: [
          'Glyph of Zen Flight (Instant Cloud Mount)',
          'Glyph of Crackling Tiger Lightning (White Tiger Visual)',
          'Glyph of Roll (+10% Movement Speed after Roll)'
        ]
      },
      {
        id: 'mnk-brew',
        label: 'Brewmaster Master of Harmony Tank (57 / 14 / 0)',
        distribution: [57, 14, 0],
        role: 'Tank',
        majorGlyphs: [
          'Hero Node: Master of Harmony (Aspect of Harmony Vitality Pool)',
          'Hero Node: Shado-Pan (Flurry Strikes & Wisdom of the Wall)',
          'Glyph of Rising Sun Kick (+15% Critical Damage)'
        ],
        minorGlyphs: [
          'Glyph of Roll (+10% Movement Speed after Roll)',
          'Glyph of Zen Flight (Instant Cloud Mount)',
          'Glyph of Crackling Tiger Lightning (White Tiger Visual)'
        ]
      }
    ],
    trees: [
      {
        name: 'Brewmaster',
        role: 'Tank',
        backgroundTone: 'amber',
        nodes: [
          n('mnk-b-1', 1, 2, 'Keg Smash', 5, 121253, 'Smash a keg of brew on the target, dealing Physical damage to all enemies within 8 yds and reducing their movement speed by {10/20/30/40/50}%.'),
          n('mnk-b-2', 3, 2, 'Shuffle', 5, 322120, 'Increases the effectiveness of your Stagger by {20/40/60/80/100}% when using Blackout Kick or Keg Smash.'),
          n('mnk-b-3', 5, 2, 'Celestial Brew', 1, 322507, 'A swig of strong concoction that coalesces purified chi into a celestial guard absorbing massive damage.', { isAbility: true, castInfo: 'Instant · 45 sec cooldown' }),
          n('mnk-b-4', 7, 2, 'Weapons of Order', 1, 387184, 'For the next 30 sec, your Mastery is increased by 15% and Keg Smash cooldown is reset and increases damage Enemies take from you by 8%.', { prereqId: 'mnk-b-3', isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('mnk-b-5', 9, 2, 'Charred Passions', 5, 386965, 'Your Breath of Fire ignites your right leg in flame, causing your Blackout Kick and Spinning Crane Kick to deal {20/40/60/80/100}% additional Fire damage.'),
          n('mnk-b-6', 10, 2, 'Blackout Combo', 5, 196736, 'Blackout Kick empowers your next ability by {6/12/18/24/30}%.'),
          n('mnk-b-7', 11, 2, 'Invoke Niuzao, the Black Ox', 1, 132578, 'Summons an effigy of Niuzao, the Black Ox for 25 sec that attacks your primary target and Staggers 25% of your delayed Stagger damage.', { isAbility: true, castInfo: 'Instant · 3 min cooldown' })
        ]
      },
      {
        name: 'Mistweaver',
        role: 'Healer',
        backgroundTone: 'emerald',
        nodes: [
          n('mnk-m-1', 1, 2, 'Renewing Mist', 5, 115151, 'Surrounds the target with healing mists, restoring health over 20 sec and jumping to injured allies for {5/10/15/20/25}% bonus healing.'),
          n('mnk-m-2', 3, 2, 'Ancient Teachings', 5, 388023, 'After casting Jadefire Stomp, your Tiger Palm, Blackout Kick, and Rising Sun Kick heal up to 5 injured allies for {30/60/90/120/150}% of the damage done.'),
          n('mnk-m-3', 7, 2, 'Invoke Yu\'lon, the Jade Serpent', 1, 322118, 'Summons an effigy of Yu\'lon, the Jade Serpent for 25 sec who heals injured allies with Soothing Breath.', { isAbility: true, castInfo: 'Instant · 2 min cooldown' }),
          n('mnk-m-4', 11, 2, 'Sheilun\'s Gift', 1, 399491, 'Draws in all nearby clouds of mist to heal the friendly target and up to 2 nearby allies per cloud.', { isAbility: true, castInfo: '1.5 sec cast' })
        ]
      },
      {
        name: 'Windwalker',
        role: 'Melee DPS',
        backgroundTone: 'cyan',
        nodes: [
          n('mnk-w-1', 1, 2, 'Combo Strikes', 5, 115636, 'Your abilities deal {3/6/9/12/15}% more damage when they are not a repeat of the previous ability.'),
          n('mnk-w-2', 2, 2, 'Rising Sun Kick', 5, 107428, 'Kick upwards, dealing high Physical damage and increasing damage taken from your abilities by {4/8/12/16/20}%.'),
          n('mnk-w-3', 4, 2, 'Teachings of the Monastery', 5, 116645, 'Tiger Palm causes your next Blackout Kick to strike an additional time, stacking up to {1/2/3/4/4} times.'),
          n('mnk-w-4', 5, 2, 'Fists of Fury', 1, 113656, 'Pummels all targets in front of you, dealing massive Physical damage over 4 sec.', { isAbility: true, castInfo: '3 Chi · Channeled (4 sec) · 24 sec cooldown' }),
          n('mnk-w-5', 7, 2, 'Storm, Earth, and Fire', 1, 137639, 'Splits into 3 elemental spirits for 15 sec, each spirit dealing 45% of normal damage and healing.', { prereqId: 'mnk-w-4', isAbility: true, castInfo: 'Instant · 2 charges' }),
          n('mnk-w-6', 9, 2, 'Strike of the Windlord', 5, 392983, 'Strike with both Fists of the Heavens at all enemies in front of you, dealing {40/80/120/160/200}% Physical damage.'),
          n('mnk-w-7', 10, 2, 'Xuens Battlegear', 5, 392993, 'Rising Sun Kick critical strikes reduce the cooldown of Fists of Fury by {1/2/3/4/5} sec.'),
          n('mnk-w-8', 11, 2, 'Invoke Xuen, the White Tiger', 1, 123904, 'Summons an effigy of Xuen, the White Tiger for 24 sec that attacks your primary target and strikes 3 enemies with Tiger Lightning.', { isAbility: true, castInfo: 'Instant · 2 min cooldown' })
        ]
      }
    ]
  }
};

export const WOTLK_TALENT_DEFINITIONS: Record<WotlkClassName, WotlkClassTalentDefinition> = {
  ...WOTLK_TALENT_DEFINITIONS_PART_A,
  ...WOTLK_TALENT_DEFINITIONS_PART_B,
  ...WOTLK_TALENT_DEFINITIONS_PART_C
} as Record<WotlkClassName, WotlkClassTalentDefinition>;

export interface TrinityCoreVersionSupport {
  branch: string;
  expansion: string;
  patchVersion: string;
  clientBuild: string;
  daemons: string;
  authProtocol: string;
  dbVersion: string;
  status: 'Active Cluster Target (Latest Supported)' | 'Production Stable (LTS)' | 'Archived / Legacy Tag';
  scriptCompleteness: string;
  notes: string;
}

export const TRINITYCORE_SUPPORTED_VERSIONS: TrinityCoreVersionSupport[] = [
  {
    branch: 'master (Active Cluster Target)',
    expansion: 'World of Warcraft: The War Within',
    patchVersion: '11.1.0 (Undermine(d) / Khaz Algar)',
    clientBuild: '60257',
    daemons: 'bnetserver (Ports 1119 TLS / 8081 REST) + worldserver (Ports 8085 / 8086)',
    authProtocol: 'Battle.net TLS v2 / Protobuf RPC + REST Login (1119/TCP & 8081/TCP)',
    dbVersion: 'TDB 1110.25021 (auth, bnet, characters, world, hotfixes)',
    status: 'Active Cluster Target (Latest Supported)',
    scriptCompleteness: 'Active Upstream Branch — All 13 Classes, CASC Extractors, Khaz Algar & Legacy Raids',
    notes: 'Latest official TrinityCore master branch targeting The War Within 11.1.0 (Build 60257). Supports all 13 playable classes (including Evoker, Demon Hunter, and Monk), CASC map/vmap/mmap extraction, and hotfixes DB.'
  },
  {
    branch: '3.3.5',
    expansion: 'Wrath of the Lich King (WotLK LTS)',
    patchVersion: '3.3.5a',
    clientBuild: '12340',
    daemons: 'authserver (Port 3724) + worldserver (Port 8085+)',
    authProtocol: 'SRP6 Legacy RealmList (3724/TCP)',
    dbVersion: 'TDB 335.24111+ (auth, characters, world)',
    status: 'Production Stable (LTS)',
    scriptCompleteness: '99.4% Complete (All Northrend Raids, ICC, Ruby Sanctum, Wintergrasp, Arena S8)',
    notes: 'Long-term support branch of TrinityCore for 3.3.5a (Build 12340). Full 71-point 3-tree talent system, complete dungeon/raid encounters, and SmartAI.'
  },
  {
    branch: 'wotlk_classic (master backport / forks)',
    expansion: 'Wrath of the Lich King Classic (1.14 / 3.4.3 Client)',
    patchVersion: '3.4.3',
    clientBuild: '54261',
    daemons: 'bnetserver (1119) + worldserver (8085)',
    authProtocol: 'Modern Battle.net TLS + CASC Storage with 3.3.5a Game Rules',
    dbVersion: 'TDB 343 / Hybrid Hotfixes + World',
    status: 'Archived / Legacy Tag',
    scriptCompleteness: 'Community Backport (~85% WotLK Content via CASC Client)',
    notes: 'Uses modern CASC client architecture (`bnetserver` on port 1119) paired with WotLK 71-point 3-tree talent definitions and Northrend raid progression.'
  },
  {
    branch: '4.3.4 / 10.2.7 (Historical Tags)',
    expansion: 'Dragonflight (10.2.7) / Cataclysm (4.3.4)',
    patchVersion: '10.2.7 / 4.3.4',
    clientBuild: '55664 / 15595',
    daemons: 'bnetserver / authserver + worldserver',
    authProtocol: 'Bnet TLS v2 (10.2.7) / SRP6 (4.3.4)',
    dbVersion: 'TDB 1027 / TDB 434 Archives',
    status: 'Archived / Legacy Tag',
    scriptCompleteness: 'Superseded by master (11.1.0 Build 60257) and 3.3.5 (Build 12340)',
    notes: 'Historical Git tags preserved in repository history; active official TrinityCore development targets `master` (11.1.0 Build 60257) and `3.3.5` (Build 12340).'
  }
];

/**
 * Formats a talent description containing `{v1/v2/v3/...}` rank tokens
 * for a given 1-based rank.
 */
export function formatTalentRankDescription(description: string, rank: number, maxRank: number): string {
  const targetIdx = Math.max(0, Math.min(maxRank - 1, rank - 1));
  return description.replace(/\{([^}]+)\}/g, (_match, inner: string) => {
    const parts = inner.split('/');
    return parts[targetIdx] ?? parts[parts.length - 1] ?? inner;
  });
}

/**
 * Auto-allocates a target point distribution `[p1, p2, p3]` into a class's 3 talent trees,
 * respecting tier gates `(tier - 1) * 5` and `prereqId` dependencies.
 */
export function buildTreesFromDistribution(
  className: WotlkClassName,
  distribution: [number, number, number]
): TalentTreeData[] {
  const def = WOTLK_TALENT_DEFINITIONS[className] || WOTLK_TALENT_DEFINITIONS.Paladin;

  return def.trees.map((rawTree, idx) => {
    const targetPoints = Math.max(0, Math.min(71, distribution[idx] || 0));
    const clonedNodes: TalentNode[] = rawTree.nodes.map((node) => ({ ...node, rank: 0 }));
    let spent = 0;

    // Sort by tier ascending, then col ascending
    const ordered = [...clonedNodes].sort((a, b) => a.tier - b.tier || a.col - b.col);

    // Greedily allocate points up to targetPoints while honoring tier requirements & prereqs
    let progress = true;
    while (spent < targetPoints && progress) {
      progress = false;
      for (const node of ordered) {
        if (spent >= targetPoints) break;
        const reqPoints = (node.tier - 1) * 5;
        if (spent < reqPoints) continue;
        if (node.rank >= node.maxRank) continue;
        if (node.prereqId) {
          const prereq = clonedNodes.find((p) => p.id === node.prereqId);
          if (!prereq || prereq.rank < prereq.maxRank) continue;
        }
        const canAdd = Math.min(node.maxRank - node.rank, targetPoints - spent);
        if (canAdd > 0) {
          node.rank += canAdd;
          spent += canAdd;
          progress = true;
        }
      }
    }

    return {
      name: rawTree.name,
      role: rawTree.role,
      pointsSpent: spent,
      backgroundTone: rawTree.backgroundTone,
      nodes: clonedNodes
    };
  });
}

/**
 * Validates whether 1 point can be added to `nodeId` in `treeIndex`.
 */
export function canAllocateTalentPoint(
  trees: TalentTreeData[],
  treeIndex: number,
  nodeId: string,
  maxTotalPoints = 71
): { allowed: boolean; reason?: string } {
  const totalSpent = trees.reduce((sum, t) => sum + t.pointsSpent, 0);
  if (totalSpent >= maxTotalPoints) {
    return { allowed: false, reason: `All ${maxTotalPoints} talent points (Level 80 maximum) have been spent.` };
  }

  const tree = trees[treeIndex];
  if (!tree) return { allowed: false, reason: 'Invalid talent tree.' };

  const node = tree.nodes.find((n) => n.id === nodeId);
  if (!node) return { allowed: false, reason: 'Talent node not found.' };

  if (node.rank >= node.maxRank) {
    return { allowed: false, reason: `${node.name} is already at maximum rank (${node.maxRank}/${node.maxRank}).` };
  }

  const requiredTreePoints = (node.tier - 1) * 5;
  if (tree.pointsSpent < requiredTreePoints) {
    return {
      allowed: false,
      reason: `Requires ${requiredTreePoints} points in ${tree.name} (currently ${tree.pointsSpent}).`
    };
  }

  if (node.prereqId) {
    const prereq = tree.nodes.find((n) => n.id === node.prereqId);
    if (prereq && prereq.rank < prereq.maxRank) {
      return {
        allowed: false,
        reason: `Requires ${prereq.maxRank} point${prereq.maxRank > 1 ? 's' : ''} in ${prereq.name}.`
      };
    }
  }

  return { allowed: true };
}

/**
 * Validates whether 1 point can be removed from `nodeId` in `treeIndex`
 * without violating dependent prerequisites or higher-tier cumulative point requirements.
 */
export function canDeallocateTalentPoint(
  trees: TalentTreeData[],
  treeIndex: number,
  nodeId: string
): { allowed: boolean; reason?: string } {
  const tree = trees[treeIndex];
  if (!tree) return { allowed: false, reason: 'Invalid talent tree.' };

  const node = tree.nodes.find((n) => n.id === nodeId);
  if (!node || node.rank <= 0) {
    return { allowed: false, reason: 'No points allocated in this talent.' };
  }

  // 1. Check if any talent depends on this node as a prerequisite
  const dependent = tree.nodes.find((n) => n.prereqId === node.id && n.rank > 0);
  if (dependent) {
    return {
      allowed: false,
      reason: `Cannot unlearn ${node.name}: ${dependent.name} depends on it.`
    };
  }

  // 2. Check tier cumulative point lock: for every higher tier `t > node.tier` that has points > 0,
  // the sum of points in tiers `1..(t - 1)` after removing 1 point must remain >= `(t - 1) * 5`.
  const maxAllocatedTier = tree.nodes.reduce(
    (maxT, n) => (n.rank > 0 ? Math.max(maxT, n.tier) : maxT),
    1
  );

  for (let checkTier = node.tier + 1; checkTier <= maxAllocatedTier; checkTier++) {
    const hasPointsAtOrAbove = tree.nodes.some((n) => n.tier === checkTier && n.rank > 0);
    if (!hasPointsAtOrAbove) continue;

    const pointsBelowCheckTierAfterRemoval =
      tree.nodes
        .filter((n) => n.tier < checkTier)
        .reduce((sum, n) => sum + n.rank, 0) - 1;

    const requiredBelow = (checkTier - 1) * 5;
    if (pointsBelowCheckTierAfterRemoval < requiredBelow) {
      const blockingTalent = tree.nodes.find((n) => n.tier === checkTier && n.rank > 0);
      return {
        allowed: false,
        reason: `Cannot remove point: Tier ${checkTier} (${blockingTalent?.name || 'Higher tier'}) requires ${requiredBelow} points in lower tiers.`
      };
    }
  }

  return { allowed: true };
}

/**
 * Encodes a 3-tree allocation into a compact WotLK build string:
 * `<ClassName>:<tree0Ranks>-<tree1Ranks>-<tree2Ranks>`
 */
export function encodeWotlkBuildString(className: WotlkClassName, trees: TalentTreeData[]): string {
  const segments = trees.map((tree) => {
    const sorted = [...tree.nodes].sort((a, b) => a.tier - b.tier || a.col - b.col);
    return sorted.map((n) => n.rank).join('');
  });
  return `${className.toLowerCase().replace(/\s+/g, '')}:${segments.join('-')}`;
}

/**
 * Decodes a WotLK build string and returns the reconstructed trees (or null if invalid).
 */
export function decodeWotlkBuildString(
  raw: string,
  fallbackClass: WotlkClassName
): { className: WotlkClassName; trees: TalentTreeData[] } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let targetClass: WotlkClassName = fallbackClass;
  let rankPart = trimmed;

  if (trimmed.includes(':')) {
    const [clsRaw, rest] = trimmed.split(':');
    rankPart = rest || '';
    const matched = WOTLK_CLASS_LIST.find(
      (c) => c.toLowerCase().replace(/\s+/g, '') === clsRaw.toLowerCase().replace(/\s+/g, '')
    );
    if (matched) targetClass = matched;
  }

  const def = WOTLK_TALENT_DEFINITIONS[targetClass];
  if (!def) return null;

  const treeStrings = rankPart.split('-');
  if (treeStrings.length !== 3) return null;

  let remainingBudget = 71;
  const builtTrees: TalentTreeData[] = def.trees.map((rawTree, tIdx) => {
    const digits = (treeStrings[tIdx] || '').split('').map((d) => Number(d) || 0);
    const sorted = [...rawTree.nodes]
      .map((n) => ({ ...n, rank: 0 }))
      .sort((a, b) => a.tier - b.tier || a.col - b.col);

    let treeSpent = 0;
    sorted.forEach((node, idx) => {
      const desired = Math.max(0, Math.min(node.maxRank, digits[idx] || 0));
      const allowed = Math.min(desired, remainingBudget);
      node.rank = allowed;
      treeSpent += allowed;
      remainingBudget -= allowed;
    });

    return {
      name: rawTree.name,
      role: rawTree.role,
      pointsSpent: treeSpent,
      backgroundTone: rawTree.backgroundTone,
      nodes: sorted
    };
  });

  return { className: targetClass, trees: builtTrees };
}
