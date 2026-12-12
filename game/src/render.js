// render.js — draws every screen of Second Helping as HTML over the hall:
// title, the branching map of dining rooms, combat (hand, energy, enemy
// intents and bellies), card rewards, shop, rest, events and the run's end.
// It also plays back the presentation events combat.js returns: floating
// damage numbers, lunges, banners and cards flying into a belly.

import { cardClass, defOf, nameOf, servedBack, valuesOf } from './cards.js';
import { planEnemyTurn, aliveEnemies } from './combat.js';
import { RELIC_DEFS } from './relics.js';
import { availableNodes, nodeById } from './state.js';
import { cardArtSVG, chefSVG, creatureSVG, iconSVG } from './art.js';
import { sfx } from './audio.js';

const app = () => document.getElementById('app');
const fx = () => document.getElementById('fx');

export function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

export function cardHTML(card, opts = {}) {
  const def = defOf(card);
  const v = valuesOf(card);
  const back = servedBack(card);
  const tags = [];
  if (def.taint) tags.push('Tainted');
  if (def.heavy) tags.push('Heavy');
  if (def.exhaust) tags.push('Exhaust');
  if (def.all) tags.push('All enemies');
  const typeLine = def.type + (tags.length ? ' · ' + tags.join(' · ') : '') + (def.rarity === 'rare' ? ' · Rare' : '');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const cls = 'card ' + cardClass(card) + (opts.static ? ' static' : '') + (opts.unaffordable ? ' unaffordable' : '');
  const key = opts.key ? `<div class="key">${opts.key}</div>` : '';
  const price = opts.price !== undefined ? `<div class="price">${opts.price} gold</div>` : '';
  const action = opts.action ? ` data-action="${opts.action}" data-uid="${card.uid}"` : '';
  return `<div class="${cls}"${style}${action} data-card-uid="${card.uid}" title="${esc(nameOf(card))}">
    <div class="cost">${def.type === 'curse' ? '—' : v.cost}</div>${key}
    <div class="cname">${esc(nameOf(card))}</div>
    <div class="cart">${cardArtSVG(def.art)}</div>
    <div class="ctype">${typeLine}</div>
    <div class="ctext">${def.text}</div>
    <div class="cback ${back.kind === 'poison' ? 'poison' : back.kind === 'safe' || back.kind === 'eaten' ? 'safe' : ''}">${back.text}</div>
    ${price}</div>`;
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><i style="width:${pct}%"></i><b>${Math.max(0, hp)} / ${maxHp}</b></div>`;
}

function topbar(run) {
  const node = run.currentNodeId ? nodeById(run, run.currentNodeId) : null;
  const floor = node ? node.row + 1 : 1;
  const relics = run.relics.map((id) => {
    const r = RELIC_DEFS[id];
    return `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${iconSVG(r.icon, '#5c3404')}</div>`;
  }).join('');
  return `<div class="topbar">
    <div class="logo">SECOND HELPING<small>FEED THE ENEMY</small></div>
    <div class="stat"><span style="color:#ff8a7a">${iconSVG('heart')}</span>${hpBar(run.hp, run.maxHp)}</div>
    <div class="stat"><span style="color:#ffd98a">${iconSVG('coin')}</span>${run.gold}<span class="lab">GOLD</span></div>
    <div class="stat">${floor} / 8<span class="lab">COURSE</span></div>
    <div class="relics">${relics}</div>
    <button class="topbtn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="topbtn" data-action="mute" id="mutebtn">Sound</button>
  </div>`;
}

function titleScreen(run) {
  return `<div class="scene hall"><div class="floor"></div>
  <div class="titlewrap">
    <div class="gametitle">SECOND<br>HELPING</div>
    <div class="gamesub">A roguelike deckbuilder where every card you play is <b>fed to the enemy</b> —
    and on its turn, it serves your own cards back at you, chewed.</div>
    <div class="hookrow">
      <div class="hook"><h3>1 · Feed them</h3><p>Attacks and Skills land in the enemy's <b>Belly</b>. It serves them back front-first, numbers halved. Big hits come home.</p></div>
      <div class="hook"><h3>2 · Poison the menu</h3><p><b>Tainted</b> cards are weak in your hand and lethal in theirs: served back, they poison the eater. Heavy cards clog its Appetite.</p></div>
      <div class="hook"><h3>3 · Stuff them silly</h3><p>Fill an enemy to its <b>Full</b> limit and it is <b>Stuffed</b>: no serving, no bite, 10 damage, and it coughs your cards back.</p></div>
    </div>
    <button class="bigbtn" data-action="start">TAKE YOUR SEAT</button>
    <div class="controlsline">Mouse or touch: click a card to play it · click an enemy to target it · Keys 1-9 play cards, Space ends the turn · Seed ${run.seed}</div>
  </div></div>`;
}

const NODE_META = {
  battle: ['sword', 'BATTLE'], elite: ['elite', 'ELITE'], rest: ['rest', 'REST'],
  shop: ['shop', 'SHOP'], event: ['event', 'EVENT'], boss: ['boss', 'THE DUKE'],
};

function mapScreen(run) {
  const avail = new Set(availableNodes(run).map((n) => n.id));
  const W = 780; const H = 545;
  const pos = (n) => ({ x: (n.col + 0.5) * (W / 3), y: 505 - n.row * 65 });
  let edges = '';
  for (const node of run.map) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(nodeById(run, nextId));
      const live = node.done && avail.has(nextId);
      const walked = node.done && nodeById(run, nextId).done;
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${live ? '#ffd98a' : walked ? '#c98a5a' : '#6b4a5e'}" stroke-width="${live ? 5 : 3.5}" stroke-dasharray="${live ? '0' : '8 7'}" stroke-linecap="round"/>`;
    }
  }
  const nodes = run.map.map((node) => {
    const p = pos(node);
    const [icon, label] = NODE_META[node.type];
    const state = node.id === run.currentNodeId && !node.done ? 'current'
      : node.done ? 'done' : avail.has(node.id) ? 'avail' : 'locked';
    const action = avail.has(node.id) ? ` data-action="node" data-id="${node.id}"` : '';
    return `<div class="node ${node.type} ${state}" style="left:${p.x}px;top:${p.y}px"${action} title="${label}">
      ${iconSVG(icon)}<div class="nlab">${label}</div></div>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([type, [, label]]) =>
    `<div><span class="dot" style="background:${{ battle: '#c94f36', elite: '#8a5fc9', rest: '#2e8f57', shop: '#e8a812', event: '#2e7a8f', boss: '#8f1408' }[type]}"></span>${label}</div>`).join('');
  return topbar(run) + `<div class="scene hall"><div class="floor"></div>
  <div class="mapwrap">
    <div class="maphead"><h2>THE MENU</h2>
    <p>${run.currentNodeId ? 'Choose your next course. Every road ends at the Duke\u2019s table.' : 'Eight courses stand between you and the Duke of Second Helpings. Choose your first room.'}</p></div>
    <div class="legend"><b>ROOMS</b>${legend}</div>
    <div class="mapboard"><svg class="edges" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${edges}</svg>${nodes}</div>
  </div></div>`;
}

function intentHTML(run, enemy) {
  if (enemy.hp <= 0) return '';
  const plan = planEnemyTurn(run, enemy);
  if (plan.stuffed) {
    return `<div class="intent stuffed"><div class="ititle">INTENT</div>
      <div class="iline">${iconSVG('belly', '#2e6b1e')} STUFFED — skips its turn, takes <span class="num">10</span></div></div>`;
  }
  const lines = [];
  for (const card of plan.serves.slice(0, 2)) {
    const back = servedBack(card);
    if (back.kind === 'poison') {
      const amount = enemy.taintResist ? Math.ceil(back.amount / 2) : back.amount;
      lines.push(`<div class="iline poison">${iconSVG('skull', '#2e6b1e')} ${esc(nameOf(card))} → poisons itself <span class="num">${amount}</span></div>`);
    } else if (back.kind === 'damage') {
      const per = Math.max(1, Math.floor((back.amount + enemy.fury) * (enemy.weak > 0 ? 0.75 : 1)));
      lines.push(`<div class="iline">${iconSVG('sword', '#b3241a')} ${esc(nameOf(card))} → <span class="num">${per}${back.hits > 1 ? ' x ' + back.hits : ''}</span> damage to you</div>`);
    } else if (back.kind === 'block') {
      lines.push(`<div class="iline">${iconSVG('shield', '#2e6b9e')} ${esc(nameOf(card))} → gains <span class="num">${back.amount}</span> Block</div>`);
    } else {
      lines.push(`<div class="iline">${iconSVG('belly', '#96662e')} Serves back ${esc(nameOf(card))}</div>`);
    }
  }
  if (plan.serves.length > 2) {
    lines.push(`<div class="iline">${iconSVG('belly', '#96662e')} …and ${plan.serves.length - 2} more from its belly</div>`);
  }
  if (plan.bite) {
    lines.push(`<div class="iline">${iconSVG('bite', '#b3241a')} Then bites for <span class="num">${plan.bite.dmg}${plan.bite.hits > 1 ? ' x ' + plan.bite.hits : ''}</span></div>`);
  } else if (plan.clogged && plan.nextCard) {
    lines.push(`<div class="iline">${iconSVG('belly', '#96662e')} Still chewing ${esc(nameOf(plan.nextCard))} — no bite</div>`);
  }
  if (lines.length === 0) {
    lines.push(`<div class="iline">${iconSVG('bite', '#b3241a')} Bites for <span class="num">${enemy.bite}</span></div>`);
  }
  return `<div class="intent"><div class="ititle">INTENT · APPETITE ${enemy.appetite}</div>${lines.join('')}</div>`;
}

function badgesHTML(items) {
  return `<div class="badges">${items.filter(Boolean).join('')}</div>`;
}
function badge(cls, icon, text) {
  return `<span class="badge ${cls}">${iconSVG(icon)}${text}</span>`;
}

function bellyHTML(enemy) {
  if (enemy.hp <= 0) return '';
  if (enemy.belly.length === 0) {
    return `<div class="belly"><span class="blab">BELLY</span><span class="bellyempty">empty — feed it!</span></div>`;
  }
  const minis = enemy.belly.slice(0, 6).map((card, i) => {
    const def = defOf(card);
    const back = servedBack(card);
    const bg = def.taint ? '' : def.type === 'attack' ? 'background:linear-gradient(160deg,#e87a4a,#a83c1c)'
      : 'background:linear-gradient(160deg,#3f9d94,#22665f)';
    const glyph = back.kind === 'poison' ? '☠' : back.kind === 'damage' ? back.amount : back.kind === 'block' ? '⛨' : '•';
    return `<div class="minicard ${def.taint ? 'tainted' : ''} ${i === 0 ? 'next' : ''}" style="${bg}" title="${esc(nameOf(card))} — ${esc(back.text)}">${glyph}<small>${esc(def.name.split(' ')[0])}</small></div>`;
  }).join('');
  const more = enemy.belly.length > 6 ? `<span class="blab">+${enemy.belly.length - 6}</span>` : '';
  return `<div class="belly"><span class="blab">BELLY →</span>${minis}${more}</div>`;
}

function enemyHTML(run, enemy, left) {
  const combat = run.combat;
  const targeted = combat.targetUid === enemy.uid && enemy.hp > 0 && aliveEnemies(combat).length > 1;
  const fullLimit = enemy.fullMax - (run.relics.includes('antacid') ? 2 : 0);
  const badges = badgesHTML([
    enemy.block > 0 ? badge('b-block', 'shield', enemy.block + ' Block') : '',
    badge('b-full', 'belly', 'Full ' + enemy.full + '/' + fullLimit),
    enemy.burn > 0 ? badge('b-burn', 'flame', enemy.burn + ' Burn') : '',
    enemy.vuln > 0 ? badge('b-vuln', 'down', enemy.vuln + ' Vulnerable') : '',
    enemy.weak > 0 ? badge('b-weak', 'down', enemy.weak + ' Weak') : '',
    enemy.fury > 0 ? badge('b-fury', 'up', enemy.fury + ' Fury') : '',
  ]);
  return `<div class="fighter enemy ${enemy.hp <= 0 ? 'dead' : ''} ${targeted ? 'targeted' : ''}"
    style="left:${left}px;top:140px" data-fighter="${enemy.uid}" data-action="target" data-id="${enemy.uid}">
    ${intentHTML(run, enemy)}
    <div class="body">${creatureSVG(enemy.art)}</div>
    <div class="shadow"></div><div class="targetring"></div>
    <div class="nameplate">${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp)}
    ${badges}
    ${bellyHTML(enemy)}
  </div>`;
}

function combatScreen(run) {
  const combat = run.combat;
  const p = combat.player;
  const enemies = combat.enemies;
  const enemyLefts = enemies.length === 1 ? [820] : [640, 950];
  const playerBadges = badgesHTML([
    p.block > 0 ? badge('b-block', 'shield', p.block + ' Block') : '',
    p.fury > 0 ? badge('b-fury', 'up', p.fury + ' Fury') : '',
    p.powers.simmer ? badge('b-burn', 'flame', 'Slow Simmer') : '',
    p.powers.castIron ? badge('b-block', 'shield', 'Cast-Iron') : '',
    p.powers.pepperMill ? badge('b-fury', 'up', 'Pepper Mill') : '',
  ]);
  const hand = combat.hand.map((card, i) => {
    const mid = (combat.hand.length - 1) / 2;
    const off = i - mid;
    const style = `--tx:${off * 122}px;--ty:${Math.abs(off) * 13}px;--rot:${off * 4.2}deg;z-index:${10 + i}`;
    return cardHTML(card, {
      style, key: i + 1, action: 'card',
      unaffordable: valuesOf(card).cost > p.energy || defOf(card).type === 'curse',
    });
  }).join('');
  return topbar(run) + `<div class="scene hall"><div class="floor"></div><div class="tablecloth"></div>
  <div class="fighter" style="left:96px;top:140px" data-fighter="player">
    <div class="body">${chefSVG()}</div>
    <div class="shadow"></div>
    <div class="nameplate">You, the Chef-Knight</div>
    ${hpBar(run.hp, run.maxHp)}
    ${playerBadges}
  </div>
  ${enemies.map((enemy, i) => enemyHTML(run, enemy, enemyLefts[i])).join('')}
  <div class="logline">${esc(run.log)}</div>
  <div class="handzone">
    <div class="energyorb"><div class="enum">${p.energy}</div><div class="elab">ENERGY</div></div>
    <div class="pile draw"><div class="pnum">${combat.drawPile.length}</div><div class="plab">DRAW PILE</div></div>
    <div class="pile discard"><div class="pnum">${combat.discardPile.length}</div><div class="plab">DISCARD</div></div>
    <div class="hand">${hand}</div>
    <button class="endturn" data-action="endturn" ${combat.over ? 'disabled' : ''}>END TURN ▸</button>
  </div></div>`;
}

function rewardScreen(run) {
  const reward = run.reward;
  const cards = reward.cards.map((card) => cardHTML(card, { static: true, action: 'reward-card' })).join('');
  const relicLine = reward.relic
    ? `<div class="sub">The elite drops <b>${esc(RELIC_DEFS[reward.relic].name)}</b> — ${esc(RELIC_DEFS[reward.relic].text)}</div>` : '';
  return topbar(run) + `<div class="scene hall"><div class="floor"></div>
  <div class="choicewrap">
    <h2>COURSE CLEARED</h2>
    <div class="sub">You pocket <b>${reward.gold} gold</b>. Add one card to your deck — remember, whatever you play gets fed back.</div>
    ${relicLine}
    <div class="cardrow">${cards}</div>
    <div class="choicebtns"><button class="choicebtn" data-action="reward-skip">Skip the card<small>Take 8 extra gold instead</small></button></div>
  </div></div>`;
}

function shopScreen(run) {
  const shop = run.shop;
  const cards = shop.cards.map((offer) => cardHTML(offer.card, {
    static: true, action: 'shop-card', price: offer.price,
    unaffordable: run.gold < offer.price || offer.sold,
  })).join('');
  const relicBtn = shop.relic
    ? `<button class="choicebtn" data-action="shop-relic" ${run.gold < shop.relicPrice || shop.relicSold ? 'disabled' : ''}>
       ${esc(RELIC_DEFS[shop.relic].name)} — ${shop.relicPrice} gold<small>${esc(RELIC_DEFS[shop.relic].text)}</small></button>` : '';
  return topbar(run) + `<div class="scene hall"><div class="floor"></div>
  <div class="choicewrap">
    <h2>THE PANTRY</h2>
    <div class="sub">“Fresh cards, fair prices. The tainted ones are on special — the Duke hates them.” You have <b>${run.gold} gold</b>.</div>
    <div class="cardrow">${cards}</div>
    <div class="choicebtns">
      ${relicBtn}
      <button class="choicebtn" data-action="shop-remove" ${run.gold < 50 ? 'disabled' : ''}>Scrape out a card — 50 gold<small>Remove one card from your deck for good</small></button>
      <button class="choicebtn" data-action="leave">Leave the pantry</button>
    </div>
  </div></div>`;
}

function restScreen(run) {
  const heal = Math.round(run.maxHp * 0.32);
  return topbar(run) + `<div class="scene hall"><div class="floor"></div>
  <div class="choicewrap">
    <h2>A QUIET CORNER</h2>
    <div class="sub">A cold stove, a warm chair, nobody trying to eat your deck. You have ${run.hp} / ${run.maxHp} HP.</div>
    <div class="choicebtns" style="margin-top:44px">
      <button class="choicebtn" data-action="rest-heal">Rest and eat<small>Heal ${heal} HP</small></button>
      <button class="choicebtn" data-action="rest-upgrade">Sharpen a recipe<small>Upgrade one card: its numbers grow by 3</small></button>
      <button class="choicebtn" data-action="rest-scrape">Scrape the pans<small>Remove one card from your deck</small></button>
    </div>
  </div></div>`;
}

function eventScreen(run) {
  const event = run.event;
  const choices = event.choices.map((choice, i) =>
    `<button class="choicebtn" data-action="event-choice" data-id="${i}">${esc(choice.label)}<small>${esc(choice.hint)}</small></button>`).join('');
  return topbar(run) + `<div class="scene hall"><div class="floor"></div>
  <div class="choicewrap">
    <h2>${esc(event.title)}</h2>
    <div class="sub">${esc(event.text)}</div>
    <div class="choicebtns" style="margin-top:44px">${choices}</div>
  </div></div>`;
}

function endScreen(run, won) {
  const s = run.stats;
  const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  const stats = [
    [s.fightsWon, 'Fights won'], [s.cardsFed, 'Cards fed'], [s.stuffed, 'Enemies stuffed'],
    [s.poisonDamage, 'Poison damage'], [run.deck.length, 'Cards in deck'], [minutes + ' min', 'At the table'],
  ].map(([v, k]) => `<div class="endstat"><div class="v">${v}</div><div class="k">${k}</div></div>`).join('');
  return topbar(run) + `<div class="scene hall"><div class="floor"></div>
  <div class="choicewrap">
    <h2>${won ? 'THE DUKE IS STUFFED' : 'YOU ARE THE SECOND HELPING'}</h2>
    <div class="sub">${won
      ? 'MAW, Duke of Second Helpings, waves a tiny white napkin. The Hungry Court applauds with its mouths full. Dinner is over — and you were never on the menu.'
      : 'The court dines well tonight. Somewhere in the belly of the beast, your best cards are being served back to no one.'}</div>
    <div class="endstats">${stats}</div>
    <div class="choicebtns"><button class="bigbtn" data-action="restart" style="margin-top:0">DINE AGAIN</button></div>
  </div></div>`;
}

export function render(run) {
  const screens = {
    title: titleScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen,
    shop: shopScreen, rest: restScreen, event: eventScreen,
    victory: (r) => endScreen(r, true), defeat: (r) => endScreen(r, false),
  };
  app().innerHTML = (screens[run.screen] || titleScreen)(run);
}

export function renderDeckOverlay(run, mode) {
  const overlay = document.getElementById('overlay');
  const titles = {
    view: 'YOUR DECK', upgrade: 'UPGRADE WHICH CARD?', remove: 'REMOVE WHICH CARD?',
  };
  const cards = run.deck.map((card) => cardHTML(card, {
    static: true, action: mode === 'view' ? '' : 'deck-pick',
  })).join('');
  overlay.className = 'on';
  overlay.innerHTML = `<div class="modal"><h2>${titles[mode]} (${run.deck.length})</h2>
    <div class="deckgrid">${cards}</div>
    <button class="choicebtn" data-action="close-overlay">Close</button></div>`;
}

export function closeOverlay() {
  const overlay = document.getElementById('overlay');
  overlay.className = '';
  overlay.innerHTML = '';
}

export function toast(text) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = text;
  fx().appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

function fighterCenter(uid) {
  const el = document.querySelector(`[data-fighter="${uid}"]`);
  if (!el) return { x: 640, y: 300 };
  return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + 120 };
}

export function applyEvents(events) {
  let stagger = 0;
  for (const event of events) {
    if (event.kind === 'sfx') {
      if (sfx[event.name]) sfx[event.name]();
    } else if (event.kind === 'floater') {
      const pos = fighterCenter(event.target);
      const el = document.createElement('div');
      el.className = 'floater ' + event.cls;
      el.textContent = event.text;
      el.style.left = (pos.x + (Math.random() * 70 - 35)) + 'px';
      el.style.top = (pos.y - 78) + 'px';
      el.style.animationDelay = stagger + 'ms';
      stagger += 150;
      fx().appendChild(el);
      setTimeout(() => el.remove(), 1600 + stagger);
    } else if (event.kind === 'hit' || event.kind === 'lunge') {
      const el = document.querySelector(`[data-fighter="${event.uid}"]`);
      if (el) {
        el.classList.remove(event.kind);
        void el.offsetWidth;
        el.classList.add(event.kind);
        setTimeout(() => el.classList.remove(event.kind), 520);
      }
    } else if (event.kind === 'banner') {
      const el = document.createElement('div');
      el.className = 'turnbanner';
      el.textContent = event.text;
      fx().appendChild(el);
      setTimeout(() => el.remove(), 1300);
    } else if (event.kind === 'fly') {
      const pos = fighterCenter(event.toUid);
      const el = document.createElement('div');
      el.className = 'flycard';
      el.textContent = '🍽';
      el.style.background = event.cardClass === 'tainted'
        ? 'linear-gradient(160deg,#a5e85a,#4a701c)'
        : event.cardClass === 'attack'
          ? 'linear-gradient(160deg,#ffb37a,#a83c1c)'
          : 'linear-gradient(160deg,#a8e6dd,#22665f)';
      el.style.left = '603px';
      el.style.top = '470px';
      el.style.transform = 'rotate(-6deg) scale(1)';
      fx().appendChild(el);
      requestAnimationFrame(() => {
        el.style.left = (pos.x - 37) + 'px';
        el.style.top = (pos.y + 130) + 'px';
        el.style.transform = 'rotate(14deg) scale(.45)';
        el.style.opacity = '0.25';
      });
      setTimeout(() => el.remove(), 620);
    } else if (event.kind === 'shake') {
      const el = document.querySelector(`[data-card-uid="${event.uid}"]`);
      if (el && el.animate) {
        el.animate(
          [{ marginLeft: '0' }, { marginLeft: '-9px' }, { marginLeft: '9px' }, { marginLeft: '0' }],
          { duration: 260 },
        );
      }
    }
  }
}
