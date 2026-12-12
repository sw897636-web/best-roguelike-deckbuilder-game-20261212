// relics.js — tableware with opinions. Elites and the boss drop one;
// the shop sells them too. Each hooks a named moment in combat.js.

export const RELIC_DEFS = {
  silver_ladle: { name: 'Silver Ladle', icon: 'ladle', text: '+1 Energy on the first turn of each fight.' },
  reservations: { name: 'Reservations', icon: 'book', text: 'Draw 2 extra cards on the first turn of each fight.' },
  pepper_mill_relic: { name: 'Grand Pepper Mill', icon: 'mill', text: 'Start each fight with 1 Fury.' },
  hot_sauce: { name: 'Hot Sauce', icon: 'sauce', text: 'Your attacks apply 1 Burn.' },
  bib_thorns: { name: 'Bib of Thorns', icon: 'bib', text: 'When an enemy serves a card back, it takes 2 damage.' },
  doggy_bag: { name: 'Doggy Bag', icon: 'bag', text: 'Heal 5 HP after each fight.' },
  golden_fork: { name: 'Golden Fork', icon: 'fork', text: 'Gain 40% more gold from fights.' },
  antacid: { name: 'Antacid Charm', icon: 'charm', text: 'Enemies are Stuffed at 2 less Full.' },
};

export function relicPool(owned) {
  return Object.keys(RELIC_DEFS).filter((id) => !owned.includes(id));
}
