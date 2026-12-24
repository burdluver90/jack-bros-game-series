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
10-core (drawing, textures) 20-house (rooms, furniture) 25-floors (upstairs and cellar rooms) 30-people (faces, monster, angel) 40-audio 50-game (player, monster brain, puzzles) 55-dread (scares: add one to `SCARES`, with `can` and `go`) 56-lights (light switches) 57-bones (the inspector behind the door) 58-quest (upstairs and cellar puzzles, inspectors) 60-scenes (cutscenes) 62-scenes2 (scenes between the candles and the chapel) 70-main (menus, loop).
## Tests (NODE_PATH=$(npm root -g))
`bash dev/setup.sh` once, then `bash dev/check.sh` must say ALL CLEAN; `bash dev/ship.sh "message"` checks, pushes and waits for the website (about 5 minutes).
`dev/play.js calm|real [0-2]` plays start to end; `dev/monster-brain.js`; `dev/save.js`; photos: `dev/scares.js`, `dev/lights.js`, `dev/rooms.js`, `dev/scenes.js <folder> <scene>`, `dev/monster.js`, `dev/ui.js <folder> [touch]`.
Timers inside the game use `later(seconds, f)`, not setTimeout. In long lines use `/* */`, never `//`. Three.js is r128: some newer functions (CapsuleGeometry, geometry.applyQuaternion) do not exist.
## Ideas for later
Rooms that move, a second ending when notes are missed, a garden or attic, more for the eleven inspectors, a less scary setting for people who do not like jump scares.
## The story, in order (`G.stage`)
`leave` (inspect, guest book) - `memories` (five candles, ground floor) - `up` (upstairs: four brass shapes open Mr. Vane's door) - `cellar` (three fuses, the lights, the Quiet Room, five things they loved) - `gate` - `chapel` - ending. Lee wants a first play to take 45 to 60 minutes (30 is acceptable). New story things go in `G.q` (`newQuest` gives the starting values, `questSync` puts the world right after loading), and old saves without a value must still work.
The floors stand side by side on one map (`floorOf(z)`); `travel` moves you, and the monster follows if it was chasing. What happened that night: Vane told the family the roof was on fire, locked them in the cellar and never came back; it was the coldest night. Tell it gently, never show anyone being hurt.
## Rules for things Lee asked for
- Light switches: the first flickers, the second does not work, the last turns on, goes out halfway, and a skeletal hand slips away around the door.
- Following the hand is always the end: a skeleton pulls you close, its skull fills the view and it holds your arms. No escape, no blood (a red glow only). Wren warns you first.
- When you die you are suddenly outside in the snow: a scream inside, every door slams, the windows go dark, the front door shuts (`deadOutside`; it can be skipped after a moment).
## Log
- v4: the game is more than twice as long: nine rooms upstairs, seven in the cellar, a safe, star lantern, steam mirror, moving figures, a rhyme lock, fuses, the eleven inspectors, and what Mr. Vane did.
- "Less scary" (`opts.calm`, button on the title and in Settings): brighter, only the scares in SOFT, no figures, no hand or skeleton, quieter screams, a slower monster, and being caught just fades to black. Every NEW jump scare must be skipped when `opts.calm` is on. `node dev/calm.js` proves it.
- The monster since v4 (the owner asked for this, keep it): once it catches you there is NO getting free, and the beam never sends it away, it only stops it for 2-3 seconds. You live by moving. It is heavy: it turns slowly (corners, tables), and when it pulls its arms back it lunges in a straight line (`lungeStep`), so step aside. Doors, hiding and breaking its line of sight still work. In the chapel it never stops hunting, but each lit candle stops it for about 4 seconds. `node dev/chase.js` proves a lunge can be dodged and a catch is final.
- v3: the inspector behind the door, the outside death scene; the monster can no longer grab you through a closed door, and a new light switch works while another light still flickers.
- v2: much darker and scarier. New opening with only history. Shadow people, sheeted figures that turn when unseen, words and people only the camera flash shows, portraits that change, candles that die near the monster, it waits silently in the dark, leans in to look through the wardrobe, hands out of the walls, the doll that follows, six light switches with a skeletal hand.
- v1: first version.
