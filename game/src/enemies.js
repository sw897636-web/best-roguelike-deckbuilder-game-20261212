// enemies.js — the diners of the Hungry Court. Each has a Bite (what it does
// with leftover Appetite), an Appetite (how much it can serve back per turn)
// and a Full limit: feed it past that and it is Stuffed — it skips its turn,
// takes damage, and coughs your cards back into your discard pile.

export const ENEMY_DEFS = {
  gullet_imp: { name: 'Gullet Imp', hp: 34, bite: 6, appetite: 2, fullMax: 6, art: 'imp',
    flavor: 'It has never once chewed.' },
  larder_lurker: { name: 'Larder Lurker', hp: 44, bite: 7, appetite: 2, fullMax: 7, art: 'lurker',
    flavor: 'Lives behind the pickles. Eats first, asks never.' },
  broth_hag: { name: 'Broth Hag', hp: 40, bite: 5, appetite: 2, fullMax: 6, art: 'hag', greases: true,
    flavor: 'Her soup is mostly other soups. She slips Grease into your deck.' },
  carver_crab: { name: 'Carver Crab', hp: 50, bite: 8, appetite: 2, fullMax: 8, art: 'crab', armor: 4,
    flavor: 'Shell like a serving dome. Gains Block every turn.' },
  noodle_eel: { name: 'Noodle Eel', hp: 38, bite: 4, biteHits: 2, appetite: 3, fullMax: 6, art: 'eel',
    flavor: 'Slippery, hungry, and quicker than your fork.' },
  sommelier: { name: 'The Sommelier', hp: 72, bite: 9, appetite: 3, fullMax: 8, art: 'sommelier', elite: true, taintResist: true,
    flavor: 'ELITE. He can taste the poison — and halves it, politely.' },
  iron_golem: { name: 'Iron-Stomach Golem', hp: 88, bite: 10, appetite: 2, fullMax: 10, art: 'golem', elite: true, armor: 5,
    flavor: 'ELITE. A stove that learned to walk. Very hard to stuff.' },
  maw: { name: 'MAW, Duke of Second Helpings', hp: 140, bite: 12, appetite: 3, fullMax: 9, art: 'maw', boss: true, greases: true,
    flavor: 'The final course. At half health his Appetite grows.' },
};

// Encounter tables by depth: [enemy ids] chosen by the run rng.
export const ENCOUNTERS = {
  early: [['gullet_imp'], ['larder_lurker'], ['gullet_imp', 'gullet_imp'], ['noodle_eel']],
  mid: [['broth_hag'], ['carver_crab'], ['gullet_imp', 'noodle_eel'], ['larder_lurker', 'gullet_imp']],
  late: [['carver_crab', 'broth_hag'], ['noodle_eel', 'noodle_eel'], ['broth_hag', 'larder_lurker']],
  elite: [['sommelier'], ['iron_golem']],
  boss: [['maw']],
};

export function makeEnemy(defId, floor, rng) {
  const d = ENEMY_DEFS[defId];
  const scale = 1 + Math.max(0, floor - 1) * 0.07;
  const hp = Math.round(d.hp * scale) + Math.floor(rng() * 5);
  return {
    uid: 'e' + Math.floor(rng() * 1e9),
    def: defId,
    name: d.name,
    art: d.art,
    hp, maxHp: hp,
    bite: d.bite + Math.floor(floor / 4),
    biteHits: d.biteHits || 1,
    appetite: d.appetite,
    fullMax: d.fullMax,
    full: 0,
    block: 0, burn: 0, vuln: 0, weak: 0, fury: 0,
    belly: [],
    armor: d.armor || 0,
    greases: !!d.greases,
    taintResist: !!d.taintResist,
    boss: !!d.boss,
    elite: !!d.elite,
    enraged: false,
    turnCount: 0,
  };
}
