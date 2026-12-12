// combat.js — the turn engine of Second Helping.
//
// Your turn: draw 5, spend 3 Energy. Every Attack or Skill you play is fed
// to the target enemy: it joins their Belly queue and raises their Full.
// Their turn: they serve belly cards back at you, front first, paying
// Appetite — chewed, so numbers halve; Tainted cards poison them instead.
// Leftover Appetite becomes a Bite. Feed an enemy to its Full limit and it
// is Stuffed: no serving, no bite, 10 damage, and it coughs your cards back.
//
// Every function returns a list of presentation events (floaters, lunges,
// sounds) so render.js can show what the engine decided.

import { defOf, nameOf, servedBack, serveCost, valuesOf, makeCard } from './cards.js';
import { makeEnemy } from './enemies.js';
import { hasRelic, shuffle } from './state.js';

export const STUFFED_DAMAGE = 10;

export function startCombat(run, enemyIds, floor) {
  const enemies = enemyIds.map((id) => makeEnemy(id, floor, run.rng));
  const combat = {
    enemies,
    floor,
    turn: 1,
    hand: [],
    drawPile: shuffle(run.deck, run.rng),
    discardPile: [],
    exhaustPile: [],
    targetUid: enemies[0].uid,
    over: false,
    won: false,
    player: {
      block: 0,
      fury: hasRelic(run, 'pepper_mill_relic') ? 1 : 0,
      energy: 3,
      maxEnergy: 3,
      reserve: 0,
      powers: {},
    },
  };
  run.combat = combat;
  const events = [];
  beginPlayerTurn(run, events, true);
  run.log = enemies.length > 1
    ? 'Two diners, one menu: yours. Every card you play gets fed to your target.'
    : enemies[0].name + ' pulls up a chair. Every card you play will be fed to it.';
  return events;
}

export function aliveEnemies(combat) {
  return combat.enemies.filter((e) => e.hp > 0);
}

export function targetEnemy(run) {
  const combat = run.combat;
  return aliveEnemies(combat).find((e) => e.uid === combat.targetUid) || aliveEnemies(combat)[0] || null;
}

function drawCards(run, count, events) {
  const combat = run.combat;
  for (let i = 0; i < count; i++) {
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = shuffle(combat.discardPile, run.rng);
      combat.discardPile = [];
      events.push({ kind: 'floater', target: 'player', text: 'Reshuffled!', cls: 'f-info' });
    }
    if (combat.hand.length >= 10) return;
    combat.hand.push(combat.drawPile.pop());
  }
}

function beginPlayerTurn(run, events, first = false) {
  const combat = run.combat;
  const p = combat.player;
  if (!p.powers.castIron) p.block = 0;
  p.energy = p.maxEnergy + p.reserve + (first && hasRelic(run, 'silver_ladle') ? 1 : 0);
  p.reserve = 0;
  if (p.powers.pepperMill && !first) p.fury += 1;
  const draw = 5 + (first && hasRelic(run, 'reservations') ? 2 : 0);
  drawCards(run, draw, events);
  events.push({ kind: 'banner', text: first ? 'YOUR TURN' : 'TURN ' + combat.turn });
  events.push({ kind: 'sfx', name: 'turn' });
}

// Damage to an enemy, through Vulnerable and Block. Returns hp lost.
export function damageEnemy(run, enemy, amount, events, cls = 'f-dmg') {
  if (enemy.hp <= 0 || amount <= 0) return 0;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const lost = dmg - blocked;
  enemy.hp -= lost;
  events.push({ kind: 'hit', uid: enemy.uid });
  events.push({
    kind: 'floater', target: enemy.uid, cls,
    text: blocked > 0 && lost === 0 ? 'Blocked!' : '-' + lost + (blocked > 0 ? ' (' + blocked + ' blocked)' : ''),
  });
  if (enemy.boss && !enemy.enraged && enemy.hp > 0 && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.appetite += 1;
    enemy.bite += 2;
    run.log = 'The Duke loosens his belt — his Appetite grows!';
    events.push({ kind: 'floater', target: enemy.uid, text: 'APPETITE GROWS!', cls: 'f-info' });
    events.push({ kind: 'sfx', name: 'stuffed' });
  }
  return lost;
}

