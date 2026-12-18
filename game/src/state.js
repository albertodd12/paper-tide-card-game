// Paper Tide — duel state and rules. Pure logic, no DOM: the same functions
// drive the browser game and the headless balance simulation.

import { CARDS, SUITS, RULES, buildDeckIds } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(ids, rng) {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeSide(rng, life = RULES.life) {
  return {
    life, maxLife: life, shield: 0,
    ink: RULES.startInk, maxInk: RULES.startInk,
    deck: shuffled(buildDeckIds(), rng), hand: [], discard: [],
  };
}

export function newGame(seed = 1, foxBonusLife = 0) {
  const rng = makeRng(seed);
  const g = {
    seed, rng, phase: 'title', turn: 1, active: 'you',
    you: makeSide(rng), fox: makeSide(rng, RULES.foxLife),
    selected: 0, lastSuit: null, chain: 0, foldsUsed: 0,
    tray: [], toast: '', winner: null,
    stats: { dealt: 0, taken: 0, played: 0, folded: 0, bestChain: 0 },
    foxBonusLife,
  };
  g.fox.life += foxBonusLife;
  g.fox.maxLife += foxBonusLife;
  drawCards(g, 'you', RULES.handSize);
  drawCards(g, 'fox', RULES.handSize);
  return g;
}

export function drawCards(g, side, n) {
  const s = g[side];
  for (let i = 0; i < n; i += 1) {
    if (s.deck.length === 0) {
      if (s.discard.length === 0) return;
      s.deck = shuffled(s.discard, g.rng);
      s.discard = [];
    }
    if (s.hand.length < 8) s.hand.push(s.deck.pop());
  }
}

export function chainBonusFor(g, card) {
  return g.lastSuit === card.suit && g.chain >= 1 ? RULES.chainBonus : 0;
}

export function canPlay(g, side, index) {
  const s = g[side];
  const card = CARDS[s.hand[index]];
  return Boolean(card) && card.cost <= s.ink && g.phase === 'play';
}

export function canFold(g, side) {
  return g.phase === 'play' && (side !== 'you' || g.foldsUsed < RULES.foldsPerTurn);
}

function applyDamage(g, targetSide, amount) {
  const t = g[targetSide];
  const blocked = Math.min(t.shield, amount);
  t.shield -= blocked;
  const through = amount - blocked;
  t.life = Math.max(0, t.life - through);
  return { blocked, through };
}

function checkEnd(g) {
  if (g.fox.life <= 0) { g.phase = 'win'; g.winner = 'you'; }
  else if (g.you.life <= 0) { g.phase = 'loss'; g.winner = 'fox'; }
  return g.phase !== 'play';
}

// Play hand[index] for its big number. Returns an event describing what
// happened, for animation and sound; null if the play is illegal.
export function playCard(g, side, index) {
  if (!canPlay(g, side, index)) return null;
  const me = g[side];
  const foeSide = side === 'you' ? 'fox' : 'you';
  const [id] = me.hand.splice(index, 1);
  const card = CARDS[id];
  me.ink -= card.cost;
  const bonus = side === 'you' ? chainBonusFor(g, card) : 0;
  if (side === 'you') {
    g.chain = g.lastSuit === card.suit ? g.chain + 1 : 1;
    g.lastSuit = card.suit;
    g.stats.bestChain = Math.max(g.stats.bestChain, g.chain);
    g.stats.played += 1;
  }
  const power = card.power + bonus;
  const ev = { type: 'play', side, card, bonus, power, blocked: 0, through: 0 };
  if (card.kind === 'strike') {
    const hit = applyDamage(g, foeSide, power);
    ev.blocked = hit.blocked; ev.through = hit.through;
    if (side === 'you') g.stats.dealt += hit.through; else g.stats.taken += hit.through;
  } else if (card.kind === 'guard') {
    me.shield += power;
  } else if (card.kind === 'mend') {
    me.life = Math.min(me.maxLife, me.life + power);
  } else if (card.kind === 'surge') {
    drawCards(g, side, 2);
    me.ink = Math.min(me.maxInk + 2, me.ink + 1);
  }
  me.discard.push(id);
  g.tray = [{ side, id, folded: false }, ...g.tray].slice(0, 3);
  checkEnd(g);
  return ev;
}

// Fold hand[index] into origami: free, twice a turn, suit decides the gift.
export function foldCard(g, side, index) {
  const me = g[side];
  const id = me.hand[index];
  if (!id || !canFold(g, side)) return null;
  me.hand.splice(index, 1);
  const card = CARDS[id];
  const kind = SUITS[card.suit].foldKind;
  if (kind === 'draw') drawCards(g, side, 1);
  else if (kind === 'ink') me.ink = Math.min(me.maxInk + 2, me.ink + 1);
  else if (kind === 'heal') me.life = Math.min(me.maxLife, me.life + 2);
  else if (kind === 'shield') me.shield += 3;
  if (side === 'you') { g.foldsUsed += 1; g.stats.folded += 1; }
  me.discard.push(id);
  g.tray = [{ side, id, folded: true }, ...g.tray].slice(0, 3);
  return { type: 'fold', side, card, foldKind: kind };
}

export function beginTurn(g, side) {
  const s = g[side];
  s.shield = 0;
  s.maxInk = Math.min(RULES.maxInk, RULES.startInk + Math.floor((g.turn - 1) / 2));
  s.ink = s.maxInk;
  drawCards(g, side, 1);
  if (side === 'you') { g.lastSuit = null; g.chain = 0; g.foldsUsed = 0; g.selected = 0; }
}

export function cloneGame(g) {
  const copy = JSON.parse(JSON.stringify({ ...g, rng: undefined }));
  copy.rng = makeRng(g.seed + g.turn * 7919);
  return copy;
}
