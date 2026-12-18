// Paper Tide — boot and turn flow. One job: wire state, Fox, render, input
// and sound into a playable duel. Rules live in state.js, Fox in ai.js.

import { foxChoosePlays, foxPlan } from './ai.js';
import { sounds } from './audio.js';
import { bindInput } from './input.js';
import { renderEnd, renderTable, renderTitle } from './render.js';
import { shotGame } from './shots.js';
import { beginTurn, foldCard, newGame, playCard } from './state.js';

const app = document.getElementById('app');
const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let rematches = 0;
let busy = false;
let g = shot ? shotGame(shot) : newGame(1 + Math.floor(Math.random() * 99999));
if (shot) document.body.classList.add('shot');

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function draw() {
  if (g.phase === 'title') app.innerHTML = renderTitle();
  else if (g.phase === 'win') app.innerHTML = renderEnd(g, true);
  else if (g.phase === 'loss') app.innerHTML = renderEnd(g, false);
  else app.innerHTML = renderTable(g, foxPlan(g));
}

function floater(text, x, y, color) {
  if (shot) return;
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.color = color;
  document.getElementById('floaters').appendChild(el);
  setTimeout(() => el.remove(), 1050);
}

function confettiRain() {
  if (shot) return;
  const box = document.getElementById('confetti');
  const colors = ['#0e7c86', '#d64533', '#f5b942', '#3d4fa3', '#2e7d4f'];
  for (let i = 0; i < 90; i += 1) {
    const bit = document.createElement('div');
    bit.className = 'confetti-bit';
    bit.style.left = `${Math.random() * 1280}px`;
    bit.style.background = colors[i % colors.length];
    bit.style.animationDelay = `${Math.random() * 0.7}s`;
    bit.style.transform = `rotate(${Math.random() * 360}deg)`;
    box.appendChild(bit);
    setTimeout(() => bit.remove(), 3600);
  }
}

function announce(ev) {
  if (!ev) return;
  const foeY = ev.side === 'you' ? 120 : 470;
  if (ev.type === 'fold') {
    sounds.fold();
    g.toast = `✂ ${ev.card.name} folded: ${ev.foldKind === 'draw' ? 'draw 1' : ev.foldKind === 'ink' ? '+1 ink' : ev.foldKind === 'heal' ? 'heal 2' : '+3 shield'}`;
    floater('✂ FOLD', 560, foeY + 90, '#8a5a00');
  } else if (ev.card.kind === 'strike') {
    sounds.strike();
    g.toast = `${ev.card.name} hits for ${ev.power}${ev.bonus ? ` (CHAIN +${ev.bonus})` : ''}${ev.blocked ? ` — ${ev.blocked} blocked` : ''}`;
    floater(`-${ev.through} ♥`, 600, foeY, '#d64533');
    if (ev.bonus) sounds.chain();
    if (ev.side === 'fox' && ev.through > 0) {
      stage.classList.remove('shake');
      void stage.offsetWidth;
      stage.classList.add('shake');
    }
  } else if (ev.card.kind === 'guard') {
    sounds.guard();
    g.toast = `${ev.card.name}: +${ev.power} shield`;
    floater(`🛡 +${ev.power}`, 600, ev.side === 'you' ? 470 : 120, '#3d4fa3');
  } else if (ev.card.kind === 'mend') {
    sounds.mend();
    g.toast = `${ev.card.name}: heal ${ev.power}`;
    floater(`✚ +${ev.power}`, 600, ev.side === 'you' ? 470 : 120, '#2e7d4f');
  } else {
    sounds.play();
    g.toast = `${ev.card.name}: draw 2, +1 ink`;
    floater('✦ SURGE', 580, foeY + 90, '#0e7c86');
  }
}

function afterAction() {
  g.selected = Math.min(g.selected, Math.max(0, g.you.hand.length - 1));
  draw();
  if (g.phase === 'win') { sounds.win(); confettiRain(); }
  if (g.phase === 'loss') sounds.loss();
}

const actions = {
  isSelected: (i) => g.phase === 'play' && i === g.selected,
  select(i) {
    if (g.phase !== 'play' || busy || i >= g.you.hand.length) return;
    g.selected = i;
    sounds.select();
    draw();
  },
  moveSelection(d) {
    if (g.phase !== 'play' || busy) return;
    const n = g.you.hand.length;
    if (n) actions.select((g.selected + d + n) % n);
  },
  play() {
    if (g.phase !== 'play' || busy) return;
    const ev = playCard(g, 'you', g.selected);
    if (!ev) { g.toast = 'Not enough ink — fold a Crane for +1 ink!'; draw(); return; }
    announce(ev);
    afterAction();
  },
  fold() {
    if (g.phase !== 'play' || busy) return;
    const ev = foldCard(g, 'you', g.selected);
    if (!ev) { g.toast = 'No folds left this turn.'; draw(); return; }
    announce(ev);
    afterAction();
  },
  enter() {
    if (g.phase === 'title') actions.begin();
    else if (g.phase === 'win' || g.phase === 'loss') actions.again();
    else actions.play();
  },
  begin() {
    g.phase = 'play';
    g.toast = 'Your move — play a card, or fold it. Watch the Fox plan!';
    sounds.play();
    draw();
  },
  again() {
    rematches += g.winner === 'you' ? 1 : 0;
    g = newGame(1 + Math.floor(Math.random() * 99999), rematches * 4);
    g.phase = 'play';
    g.toast = rematches ? `Rematch! The Fox returns with +${rematches * 4} ♥.` : 'Again! The tide reshuffles.';
    draw();
  },
  endTurn() {
    if (g.phase !== 'play' || busy) return;
    busy = true;
    g.toast = '🦊 The Paper Fox moves…';
    draw();
    setTimeout(() => {
      beginTurn(g, 'fox');
      const events = foxChoosePlays(g);
      let i = 0;
      const step = () => {
        if (i < events.length && g.phase === 'play') {
          announce(events[i]);
          i += 1;
          draw();
          setTimeout(step, 620);
          return;
        }
        if (g.phase === 'play') {
          g.turn += 1;
          beginTurn(g, 'you');
          g.toast = `Turn ${g.turn} — the Fox plan is shown above. Counter it!`;
        }
        busy = false;
        afterAction();
      };
      step();
    }, 450);
  },
};

bindInput(app, actions);
draw();
