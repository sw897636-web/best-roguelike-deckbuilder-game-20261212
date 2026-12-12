// main.js — boot, input and the road between rooms. It owns the flow of a
// run (title -> map -> room -> reward -> map ... -> the Duke), generates
// rewards, shops and events, and translates clicks and keys into the calls
// combat.js understands. Rendering is render.js; rules are combat.js.

import { REWARD_POOL, makeCard, rarityPrice, defOf, nameOf } from './cards.js';
import { ENCOUNTERS } from './enemies.js';
import { RELIC_DEFS, relicPool } from './relics.js';
import { availableNodes, hasRelic, newRun, nodeById, pick, shuffle } from './state.js';
import { endTurn, playCard, startCombat } from './combat.js';
import { applyEvents, closeOverlay, render, renderDeckOverlay, toast } from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';

const params = new URLSearchParams(location.search);
let run = newRun(Number(params.get('seed')) || Math.floor(Math.random() * 900000) + 100000);
let overlayMode = null; // 'view' | 'upgrade' | 'remove-shop' | 'remove-rest'

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = 'scale(' + scale + ')';
}
window.addEventListener('resize', fitStage);

function show(events = []) {
  render(run);
  if (events.length) applyEvents(events);
}

function weightedRewardCards(count) {
  const pool = shuffle(REWARD_POOL, run.rng);
  const weight = { common: 10, uncommon: 5, rare: 2 };
  const chosen = [];
  while (chosen.length < count && pool.length) {
    let total = 0;
    for (const id of pool) total += weight[defOf({ def: id }).rarity] || 1;
    let roll = run.rng() * total;
    let idx = 0;
    for (; idx < pool.length; idx++) {
      roll -= weight[defOf({ def: pool[idx] }).rarity] || 1;
      if (roll <= 0) break;
    }
    chosen.push(makeCard(pool.splice(Math.min(idx, pool.length - 1), 1)[0]));
  }
  return chosen;
}

function finishNode() {
  const node = nodeById(run, run.currentNodeId);
  if (node) node.done = true;
  run.screen = 'map';
  show();
}

function enterNode(node) {
  run.currentNodeId = node.id;
  const floor = node.row + 1;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const table = node.type === 'boss' ? ENCOUNTERS.boss
      : node.type === 'elite' ? ENCOUNTERS.elite
      : floor <= 2 ? ENCOUNTERS.early : floor <= 5 ? ENCOUNTERS.mid : ENCOUNTERS.late;
    const events = startCombat(run, pick(table, run.rng), floor);
    run.screen = 'combat';
    show(events);
  } else if (node.type === 'rest') {
    run.screen = 'rest';
    show();
  } else if (node.type === 'shop') {
    const pool = relicPool(run.relics);
    run.shop = {
      cards: weightedRewardCards(3).map((card) => ({ card, price: rarityPrice(card), sold: false })),
      relic: pool.length ? pick(pool, run.rng) : null,
      relicPrice: 120,
      relicSold: false,
    };
    run.screen = 'shop';
    show();
  } else {
    run.event = pick(EVENTS, run.rng)(run);
    run.screen = 'event';
    show();
  }
}

function afterCombat() {
  const node = nodeById(run, run.currentNodeId);
  if (!run.combat.won) {
    run.screen = 'defeat';
    show();
    return;
  }
  if (node && node.type === 'boss') {
    node.done = true;
    run.screen = 'victory';
    show();
    return;
  }
  const baseGold = node && node.type === 'elite' ? 42 : 24;
  const gold = Math.round((baseGold + Math.floor(run.rng() * 14)) * (hasRelic(run, 'golden_fork') ? 1.4 : 1));
  run.gold += gold;
  run.stats.goldEarned += gold;
  const pool = relicPool(run.relics);
  run.reward = {
    gold,
    cards: weightedRewardCards(3),
    relic: node && node.type === 'elite' && pool.length ? pick(pool, run.rng) : null,
  };
  run.screen = 'reward';
  show();
  sfx.coin();
}

