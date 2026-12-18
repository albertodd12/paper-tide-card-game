# paper-tide-card-game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/albertodd12/paper-tide-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/albertodd12/paper-tide-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Paper Tide** — a folding-card duel against the Paper Fox. Every card is two
cards: play its big number (strike, guard, mend, surge), or fold it into
origami for its suit's gift (Wave draws, Crane gains ink, Moon heals, Pine
shields). The Fox's next-turn plan is shown in a banner you can counter, and
playing two of a suit in a row builds a chain for +2 power. Win, then rematch
a tougher Fox.

## Run it

```sh
node serve.ts
# open http://127.0.0.1:8080/  (mouse, or keys 1-5 / Enter / F / Space)
```

Static files under `game/`, no build step, no network. `main.ts` hands the
game in: it copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