// Damage to the player, through Block. Returns hp lost.
export function damagePlayer(run, amount, events) {
  const p = run.combat.player;
  const blocked = Math.min(p.block, amount);
  p.block -= blocked;
  const lost = amount - blocked;
  run.hp -= lost;
  events.push({ kind: 'hit', uid: 'player' });
  events.push({
    kind: 'floater', target: 'player', cls: 'f-dmg',
    text: blocked > 0 && lost === 0 ? 'Blocked!' : '-' + lost + (blocked > 0 ? ' (' + blocked + ' blocked)' : ''),
  });
  return lost;
}

function checkCombatEnd(run, events) {
  const combat = run.combat;
  if (combat.over) return true;
  if (run.hp <= 0) {
    run.hp = 0;
    combat.over = true;
    combat.won = false;
    events.push({ kind: 'sfx', name: 'defeat' });
    return true;
  }
  if (aliveEnemies(combat).length === 0) {
    combat.over = true;
    combat.won = true;
    run.stats.fightsWon += 1;
    if (hasRelic(run, 'doggy_bag')) {
      run.hp = Math.min(run.maxHp, run.hp + 5);
      events.push({ kind: 'floater', target: 'player', text: '+5 HP (Doggy Bag)', cls: 'f-heal' });
    }
    events.push({ kind: 'sfx', name: 'victory' });
    return true;
  }
  return false;
}

export function playCard(run, cardUid) {
  const combat = run.combat;
  const events = [];
  if (!combat || combat.over) return { ok: false, events };
  const index = combat.hand.findIndex((c) => c.uid === cardUid);
  if (index < 0) return { ok: false, events };
  const card = combat.hand[index];
  const def = defOf(card);
  const v = valuesOf(card);
  if (def.type === 'curse') {
    run.log = 'Grease cannot be played. It just sits there, shining.';
    events.push({ kind: 'sfx', name: 'click' });
    return { ok: false, events };
  }
  if (v.cost > combat.player.energy) {
    run.log = 'Not enough Energy for ' + nameOf(card) + '.';
    events.push({ kind: 'shake', uid: cardUid });
    return { ok: false, events };
  }
  const target = targetEnemy(run);
  combat.hand.splice(index, 1);
  combat.player.energy -= v.cost;
  run.stats.cardsPlayed += 1;
  events.push({ kind: 'sfx', name: 'playCard' });

  const targets = def.all ? aliveEnemies(combat) : (target ? [target] : []);
  if (v.dmg > 0) {
    for (const enemy of targets) {
      for (let hit = 0; hit < v.hits; hit++) {
        damageEnemy(run, enemy, v.dmg + combat.player.fury, events);
      }
      if (v.burn) enemy.burn += v.burn;
      if (v.vuln) enemy.vuln += v.vuln;
      if (v.weak) enemy.weak += v.weak;
      if (hasRelic(run, 'hot_sauce') && def.type === 'attack') enemy.burn += 1;
    }
    events.push({ kind: 'sfx', name: 'hit' });
  }
  if (v.block > 0) {
    combat.player.block += v.block;
    events.push({ kind: 'floater', target: 'player', text: '+' + v.block + ' Block', cls: 'f-block' });
    events.push({ kind: 'sfx', name: 'block' });
  }
  if (v.fury > 0) {
    combat.player.fury += v.fury;
    events.push({ kind: 'floater', target: 'player', text: '+' + v.fury + ' Fury', cls: 'f-info' });
  }
  if (v.heal > 0) {
    run.hp = Math.min(run.maxHp, run.hp + v.heal);
    events.push({ kind: 'floater', target: 'player', text: '+' + v.heal + ' HP', cls: 'f-heal' });
    events.push({ kind: 'sfx', name: 'heal' });
  }
  if (v.reserve > 0) combat.player.reserve += v.reserve;
  if (v.full > 0 && target) {
    target.full += v.full;
    events.push({ kind: 'floater', target: target.uid, text: '+' + v.full + ' Full', cls: 'f-poison' });
  }
  if (v.draw > 0) drawCards(run, v.draw, events);

  // The feeding: where does the played card go?
  if (def.type === 'power') {
    combat.player.powers[def.power] = true;
    combat.exhaustPile.push(card);
    run.log = nameOf(card) + ' is eaten whole. It will never be served back.';
    events.push({ kind: 'floater', target: 'player', text: nameOf(card) + ' active!', cls: 'f-info' });
  } else if (def.exhaust) {
    combat.exhaustPile.push(card);
    run.log = nameOf(card) + ' exhausts — nobody gets fed that one.';
  } else {
    const eater = (target && target.hp > 0) ? target : aliveEnemies(combat)[0];
    if (eater) {
      eater.belly.push(card);
      eater.full += def.heavy ? 2 : 1;
      run.stats.cardsFed += 1;
      events.push({ kind: 'fly', cardClass: def.taint ? 'tainted' : def.type, toUid: eater.uid, label: nameOf(card) });
      const back = servedBack(card);
      run.log = 'You fed ' + nameOf(card) + ' to ' + eater.name + '. ' + back.text + '.';
    } else {
      combat.discardPile.push(card);
    }
  }
  checkCombatEnd(run, events);
  return { ok: true, events };
}