function claimReward(card) {
  if (card) {
    run.deck.push(card);
    toast(nameOf(card) + ' added to your deck');
  } else {
    run.gold += 8;
    toast('+8 gold');
  }
  if (run.reward.relic) {
    run.relics.push(run.reward.relic);
    toast('Relic gained: ' + RELIC_DEFS[run.reward.relic].name);
  }
  run.reward = null;
  finishNode();
}

const EVENTS = [
  () => ({
    title: 'THE TASTING MENU',
    text: 'A blindfolded waiter offers you a spoon of something that glows faintly green. “Chef\u2019s special. No questions.”',
    choices: [
      { label: 'Taste it', hint: 'Heal 12 HP, but a Grease card joins your deck', apply(r) { r.hp = Math.min(r.maxHp, r.hp + 12); r.deck.push(makeCard('grease')); return 'Warm, rich, faintly soapy. +12 HP, +1 Grease.'; } },
      { label: 'Feed it to the plant', hint: 'Gain an Arsenic Bonbon', apply(r) { r.deck.push(makeCard('arsenic_bonbon')); return 'The plant wilts. You pocket the rest: +Arsenic Bonbon.'; } },
    ],
  }),
  () => ({
    title: 'A GENEROUS STRANGER',
    text: 'A hooded diner slides a covered dish across the table. “For the chef who feeds the court. Choose wisely.”',
    choices: [
      { label: 'Lift the cloche', hint: 'Gain a random rare card', apply(r) { const rares = REWARD_POOL.filter((id) => defOf({ def: id }).rarity === 'rare'); const card = makeCard(pick(rares, r.rng)); r.deck.push(card); return 'Underneath: ' + nameOf(card) + ', still warm.'; } },
      { label: 'Sell it unopened', hint: 'Gain 70 gold', apply(r) { r.gold += 70; r.stats.goldEarned += 70; return 'The pantry pays 70 gold, no questions asked.'; } },
    ],
  }),
  () => ({
    title: 'THE SCRAP BIN',
    text: 'Behind the kitchen, yesterday\u2019s menu mouldering in a bin. Something in there could still ruin a Duke\u2019s evening.',
    choices: [
      { label: 'Dig in', hint: 'Lose 6 HP, gain two Tainted cards', apply(r) { r.hp = Math.max(1, r.hp - 6); r.deck.push(makeCard('week_old_fish')); r.deck.push(makeCard('mouldy_cheese')); return 'Worth it. Probably. -6 HP, +Week-Old Fish, +Mouldy Cheese.'; } },
      { label: 'Walk away', hint: 'Nothing happens', apply() { return 'You keep your dignity and your hit points.'; } },
    ],
  }),
  () => ({
    title: 'A KNIFE FOR HIRE',
    text: 'A retired carver offers to hone one of your recipes to a razor edge — for a price, and a taste.',
    choices: [
      { label: 'Pay 40 gold', hint: 'Upgrade a random card in your deck', apply(r) { if (r.gold < 40) return 'You cannot afford the carver. He shrugs and leaves.'; r.gold -= 40; const candidates = r.deck.filter((c) => !c.up && defOf(c).type !== 'curse'); if (candidates.length) { const card = pick(candidates, r.rng); card.up = true; return nameOf(card) + ' gleams. -40 gold.'; } return 'Nothing left to sharpen.'; } },
      { label: 'Offer a meal instead', hint: 'Heal 8 HP', apply(r) { r.hp = Math.min(r.maxHp, r.hp + 8); return 'He shares his lunch. +8 HP.'; } },
    ],
  }),
];

