# Marshgammon — Mayhem Edition

A fast, unofficial *How I Met Your Mother*-inspired party board game built for a real game night with friends. Race across familiar memories, sabotage rivals, survive surprise interruptions and decide what to do with Barney's mysterious VHS tape.

**Version 2.4.0** · 1–6 human players · 2–6 total contestants · Pass-and-play · Offline-first

## Play

**Locally (no internet or server):** Extract the project and open `index.html` in a recent Chrome, Edge, Firefox or Safari browser. No installation, Node.js, localhost or dependencies are required. If a browser-like file preview disables scripts, download the file and open it directly in your browser.

**On GitHub Pages:** Open the repository's published Pages URL. A service worker caches the game after a successful online visit in supported browsers, allowing it to load offline afterward. Browser settings and storage eviction can affect caching. For guaranteed independent offline access, retain a downloaded copy of the HTML file.

## How to play

1. **Gather the gang:** choose your human players and total seats. Automatic computer rivals fill the rest. Everyone starts with three coins and one stunt.
2. **Barney's VHS:** a guaranteed pop-up greets the first human player in every new game. Play the tape for two prestige, two Chaos cards and an optional original flashback prompt, or eject it for three coins. The prompts may be answered fictionally or skipped.
3. **Throw dice:** at each human handoff, press the dice button beneath the standings. A move-selection pop-up opens: Dash with both dice, Scheme with one die, or gamble a third die. Market, Duel, Chaos and other space results open focused pop-ups; select **Review board** to inspect the board and reopen the decision from the dice panel.
4. **Use your one-time stunt:** before moving, optionally slap, swap positions or steal prestige from a rival.
5. **Resolve the space:** Vaults earn coins, Markets offer trades, Duels challenge another player, Honor grants prestige, and Chaos spaces draw extra cards. Every turn draws at least one of 32 original Chaos cards. Doubles and certain House Rules add more.
6. **Surprise interruptions:** choose between two actions in one of 10 themed events, including Intervention, Emergency Slap Bet, The Leap and The Mystery Envelope. An interruption is guaranteed on Chaos spaces and doubles; otherwise it has a 58% chance. Computer rivals resolve the same effects automatically.
7. **Hand off:** reveal the turn's Chaos in a quick pop-up, then pass the device. Computer turns run in a single fast batch, with a recap for the next human.

A random public House Rule changes at the start of every round.

## The WHAT?! rule

Whenever anyone says “what” during the game, press the red **WHAT?!** button or press **W**. A separate pop-up pauses the action and invites everyone to take a sip of any drink; water and soda count, and skipping is always allowed. It works during other pop-ups too and resumes the same decision afterward. Nothing listens to the room, and no microphone permission is requested.

## Scoring and finish

The first player to reach Game Night triggers the end of the current round; otherwise the game ends automatically after six rounds. All contestants receive equal turns. Reaching the finish earns five prestige, but the highest final score wins.

```
prestige + floor(space / 3) + floor(coins / 2) + 6 if secret objective is complete
```

Ties favor farther progress, then more prestige, then more coins; exact ties share victory. Event movement cannot finish the race, remove a finished player from the finish, or trigger another tile.

## Saving and accessibility

- Automatically saves within the same browser when local storage is available.
- Select **Resume saved game** or **View last results**. Start a **new game** to see the guaranteed opening VHS.
- v2.4 uses the v2.x save key. Previous v2 games can resume, but a new game is recommended for the updated event flow.
- Optional sound is off by default. Effects are short, original synthesized cues. No audio from the show is used.
- Keyboard controls, labeled form fields, high-contrast landing targets, reduced-motion support and responsive layout are included. The board remains the central view, with a compact dice panel under the standings (above the board on small screens).

## Publish on GitHub Pages

Create an **empty** GitHub repository named `Marshgammon` (do not initialize with a README). Extract the release ZIP and open its root in VS Code. In PowerShell:

```powershell
git init
git branch -M main
git add .
git commit -m "Release Marshgammon Mayhem Edition v2.4.0"
git remote add origin https://github.com/YOUR-USERNAME/Marshgammon.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username. Enable GitHub Pages for the `main` branch at the repository root in repository settings, then open the URL GitHub provides. No build command is needed. The repository root must contain `index.html`.

## Repository structure

```
index.html              Self-contained game and local offline entry point
manifest.webmanifest    Hosted installation metadata
sw.js                   Offline caching for the hosted game
icons/                  Original game icons
tests/                  Dependency-free engine/regression tests
package.json            Optional developer test command
CHANGELOG.md            Release history
.nojekyll               Serve the static site directly on Pages
```

To run the developer tests (optional; needs Node 18 or newer):

```powershell
npm test
```

No packages need to be installed. Tests use Node's built-in runner and a small DOM test double; they exercise the rules and event handlers, not a real browser's layout.

## Fan project and credits

The original rules, implementation, art direction, CSS illustrations, icons, sound cues and event effects are independently designed. Character names and themed references acknowledge the television series. This is an unofficial fan project, not affiliated with or endorsed by the show's creators or rights holders. It includes no episode footage, soundtrack, copied dialogue, official artwork or logos. The VHS is a fictional interactive game event.

No license has been selected for the source code; the project owner can choose one before redistribution if desired.
