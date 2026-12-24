# The Inspection: notes for working on the game
A first-person 3D horror game. This folder is `source/the-inspection` in the website repository; `bash dev/build.sh` joins `src/` into `the-inspection/index.html` at the top of the repository, which is what people play. Never edit that file by hand. The card for the game is in the repository's top `index.html` (class `inspect`); do not change the other games.
## Choices already made
- You are E. Vane, inspector. Harrow House, 1891: a family was betrayed by their friend Mr. Vane. Their hatred became the monster (the Grudgeborn). Its own story, not part of the other games.
- You must escape, hide and hold it back. There is no killing it. The ending: five candles, the angel, the family is redeemed, thanks you and goes to heaven.
- The opening cutscene is strictly background history: no controls, no hints, no puzzle answers, and it never shows the monster.
- It must be very scary and ominous: dark, quiet, and unfair to your nerves but not to your hands. The best scares are things that watch, move when unseen, or sound close. Never more than 3 flashes of light in a second.
- Very scary, but no blood, gore, swearing or romance. What happened that night is told, never shown. Everything is original.
- Save key `theInspection_v1`, settings `theInspectionOpts_v1`: never rename. Hiding places it has learned survive being caught.
## Files
10-core (drawing, textures) 20-house (rooms, furniture) 30-people (faces, monster, angel) 40-audio 50-game (player, monster brain, puzzles) 55-dread (scares: add one to `SCARES`, with `can` and `go`) 56-lights (light switches) 57-bones (the inspector behind the door) 60-scenes (cutscenes) 70-main (menus, loop).
## Tests (NODE_PATH=$(npm root -g))
`bash dev/setup.sh` once, then `bash dev/check.sh` must say ALL CLEAN; `bash dev/ship.sh "message"` checks, pushes and waits for the website (about 5 minutes).
`dev/play.js calm|real [0-2]` plays start to end; `dev/monster-brain.js`; `dev/save.js`; photos: `dev/scares.js`, `dev/lights.js`, `dev/rooms.js`, `dev/scenes.js <folder> <scene>`, `dev/monster.js`, `dev/ui.js <folder> [touch]`.
Timers inside the game use `later(seconds, f)`, not setTimeout. In long lines use `/* */`, never `//`. Three.js is r128: some newer functions (CapsuleGeometry, geometry.applyQuaternion) do not exist.
## Ideas for later
Upstairs (behind the roots on the stairs), the cellar, rooms that move, a second ending when notes are missed.
## BEING BUILT RIGHT NOW (24 December) - do not build these
Lee asked for a game of 45 to 60 minutes. The upstairs (behind the roots on the stairs), the cellar, and the story between the five candles and the chapel are being built in his own chat and will arrive as one commit. Until this paragraph is gone: do not touch the stairs, the order of the story, `SCENES`, `goalNow`, `ROOMS`, `DOORS`, `NAV` or the save format, and keep an update small and to itself: better sounds and music (40-audio), the look of the monster, people and textures (10-core, 30-people), or a new scare in `SCARES` (55-dread). Small separate edits merge easily.
## Rules for things Lee asked for
- Light switches: the first flickers, the second does not work, the last turns on, goes out halfway, and a skeletal hand slips away around the door.
- Following the hand is always the end: a skeleton pulls you close, its skull fills the view and it holds your arms. No escape, no blood (a red glow only). Wren warns you first.
- When you die you are suddenly outside in the snow: a scream inside, every door slams, the windows go dark, the front door shuts (`deadOutside`; it can be skipped after a moment).
## Log
- v3: the inspector behind the door, the outside death scene; the monster can no longer grab you through a closed door, and a new light switch works while another light still flickers.
- v2: much darker and scarier. New opening with only history. Shadow people, sheeted figures that turn when unseen, words and people only the camera flash shows, portraits that change, candles that die near the monster, it waits silently in the dark, leans in to look through the wardrobe, hands out of the walls, the doll that follows, six light switches with a skeletal hand.
- v1: first version.
