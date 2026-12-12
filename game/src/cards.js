// cards.js — the card pool of Second Helping, and the one rule that defines
// the game: every Attack or Skill you play is FED to the enemy. It lands in
// their Belly, and on their turn they serve it back at you, chewed (numbers
// halved). Tainted cards poison whoever serves them back. Powers are eaten
// whole and never come back. Exhaust cards are never fed at all.

export const CARD_DEFS = {
  // ---- starter deck ----
  skewer_jab: { name: 'Skewer Jab', cost: 1, type: 'attack', rarity: 'starter', art: 'skewer', dmg: 6,
    text: 'Deal <span class="n">6</span> damage.' },
  pot_lid: { name: 'Pot Lid', cost: 1, type: 'skill', rarity: 'starter', art: 'lid', block: 5,
    text: 'Gain <span class="n">5</span> Block.' },
  bitter_almonds: { name: 'Bitter Almonds', cost: 0, type: 'attack', rarity: 'starter', art: 'almond', dmg: 2, taint: 5,
    text: 'Deal <span class="n">2</span> damage. <b>Tainted.</b>' },
  tasting_soup: { name: 'Tasting Soup', cost: 1, type: 'skill', rarity: 'starter', art: 'soup', block: 3, draw: 1,
    text: 'Gain <span class="n">3</span> Block. Draw <span class="n">1</span>.' },

  // ---- attacks: strong now, dangerous when served back ----
  ember_skewer: { name: 'Ember Skewer', cost: 1, type: 'attack', rarity: 'common', art: 'ember', dmg: 8, burn: 2,
    text: 'Deal <span class="n">8</span> damage. Apply <span class="n">2</span> Burn.' },
  pepper_flurry: { name: 'Pepper Flurry', cost: 1, type: 'attack', rarity: 'common', art: 'pepper', dmg: 3, hits: 3,
    text: 'Deal <span class="n">3</span> damage <span class="n">3</span> times.' },
  salt_wound: { name: 'Salt in the Wound', cost: 1, type: 'attack', rarity: 'common', art: 'salt', dmg: 5, vuln: 2,
    text: 'Deal <span class="n">5</span> damage. Apply <span class="n">2</span> Vulnerable.' },
  frozen_peas: { name: 'Frozen Pea Shot', cost: 0, type: 'attack', rarity: 'common', art: 'peas', dmg: 3, weak: 1,
    text: 'Deal <span class="n">3</span> damage. Apply <span class="n">1</span> Weak.' },
  cleaver_arc: { name: 'Cleaver Arc', cost: 2, type: 'attack', rarity: 'uncommon', art: 'cleaver', dmg: 15,
    text: 'Deal <span class="n">15</span> damage.' },
  broth_bomb: { name: 'Bone Broth Bomb', cost: 2, type: 'attack', rarity: 'uncommon', art: 'bomb', dmg: 10, all: true,
    text: 'Deal <span class="n">10</span> damage to ALL enemies.' },
  lead_dumpling: { name: 'Lead Dumpling', cost: 2, type: 'attack', rarity: 'uncommon', art: 'dumpling', dmg: 13, heavy: true,
    text: 'Deal <span class="n">13</span> damage. <b>Heavy</b>: +2 Full, costs the eater extra to serve back.' },
  rolling_pin: { name: 'Rolling Pin', cost: 1, type: 'attack', rarity: 'common', art: 'pin', dmg: 7, block: 3,
    text: 'Deal <span class="n">7</span> damage. Gain <span class="n">3</span> Block.' },
  banquet_finisher: { name: 'The Last Course', cost: 3, type: 'attack', rarity: 'rare', art: 'cloche', dmg: 24, exhaust: true,
    text: 'Deal <span class="n">24</span> damage. <b>Exhaust</b> — never fed.' },

  // ---- tainted: weak in your hand, lethal in their belly ----
  spoiled_broth: { name: 'Spoiled Broth', cost: 1, type: 'skill', rarity: 'common', art: 'broth', block: 4, taint: 6,
    text: 'Gain <span class="n">4</span> Block. <b>Tainted.</b>' },
  glass_noodles: { name: 'Glass Noodles', cost: 1, type: 'attack', rarity: 'common', art: 'noodles', dmg: 4, taint: 4,
    text: 'Deal <span class="n">4</span> damage. <b>Tainted.</b>' },
  mouldy_cheese: { name: 'Mouldy Cheese', cost: 1, type: 'skill', rarity: 'uncommon', art: 'cheese', draw: 2, taint: 5,
    text: 'Draw <span class="n">2</span> cards. <b>Tainted.</b>' },
  arsenic_bonbon: { name: 'Arsenic Bonbon', cost: 0, type: 'skill', rarity: 'rare', art: 'bonbon', taint: 11, exhaust: false,
    text: 'A sweet little nothing. <b>Tainted</b> — and how.' },
  week_old_fish: { name: 'Week-Old Fish', cost: 1, type: 'attack', rarity: 'uncommon', art: 'fish', dmg: 3, taint: 8, heavy: true,
    text: 'Deal <span class="n">3</span> damage. <b>Tainted. Heavy.</b>' },

  // ---- skills ----
  iron_apron: { name: 'Iron Apron', cost: 1, type: 'skill', rarity: 'common', art: 'apron', block: 9,
    text: 'Gain <span class="n">9</span> Block.' },
  steam_veil: { name: 'Steam Veil', cost: 1, type: 'skill', rarity: 'common', art: 'steam', block: 6, draw: 1,
    text: 'Gain <span class="n">6</span> Block. Draw <span class="n">1</span>.' },
  mise_en_place: { name: 'Mise en Place', cost: 0, type: 'skill', rarity: 'uncommon', art: 'mise', draw: 2, exhaust: true,
    text: 'Draw <span class="n">2</span> cards. <b>Exhaust</b> — never fed.' },
  fury_sauce: { name: 'Fury Sauce', cost: 1, type: 'skill', rarity: 'uncommon', art: 'sauce', fury: 2,
    text: 'Gain <span class="n">2</span> Fury (attacks hit harder).' },
  second_wind: { name: 'Second Wind Stew', cost: 1, type: 'skill', rarity: 'common', art: 'stew', heal: 5, exhaust: true,
    text: 'Heal <span class="n">5</span> HP. <b>Exhaust</b> — never fed.' },
  buttered_boots: { name: 'Buttered Boots', cost: 1, type: 'skill', rarity: 'uncommon', art: 'boots', block: 5, reserve: 1,
    text: 'Gain <span class="n">5</span> Block. <span class="n">+1</span> Energy next turn.' },
  force_feed: { name: 'Force-Feed', cost: 1, type: 'skill', rarity: 'rare', art: 'funnel', full: 3,
    text: 'Shove the course down: target gains <span class="n">3</span> Full.' },

  // ---- powers: eaten whole, never served back ----
  slow_simmer: { name: 'Slow Simmer', cost: 1, type: 'power', rarity: 'uncommon', art: 'simmer', power: 'simmer',
    text: 'At the start of each enemy turn, it gains <span class="n">1</span> Burn.' },
  cast_iron: { name: 'Cast-Iron Stomach', cost: 1, type: 'power', rarity: 'rare', art: 'pot', power: 'castIron',
    text: 'Your Block no longer fades between turns.' },
  pepper_mill: { name: 'Pepper Mill', cost: 2, type: 'power', rarity: 'rare', art: 'mill', power: 'pepperMill',
    text: 'Gain <span class="n">1</span> Fury at the start of your turn.' },

  // ---- curse the kitchen slips into your deck ----
  grease: { name: 'Grease', cost: 99, type: 'curse', rarity: 'curse', art: 'grease',
    text: 'Unplayable. Clogs the hand. (Rest or shop to scrape it out.)' },
};