function handleAction(action, el) {
  if (action === 'start') {
    run.screen = 'map';
    sfx.click();
    show();
  } else if (action === 'restart') {
    run = newRun(Math.floor(Math.random() * 900000) + 100000);
    run.screen = 'map';
    show();
  } else if (action === 'mute') {
    setMuted(!isMuted());
    el.textContent = isMuted() ? 'Muted' : 'Sound';
  } else if (action === 'deck') {
    overlayMode = 'view';
    renderDeckOverlay(run, 'view');
  } else if (action === 'close-overlay') {
    overlayMode = null;
    closeOverlay();
  } else if (action === 'node') {
    const node = nodeById(run, el.dataset.id);
    if (node && availableNodes(run).includes(node)) enterNode(node);
  } else if (action === 'target') {
    if (run.combat) {
      run.combat.targetUid = el.dataset.id;
      sfx.click();
      show();
    }
  } else if (action === 'card') {
    const result = playCard(run, Number(el.dataset.uid));
    show(result.events);
    if (run.combat && run.combat.over) setTimeout(afterCombat, 1100);
  } else if (action === 'endturn') {
    const events = endTurn(run);
    show(events);
    if (run.combat && run.combat.over) setTimeout(afterCombat, 1300);
  } else if (action === 'reward-card') {
    const card = run.reward.cards.find((c) => c.uid === Number(el.dataset.uid));
    claimReward(card);
  } else if (action === 'reward-skip') {
    claimReward(null);
  } else if (action === 'shop-card') {
    const offer = run.shop.cards.find((o) => o.card.uid === Number(el.dataset.uid));
    if (offer && !offer.sold && run.gold >= offer.price) {
      run.gold -= offer.price;
      offer.sold = true;
      run.deck.push(offer.card);
      toast(nameOf(offer.card) + ' added to your deck');
      sfx.coin();
      show();
    } else {
      toast('Not enough gold');
    }
  } else if (action === 'shop-relic') {
    if (run.shop.relic && !run.shop.relicSold && run.gold >= run.shop.relicPrice) {
      run.gold -= run.shop.relicPrice;
      run.shop.relicSold = true;
      run.relics.push(run.shop.relic);
      toast('Relic gained: ' + RELIC_DEFS[run.shop.relic].name);
      sfx.coin();
      show();
    }
  } else if (action === 'shop-remove') {
    overlayMode = 'remove-shop';
    renderDeckOverlay(run, 'remove');
  } else if (action === 'leave') {
    finishNode();
  } else if (action === 'rest-heal') {
    const heal = Math.round(run.maxHp * 0.32);
    run.hp = Math.min(run.maxHp, run.hp + heal);
    toast('+' + heal + ' HP');
    sfx.heal();
    finishNode();
  } else if (action === 'rest-upgrade') {
    overlayMode = 'upgrade';
    renderDeckOverlay(run, 'upgrade');
  } else if (action === 'rest-scrape') {
    overlayMode = 'remove-rest';
    renderDeckOverlay(run, 'remove');
  } else if (action === 'deck-pick') {
    const uid = Number(el.dataset.uid);
    const card = run.deck.find((c) => c.uid === uid);
    if (!card) return;
    if (overlayMode === 'upgrade') {
      if (card.up || defOf(card).type === 'curse') { toast('That card cannot be upgraded'); return; }
      card.up = true;
      toast(nameOf(card) + ' upgraded');
      overlayMode = null;
      closeOverlay();
      finishNode();
    } else if (overlayMode === 'remove-shop') {
      if (run.gold < 50) { toast('Not enough gold'); return; }
      run.gold -= 50;
      run.deck = run.deck.filter((c) => c.uid !== uid);
      toast(nameOf(card) + ' scraped out');
      overlayMode = null;
      closeOverlay();
      show();
    } else if (overlayMode === 'remove-rest') {
      run.deck = run.deck.filter((c) => c.uid !== uid);
      toast(nameOf(card) + ' scraped out');
      overlayMode = null;
      closeOverlay();
      finishNode();
    }
  } else if (action === 'event-choice') {
    const choice = run.event.choices[Number(el.dataset.id)];
    const message = choice.apply(run);
    run.event = null;
    finishNode();
    toast(message);
  }
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (el) handleAction(el.dataset.action, el);
});

