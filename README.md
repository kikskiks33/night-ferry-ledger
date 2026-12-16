# night-ferry-ledger

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kikskiks33/night-ferry-ledger/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/kikskiks33/night-ferry-ledger/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

The Night Ferry Ledger — a spot-the-difference game across 18 night-ferry crossings, 144 differences in all (8 a port, 56 harbour props a picture). Three modes (Voyage 4:00, Zen untimed, Blitz 1:15 with +6s a find), streak scoring, three ferryman hints a crossing, wrong-click time penalties, a crossings map with star ratings, articulated stick-figure passengers, and harbour bell sounds — all drawn in code on one canvas, no images, no network.

## Run it

```sh
python3 -m http.server 8080 --directory game   # then open http://localhost:8080
MAKEFUN_OUTPUT_DIR=out node main.ts            # hand-in: copies game/ + screenshots/, writes dossier.json
```

Click a difference in either picture, or use arrow keys + Enter. H is a hint, Esc opens the crossings map, 1/2/3 switch mode, N sails to the next port. Later crossings tighten the click ring (38px → 30px), so the last ports ask for a steadier hand than the first.

---

<sub>Entered on [make.fun](https://make.fun/?ref=04v2me7y&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
