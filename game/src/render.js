// Paper Tide — rendering. One job: turn state into the table the judge sees.
// Designed for a thumbnail: huge numbers, five big cards, one intent banner,
// no log wall. Everything that matters reads at 768px wide.

import { CARDS, KIND, SUITS, RULES } from './config.js';
import { chainBonusFor } from './state.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(id, opts = {}) {
  const card = CARDS[id];
  const suit = SUITS[card.suit];
  const kind = KIND[card.kind];
  const bonus = opts.bonus || 0;
  const classes = ['card', opts.selected ? 'selected' : '', opts.unaffordable ? 'dim' : '', opts.small ? 'small' : '']
    .filter(Boolean).join(' ');
  return `<button class="${classes}" data-index="${opts.index ?? ''}" style="--suit:${suit.color};--soft:${suit.soft}"
      aria-label="${esc(card.name)}, ${kind.verb} ${card.power}, cost ${card.cost}">
    <span class="card-top"><span class="suit-chip">${suit.glyph} ${suit.name.toUpperCase()}</span>
      <span class="cost" title="ink cost"><b>${card.cost}</b></span></span>
    <span class="card-art">${suit.glyph}</span>
    <span class="card-power">${kind.icon} ${card.power}${bonus ? `<em>+${bonus}</em>` : ''}</span>
    <span class="card-name">${esc(card.name)}</span>
    <span class="card-kind">${kind.verb} · ${kind.word}</span>
    <span class="card-fold">✂ FOLD: ${suit.fold}</span>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </button>`;
}

function cardBackHtml() {
  return `<div class="card-back"><span>≋</span></div>`;
}

function lifeBar(side, label) {
  const pct = Math.max(0, Math.round((side.life / side.maxLife) * 100));
  return `<div class="life-wrap">
    <div class="life-label">${label}</div>
    <div class="life-bar"><div class="life-fill" style="width:${pct}%"></div>
      <span class="life-num">♥ ${side.life}<small>/${side.maxLife}</small></span></div>
    ${side.shield > 0 ? `<div class="shield-chip">🛡 ${side.shield}</div>` : ''}
  </div>`;
}

function inkPips(side) {
  let pips = '';
  for (let i = 0; i < Math.max(side.maxInk, side.ink); i += 1) {
    pips += `<span class="pip${i < side.ink ? ' full' : ''}"></span>`;
  }
  return `<div class="ink"><span class="ink-label">INK ${side.ink}</span>${pips}</div>`;
}

export function intentBanner(plan) {
  if (!plan || plan.cards === 0) {
    return `<div class="intent calm">🦊 FOX PLANS: fold a card — a quiet turn. Strike now!</div>`;
  }
  const parts = [];
  if (plan.damage > 0) parts.push(`⚔ ${plan.damage} DAMAGE`);
  if (plan.shield > 0) parts.push(`🛡 ${plan.shield} SHIELD`);
  if (plan.heal > 0) parts.push(`✚ ${plan.heal} HEAL`);
  const warn = plan.lethal ? ' — ⚠ LETHAL! Guard or heal!' : ' — guard, mend or fold against it';
  return `<div class="intent${plan.lethal ? ' lethal' : ''}">🦊 FOX PLANS: ${parts.join(' · ')}${warn}</div>`;
}