document.addEventListener('keydown', (event) => {
  if (overlayMode) {
    if (event.key === 'Escape') { overlayMode = null; closeOverlay(); }
    return;
  }
  if (run.screen === 'title' && (event.key === 'Enter' || event.key === ' ')) {
    handleAction('start', document.body);
    return;
  }
  if (run.screen !== 'combat' || !run.combat || run.combat.over) return;
  if (event.key === ' ' || event.key.toLowerCase() === 'e') {
    event.preventDefault();
    handleAction('endturn', document.body);
  } else if (/^[1-9]$/.test(event.key)) {
    const card = run.combat.hand[Number(event.key) - 1];
    if (card) {
      const result = playCard(run, card.uid);
      show(result.events);
      if (run.combat.over) setTimeout(afterCombat, 1100);
    }
  }
});

// ---- staged scenes for screenshots (?shot=combat|map|reward|victory) ----
// These drive the real game code into a representative mid-run moment so the
// maker's screenshots show the actual loop: hand, energy, intents, bellies.
function stageShot(kind) {
  run.relics = ['silver_ladle', 'hot_sauce', 'bib_thorns'];
  run.gold = 137;
  run.hp = 47;
  run.deck.push(makeCard('ember_skewer'), makeCard('arsenic_bonbon'), makeCard('iron_apron', true), makeCard('mouldy_cheese'));
  if (kind === 'combat') {
    const path = [run.map.find((n) => n.row === 0 && n.col === 1), run.map.find((n) => n.row === 1 && n.col === 1), run.map.find((n) => n.row === 2 && n.col === 1)];
    path.forEach((n) => { if (n) n.done = true; });
    run.currentNodeId = path[2] ? path[2].id : null;
    startCombat(run, ['gullet_imp', 'noodle_eel'], 4);
    const combat = run.combat;
    const [imp, eel] = combat.enemies;
    imp.hp = 21; imp.full = 4; imp.burn = 2;
    imp.belly = [makeCard('bitter_almonds'), makeCard('skewer_jab')];
    eel.hp = 30; eel.full = 2; eel.vuln = 1; eel.block = 3;
    eel.belly = [makeCard('pot_lid')];
    combat.player.block = 8;
    combat.player.fury = 1;
    combat.player.energy = 2;
    combat.turn = 3;
    combat.hand = ['ember_skewer', 'arsenic_bonbon', 'iron_apron', 'pepper_flurry', 'mouldy_cheese'].map((id) => makeCard(id));
    combat.discardPile = [makeCard('skewer_jab'), makeCard('pot_lid'), makeCard('tasting_soup')];
    run.log = 'The Imp will serve back your Bitter Almonds — and poison itself for 5. Feed it one more card and it is nearly Stuffed.';
    run.screen = 'combat';
    show([
      { kind: 'floater', target: imp.uid, text: '-12', cls: 'f-dmg' },
      { kind: 'floater', target: 'player', text: '+8 Block', cls: 'f-block' },
    ]);
  } else if (kind === 'map') {
    const pathIds = ['0-1', '1-1', '2-1'];
    for (const id of pathIds) { const n = nodeById(run, id); if (n) n.done = true; }
    run.currentNodeId = '2-1';
    run.screen = 'map';
    show();
  } else if (kind === 'reward') {
    run.currentNodeId = '3-1';
    run.reward = {
      gold: 34,
      cards: [makeCard('arsenic_bonbon'), makeCard('cleaver_arc'), makeCard('slow_simmer')],
      relic: 'antacid',
    };
    run.screen = 'reward';
    show();
  } else if (kind === 'victory') {
    run.currentNodeId = '7-1';
    run.stats = { cardsPlayed: 86, cardsFed: 61, stuffed: 7, poisonDamage: 94, fightsWon: 8, goldEarned: 412 };
    run.screen = 'victory';
    show();
  }
}

fitStage();
const shot = params.get('shot');
if (shot) stageShot(shot);
else show();
