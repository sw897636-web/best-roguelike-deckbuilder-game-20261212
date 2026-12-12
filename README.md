# Second Helping

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sw897636-web/best-roguelike-deckbuilder-game-20261212.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sw897636-web/best-roguelike-deckbuilder-game-20261212/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/sw897636-web/best-roguelike-deckbuilder-game-20261212/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**Play it:** https://sw897636-web.github.io/best-roguelike-deckbuilder-game-20261212/game/

A roguelike deckbuilder with one rule that changes everything: **every card
you play is fed to the enemy.** It lands in their Belly, and on their turn
they serve your own cards back at you — chewed, so the numbers halve. Play a
15-damage cleaver and you will eat 7 of it yourself.

So build a menu they regret ordering:

- **Tainted cards** are weak in your hand and lethal in theirs: served back,
  they poison the eater instead of hurting you.
- **Heavy cards** clog the enemy's Appetite, so it spends its turn chewing
  instead of biting.
- **Stuff them**: fill an enemy to its Full limit and it skips its turn,
  takes 10 damage, and coughs your cards back into your discard pile.
- **Powers are eaten whole** and never served back. Exhaust cards are never
  fed at all.

Eight courses of branching dining rooms — battles, elites, rests, a pantry
shop, strange events — end at the table of MAW, Duke of Second Helpings.
27 cards, 8 enemies, 8 relics, seeded runs (`?seed=12345`), keyboard
(1-9 play, Space ends turn) and mouse/touch, synthesized sound, no network,
no assets: every picture is hand-drawn inline SVG.

## Layout

- `game/` — the playable static game (`game/index.html`, no build step)
  - `game/src/cards.js` — the card pool and the served-back rules
  - `game/src/enemies.js` — the diners: Bite, Appetite, Full limits
  - `game/src/relics.js` — tableware with opinions
  - `game/src/state.js` — seeded rng, run state, the branching map
  - `game/src/combat.js` — the turn engine: feeding, serving back, Stuffed
  - `game/src/render.js` — every screen, intents, bellies, floating numbers
  - `game/src/art.js` — all artwork as inline SVG
  - `game/src/audio.js` — synthesized WebAudio sound effects
  - `game/src/main.js` — boot, input, room flow, rewards and events
- `main.ts` — the make.fun hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — four real renders of the game at 1280x720

Built for the [make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
"best roguelike deckbuilder game" bounty. MIT licensed.
