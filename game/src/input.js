// Paper Tide — input. One job: mouse and keyboard, both complete.
// Click a card to select it, click again (or PLAY) to play, FOLD to fold.
// Keys: 1-8 select, arrows move, Enter play, F fold, Space end turn.

export function bindInput(app, actions) {
  app.addEventListener('click', (event) => {
    const cardEl = event.target.closest('.hand .card');
    if (cardEl) {
      const index = Number(cardEl.dataset.index);
      if (actions.isSelected(index)) actions.play();
      else actions.select(index);
      return;
    }
    if (event.target.closest('#act-play')) actions.play();
    else if (event.target.closest('#act-fold')) actions.fold();
    else if (event.target.closest('#end-turn')) actions.endTurn();
    else if (event.target.closest('#begin')) actions.begin();
    else if (event.target.closest('#again')) actions.again();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (/^[1-8]$/.test(key)) actions.select(Number(key) - 1);
    else if (key === 'arrowright') actions.moveSelection(1);
    else if (key === 'arrowleft') actions.moveSelection(-1);
    else if (key === 'enter') actions.enter();
    else if (key === 'f') actions.fold();
    else if (key === ' ') { event.preventDefault(); actions.endTurn(); }
  });
}
