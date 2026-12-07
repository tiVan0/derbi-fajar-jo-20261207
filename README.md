# Derbi Fajar — Fajar United vs Samudra FC

[![best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/TiVan0/derbi-fajar-jo-20261207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/TiVan0/derbi-fajar-jo-20261207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

Entry for [Make the best soccer game](https://make.fun/bounty/best-soccer-game-20261207-1600) — a complete 5v5 soccer match at dawn, played in a desktop browser from static files. Fajar United (amber) hosts Samudra FC (blue) in a 2 × 75-second match with a real clock, halves and a full-time whistle.

## How it plays

- **Move:** WASD or arrow keys — you control the teammate nearest the ball, switching automatically on turnovers.
- **Pass (J):** a pass to the best lane in your running direction. **Through-ball (mouse click):** pass toward the point you click, to lead a runner.
- **Shoot (hold K):** a charged shot — the longer you hold, the harder and higher it rises. **Sprint (Shift):** drains stamina; a tired player runs slower and shoots weaker.
- **Pressing, support runs, diving keeper:** the two nearest opponents press your carrier, your teammates make runs into space, and the keeper holds the line and dives at driven shots.
- **The crowd reacts:** on every goal the stands jump, confetti falls and a GOOOL! banner fills the screen, with a synthesized cheer. Whistle, kick and cheer sounds are all synthesized in code (WebAudio, no audio files).

## Measured (builder, 8 Dec 2026)

- Full match plays end to end in live Chrome: kickoff → play → goal → halftime → full time, verified by driving the real game with keyboard events.
- Screenshots are real renders of this code (headless Chrome, `?scene=` states): open play, attack at the box, goal celebration, full-time screen.
- `main.ts` runs twice and writes byte-identical output; dossier builds clean (430,350 bytes, 4 images, all 12 source files listed).
- Fixed 1/60 s timestep, so a slow machine runs the match slower instead of breaking it.