export const STARTER_DECK = [
  'skewer_jab', 'skewer_jab', 'skewer_jab', 'skewer_jab',
  'pot_lid', 'pot_lid', 'pot_lid',
  'bitter_almonds', 'bitter_almonds',
  'tasting_soup',
];

export const REWARD_POOL = Object.keys(CARD_DEFS).filter(
  (id) => !['starter', 'curse'].includes(CARD_DEFS[id].rarity),
);

let uidCounter = 1;
export function makeCard(defId, upgraded = false) {
  return { uid: uidCounter++, def: defId, up: upgraded };
}
export function defOf(card) { return CARD_DEFS[card.def]; }
export function nameOf(card) { return defOf(card).name + (card.up ? '+' : ''); }

// Effective numbers for a card instance (upgrades: +3 to the headline values).
export function valuesOf(card) {
  const d = defOf(card);
  const up = card.up ? 3 : 0;
  return {
    cost: d.cost,
    dmg: (d.dmg || 0) + (d.dmg ? up : 0),
    hits: d.hits || 1,
    block: (d.block || 0) + (d.block ? up : 0),
    draw: d.draw || 0,
    heal: (d.heal || 0) + (d.heal ? up : 0),
    burn: d.burn || 0,
    vuln: d.vuln || 0,
    weak: d.weak || 0,
    fury: d.fury || 0,
    taint: (d.taint || 0) + (d.taint ? up : 0),
    full: d.full || 0,
    reserve: d.reserve || 0,
  };
}

// What the enemy gets out of this card when it serves it back, chewed:
// every number halved (rounded down, minimum 1 for damage). Tainted cards
// fizzle and poison the eater instead.
export function servedBack(card) {
  const d = defOf(card);
  const v = valuesOf(card);
  if (d.type === 'power') return { kind: 'eaten', text: 'Eaten whole — never served back' };
  if (d.exhaust) return { kind: 'safe', text: 'Exhausts — never fed' };
  if (v.taint > 0) return { kind: 'poison', amount: v.taint, text: 'Served back: poisons the eater for ' + v.taint };
  if (v.dmg > 0) {
    const per = Math.max(1, Math.floor(v.dmg / 2));
    const label = v.hits > 1 ? per + ' x ' + v.hits : String(per);
    return { kind: 'damage', amount: per, hits: v.hits, text: 'Served back: ' + label + ' damage to you' };
  }
  if (v.block > 0) {
    const amt = Math.max(1, Math.floor(v.block / 2));
    return { kind: 'block', amount: amt, text: 'Served back: eater gains ' + amt + ' Block' };
  }
  if (v.fury > 0) return { kind: 'fury', amount: 1, text: 'Served back: eater gains 1 Fury' };
  if (v.draw > 0) return { kind: 'heal', amount: v.draw * 2, text: 'Served back: eater heals ' + v.draw * 2 };
  if (v.reserve > 0) return { kind: 'appetite', amount: 1, text: 'Served back: eater gains Appetite' };
  if (v.full > 0) return { kind: 'full', amount: 1, text: 'Served back: you gain 1 Full (nothing happens)' };
  return { kind: 'nothing', text: 'Served back: a sad little burp' };
}

// Appetite the eater must spend to serve this card back.
export function serveCost(card) {
  const d = defOf(card);
  return Math.max(1, d.cost) + (d.heavy ? 1 : 0);
}

export function cardClass(card) {
  const d = defOf(card);
  if (d.type === 'curse') return 'curse';
  if ((d.taint || 0) > 0) return 'tainted';
  return d.type;
}

export function rarityPrice(card) {
  const r = defOf(card).rarity;
  return r === 'rare' ? 95 : r === 'uncommon' ? 65 : 45;
}
