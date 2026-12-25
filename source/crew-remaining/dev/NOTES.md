# Crew Remaining: notes for working on the game
A first-person space horror game. Built from `src/` with `bash dev/build.sh` into `crew-remaining/index.html` at the top of the repository (never edit that page by hand).
## Choices already made
- Crew: Case, Nora (the driver), Kevin, Commander Joseph, Mateo (the childhood friend) and you ("Sparks"). Everybody has a heartbeat tracker in the arm; the tablet shows them. Nobody's face is ever shown: the visors are dark mirrors.
- Case, Nora and Kevin can not be saved. Nora holds the wheel in Rear Steering in the room behind Storage; she is lost a few seconds after you reach Storage; when she is gone the ship starts to fall. Joseph ALWAYS comes home. Mateo is saved by three choices: "stay quiet" (or heal his leg), Kevin's beacon, and the fuse in the door motor.
- Ten starving aliens that look like the Grudgeborn from The Inspection, frozen. They burst into glowing goo. No blood or gore; people are lost in the dark, in shadows and on the radio.
- Three endings (`endKind` in `66-choices.js`), all the owner's ideas. HOME needs mercy (never kill a calm, blue-eyed monster: `isMad`, `m.prov`, `cruelty`, `flags.cruel`) AND his cardboard rocket (`boxed`: it is on the orange bunk), the truth when he asks (`truth`) and going back when the ceiling falls on his foot (`back`). ALONE is everything else. SWARM is the genocide way: five calm ones killed (`GENO`), they call the others, Joseph gets away, you and Mateo say "Together." and it cuts to black (nothing is shown). The fuse, the beacon (fewer monsters) and the patch kit still help, but do not decide his fate any more.
- Blue eyes = calm, red eyes = attacking. A stray bullet does not count. Tests: `dev/mercy.js`, `dev/choices.js`, `play.js real 1 full good|cruel|geno`.
- The monster (`crawlKit`, `buildAlien`, `alienPose` in `30-crew.js`): the owner picked a six-armed muscular crawler covered in eyes, with a blue aura, and does not want a bony one. All eyes always look at the player (`eyeMesh`). The arms are solved every frame (`LIMB`). They see badly on purpose (`SIGHT`) and hunt by sound. `dev/photos7.js` takes pictures.
- Heartbeats: 90 to 100 before the airlock, never under 150 after it. A flat line and "Signal lost" when somebody dies.
- Everything original, no more than three flashes a second, and a "Less scary" setting that softens every scare.
- The Spine was cut from 1000 m to 250 m on purpose, so a first play is a guess of 30 to 45 minutes.
## Map (one plane, different z)
z < 66 the ship, 70 to 97 the Pump Deck (`24-below.js`), 122 to 178 outside on the hull, 200 to 450 the Spine (10 corridor pieces, 250 m, a bit more than a minute of running, `25-spine.js`), then Storage and Rear Steering. `floorOf(z)`, `travel()`.
## Story (`G.stage`)
wake, jobs, knock, parts (Kevin's key card and the power switch open the gate in the Cargo Hold), spine, store (boxes with a yellow light hold the four gun parts, the crane holds 2000 rounds, build it at the bench), tram (shoot backwards; just before the end it breaks down, goes quiet, and five more come: `rideStop`), mateo, deck, reactor, hull, escape, end. Saves by itself (`crewRemaining_v1`); `stageStart` can begin at any of them.
## The gatling gun (`55-gatling.js`)
It has to spin up, fires 20 rounds a second, and you can not run while firing. No firing on the Pump Deck (gas). The muzzle is a steady glow, never a strobe. Green boxes on the way hold 350 rounds.
## Things to remember
- The walking map (`navBase`) is made once from `solids`; doors are laid over it. Call `bucketsDone()` after moving a solid.
- After the last clamp the monsters wake one after another, and a little slower after each death outside (`hullDies`).
## Tests (NODE_PATH=$(npm root -g))
`node dev/play.js calm|real 0-2 full|less good|bad` plays it all; `node dev/pages.js` starts from every save; `node dev/live.js` uses real keys; `photos*.js` take pictures (look at them).
- `dev/chaos.js` runs a mad player on a slow phone and checks that he never leaves the ship (a hit used to throw people through walls: the player now moves in small steps, and `P.ok` is the last good place). `dev/phone.js` checks real phone sizes, upright and sideways, for overlapping buttons and words. The owner plays on a phone held upright. Run both after changing walls, movement or the HUD.
