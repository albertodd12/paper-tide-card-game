// Paper Tide — the Paper Fox. One job: choose the Fox's plays, and preview
// them honestly. foxPlan() runs the real chooser on a clone of next turn, so
// the big "FOX PLANS" banner is a promise the player can guard or fold against.

import { CARDS } from './config.js';
import { beginTurn, cloneGame, foldCard, playCard } from './state.js';

function scorePlay(g, card) {
  const fox = g.fox;
  const you = g.you;
  if (card.kind === 'strike') {
    const through = Math.max(0, card.power - you.shield);
    return through * 2 + (through >= you.life ? 100 : 0) + card.power * 0.2;
  }
  if (card.kind === 'guard') return card.power * (fox.life <= 10 ? 1.1 : 0.55);
  if (card.kind === 'mend') {
    const missing = fox.maxLife - fox.life;
    return Math.min(card.power, missing) * 1.4;
  }
  return 5; // surge: cards and ink are always useful
}

// Greedy chooser shared by the real turn and the preview. Mutates g.
// Returns the list of events it performed.
export function foxChoosePlays(g) {
  const events = [];
  let guard = 0;
  while (g.phase === 'play' && guard < 12) {
    guard += 1;
    let best = -1;
    let bestScore = 2.5;
    g.fox.hand.forEach((id, i) => {
      const card = CARDS[id];
      if (card.cost > g.fox.ink) return;
      const s = scorePlay(g, card) / (0.6 + card.cost * 0.4);
      if (s > bestScore) { bestScore = s; best = i; }
    });
    if (best === -1) break;
    const ev = playCard(g, 'fox', best);
    if (!ev) break;
    events.push(ev);
  }
  // If nothing was playable, the Fox folds its cheapest card for the gift,
  // exactly the trick the player has. Readable, fair, counterable.
  if (events.length === 0 && g.phase === 'play' && g.fox.hand.length > 0) {
    let cheapest = 0;
    g.fox.hand.forEach((id, i) => {
      if (CARDS[id].cost < CARDS[g.fox.hand[cheapest]].cost) cheapest = i;
    });
    const ev = foldCard(g, 'fox', cheapest);
    if (ev) events.push(ev);
  }
  return events;
}

// What the Fox will do on its next turn, computed on a clone: totals the
// player can read at a glance and answer with guard, mend or a fold.
export function foxPlan(g) {
  const sim = cloneGame(g);
  sim.phase = 'play';
  const handBefore = sim.fox.hand.length;
  beginTurn(sim, 'fox');
  // The preview must not invent the card the Fox will draw: plan from the
  // hand it holds now, with next turn's ink. The banner stays honest.
  if (sim.fox.hand.length > handBefore) sim.fox.hand.pop();
  const events = foxChoosePlays(sim);
  const plan = { damage: 0, shield: 0, heal: 0, cards: events.length, lethal: false };
  for (const ev of events) {
    if (ev.type === 'fold') {
      if (ev.foldKind === 'shield') plan.shield += 3;
      if (ev.foldKind === 'heal') plan.heal += 2;
    } else if (ev.card.kind === 'strike') plan.damage += ev.power;
    else if (ev.card.kind === 'guard') plan.shield += ev.power;
    else if (ev.card.kind === 'mend') plan.heal += ev.power;
  }
  plan.lethal = plan.damage - g.you.shield >= g.you.life && plan.damage > 0;
  return plan;
}