// What an enemy will do on its turn, planned exactly as it will execute.
// Used both for the intent bubble and for the enemy phase itself.
export function planEnemyTurn(run, enemy) {
  const fullLimit = enemy.fullMax - (hasRelic(run, 'antacid') ? 2 : 0);
  if (enemy.full >= fullLimit) {
    return { stuffed: true, serves: [], bite: null, clogged: false };
  }
  let appetite = enemy.appetite;
  const serves = [];
  const belly = enemy.belly.slice();
  while (belly.length > 0) {
    const cost = serveCost(belly[0]);
    if (cost > appetite) break;
    appetite -= cost;
    const card = belly.shift();
    serves.push(card);
    if (servedBack(card).kind === 'appetite') appetite += 1;
  }
  const clogged = belly.length > 0;
  const bite = !clogged && appetite >= 1
    ? { dmg: Math.max(1, Math.floor((enemy.bite + enemy.fury) * (enemy.weak > 0 ? 0.75 : 1))), hits: enemy.biteHits }
    : null;
  return { stuffed: false, serves, bite, clogged, nextCard: belly[0] || null };
}

function serveCardBack(run, enemy, card, events) {
  const combat = run.combat;
  const back = servedBack(card);
  events.push({ kind: 'lunge', uid: enemy.uid });
  if (back.kind === 'poison') {
    let amount = back.amount;
    if (enemy.taintResist) amount = Math.ceil(amount / 2);
    run.stats.poisonDamage += amount;
    run.log = enemy.name + ' serves back ' + nameOf(card) + ' — and chokes on the poison!';
    events.push({ kind: 'sfx', name: 'poison' });
    damageEnemy(run, enemy, amount, events, 'f-poison');
  } else if (back.kind === 'damage') {
    const per = Math.max(1, Math.floor((back.amount + enemy.fury) * (enemy.weak > 0 ? 0.75 : 1)));
    run.log = enemy.name + ' serves your ' + nameOf(card) + ' back at you, chewed.';
    events.push({ kind: 'sfx', name: 'bite' });
    for (let hit = 0; hit < back.hits; hit++) damagePlayer(run, per, events);
  } else if (back.kind === 'block') {
    enemy.block += back.amount;
    run.log = enemy.name + ' chews ' + nameOf(card) + ' into +' + back.amount + ' Block.';
    events.push({ kind: 'floater', target: enemy.uid, text: '+' + back.amount + ' Block', cls: 'f-block' });
  } else if (back.kind === 'fury') {
    enemy.fury += 1;
    run.log = enemy.name + ' licks the ' + nameOf(card) + ' off its fingers. +1 Fury.';
    events.push({ kind: 'floater', target: enemy.uid, text: '+1 Fury', cls: 'f-info' });
  } else if (back.kind === 'heal') {
    enemy.hp = Math.min(enemy.maxHp, enemy.hp + back.amount);
    run.log = enemy.name + ' savours ' + nameOf(card) + ' and heals ' + back.amount + '.';
    events.push({ kind: 'floater', target: enemy.uid, text: '+' + back.amount + ' HP', cls: 'f-heal' });
  } else if (back.kind === 'appetite') {
    run.log = enemy.name + ' gets a second wind from ' + nameOf(card) + '.';
    events.push({ kind: 'floater', target: enemy.uid, text: '+Appetite', cls: 'f-info' });
  } else {
    run.log = enemy.name + ' serves back ' + nameOf(card) + '. Nothing much happens.';
  }
  if (hasRelic(run, 'bib_thorns') && enemy.hp > 0) {
    damageEnemy(run, enemy, 2, events);
  }
  combat.discardPile.push(card);
}

