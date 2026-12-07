# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ngocthanhhpp/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ngocthanhhpp/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Lamplighter of Saltmoss Quay** is a short, complete point and click adventure painted entirely in code: apprentice lamplighter Pell Wickery must relight a dead lighthouse before the night ferry hits the rocks, by trading herring with a key-thieving gull, bribing a cat off the oil barrel, and earning the trust of the late keeper's sister, Ottilie, who remembers everything Pell does.

It runs offline in desktop Chrome from the static files in `game/`: no build step, no network, no image or sound files (every backdrop, character, icon and sound is drawn or synthesised at run time).

- Left-click walks, uses and talks; right-click looks; click an item in the strip, then where to use it.
- Tab (or the Lantern button) rings every hotspot; 1-7 pick items; Space advances dialogue; M mutes.
- Three painted scenes (the quay, the lamp room, the net shed), six inventory items, nine puzzles, a branching conversation, and an ending.
- A goal bar tracks what the great lamp still needs; Ottilie keeps a running list of what she has seen Pell do, and her lines and questions change with it.

## Run it

```sh
cd game && python3 -m http.server 8080   # then open http://localhost:8080
```

Hand-in for the bounty: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` and writes `dossier.json`. Screenshots are the game's own renders of `?shot=cover|lamp|shed|ending`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=nr0fkn76&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
