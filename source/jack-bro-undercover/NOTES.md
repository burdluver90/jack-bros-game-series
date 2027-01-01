# Jack Bro: Undercover

One page, built from `src/` with `bash build.sh ../../jack-bro-undercover/index.html`. Uses Three.js r128 from cdnjs.

- `06-gfx.js` levels, lights, baked textures, sky. `07-post.js` picture effects and the ray tracer. `10-body.js` heads, hands, hair. `28-jacket.js` clothes with bones. `29-gun.js` the pistol. `45-systems.js` police, guards, helpers. `50-story.js` the seven missions and the menu.
- `22-world.js` the big city: 67 by 67 blocks (5.09 km a side). Every block has a plan from its number; only blocks near the player are built, the rest are simple boxes. `23-spots.js` restaurants, homes, car shop, party places, Halvern. `36-garage.js` cars to buy. `55-life.js` free life: money, phone, jobs, homes, food, parties, speedometer. `56-halvern.js` the creations and Tock.
- The phone has a secret code that gives money. Only a scrambled number of the word is in the source; never write the word into the repo.
- `54-pepper.js` Pepper, the same dog as in The Quiet Floor. `60-tools.js` kinds of play for missions (tail, race, shadow, photos, code, sneak, seek, fight, home). `61-long.js` the missions as chapters; the game saves after each one (`save.p`).
- The game keeps its speed in `tune()`: first simpler effects, then a smaller picture, and it goes up again.
- Story rules: Theo never finds out that his dad is an agent. There are no bad guys after Crown.
- Tests (set `THREE` to a local three.min.js, `bash build.sh` first): `node dev/play.js low 1 7` lets a bot play the story, `dev/look.js`, `dev/face.js` and `dev/levels.js` take pictures. `dev/life.js` tests the free life, `dev/find.js` finds the object behind a pixel.

Cars (36-garage.js): `CARS` has 27 cars in price order. Special parts come from `dress(c, o)`: stripe, glow, size, rocket (1 or a flame color), hotdog, cone, slice, ears, pumpkins, disco, num, bigwing, stars, rain (rainbow lights), lift (monster truck). `dressStep` moves the lights. Pictures: `SHOW=3,6 ANG=0.9,3.6 node dev/life.js high show`; top speed: `CAR=infinity node dev/life.js low fast`.

Graphics programs: always write decimals in vec3(0.,0.,1.), never vec3(0,0,1). Windows (Direct3D) cannot choose between whole and decimal numbers and the whole game stays white (found on an RTX 5060, 2027-01-01).
