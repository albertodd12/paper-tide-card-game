// Paper Tide — suits, fold effects and the card pool. One job: the game's data.
// Every card can be PLAYED for its big number, or FOLDED (origami) for its
// suit's fold effect. That two-way choice is the whole game.

export const SUITS = {
  wave:  { name: 'Wave',  glyph: '≋', shape: '●', color: '#0e7c86', soft: '#d7f0f1', fold: 'draw 1',    foldKind: 'draw' },
  crane: { name: 'Crane', glyph: '▲', shape: '▲', color: '#d64533', soft: '#fbe3dc', fold: '+1 ink',     foldKind: 'ink' },
  moon:  { name: 'Moon',  glyph: '●', shape: '◆', color: '#3d4fa3', soft: '#e0e4f7', fold: 'heal 2',         foldKind: 'heal' },
  pine:  { name: 'Pine',  glyph: '◆', shape: '■', color: '#2e7d4f', soft: '#ddf0e2', fold: '+3 shield',  foldKind: 'shield' },
};

export const KIND = {
  strike: { verb: 'STRIKE', icon: '⚔', word: 'damage' },
  guard:  { verb: 'GUARD',  icon: '🛡', word: 'shield' },
  mend:   { verb: 'MEND',   icon: '✚', word: 'heal' },
  surge:  { verb: 'SURGE',  icon: '✦', word: 'draw + ink' },
};

// id, name, suit, kind, cost (ink), power (the big number)
const ROWS = [
  ['tide-slap',    'Tide Slap',    'wave',  'strike', 1, 4],
  ['undertow',     'Undertow',     'wave',  'strike', 2, 7],
  ['ninth-wave',   'Ninth Wave',   'wave',  'strike', 3, 11],
  ['foam-wall',    'Foam Wall',    'wave',  'guard',  1, 5],
  ['moonpool',     'Moonpool',     'wave',  'mend',   2, 6],
  ['crane-dive',   'Crane Dive',   'crane', 'strike', 1, 5],
  ['paper-beak',   'Paper Beak',   'crane', 'strike', 2, 8],
  ['thousand',     'Thousand Cranes', 'crane', 'strike', 4, 14],
  ['wing-cover',   'Wing Cover',   'crane', 'guard',  2, 8],
  ['first-flight', 'First Flight', 'crane', 'surge',  1, 2],
  ['moonbite',     'Moonbite',     'moon',  'strike', 2, 7],
  ['eclipse',      'Eclipse',      'moon',  'strike', 3, 10],
  ['night-veil',   'Night Veil',   'moon',  'guard',  2, 9],
  ['lullaby',      'Lullaby',      'moon',  'mend',   1, 5],
  ['full-moon',    'Full Moon',    'moon',  'mend',   3, 11],
  ['pine-spear',   'Pine Spear',   'pine',  'strike', 1, 4],
  ['falling-pine', 'Falling Pine', 'pine',  'strike', 3, 11],
  ['bark-armour',  'Bark Armour',  'pine',  'guard',  1, 6],
  ['old-pine',     'The Old Pine', 'pine',  'guard',  3, 13],
  ['pine-tea',     'Pine Tea',     'pine',  'mend',   2, 7],
];

export const CARDS = Object.fromEntries(ROWS.map(([id, name, suit, kind, cost, power]) => [
  id, { id, name, suit, kind, cost, power },
]));

// A 26-card deck: every card once, plus a second copy of the six cheap ones,
// so early turns always have a real play-or-fold decision.
export function buildDeckIds() {
  const cheap = ROWS.filter((r) => r[4] === 1).map((r) => r[0]);
  return [...ROWS.map((r) => r[0]), ...cheap];
}

export const RULES = {
  life: 28,
  foxLife: 22,
  handSize: 5,
  startInk: 3,
  maxInk: 6,
  foldsPerTurn: 2,
  chainBonus: 2,
};
