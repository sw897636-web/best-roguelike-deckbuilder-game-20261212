// state.js — one run of Second Helping: the seeded rng, the branching map
// of dining rooms, and the player's deck, gold and relics. Combat lives in
// combat.js; this file only owns the shape of a run and how a map is dealt.

import { STARTER_DECK, makeCard } from './cards.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, rng) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pick(list, rng) {
  return list[Math.floor(rng() * list.length)];
}

// The map: 8 courses. Rows 1-7 hold 3 rooms each, row 8 is the Duke alone.
// Every room connects to the rooms diagonally ahead of it, so the road forks
// and rejoins — you choose your menu, but every road ends at the same table.
export const MAP_ROWS = 8;
export const MAP_COLS = 3;

function roomTypeFor(row, rng) {
  if (row === 0) return 'battle';
  if (row === MAP_ROWS - 1) return 'boss';
  if (row === 3) return pick(['rest', 'shop', 'event'], rng);
  if (row === MAP_ROWS - 2) return pick(['elite', 'rest', 'battle'], rng);
  const roll = rng();
  if (roll < 0.52) return 'battle';
  if (roll < 0.64) return 'elite';
  if (roll < 0.76) return 'event';
  if (roll < 0.88) return 'shop';
  return 'rest';
}

export function generateMap(rng) {
  const nodes = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const cols = row === MAP_ROWS - 1 ? [1] : [0, 1, 2];
    for (const col of cols) {
      nodes.push({
        id: row + '-' + col, row, col,
        type: roomTypeFor(row, rng),
        next: [], done: false,
      });
    }
  }
  const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));
  for (const node of nodes) {
    if (node.row >= MAP_ROWS - 1) continue;
    const nextRow = node.row + 1;
    const targets = nextRow === MAP_ROWS - 1
      ? [byId[nextRow + '-1']]
      : [node.col - 1, node.col, node.col + 1]
          .filter((c) => c >= 0 && c < MAP_COLS)
          .map((c) => byId[nextRow + '-' + c]);
    // Keep at least one straight road and let the diagonals be a coin flip,
    // so paths genuinely fork instead of forming a full lattice.
    node.next = targets
      .filter((t) => t.col === node.col || nextRow === MAP_ROWS - 1 || rng() < 0.72)
      .map((t) => t.id);
    if (node.next.length === 0) node.next = [targets[0].id];
  }
  // No orphan rooms: every room past row 1 must be reachable from somewhere.
  for (const node of nodes) {
    if (node.row === 0 || node.row === MAP_ROWS - 1) continue;
    const reachable = nodes.some((n) => n.next.includes(node.id));
    if (!reachable) {
      const parent = byId[(node.row - 1) + '-' + node.col] || nodes.find((n) => n.row === node.row - 1);
      parent.next.push(node.id);
    }
  }
  return nodes;
}

export function newRun(seed) {
  const rng = mulberry32(seed);
  return {
    seed,
    rng,
    screen: 'title',
    hp: 62,
    maxHp: 62,
    gold: 55,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    map: generateMap(rng),
    currentNodeId: null,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    log: '',
    startedAt: Date.now(),
    stats: { cardsPlayed: 0, cardsFed: 0, stuffed: 0, poisonDamage: 0, fightsWon: 0, goldEarned: 0 },
  };
}

export function nodeById(run, id) {
  return run.map.find((n) => n.id === id) || null;
}

// Rooms the player may enter next: row 1 at the start, then the chosen
// room's outgoing roads.
export function availableNodes(run) {
  if (!run.currentNodeId) return run.map.filter((n) => n.row === 0);
  const current = nodeById(run, run.currentNodeId);
  if (!current || !current.done) return [];
  return current.next.map((id) => nodeById(run, id)).filter(Boolean);
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}