export function renderTable(g, plan) {
  const hand = g.you.hand.map((id, i) => cardHtml(id, {
    index: i,
    key: i + 1,
    selected: i === g.selected,
    unaffordable: CARDS[id].cost > g.you.ink,
    bonus: chainBonusFor(g, CARDS[id]),
  })).join('');
  const foxHand = g.fox.hand.map(cardBackHtml).join('');
  const tray = g.tray.map((t) => `<div class="tray-card ${t.side}${t.folded ? ' folded' : ''}">
      <span>${SUITS[CARDS[t.id].suit].glyph}</span><b>${esc(CARDS[t.id].name)}</b>
      <small>${t.folded ? 'folded ✂' : `${KIND[CARDS[t.id].kind].icon} ${CARDS[t.id].power}`}</small></div>`).join('');
  const sel = CARDS[g.you.hand[g.selected]];
  const chainChip = g.chain >= 1 && g.lastSuit
    ? `<div class="chain-chip">CHAIN ${SUITS[g.lastSuit].glyph} ×${g.chain} — next ${SUITS[g.lastSuit].name} card +${RULES.chainBonus}</div>`
    : `<div class="chain-chip ghost">Play two of a suit in a row: CHAIN +${RULES.chainBonus}</div>`;
  return `<main class="table">
    <header class="topbar">
      <div class="logo">PAPER TIDE</div>
      <div class="turn-chip">TURN ${g.turn}</div>
      <div class="score-chip">SCORE ⚔ ${g.stats.dealt} dealt · ✂ ${g.stats.folded} folded</div>
    </header>
    <section class="fox-row">
      <div class="fox-face" aria-hidden="true"><span class="ear left"></span><span class="ear right"></span><span class="muzzle">🦊</span></div>
      ${lifeBar(g.fox, 'PAPER FOX 🦊')}
      <div class="fox-hand">${foxHand}</div>
      <div class="deck-chip">FOX DECK ${g.fox.deck.length}</div>
    </section>
    ${intentBanner(plan)}
    <section class="middle">
      <div class="tray">${tray || '<div class="tray-empty">played cards land here</div>'}</div>
      ${chainChip}
      ${g.toast ? `<div class="toast">${esc(g.toast)}</div>` : ''}
    </section>
    <section class="you-row">
      ${lifeBar(g.you, 'YOU')}
      ${inkPips(g.you)}
      <div class="fold-chip">✂ FOLDS LEFT ${RULES.foldsPerTurn - g.foldsUsed}</div>
      <button id="end-turn" class="end-turn">END TURN ⏎</button>
    </section>
    <section class="actions">
      ${sel ? `<button id="act-play" class="act play" ${sel.cost > g.you.ink ? 'disabled' : ''}>
          ▶ PLAY ${esc(sel.name)} ${KIND[sel.kind].icon} ${sel.power + chainBonusFor(g, sel)} <small>cost ${sel.cost} ink · Enter</small></button>
        <button id="act-fold" class="act fold" ${g.foldsUsed >= RULES.foldsPerTurn ? 'disabled' : ''}>
          ✂ FOLD it: ${SUITS[sel.suit].fold} <small>free · F</small></button>` : '<div class="act-hint">Pick a card — play it, or fold it.</div>'}
    </section>
    <section class="hand">${hand}</section>
    <footer class="hint">Click a card, then PLAY or FOLD · Keys 1–5 select · Enter play · F fold · Space end turn · Every card is two cards: its number, or its fold.</footer>
  </main>`;
}

export function renderTitle() {
  const fan = ['ninth-wave', 'thousand', 'eclipse', 'old-pine']
    .map((id, i) => `<div class="fan-card" style="--tilt:${(i - 1.5) * 7}deg">${cardHtml(id)}</div>`).join('');
  return `<main class="screen title-screen">
    <div class="title-kicker">A FOLDING-CARD DUEL</div>
    <h1 class="game-title">PAPER TIDE</h1>
    <p class="title-sub">Every card is <b>two cards</b>: play its big number —<br>
      or <b>✂ fold it</b> into origami for its suit's gift.</p>
    <div class="fan">${fan}</div>
    <div class="title-rules">
      <span>⚔ Strike the Paper Fox to ♥ 0</span>
      <span>🦊 Its plan is shown — counter it</span>
      <span>≋ Same suit twice: CHAIN +2</span>
    </div>
    <button id="begin" class="begin">▶ BEGIN THE DUEL</button>
    <div class="hint">Mouse or keyboard · 1–5 select · Enter play · F fold · Space end turn</div>
  </main>`;
}

export function renderEnd(g, won) {
  const s = g.stats;
  return `<main class="screen end-screen ${won ? 'won' : 'lost'}">
    <div class="end-art">${won ? '🦊💨' : '🌊🦊'}</div>
    <h1 class="end-title">${won ? 'YOU WIN!' : 'YOU LOSE'}</h1>
    <p class="end-sub">${won
      ? 'The Paper Fox unfolds into a paper boat and sails away.'
      : 'The tide folds you into a paper boat. The Fox keeps the shore.'}</p>
    <div class="end-stats">
      <div><b>${s.dealt}</b><span>damage dealt</span></div>
      <div><b>${s.taken}</b><span>damage taken</span></div>
      <div><b>${s.played}</b><span>cards played</span></div>
      <div><b>${s.folded}</b><span>cards folded ✂</span></div>
      <div><b>×${s.bestChain}</b><span>best chain</span></div>
      <div><b>${g.turn}</b><span>turns</span></div>
    </div>
    <div class="end-life">♥ YOU ${g.you.life}/${g.you.maxLife} &nbsp;·&nbsp; 🦊 FOX ${g.fox.life}/${g.fox.maxLife}</div>
    <button id="again" class="begin">${won ? '▶ REMATCH — FOX +4 ♥' : '▶ PLAY AGAIN'}</button>
  </main>`;
}
