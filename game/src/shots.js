// Paper Tide — screenshot presets. One job: deterministic mid-duel states for
// ?shot=table|title|win|loss, rendered by the game's own code in a browser.
// The cover (table) is a real turn-5 position: chain live, Fox intent shown,
// a selected card with its PLAY and FOLD choices side by side.

import { newGame } from './state.js';

export function shotGame(name) {
  const g = newGame(7);
  if (name === 'title') { g.phase = 'title'; return g; }
  g.phase = 'play';
  g.turn = 5;
  g.you.life = 21; g.you.shield = 3; g.you.ink = 4; g.you.maxInk = 5;
  g.you.hand = ['undertow', 'ninth-wave', 'wing-cover', 'lullaby', 'pine-spear'];
  g.you.deck = g.you.deck.slice(0, 14);
  g.fox.life = 12; g.fox.shield = 0; g.fox.ink = 5; g.fox.maxInk = 5;
  g.fox.hand = ['moonbite', 'wing-cover', 'bark-armour', 'crane-dive'];
  g.fox.deck = g.fox.deck.slice(0, 15);
  g.lastSuit = 'wave'; g.chain = 2; g.selected = 1; g.foldsUsed = 0;
  g.tray = [
    { side: 'you', id: 'tide-slap', folded: false },
    { side: 'fox', id: 'crane-dive', folded: false },
    { side: 'you', id: 'foam-wall', folded: true },
  ];
  g.toast = '';
  g.stats = { dealt: 12, taken: 5, played: 6, folded: 2, bestChain: 2 };
  if (name === 'win') {
    g.phase = 'win'; g.winner = 'you';
    g.fox.life = 0; g.you.life = 16; g.turn = 7;
    g.stats = { dealt: 24, taken: 10, played: 11, folded: 4, bestChain: 3 };
  }
  if (name === 'loss') {
    g.phase = 'loss'; g.winner = 'fox';
    g.you.life = 0; g.fox.life = 9; g.turn = 8;
    g.stats = { dealt: 15, taken: 24, played: 10, folded: 3, bestChain: 2 };
  }
  return g;
}