export function endTurn(run) {
  const combat = run.combat;
  const events = [];
  if (!combat || combat.over) return events;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of aliveEnemies(combat)) {
    if (checkCombatEnd(run, events)) return events;
    enemy.turnCount += 1;
    enemy.block = 0;
    if (enemy.burn > 0) {
      events.push({ kind: 'sfx', name: 'poison' });
      damageEnemy(run, enemy, enemy.burn, events, 'f-poison');
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) continue;
    }
    if (combat.player.powers.simmer) enemy.burn += 1;
    if (enemy.armor > 0) enemy.block += enemy.armor;

    const plan = planEnemyTurn(run, enemy);
    if (plan.stuffed) {
      run.stats.stuffed += 1;
      run.log = enemy.name + ' is STUFFED! It skips its turn and coughs your cards back.';
      events.push({ kind: 'banner', text: 'STUFFED!' });
      events.push({ kind: 'sfx', name: 'stuffed' });
      events.push({ kind: 'floater', target: enemy.uid, text: 'STUFFED!', cls: 'f-poison' });
      combat.discardPile.push(...enemy.belly);
      enemy.belly = [];
      enemy.full = 0;
      damageEnemy(run, enemy, STUFFED_DAMAGE, events, 'f-poison');
    } else {
      for (const card of plan.serves) {
        enemy.belly = enemy.belly.filter((c) => c.uid !== card.uid);
        serveCardBack(run, enemy, card, events);
        if (enemy.hp <= 0 || run.hp <= 0) break;
      }
      if (enemy.hp > 0 && run.hp > 0 && plan.bite) {
        events.push({ kind: 'lunge', uid: enemy.uid });
        events.push({ kind: 'sfx', name: 'bite' });
        run.log = enemy.name + ' bites you for ' + plan.bite.dmg + (plan.bite.hits > 1 ? ' x ' + plan.bite.hits : '') + '.';
        for (let hit = 0; hit < plan.bite.hits; hit++) damagePlayer(run, plan.bite.dmg, events);
      } else if (enemy.hp > 0 && plan.clogged) {
        run.log = enemy.name + ' is still chewing ' + nameOf(plan.nextCard) + ' — no bite this turn.';
      }
      if (enemy.greases && enemy.hp > 0 && enemy.turnCount % 2 === 0) {
        const grease = makeCard('grease');
        run.deck.push(grease);
        combat.discardPile.push(grease);
        run.log = enemy.name + ' slips a Grease card into your deck!';
        events.push({ kind: 'floater', target: 'player', text: '+Grease in deck!', cls: 'f-info' });
      }
    }
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
  }

  if (checkCombatEnd(run, events)) return events;
  combat.turn += 1;
  beginPlayerTurn(run, events);
  return events;
}
