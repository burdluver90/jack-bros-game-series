# Crew Remaining: notes for working on the game
A first-person space horror game. Built from `src/` with `bash dev/build.sh` into `crew-remaining/index.html` at the top of the repository (never edit that page by hand).
## Choices already made
- Crew: Case, Kevin, Commander Joseph, Mateo (the childhood friend) and you ("Sparks"). Nobody's face is ever shown: the visors are dark mirrors.
- Case and Kevin can not be saved. Joseph ALWAYS comes home. Mateo is saved by three choices: "stay quiet" (or heal his leg), Kevin's beacon, and the fuse in the door motor.
- Ten starving aliens that look like the Grudgeborn from The Inspection, frozen. They burst into glowing goo. No blood or gore; people are lost in the dark, in shadows and on the radio.
- Heartbeats: 90 to 100 before the airlock, never under 150 after it. A flat line and "Signal lost" when somebody dies.
- Everything original, no more than three flashes a second, and a "Less scary" setting that softens every scare.
- A first play should take about 45 minutes.
## Map (one plane, different z)
z < 66 the ship, 70 to 97 the Pump Deck (`24-below.js`), 122 to 178 outside on the hull. `floorOf(z)`, `travel()`.
## Story (`G.stage`)
wake, jobs, knock, parts, mateo, deck, reactor, hull, escape, end. Saves by itself (`crewRemaining_v1`); `stageStart` can begin at any of them.
## Tests (NODE_PATH=$(npm root -g))
`node dev/play.js calm|real 0-2 full|less good|bad` plays it all; `node dev/pages.js` starts from every save; `node dev/live.js` uses real keys; `photos*.js` take pictures (look at them).
